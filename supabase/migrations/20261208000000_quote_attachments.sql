-- Attachments on quote requests (drawings, logos, tender notices, size lists).
-- Run once in the Supabase SQL editor.

-- 1. Private storage bucket (5 MB per file)
insert into storage.buckets (id, name, public, file_size_limit)
values ('quote-attachments', 'quote-attachments', false, 5242880)
on conflict (id) do nothing;

-- 2. One row per attached file
create table if not exists public.enquiry_attachments (
  id         uuid primary key default gen_random_uuid(),
  rfq_id     text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  file_name  text not null,
  file_path  text not null,
  created_at timestamptz not null default now()
);
create index if not exists enquiry_attachments_rfq_idx on public.enquiry_attachments (rfq_id);
alter table public.enquiry_attachments enable row level security;

drop policy if exists "customer adds own attachments" on public.enquiry_attachments;
create policy "customer adds own attachments" on public.enquiry_attachments for insert
  with check (user_id = auth.uid() and exists (
    select 1 from public.enquiries e where e.rfq_id = enquiry_attachments.rfq_id and e.user_id = auth.uid()));

drop policy if exists "customer reads own attachments" on public.enquiry_attachments;
create policy "customer reads own attachments" on public.enquiry_attachments for select
  using (user_id = auth.uid());

drop policy if exists "staff read attachments" on public.enquiry_attachments;
create policy "staff read attachments" on public.enquiry_attachments for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));

-- 3. Storage rules: a customer writes and reads only inside their own folder; sales can read all
drop policy if exists "customer uploads quote files" on storage.objects;
create policy "customer uploads quote files" on storage.objects for insert to authenticated
  with check (bucket_id = 'quote-attachments' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "customer reads quote files" on storage.objects;
create policy "customer reads quote files" on storage.objects for select to authenticated
  using (bucket_id = 'quote-attachments' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "staff read quote files" on storage.objects;
create policy "staff read quote files" on storage.objects for select to authenticated
  using (bucket_id = 'quote-attachments' and exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));
