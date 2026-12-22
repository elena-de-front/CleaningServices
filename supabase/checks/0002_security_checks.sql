-- 0002_security_checks.sql
-- Проверки после выполнения 0001_schema.sql и 0002_security.sql.
-- НЕ миграция: выполняется в SQL Editor Supabase целиком и ничего не сохраняет
-- (в конце rollback, все тестовые данные удаляются).
--
-- Как читать результат:
--   • файл дошёл до конца и последняя строка вернула «Все проверки пройдены» → всё в порядке;
--   • ошибка с текстом «FAIL: …» → проверка не пройдена, текст говорит какая;
--   • после ошибки выполните отдельно:  rollback;
--
-- Тестовые услуги имеют slug, начинающийся с «t-»; реальные данные не затрагиваются.
-- Пользователь-администратор создаётся только внутри этой транзакции.
-- Если вставка в auth.users не пройдёт, подставьте UUID настоящего пользователя
-- (создайте его в Authentication → Users) вместо 11111111-… во всём файле.

begin;

-- ============================================================
-- Подготовка (от имени владельца базы)
-- ============================================================
insert into auth.users (id) values ('11111111-1111-1111-1111-111111111111');
insert into public.admins (user_id) values ('11111111-1111-1111-1111-111111111111');

insert into public.services
	(slug, title, description, image, icon, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity, is_active, sort_order)
values
	('t-active', 'Тест активна', 'Опис', 'first', 'home', 'm2', 10, 100, 1, 100, 5, true, 1),
	('t-hidden', 'Тест прихована', 'Опис', 'first', 'home', 'm2', 10, 100, 1, 100, 5, false, 2);

insert into public.service_options (service_id, title, price, is_active, sort_order)
select id, 'Опція активна', 50, true, 1 from public.services where slug = 't-active';
insert into public.service_options (service_id, title, price, is_active, sort_order)
select id, 'Опція вимкнена', 70, false, 2 from public.services where slug = 't-active';
insert into public.service_options (service_id, title, price, is_active, sort_order)
select id, 'Опція прихованої', 90, true, 1 from public.services where slug = 't-hidden';

insert into public.orders (client_name, phone, source)
values ('Тест-ручний', '+380500000000', 'manual');


-- ============================================================
-- A. Настройки безопасности (права и RLS)
-- ============================================================
do $test$
declare
	fn constant text := 'public.create_site_order(text, text, text, text, bigint, integer, integer, integer, jsonb, integer)';
	n integer;
	v_col text;
