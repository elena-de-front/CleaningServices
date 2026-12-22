-- 0001_schema.sql
-- Таблицы, связи, ограничения, индексы. Основа: docs/admin.md, разделы 3 и 4.
-- Права доступа, RLS и функции приёма заявок находятся в 0002_security.sql.
-- Выполнять один раз в SQL Editor Supabase. Выполненные миграции не редактируются:
-- любое изменение схемы оформляется новым файлом.

begin;

-- Служебная схема. В API (Settings → API → Exposed schemas) её добавлять нельзя.
create schema private;

-- Автоматически обновляет updated_at при изменении услуги
create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;


-- ============================================================
-- services: услуги и тарифы
-- Все денежные значения хранятся целыми числами в гривнах.
-- ============================================================
create table public.services (
	id               bigint generated always as identity primary key,
	slug             text        not null,
	-- Текстовые поля пустые только у отключённой услуги, см. services_active_has_content
	title            text        not null default '',
	description      text        not null default '',
	highlights       text[]      not null default '{}',
	-- Имена изображения и иконки проверяются приложением по списку из проекта
	image            text        not null default '',
	icon             text        not null default '',
	unit             text        not null,
	unit_price       integer     not null,
	min_price        integer     not null,
	min_quantity     integer     not null,
	max_quantity     integer     not null,
	default_quantity integer     not null,
	-- Новая услуга создаётся отключённой
	is_active        boolean     not null default false,
	sort_order       integer     not null default 0,
	created_at       timestamptz not null default now(),
	updated_at       timestamptz not null default now(),

	constraint services_slug_key             unique (slug),
	constraint services_slug_not_empty       check (btrim(slug) <> ''),
	constraint services_unit_valid           check (unit in ('m2', 'window')),
	constraint services_unit_price_valid     check (unit_price >= 0),
	constraint services_min_price_valid      check (min_price >= 0),
	constraint services_min_quantity_valid   check (min_quantity >= 1),
	constraint services_max_quantity_valid   check (max_quantity >= min_quantity),
	constraint services_default_quantity_valid
		check (default_quantity between min_quantity and max_quantity),
	-- Не более трёх преимуществ; пустой список допустим
	constraint services_highlights_max_three check (cardinality(highlights) <= 3),
	-- Включить услугу можно только с названием, описанием, фото и иконкой (раздел 17)
	constraint services_active_has_content check (
		not is_active
		or (
			btrim(title) <> ''
			and btrim(description) <> ''
			and btrim(image) <> ''
			and btrim(icon) <> ''
		)
	)
);

create trigger services_set_updated_at
	before update on public.services
	for each row execute function private.set_updated_at();


-- ============================================================
-- service_options: дополнительные опции услуги
-- Опции не удаляются, а отключаются (is_active): так сохраняется история заказов.
-- ============================================================
create table public.service_options (
	id         bigint generated always as identity primary key,
	-- restrict: услугу с опциями нельзя удалить физически
	service_id bigint  not null references public.services (id) on delete restrict,
	title      text    not null,
	price      integer not null,
	is_active  boolean not null,
	sort_order integer not null default 0,

	constraint service_options_title_not_empty check (btrim(title) <> ''),
	constraint service_options_price_valid     check (price >= 0)
);

create index service_options_service_id_idx on public.service_options (service_id);


-- ============================================================
-- orders: заказы и заявки
-- Услуга, тариф и опции хранятся снимком: правка тарифов не меняет старые заказы.
-- ============================================================
create table public.orders (
	id              bigint generated always as identity primary key,
	created_at      timestamptz not null default now(),
	client_name     text        not null,
	phone           text        not null,
	-- Снимок услуги. Все шесть полей заполнены или все пусты (общая форма без услуги).
	service_id      bigint      references public.services (id) on delete restrict,
	service_title   text,
	unit            text,
	unit_price      integer,
	quantity        integer,
	price           integer,
	options         jsonb       not null default '[]'::jsonb,
	status          text        not null default 'new',
	source          text        not null,
	-- Хеш IP нужен только для лимитов на заявки
	ip_hash         text,
	consent_at      timestamptz,
	consent_version text,

	constraint orders_client_name_valid check (btrim(client_name) <> '' and char_length(client_name) <= 100),
	constraint orders_phone_valid       check (btrim(phone) <> '' and char_length(phone) <= 100),
	constraint orders_unit_valid        check (unit in ('m2', 'window')),
	constraint orders_unit_price_valid  check (unit_price >= 0),
	constraint orders_quantity_valid    check (quantity >= 1),
	constraint orders_price_valid       check (price >= 0),
	constraint orders_options_is_array  check (jsonb_typeof(options) = 'array'),
	constraint orders_status_valid      check (status in ('new', 'in_progress', 'done', 'cancelled')),
	constraint orders_source_valid      check (source in ('site', 'manual')),
	constraint orders_service_snapshot_all_or_none check (
		(
			service_id is null
			and service_title is null
			and unit is null
			and unit_price is null
			and quantity is null
			and price is null
			and options = '[]'::jsonb
		)
		or (
			service_id is not null
			and service_title is not null
			and unit is not null
			and unit_price is not null
			and quantity is not null
			and price is not null
		)
	),
	-- Для заявок с сайта согласие обязательно
	constraint orders_site_has_consent check (
		source <> 'site'
		or (consent_at is not null and consent_version is not null and btrim(consent_version) <> '')
	)
);

create index orders_created_at_idx on public.orders (created_at);
create index orders_status_idx     on public.orders (status);
create index orders_phone_idx      on public.orders (phone);
create index orders_ip_hash_idx    on public.orders (ip_hash);


-- ============================================================
-- admins: кто имеет доступ к админ-панели
-- Публичной регистрации нет. Первый администратор добавляется вручную (docs/admin.md, раздел 6).
-- ============================================================
create table public.admins (
	user_id    uuid        primary key references auth.users (id) on delete cascade,
	created_at timestamptz not null default now()
);

commit;
