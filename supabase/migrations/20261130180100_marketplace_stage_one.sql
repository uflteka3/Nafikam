-- Nafikam: stage-one marketplace schema. Review and apply explicitly; this file is not executed by the app.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  country_code text,
  preferred_currency text not null default 'XOF' check (preferred_currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 500),
  status text not null default 'draft' check (status in ('draft','published','paused')),
  currency text not null default 'XOF' check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stores_owner_idx on public.stores(owner_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null,
  description text not null default '' check (char_length(description) <= 10000),
  type text not null check (type in ('digital_file','course','license','bundle','coaching','service')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  price_minor bigint not null check (price_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, slug)
);
create index if not exists products_store_status_created_idx on public.products(store_id, status, created_at desc);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  email text not null check (char_length(email) <= 320),
  full_name text not null default '',
  created_at timestamptz not null default now(),
  unique (store_id, email)
);
create index if not exists customers_store_created_idx on public.customers(store_id, created_at desc);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  reference text not null unique,
  customer_email text not null,
  total_minor bigint not null check (total_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_store_created_idx on public.orders(store_id, created_at desc);
create index if not exists orders_customer_email_idx on public.orders(store_id, customer_email);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  created_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  provider_reference text,
  amount_minor bigint not null check (amount_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending' check (status in ('pending','succeeded','failed','refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_reference)
);
create index if not exists payments_order_idx on public.payments(order_id);

-- Normalized webhook/audit metadata only; raw provider payloads are intentionally not stored here.
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);
create index if not exists payment_events_payment_idx on public.payment_events(payment_id, received_at desc);

create table if not exists public.product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  created_at timestamptz not null default now()
);
create index if not exists product_assets_product_idx on public.product_assets(product_id);

create or replace function public.handle_new_nafikam_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  display_name text;
  store_slug text;
begin
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Créateur');
  store_slug := 'boutique-' || substr(new.id::text, 1, 8);
  insert into public.profiles (id, full_name)
  values (new.id, display_name)
  on conflict (id) do nothing;
  insert into public.stores (owner_id, name, slug)
  values (new.id, 'Boutique ' || display_name, store_slug)
  on conflict (slug) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_nafikam on auth.users;
create trigger on_auth_user_created_nafikam
after insert on auth.users
for each row execute procedure public.handle_new_nafikam_user();

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.product_assets enable row level security;

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists stores_read_public_or_owner on public.stores;
create policy stores_read_public_or_owner on public.stores for select to anon, authenticated using (status = 'published' or owner_id = (select auth.uid()));
drop policy if exists stores_insert_owner on public.stores;
create policy stores_insert_owner on public.stores for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists stores_update_owner on public.stores;
create policy stores_update_owner on public.stores for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists products_read_public_or_owner on public.products;
create policy products_read_public_or_owner on public.products for select to anon, authenticated using (
  (status = 'published' and exists (select 1 from public.stores s where s.id = store_id and s.status = 'published'))
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);
drop policy if exists products_insert_owner on public.products;
create policy products_insert_owner on public.products for insert to authenticated with check (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);
drop policy if exists products_update_owner on public.products;
create policy products_update_owner on public.products for update to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
) with check (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);
drop policy if exists products_delete_owner on public.products;
create policy products_delete_owner on public.products for delete to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);

-- Customer contact details, orders and payment records are seller-private; no public write policies are created.
drop policy if exists customers_read_store_owner on public.customers;
create policy customers_read_store_owner on public.customers for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);
drop policy if exists orders_read_store_owner on public.orders;
create policy orders_read_store_owner on public.orders for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
);
drop policy if exists order_items_read_store_owner on public.order_items;
create policy order_items_read_store_owner on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o join public.stores s on s.id = o.store_id where o.id = order_id and s.owner_id = (select auth.uid()))
);
drop policy if exists payments_read_store_owner on public.payments;
create policy payments_read_store_owner on public.payments for select to authenticated using (
  exists (select 1 from public.orders o join public.stores s on s.id = o.store_id where o.id = order_id and s.owner_id = (select auth.uid()))
);
drop policy if exists payment_events_read_store_owner on public.payment_events;
create policy payment_events_read_store_owner on public.payment_events for select to authenticated using (
  exists (select 1 from public.payments pay join public.orders o on o.id = pay.order_id join public.stores s on s.id = o.store_id where pay.id = payment_id and s.owner_id = (select auth.uid()))
);
drop policy if exists assets_manage_store_owner on public.product_assets;
create policy assets_manage_store_owner on public.product_assets for all to authenticated using (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id where p.id = product_id and s.owner_id = (select auth.uid()))
) with check (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id where p.id = product_id and s.owner_id = (select auth.uid()))
);

insert into storage.buckets (id, name, public)
values ('nafikam-product-files', 'Nafikam product files', false)
on conflict (id) do nothing;
drop policy if exists nafikam_product_files_owner_read on storage.objects;
create policy nafikam_product_files_owner_read on storage.objects for select to authenticated
using (bucket_id = 'nafikam-product-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists nafikam_product_files_owner_insert on storage.objects;
create policy nafikam_product_files_owner_insert on storage.objects for insert to authenticated
with check (bucket_id = 'nafikam-product-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists nafikam_product_files_owner_update on storage.objects;
create policy nafikam_product_files_owner_update on storage.objects for update to authenticated
using (bucket_id = 'nafikam-product-files' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'nafikam-product-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists nafikam_product_files_owner_delete on storage.objects;
create policy nafikam_product_files_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'nafikam-product-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Only one seller-owned storefront is supported in this first iteration.
create unique index if not exists stores_one_per_owner_unique_idx on public.stores(owner_id);

-- Aggregate metrics are computed in Postgres so totals are not silently truncated by UI page limits.
create or replace function public.get_seller_metrics()
returns table (
  store_id uuid,
  currency text,
  total_orders bigint,
  paid_orders bigint,
  total_products bigint,
  total_customers bigint,
  revenue_minor numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select s.id,
         s.currency,
         (select count(*) from public.orders o where o.store_id = s.id),
         (select count(*) from public.orders o where o.store_id = s.id and o.status = 'paid'),
         (select count(*) from public.products p where p.store_id = s.id),
         (select count(*) from public.customers c where c.store_id = s.id),
         coalesce((select sum(o.total_minor) from public.orders o where o.store_id = s.id and o.status = 'paid'), 0)
  from public.stores s
  where s.owner_id = (select auth.uid());
$$;
revoke all on function public.get_seller_metrics() from public;
grant execute on function public.get_seller_metrics() to authenticated;

-- Public storefront and catalog views expose only fields intended for public discovery.
create or replace view public.public_storefronts as
select s.name, s.slug, s.description, s.currency
from public.stores s
where s.status = 'published';
revoke all on public.public_storefronts from public;
grant select on public.public_storefronts to anon, authenticated;

create or replace view public.public_product_catalog as
select p.id,
       p.name,
       p.slug,
       p.description,
       p.type,
       p.price_minor,
       p.currency,
       p.created_at,
       s.name as store_name,
       s.slug as store_slug,
       s.currency as store_currency
from public.products p
join public.stores s on s.id = p.store_id
where p.status = 'published' and s.status = 'published';
revoke all on public.public_product_catalog from public;
grant select on public.public_product_catalog to anon, authenticated;

-- Explicit grants: RLS below remains the row-level authorization boundary.
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.stores to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select on public.customers, public.orders, public.order_items, public.payments, public.payment_events, public.product_assets to authenticated;
-- Public discovery goes through restricted views; no direct anonymous table reads.
revoke select on public.stores from anon;
revoke select on public.products from anon;