begin
	select count(*) into n
	from pg_class c
	join pg_namespace s on s.oid = c.relnamespace
	where s.nspname = 'public'
		and c.relname in ('services', 'service_options', 'orders', 'admins')
		and c.relrowsecurity;
	if n <> 4 then raise exception 'FAIL A: RLS включён не на всех четырёх таблицах (%)', n; end if;

	if has_function_privilege('anon', fn, 'execute') then raise exception 'FAIL A: anon может вызвать create_site_order'; end if;
	if has_function_privilege('authenticated', fn, 'execute') then raise exception 'FAIL A: authenticated может вызвать create_site_order'; end if;
	if has_function_privilege('public', fn, 'execute') then raise exception 'FAIL A: PUBLIC может вызвать create_site_order'; end if;
	if not has_function_privilege('service_role', fn, 'execute') then raise exception 'FAIL A: service_role не может вызвать create_site_order'; end if;

	if has_function_privilege('anon', 'private.is_admin()', 'execute') then raise exception 'FAIL A: anon может вызвать is_admin'; end if;
	if has_schema_privilege('anon', 'private', 'usage') then raise exception 'FAIL A: anon имеет доступ к схеме private'; end if;

	-- Заказы: админ меняет только status, удалять нельзя никому
	if has_table_privilege('authenticated', 'public.orders', 'delete') then raise exception 'FAIL A: authenticated удаляет orders'; end if;
	if has_table_privilege('authenticated', 'public.orders', 'update') then raise exception 'FAIL A: authenticated может менять всю строку orders'; end if;
	if not has_column_privilege('authenticated', 'public.orders', 'status', 'update') then raise exception 'FAIL A: authenticated не может менять status'; end if;
	foreach v_col in array array['id', 'created_at', 'client_name', 'phone', 'service_id', 'service_title', 'unit', 'unit_price',
		'quantity', 'price', 'options', 'source', 'ip_hash', 'consent_at', 'consent_version'] loop
		if has_column_privilege('authenticated', 'public.orders', v_col, 'update') then
			raise exception 'FAIL A: authenticated может менять orders.%', v_col;
		end if;
	end loop;
	if has_table_privilege('service_role', 'public.orders', 'update') then raise exception 'FAIL A: service_role изменяет orders'; end if;

	if has_table_privilege('anon', 'public.orders', 'select') then raise exception 'FAIL A: anon читает orders'; end if;
	if has_table_privilege('anon', 'public.admins', 'select') then raise exception 'FAIL A: anon читает admins'; end if;
	if has_table_privilege('anon', 'public.services', 'update') then raise exception 'FAIL A: anon изменяет services'; end if;
	if has_table_privilege('authenticated', 'public.services', 'delete') then raise exception 'FAIL A: authenticated удаляет services'; end if;
	if has_table_privilege('authenticated', 'public.service_options', 'delete') then raise exception 'FAIL A: authenticated удаляет service_options'; end if;
	if has_table_privilege('authenticated', 'public.admins', 'insert') then raise exception 'FAIL A: authenticated добавляет в admins'; end if;
	if has_table_privilege('service_role', 'public.admins', 'select') then raise exception 'FAIL A: service_role читает admins'; end if;
	if has_table_privilege('service_role', 'public.services', 'update') then raise exception 'FAIL A: service_role изменяет services'; end if;
	if has_table_privilege('service_role', 'public.orders', 'delete') then raise exception 'FAIL A: service_role удаляет orders'; end if;
	if not has_table_privilege('service_role', 'public.orders', 'insert') then raise exception 'FAIL A: service_role не может добавлять в orders'; end if;

	if not exists (select 1 from pg_trigger where tgname = 'services_set_updated_at') then
		raise exception 'FAIL A: нет триггера updated_at у services';
	end if;
end;
$test$;


-- ============================================================
-- B. Ограничения базы (от имени владельца)
-- Каждая попытка должна быть отклонена.
-- ============================================================
do $test$
declare
	v_service bigint;
