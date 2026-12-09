-- Run this whole script in the Supabase SQL Editor for your project.

create table if not exists public.products_marketly (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 100),
  description text not null check (char_length(trim(description)) between 1 and 2000),
  category text not null check (char_length(trim(category)) between 1 and 50),
  price numeric(10, 2) not null check (price > 0),
  image_path text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.products_marketly enable row level security;

grant select on public.products_marketly to anon, authenticated;
grant insert, update, delete on public.products_marketly to authenticated;

drop policy if exists "Anyone can view products" on public.products_marketly;
create policy "Anyone can view products"
  on public.products_marketly for select
  using (true);

drop policy if exists "Users can create their own products" on public.products_marketly;
create policy "Users can create their own products"
  on public.products_marketly for insert to authenticated
  with check (
    auth.uid() = created_by
    and (image_path is null or image_path like (auth.uid()::text || '/%'))
  );

drop policy if exists "Users can update their own products" on public.products_marketly;
create policy "Users can update their own products"
  on public.products_marketly for update to authenticated
  using (auth.uid() = created_by)
  with check (
    auth.uid() = created_by
    and (image_path is null or image_path like (auth.uid()::text || '/%'))
  );

drop policy if exists "Users can delete their own products" on public.products_marketly;
create policy "Users can delete their own products"
  on public.products_marketly for delete to authenticated
  using (auth.uid() = created_by);

create index if not exists products_marketly_created_at_idx on public.products_marketly (created_at desc);
create index if not exists products_marketly_created_by_idx on public.products_marketly (created_by);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Users can upload their own product images" on storage.objects;
create policy "Users can upload their own product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own product images" on storage.objects;
create policy "Users can update their own product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own product images" on storage.objects;
create policy "Users can delete their own product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
