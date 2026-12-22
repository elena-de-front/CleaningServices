-- 0002_security.sql
-- Проверка администратора, RLS, политики, GRANT, функция приёма заявки с сайта.
-- Основа: docs/admin.md, разделы 5, 9 и 11. Выполнять после 0001_schema.sql.
-- Проверочные запросы: supabase/checks/0002_security_checks.sql.

begin;

-- ============================================================
-- 1. Проверка администратора
-- ============================================================
-- security definer: читает admins в обход RLS, сам при этом проверяет только auth.uid().
-- Схема private не открыта для API, пустой search_path защищает от подмены объектов.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
	select exists (
		select 1
		from public.admins
		where user_id = (select auth.uid())
	);
$$;

-- По умолчанию функцию может выполнять любой (PUBLIC). Оставляем только вошедших:
-- политики выполняются от имени пользователя, поэтому ему нужен доступ к функции.
revoke all on schema private from public, anon, authenticated;
revoke all on function private.is_admin() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;


-- ============================================================
-- 2. Права на таблицы (GRANT)
-- Новые таблицы Supabase не считаются доступными через API автоматически,
-- поэтому сначала снимаем всё, затем выдаём только по матрице раздела 5.
-- ============================================================
revoke all on table public.services, public.service_options, public.orders, public.admins
	from public, anon, authenticated, service_role;

-- Посетитель: только чтение (строки ограничивает RLS)
grant select on public.services        to anon, authenticated;
grant select on public.service_options to anon, authenticated;

-- Вошедший пользователь. Что именно разрешено, решает RLS через private.is_admin().
grant insert, update on public.services        to authenticated;
grant insert, update on public.service_options to authenticated;
-- Заказы: читать и добавлять; менять можно только статус (колоночное право).
-- Снимок услуги, тариф, опции и стоимость не изменяются, удаления нет:
-- завершённые и отменённые заказы отмечаются статусом.
grant select, insert on public.orders to authenticated;
grant update (status) on public.orders to authenticated;
grant select on public.admins to authenticated;

-- Секретный ключ (service_role): только то, что нужно приёму заявок
grant select on public.services        to service_role;
grant select on public.service_options to service_role;
grant select, insert on public.orders  to service_role;


-- ============================================================
-- 3. RLS и политики
-- ============================================================
alter table public.services        enable row level security;
alter table public.service_options enable row level security;
alter table public.orders          enable row level security;
alter table public.admins          enable row level security;

-- services
create policy services_select_active on public.services
	for select to anon, authenticated
	using (is_active);

create policy services_select_admin on public.services
	for select to authenticated
	using ((select private.is_admin()));

create policy services_insert_admin on public.services
	for insert to authenticated
	with check ((select private.is_admin()));

create policy services_update_admin on public.services
	for update to authenticated
	using ((select private.is_admin()))
	with check ((select private.is_admin()));

-- service_options: посетитель видит активные опции только активных услуг
create policy service_options_select_active on public.service_options
	for select to anon, authenticated
	using (
		is_active
		and exists (
			select 1
			from public.services
			where services.id = service_options.service_id
				and services.is_active
		)
	);

create policy service_options_select_admin on public.service_options
	for select to authenticated
	using ((select private.is_admin()));

create policy service_options_insert_admin on public.service_options
	for insert to authenticated
	with check ((select private.is_admin()));

create policy service_options_update_admin on public.service_options
	for update to authenticated
	using ((select private.is_admin()))
	with check ((select private.is_admin()));

-- orders: только администратор. Заявки с сайта сохраняет create_site_order().
-- Вручную администратор добавляет только заказы с источником manual.
create policy orders_select_admin on public.orders
	for select to authenticated
	using ((select private.is_admin()));

create policy orders_insert_admin on public.orders
	for insert to authenticated
	with check ((select private.is_admin()) and source = 'manual');

-- Строку можно обновить только администратору, и только столбец status (см. GRANT выше)
create policy orders_update_admin on public.orders
	for update to authenticated
	using ((select private.is_admin()))
	with check ((select private.is_admin()));

-- Политики на удаление нет, права DELETE тоже: заказы через API не удаляются.

-- admins: каждый видит только собственную строку. Изменять список через API нельзя.
create policy admins_select_own on public.admins
	for select to authenticated
	using (user_id = (select auth.uid()));