begin
	select id into v_service from public.services where slug = 't-active';

	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-b1', 'm2', -1, 0, 1, 10, 5);
		raise exception 'FAIL B: отрицательная ставка принята'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-b2', 'm2', 1, 0, 10, 5, 7);
		raise exception 'FAIL B: max_quantity < min_quantity принят'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-b3', 'm2', 1, 0, 1, 10, 11);
		raise exception 'FAIL B: default_quantity вне границ принят'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-b4', 'km', 1, 0, 1, 10, 5);
		raise exception 'FAIL B: неизвестная единица принята'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('  ', 'm2', 1, 0, 1, 10, 5);
		raise exception 'FAIL B: пустой slug принят'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-active', 'm2', 1, 0, 1, 10, 5);
		raise exception 'FAIL B: повторный slug принят'; exception when unique_violation then null; end;
	begin insert into public.services (slug, highlights, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-b5', array['a','b','c','d'], 'm2', 1, 0, 1, 10, 5);
		raise exception 'FAIL B: четыре преимущества приняты'; exception when check_violation then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity, is_active) values ('t-b6', 'm2', 1, 0, 1, 10, 5, true);
		raise exception 'FAIL B: включённая услуга без названия принята'; exception when check_violation then null; end;

	begin insert into public.service_options (service_id, title, price, is_active) values (v_service, 'x', -1, true);
		raise exception 'FAIL B: отрицательная цена опции принята'; exception when check_violation then null; end;
	begin insert into public.service_options (service_id, title, price, is_active) values (v_service, ' ', 1, true);
		raise exception 'FAIL B: пустое название опции принято'; exception when check_violation then null; end;
	begin insert into public.service_options (service_id, title, price, is_active) values (-1, 'x', 1, true);
		raise exception 'FAIL B: опция несуществующей услуги принята'; exception when foreign_key_violation then null; end;

	begin insert into public.orders (client_name, phone, source, status) values ('a', '1', 'manual', 'unknown');
		raise exception 'FAIL B: неизвестный статус принят'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source) values ('a', '1', 'email');
		raise exception 'FAIL B: неизвестный источник принят'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source) values ('', '1', 'manual');
		raise exception 'FAIL B: пустое имя принято'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source, options) values ('a', '1', 'manual', '{}'::jsonb);
		raise exception 'FAIL B: options не массив принят'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source) values ('a', '1', 'site');
		raise exception 'FAIL B: заявка с сайта без согласия принята'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source, service_id) values ('a', '1', 'manual', v_service);
		raise exception 'FAIL B: услуга без снимка принята'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source, options) values ('a', '1', 'manual', '[{"title":"x","price":1}]'::jsonb);
		raise exception 'FAIL B: опции без услуги приняты'; exception when check_violation then null; end;
	begin insert into public.orders (client_name, phone, source, service_id, service_title, unit, unit_price, quantity, price) values ('a', '1', 'manual', -1, 't', 'm2', 1, 1, 1);
		raise exception 'FAIL B: заказ несуществующей услуги принят'; exception when foreign_key_violation then null; end;

	-- Услугу с заказами удалить нельзя: история сохраняется
	insert into public.orders (client_name, phone, source, service_id, service_title, unit, unit_price, quantity, price)
	values ('Тест-історія', '+380500000003', 'manual', v_service, 'Тест активна', 'm2', 10, 5, 100);
	begin delete from public.services where id = v_service;
		raise exception 'FAIL B: услуга с заказами удалена'; exception when foreign_key_violation then null; end;

	-- История не зависит от slug: после переименования заказ по-прежнему связан с услугой
	-- по id и хранит своё название. Затем slug возвращается, он нужен следующим проверкам.
	update public.services set slug = 't-renamed' where id = v_service;
	if not exists (
		select 1
		from public.orders o
		join public.services s on s.id = o.service_id
		where o.client_name = 'Тест-історія' and s.slug = 't-renamed' and o.service_title = 'Тест активна'
	) then
		raise exception 'FAIL B: заказ потерял связь с услугой после смены slug';
	end if;
	update public.services set slug = 't-active' where id = v_service;
end;
$test$;


-- ============================================================
-- C. Посетитель (anon)
-- ============================================================
do $test$
declare
	n integer;
begin
	perform set_config('request.jwt.claims', '{"role":"anon"}', true);
	set local role anon;

	select count(*) into n from public.services where slug like 't-%';
	if n <> 1 then raise exception 'FAIL C: ожидалась 1 активная услуга, видно %', n; end if;

	select count(*) into n from public.service_options where title like 'Опція%';
	if n <> 1 then raise exception 'FAIL C: ожидалась 1 активная опция активной услуги, видно %', n; end if;

	begin perform 1 from public.orders;
		raise exception 'FAIL C: anon читает orders'; exception when insufficient_privilege then null; end;
	begin perform 1 from public.admins;
		raise exception 'FAIL C: anon читает admins'; exception when insufficient_privilege then null; end;
	begin insert into public.orders (client_name, phone, source) values ('x', '1', 'manual');
		raise exception 'FAIL C: anon создаёт заказ'; exception when insufficient_privilege then null; end;
	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-c1', 'm2', 1, 0, 1, 10, 5);
		raise exception 'FAIL C: anon добавляет услугу'; exception when insufficient_privilege then null; end;
	begin update public.services set unit_price = 1 where slug = 't-active';
		raise exception 'FAIL C: anon изменяет тариф'; exception when insufficient_privilege then null; end;
	begin delete from public.services where slug = 't-hidden';
		raise exception 'FAIL C: anon удаляет услугу'; exception when insufficient_privilege then null; end;
	begin perform public.create_site_order('x', '+380500000099', 'ip', 'v0');
		raise exception 'FAIL C: anon вызывает create_site_order'; exception when insufficient_privilege then null; end;

	reset role;
