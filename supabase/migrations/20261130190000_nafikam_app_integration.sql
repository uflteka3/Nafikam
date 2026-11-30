-- Additive integration for the existing Nafikam schema.
-- This migration adds narrowly scoped public views and a seller-only metrics RPC.
-- It does not create, alter, or delete base tables, user data, or existing RLS policies.

create or replace view public.nafikam_store_profiles
with (security_barrier = true, security_invoker = false) as
select s.id,
       s.name,
       s.slug,
       s.description,
       s.logo_url,
       s.cover_url,
       s.default_currency
from public.stores s
where s.is_active = true;

revoke all on public.nafikam_store_profiles from public;
grant select on public.nafikam_store_profiles to anon, authenticated;

create or replace view public.nafikam_marketplace_products
with (security_barrier = true, security_invoker = false) as
select p.id,
       p.title,
       p.slug,
       p.short_description,
       p.description,
       p.product_type,
       p.cover_image_url,
       p.currency,
       p.price,
       p.published_at,
       p.created_at,
       s.name as store_name,
       s.slug as store_slug,
       s.default_currency as store_currency
from public.products p
join public.stores s on s.id = p.store_id
where p.status = 'published'
  and p.is_marketplace_listed = true
  and s.is_active = true;

revoke all on public.nafikam_marketplace_products from public;
grant select on public.nafikam_marketplace_products to anon, authenticated;

create or replace function public.get_seller_metrics(p_store_id uuid)
returns table (
  store_id uuid,
  currency text,
  total_orders bigint,
  paid_orders bigint,
  total_products bigint,
  total_customers bigint,
  revenue numeric
)
language sql
stable
security invoker
set search_path = ''
as $function$
  select s.id,
         s.default_currency,
         (select count(*) from public.orders o where o.store_id = s.id),
         (select count(*) from public.orders o where o.store_id = s.id and o.payment_status = 'paid'),
         (select count(*) from public.products p where p.store_id = s.id),
         (select count(*) from public.customers c where c.store_id = s.id),
         coalesce((select sum(o.total) from public.orders o where o.store_id = s.id and o.payment_status = 'paid'), 0)
  from public.stores s
  where s.id = p_store_id
    and private.is_store_member(s.id, array['admin','manager','editor']::text[]);
$function$;

revoke all on function public.get_seller_metrics(uuid) from public;
grant execute on function public.get_seller_metrics(uuid) to authenticated;
