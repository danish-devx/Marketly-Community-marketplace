-- Run this once if the original setup.sql created public.products.
-- The table rename keeps its existing rows, grants, and RLS policies.

do $$
begin
  if to_regclass('public.products') is not null then
    if to_regclass('public.products_marketly') is not null then
      raise exception 'Both products and products_marketly already exist; check the tables before renaming.';
    end if;

    alter table public.products rename to products_marketly;
  elsif to_regclass('public.products_marketly') is null then
    raise exception 'Could not find public.products or public.products_marketly.';
  end if;

  if to_regclass('public.products_created_at_idx') is not null
    and to_regclass('public.products_marketly_created_at_idx') is null then
    alter index public.products_created_at_idx rename to products_marketly_created_at_idx;
  end if;

  if to_regclass('public.products_created_by_idx') is not null
    and to_regclass('public.products_marketly_created_by_idx') is null then
    alter index public.products_created_by_idx rename to products_marketly_created_by_idx;
  end if;
end
$$;

notify pgrst, 'reload schema';