end;
$test$;


-- ============================================================
-- D. Вошедший пользователь без прав администратора
-- ============================================================
do $test$
declare
	n integer;
begin
	perform set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}', true);
	set local role authenticated;

	select count(*) into n from public.services where slug like 't-%';
	if n <> 1 then raise exception 'FAIL D: не-админ должен видеть 1 активную услугу, видно %', n; end if;

	select count(*) into n from public.service_options where title like 'Опція%';
	if n <> 1 then raise exception 'FAIL D: не-админ должен видеть 1 опцию, видно %', n; end if;

	select count(*) into n from public.orders;
	if n <> 0 then raise exception 'FAIL D: не-админ видит заказы (%)', n; end if;

	select count(*) into n from public.admins;
	if n <> 0 then raise exception 'FAIL D: не-админ видит строки admins (%)', n; end if;

	update public.services set unit_price = 999 where slug = 't-active';
	get diagnostics n = row_count;
	if n <> 0 then raise exception 'FAIL D: не-админ изменил тариф'; end if;

	update public.orders set status = 'done';
	get diagnostics n = row_count;
	if n <> 0 then raise exception 'FAIL D: не-админ изменил заказ'; end if;

	begin delete from public.orders;
		raise exception 'FAIL D: не-админ удалил заказ'; exception when insufficient_privilege then null; end;

	begin insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity) values ('t-d1', 'm2', 1, 0, 1, 10, 5);
		raise exception 'FAIL D: не-админ добавил услугу'; exception when insufficient_privilege then null; end;
	begin insert into public.service_options (service_id, title, price, is_active) select id, 'x', 1, true from public.services where slug = 't-active';
		raise exception 'FAIL D: не-админ добавил опцию'; exception when insufficient_privilege then null; end;
	begin insert into public.orders (client_name, phone, source) values ('x', '1', 'manual');
		raise exception 'FAIL D: не-админ создал заказ'; exception when insufficient_privilege then null; end;
	begin insert into public.admins (user_id) values ('33333333-3333-3333-3333-333333333333');
		raise exception 'FAIL D: пользователь сделал себя администратором'; exception when insufficient_privilege then null; end;
	begin perform public.create_site_order('x', '+380500000099', 'ip', 'v0');
		raise exception 'FAIL D: authenticated вызывает create_site_order'; exception when insufficient_privilege then null; end;

	reset role;
end;
$test$;


-- ============================================================
-- E. Администратор
-- ============================================================
do $test$
declare
	n integer;
