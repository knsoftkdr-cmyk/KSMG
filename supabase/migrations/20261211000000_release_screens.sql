-- Release screens: PO review, confirmed quote terms, confirmed delivery date, preserved accepted quotation PDF.
-- Run once in the Supabase SQL editor (after the earlier migrations).

-- 1. Purchase order review (sales marks it accepted or asks for a correction)
alter table public.purchase_orders add column if not exists review_status text not null default 'received'
  check (review_status in ('received', 'accepted', 'correction_needed'));
alter table public.purchase_orders add column if not exists review_note text;
alter table public.purchase_orders add column if not exists reviewed_at timestamptz;
grant select (review_status, review_note, reviewed_at) on public.purchase_orders to authenticated;

create or replace function public.review_po(p_po text, p_status text, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then raise exception 'Not allowed'; end if;
  if p_status not in ('accepted', 'correction_needed') then raise exception 'Invalid status'; end if;
  if p_status = 'correction_needed' and char_length(trim(coalesce(p_note, ''))) = 0 then raise exception 'Please say what needs to be corrected'; end if;
  update purchase_orders set review_status = p_status, review_note = nullif(left(trim(coalesce(p_note, '')), 500), ''), reviewed_at = now()
   where id::text = p_po;
  if not found then raise exception 'Purchase order not found'; end if;
end $$;
revoke all on function public.review_po(text, text, text) from public, anon;
grant execute on function public.review_po(text, text, text) to authenticated;

-- 2. Confirmed terms on a quotation (payment terms, lead time...)
create table if not exists public.quote_terms (
  quote_id   text primary key,
  enquiry_id text not null,
  terms      text not null check (char_length(terms) between 1 and 1000),
  updated_at timestamptz not null default now()
);
alter table public.quote_terms enable row level security;
drop policy if exists "staff read terms" on public.quote_terms;
create policy "staff read terms" on public.quote_terms for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));
drop policy if exists "customer reads own terms" on public.quote_terms;
create policy "customer reads own terms" on public.quote_terms for select
  using (exists (select 1 from enquiries e where e.id::text = quote_terms.enquiry_id and e.user_id = auth.uid()));
grant select on public.quote_terms to authenticated;

create or replace function public.set_quote_terms(p_quote text, p_enquiry text, p_terms text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then raise exception 'Not allowed'; end if;
  if char_length(trim(coalesce(p_terms, ''))) = 0 then
    delete from quote_terms where quote_id = p_quote;
  else
    insert into quote_terms (quote_id, enquiry_id, terms) values (p_quote, p_enquiry, left(trim(p_terms), 1000))
    on conflict (quote_id) do update set terms = excluded.terms, updated_at = now();
  end if;
end $$;
revoke all on function public.set_quote_terms(text, text, text) from public, anon;
grant execute on function public.set_quote_terms(text, text, text) to authenticated;

-- 3. Confirmed delivery date (the customer's requested date stays on the request)
create table if not exists public.enquiry_delivery (
  enquiry_id     text primary key,
  confirmed_date date not null,
  note           text,
  updated_at     timestamptz not null default now()
);
alter table public.enquiry_delivery enable row level security;
drop policy if exists "staff read delivery" on public.enquiry_delivery;
create policy "staff read delivery" on public.enquiry_delivery for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));
drop policy if exists "customer reads own delivery" on public.enquiry_delivery;
create policy "customer reads own delivery" on public.enquiry_delivery for select
  using (exists (select 1 from enquiries e where e.id::text = enquiry_delivery.enquiry_id and e.user_id = auth.uid()));
grant select on public.enquiry_delivery to authenticated;

create or replace function public.set_confirmed_delivery(p_enquiry text, p_date date, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then raise exception 'Not allowed'; end if;
  if p_date is null then
    delete from enquiry_delivery where enquiry_id = p_enquiry;
  else
    insert into enquiry_delivery (enquiry_id, confirmed_date, note) values (p_enquiry, p_date, nullif(left(trim(coalesce(p_note, '')), 300), ''))
    on conflict (enquiry_id) do update set confirmed_date = excluded.confirmed_date, note = excluded.note, updated_at = now();
  end if;
end $$;
revoke all on function public.set_confirmed_delivery(text, date, text) from public, anon;
grant execute on function public.set_confirmed_delivery(text, date, text) to authenticated;

-- 4. The exact PDF the customer accepted, kept as it was at acceptance
insert into storage.buckets (id, name, public, file_size_limit)
values ('accepted-quotes', 'accepted-quotes', false, 2097152) on conflict (id) do nothing;

create table if not exists public.accepted_quote_pdfs (
  quote_id   text primary key,
  enquiry_id text not null,
  user_id    uuid not null default auth.uid(),
  file_path  text not null,
  created_at timestamptz not null default now()
);
alter table public.accepted_quote_pdfs enable row level security;
drop policy if exists "owner saves accepted pdf" on public.accepted_quote_pdfs;
create policy "owner saves accepted pdf" on public.accepted_quote_pdfs for insert
  with check (user_id = auth.uid() and exists (
    select 1 from quote_versions q join enquiries e on e.id::text = q.enquiry_id::text
    where q.id::text = accepted_quote_pdfs.quote_id and q.response = 'accepted' and e.user_id = auth.uid()));
drop policy if exists "owner reads accepted pdf" on public.accepted_quote_pdfs;
create policy "owner reads accepted pdf" on public.accepted_quote_pdfs for select using (user_id = auth.uid());
drop policy if exists "staff read accepted pdf" on public.accepted_quote_pdfs;
create policy "staff read accepted pdf" on public.accepted_quote_pdfs for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));
grant select, insert on public.accepted_quote_pdfs to authenticated;

drop policy if exists "owner uploads accepted quote" on storage.objects;
create policy "owner uploads accepted quote" on storage.objects for insert to authenticated
  with check (bucket_id = 'accepted-quotes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "owner reads accepted quote" on storage.objects;
create policy "owner reads accepted quote" on storage.objects for select to authenticated
  using (bucket_id = 'accepted-quotes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "staff read accepted quote" on storage.objects;
create policy "staff read accepted quote" on storage.objects for select to authenticated
  using (bucket_id = 'accepted-quotes' and exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));