-- ============================================================
-- 4. Приём заявки с сайта
-- ============================================================
-- Вызывается только сервером с секретным ключом. За одну транзакцию:
--   1. блокирует параллельные заявки с тем же телефоном и хешем IP;
--   2. проверяет лимиты по заявкам с source = 'site';
--   3. сверяет тарифы, переданные сервером, с текущими в базе;
--   4. добавляет заказ.
-- Формулу стоимости функция не считает: итог p_price приходит от сервера (src/lib/price.ts).
-- Сервер обязан рассчитать его сам по тарифам, прочитанным из базы. Сумму и тарифы из браузера
-- нельзя передавать сюда как есть: они служат только для сравнения на стороне сервера.
-- Для общей формы (p_service_id = null) шаг 3 пропускается.
--
-- p_options: массив вида [{"id": 1, "price": 300}], цены, которые видел сервер.
-- Названия опций в заказ берутся из базы, а не от клиента.
--
-- Возвращает jsonb:
--   {"result": "created", "order_id": 123}
--   {"result": "rate_limited"}      превышен лимит по телефону или IP
--   {"result": "tariff_changed"}    тариф услуги или опции изменился
--   {"result": "unavailable"}       услуга или опция отключена или не найдена
--   {"result": "invalid_quantity"}  количество вне границ услуги
-- Ошибки в данных, которые сервер обязан проверить сам (нет согласия, пустой телефон,
-- повтор опции), вызывают исключение.
--
-- security invoker: функция работает с правами вызвавшего (service_role), а не владельца.
create function public.create_site_order(
	p_client_name     text,
	p_phone           text,
	p_ip_hash         text,
	p_consent_version text,
	p_service_id      bigint  default null,
	p_unit_price      integer default null,
	p_min_price       integer default null,
	p_quantity        integer default null,
	p_options         jsonb   default '[]'::jsonb,
	p_price           integer default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
	-- Предварительные лимиты из раздела 11. Изменяются новой миграцией.
	c_phone_limit  constant integer  := 3;
	c_phone_window constant interval := interval '10 minutes';
	c_ip_limit     constant integer  := 5;
	c_ip_window    constant interval := interval '1 hour';

	v_service   public.services%rowtype;
	v_option    public.service_options%rowtype;
	v_item      record;
	v_changed   boolean := false;
	v_snapshot  jsonb := '[]'::jsonb;
	v_order_id  bigint;
begin
	if p_phone is null or btrim(p_phone) = '' then
		raise exception 'phone_required' using errcode = '22023';
	end if;

	if p_consent_version is null or btrim(p_consent_version) = '' then
		raise exception 'consent_required' using errcode = '22023';
	end if;

	if coalesce(jsonb_typeof(p_options), '') <> 'array' then
		raise exception 'options_must_be_array' using errcode = '22023';
	end if;

	-- 1. Блокировки до конца транзакции. Порядок всегда один (телефон, затем IP),
	--    поэтому взаимной блокировки не возникает.
	perform pg_advisory_xact_lock(hashtextextended('site_order:phone:' || p_phone, 0));

	if p_ip_hash is not null then
		perform pg_advisory_xact_lock(hashtextextended('site_order:ip:' || p_ip_hash, 0));
	end if;

	-- 2. Лимиты
	if (
		select count(*)
		from public.orders
		where source = 'site'
			and phone = p_phone
			and created_at > now() - c_phone_window
	) >= c_phone_limit then
		return jsonb_build_object('result', 'rate_limited');
	end if;

	if p_ip_hash is not null and (
		select count(*)
		from public.orders
		where source = 'site'
			and ip_hash = p_ip_hash
			and created_at > now() - c_ip_window
	) >= c_ip_limit then
		return jsonb_build_object('result', 'rate_limited');
	end if;

	-- 3. Сверка тарифов
	if p_service_id is not null then
		select * into v_service
		from public.services
		where id = p_service_id;

		if not found or not v_service.is_active then
			return jsonb_build_object('result', 'unavailable');
		end if;

		if p_quantity is null
			or p_quantity < v_service.min_quantity
			or p_quantity > v_service.max_quantity then
			return jsonb_build_object('result', 'invalid_quantity');
		end if;

		if p_unit_price is distinct from v_service.unit_price
			or p_min_price is distinct from v_service.min_price then
			v_changed := true;
		end if;

		if jsonb_array_length(p_options) <> (
			select count(distinct e ->> 'id')
			from jsonb_array_elements(p_options) as e
		) then
			raise exception 'duplicate_options' using errcode = '22023';
		end if;

		for v_item in
			select (e ->> 'id')::bigint as id, (e ->> 'price')::integer as price
			from jsonb_array_elements(p_options) as e
		loop
			select * into v_option
			from public.service_options
			where id = v_item.id;

			-- Опция другой услуги, отключённая или несуществующая
			if not found
				or v_option.service_id <> p_service_id
				or not v_option.is_active then
				return jsonb_build_object('result', 'unavailable');
			end if;

			-- is distinct from: если цена не передана (null), это тоже расхождение
			if v_option.price is distinct from v_item.price then
				v_changed := true;
			end if;
		end loop;

		-- «Недоступно» важнее «тариф изменился», поэтому проверяется после цикла
		if v_changed then
			return jsonb_build_object('result', 'tariff_changed');
		end if;

		select coalesce(
			jsonb_agg(
				jsonb_build_object('title', o.title, 'price', o.price)
				order by o.sort_order, o.id
			),
			'[]'::jsonb
		)
		into v_snapshot
		from public.service_options as o
		where o.id in (select (e ->> 'id')::bigint from jsonb_array_elements(p_options) as e);
	end if;

	-- 4. Заказ. Для общей формы поля услуги остаются пустыми.
	insert into public.orders (
		client_name, phone,
		service_id, service_title, unit, unit_price, quantity, price, options,
		status, source, ip_hash, consent_at, consent_version
	)
	values (
		p_client_name, p_phone,
		p_service_id, v_service.title, v_service.unit, v_service.unit_price,
		case when p_service_id is not null then p_quantity end,
		case when p_service_id is not null then p_price end,
		v_snapshot,
		'new', 'site', p_ip_hash, now(), p_consent_version
	)
	returning id into v_order_id;

	return jsonb_build_object('result', 'created', 'order_id', v_order_id);
end;
$$;

-- Вызвать функцию может только сервер с секретным ключом
revoke all on function public.create_site_order(text, text, text, text, bigint, integer, integer, integer, jsonb, integer)
	from public, anon, authenticated;
grant execute on function public.create_site_order(text, text, text, text, bigint, integer, integer, integer, jsonb, integer)
	to service_role;

commit;