begin
	perform set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
	set local role authenticated;

	select count(*) into n from public.services where slug like 't-%';
	if n <> 2 then raise exception 'FAIL E: админ должен видеть 2 тестовые услуги, видно %', n; end if;

	select count(*) into n from public.service_options where title like 'Опція%';
	if n <> 3 then raise exception 'FAIL E: админ должен видеть 3 опции, видно %', n; end if;

	select count(*) into n from public.orders;
	if n < 1 then raise exception 'FAIL E: админ не видит заказы'; end if;

	select count(*) into n from public.admins;
	if n <> 1 then raise exception 'FAIL E: админ должен видеть только свою строку admins, видно %', n; end if;

	update public.services set unit_price = 77 where slug = 't-active';
	get diagnostics n = row_count;
	if n <> 1 then raise exception 'FAIL E: админ не смог изменить тариф'; end if;

	insert into public.services (slug, unit, unit_price, min_price, min_quantity, max_quantity, default_quantity)
	values ('t-new', 'm2', 10, 100, 1, 10, 5);
	if (select is_active from public.services where slug = 't-new') then
		raise exception 'FAIL E: новая услуга создана включённой';
	end if;

	begin update public.services set is_active = true where slug = 't-new';
		raise exception 'FAIL E: услуга без названия включена'; exception when check_violation then null; end;

	insert into public.service_options (service_id, title, price, is_active)
	select id, 'Нова опція', 10, true from public.services where slug = 't-new';

	insert into public.orders (client_name, phone, source, service_id, service_title, unit, unit_price, quantity, price, options)
	select 'Тест-ручний 2', '+380500009999', 'manual', id, title, unit, unit_price, 5, 150, '[{"title":"Опція активна","price":50}]'::jsonb
	from public.services where slug = 't-active';

	begin insert into public.orders (client_name, phone, source, consent_at, consent_version) values ('x', '1', 'site', now(), 'v0');
		raise exception 'FAIL E: админ создал заказ с источником site'; exception when insufficient_privilege then null; end;

	update public.orders set status = 'done' where phone = '+380500009999';
	get diagnostics n = row_count;
	if n <> 1 then raise exception 'FAIL E: админ не смог изменить статус'; end if;

	begin update public.orders set status = 'unknown' where phone = '+380500009999';
		raise exception 'FAIL E: неизвестный статус принят'; exception when check_violation then null; end;

	-- Всё, кроме статуса, неизменно
	begin update public.orders set price = 1 where phone = '+380500009999';
		raise exception 'FAIL E: админ изменил стоимость заказа'; exception when insufficient_privilege then null; end;
	begin update public.orders set options = '[]'::jsonb where phone = '+380500009999';
		raise exception 'FAIL E: админ изменил опции заказа'; exception when insufficient_privilege then null; end;
	begin update public.orders set service_title = 'x' where phone = '+380500009999';
		raise exception 'FAIL E: админ изменил снимок услуги'; exception when insufficient_privilege then null; end;
	begin update public.orders set phone = '1' where phone = '+380500009999';
		raise exception 'FAIL E: админ изменил телефон'; exception when insufficient_privilege then null; end;

	-- Заказы не удаляются даже администратором
	begin delete from public.orders where phone = '+380500009999';
		raise exception 'FAIL E: админ удалил заказ'; exception when insufficient_privilege then null; end;

	begin delete from public.services where slug = 't-new';
		raise exception 'FAIL E: админ удалил услугу'; exception when insufficient_privilege then null; end;
	begin delete from public.service_options where title = 'Нова опція';
		raise exception 'FAIL E: админ удалил опцию'; exception when insufficient_privilege then null; end;
	begin insert into public.admins (user_id) values ('11111111-1111-1111-1111-111111111111');
		raise exception 'FAIL E: админ изменил список администраторов через API'; exception when insufficient_privilege then null; end;
	begin perform public.create_site_order('x', '+380500000099', 'ip', 'v0');
		raise exception 'FAIL E: админ вызвал create_site_order'; exception when insufficient_privilege then null; end;

	reset role;
end;
$test$;


-- ============================================================
-- F. Сервер с секретным ключом (service_role) и create_site_order()
-- ============================================================
do $test$
declare
	n          integer;
	r          jsonb;
	v_service  bigint;
	v_hidden   bigint;
	v_opt      bigint;
	v_opt_off  bigint;
	v_opt_other bigint;
	v_order    record;
begin
	perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
	set local role service_role;

	select id into v_service from public.services where slug = 't-active';
	select id into v_hidden from public.services where slug = 't-hidden';
	select id into v_opt from public.service_options where title = 'Опція активна';
	select id into v_opt_off from public.service_options where title = 'Опція вимкнена';
	select id into v_opt_other from public.service_options where title = 'Опція прихованої';

	-- Права таблиц
	select count(*) into n from public.services where slug like 't-%';
	if n <> 2 then raise exception 'FAIL F: сервер должен читать все услуги, видно %', n; end if;
	begin perform 1 from public.admins;
		raise exception 'FAIL F: сервер читает admins'; exception when insufficient_privilege then null; end;
	begin update public.services set unit_price = 1;
		raise exception 'FAIL F: сервер изменяет тарифы'; exception when insufficient_privilege then null; end;
	begin delete from public.orders;
		raise exception 'FAIL F: сервер удаляет заказы'; exception when insufficient_privilege then null; end;

	-- Общая форма без услуги
	r := public.create_site_order('Тест', '+380500000001', 'ip-a', 'v0');
	if r ->> 'result' <> 'created' then raise exception 'FAIL F: общая заявка не создана: %', r; end if;
	select * into v_order from public.orders where id = (r ->> 'order_id')::bigint;
	if v_order.service_id is not null or v_order.options <> '[]'::jsonb or v_order.source <> 'site'
		or v_order.consent_at is null or v_order.consent_version <> 'v0' or v_order.status <> 'new' then
		raise exception 'FAIL F: общая заявка сохранена неверно';
	end if;

	-- Заявка с услугой и опцией (после проверки E ставка стала 77, поэтому берём её из базы)
	select unit_price into n from public.services where id = v_service;
	r := public.create_site_order('Тест', '+380500000001', 'ip-a', 'v0', v_service, n, 100, 20,
		jsonb_build_array(jsonb_build_object('id', v_opt, 'price', 50)), 250);
	if r ->> 'result' <> 'created' then raise exception 'FAIL F: заявка с услугой не создана: %', r; end if;
	select * into v_order from public.orders where id = (r ->> 'order_id')::bigint;
	if v_order.service_title <> 'Тест активна' or v_order.quantity <> 20 or v_order.price <> 250
		or v_order.options <> '[{"title":"Опція активна","price":50}]'::jsonb then
		raise exception 'FAIL F: снимок заказа неверный: %', v_order.options;
	end if;

	-- Тариф изменился
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n + 1, 100, 20, '[]'::jsonb, 250);
	if r ->> 'result' <> 'tariff_changed' then raise exception 'FAIL F: смена ставки не замечена: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 101, 20, '[]'::jsonb, 250);
	if r ->> 'result' <> 'tariff_changed' then raise exception 'FAIL F: смена минимума не замечена: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 20,
		jsonb_build_array(jsonb_build_object('id', v_opt, 'price', 49)), 250);
	if r ->> 'result' <> 'tariff_changed' then raise exception 'FAIL F: смена цены опции не замечена: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 20,
		jsonb_build_array(jsonb_build_object('id', v_opt)), 250);
	if r ->> 'result' <> 'tariff_changed' then raise exception 'FAIL F: опция без цены принята: %', r; end if;

	-- Услуга или опция недоступна
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_hidden, 10, 100, 5, '[]'::jsonb, 100);
	if r ->> 'result' <> 'unavailable' then raise exception 'FAIL F: отключённая услуга принята: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 20,
		jsonb_build_array(jsonb_build_object('id', v_opt_off, 'price', 70)), 250);
	if r ->> 'result' <> 'unavailable' then raise exception 'FAIL F: отключённая опция принята: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 20,
		jsonb_build_array(jsonb_build_object('id', v_opt_other, 'price', 90)), 250);
	if r ->> 'result' <> 'unavailable' then raise exception 'FAIL F: опция чужой услуги принята: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', -1, 10, 100, 5, '[]'::jsonb, 100);
	if r ->> 'result' <> 'unavailable' then raise exception 'FAIL F: несуществующая услуга принята: %', r; end if;

	-- Количество вне границ (у тестовой услуги от 1 до 100)
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 0, '[]'::jsonb, 100);
	if r ->> 'result' <> 'invalid_quantity' then raise exception 'FAIL F: количество 0 принято: %', r; end if;
	r := public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 101, '[]'::jsonb, 100);
	if r ->> 'result' <> 'invalid_quantity' then raise exception 'FAIL F: количество 101 принято: %', r; end if;

	-- Ошибки в данных
	begin perform public.create_site_order('Тест', '+380500000004', 'ip-b', '');
		raise exception 'FAIL F: заявка без согласия принята'; exception when invalid_parameter_value then null; end;
	begin perform public.create_site_order('Тест', ' ', 'ip-b', 'v0');
		raise exception 'FAIL F: заявка без телефона принята'; exception when invalid_parameter_value then null; end;
	begin perform public.create_site_order('Тест', '+380500000004', 'ip-b', 'v0', v_service, n, 100, 20,
			jsonb_build_array(jsonb_build_object('id', v_opt, 'price', 50), jsonb_build_object('id', v_opt, 'price', 50)), 250);
		raise exception 'FAIL F: повтор опции принят'; exception when invalid_parameter_value then null; end;

	-- Лимит по телефону: 3 заявки, четвёртая отклоняется
	for i in 1..3 loop
		r := public.create_site_order('Тест', '+380500000002', 'ip-p' || i, 'v0');
		if r ->> 'result' <> 'created' then raise exception 'FAIL F: заявка % по телефону не создана: %', i, r; end if;
	end loop;
	r := public.create_site_order('Тест', '+380500000002', 'ip-p4', 'v0');
	if r ->> 'result' <> 'rate_limited' then raise exception 'FAIL F: лимит по телефону не сработал: %', r; end if;

	-- Лимит по IP: 5 заявок, шестая отклоняется (ip-a уже использован дважды выше, берём новый)
	for i in 1..5 loop
		r := public.create_site_order('Тест', '+38050001000' || i, 'ip-shared', 'v0');
		if r ->> 'result' <> 'created' then raise exception 'FAIL F: заявка % по IP не создана: %', i, r; end if;
	end loop;
	r := public.create_site_order('Тест', '+380500010006', 'ip-shared', 'v0');
	if r ->> 'result' <> 'rate_limited' then raise exception 'FAIL F: лимит по IP не сработал: %', r; end if;

	-- Без хеша IP лимит по IP не применяется, по телефону применяется
	r := public.create_site_order('Тест', '+380500010007', null, 'v0');
	if r ->> 'result' <> 'created' then raise exception 'FAIL F: заявка без IP не создана: %', r; end if;

	reset role;
end;
$test$;

rollback;

select 'Все проверки пройдены, тестовые данные удалены (rollback)' as result;

-- ============================================================
-- Проверить вручную в панели Supabase (SQL выше этого не покажет)
--   1. Settings → API → Exposed schemas: схемы private нет, только public.
--   2. Authentication → Sign In / Providers: публичная регистрация (Allow new users to sign up) выключена.
--   3. Параллельные заявки (нужны две вкладки SQL Editor, после миграций, на тестовых данных):
--      Вкладка 1:
--        begin;
--        set local role service_role;
--        select public.create_site_order('Тест', '+380509990001', 'ip-race', 'v0');
--        -- НЕ завершать транзакцию, перейти ко вкладке 2
--      Вкладка 2 (тот же телефон):
--        begin;
--        set local role service_role;
--        select public.create_site_order('Тест', '+380509990001', 'ip-race2', 'v0');
--        -- Запрос должен ЗАВИСНУТЬ: он ждёт блокировку первой транзакции
--      Вкладка 1: commit;   → вкладка 2 продолжит и увидит заявку из вкладки 1
--      Затем повторить с одним телефоном ещё дважды: четвёртая заявка должна вернуть rate_limited.
--      Очистка (от имени владельца): delete from public.orders where phone = '+380509990001';
-- ============================================================
