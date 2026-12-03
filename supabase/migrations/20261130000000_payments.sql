-- Online payment of invoices with Razorpay.
-- Run once in the Supabase SQL editor.

-- 1. Invoice amount (Rs, including GST) and when it was paid
alter table public.invoices add column if not exists amount numeric(12,2);
alter table public.invoices add column if not exists paid_at timestamptz;

-- 2. One row per Razorpay order (a customer may try several times)
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  enquiry_id          text not null,
  invoice_id          text not null,
  razorpay_order_id   text not null unique,
  razorpay_payment_id text,
  amount_paise        integer not null check (amount_paise >= 100),
  currency            text not null default 'INR',
  status              text not null default 'created' check (status in ('created', 'paid', 'failed')),
  method              text,
  error               text,
  live                boolean not null default false,  -- false = Razorpay test mode
  created_by          uuid references auth.users(id) on delete set null,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz
);
create index if not exists payments_invoice_idx on public.payments (invoice_id);
create index if not exists payments_enquiry_idx on public.payments (enquiry_id);

alter table public.payments enable row level security;

drop policy if exists "staff read payments" on public.payments;
create policy "staff read payments" on public.payments for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));

drop policy if exists "customer reads own payments" on public.payments;
create policy "customer reads own payments" on public.payments for select
  using (exists (select 1 from public.enquiries e where e.id::text = payments.enquiry_id and e.user_id = auth.uid()));
-- No insert / update / delete policies: only the razorpay Edge Function writes.

-- 3. Sales sets the amount to collect for an invoice (blocked once it is paid)
create or replace function public.set_invoice_amount(p_invoice text, p_amount numeric)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then
    raise exception 'Not allowed';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > 50000000 then
    raise exception 'Amount must be between Rs 1 and Rs 5,00,00,000';
  end if;
  update invoices set amount = round(p_amount, 2) where id::text = p_invoice and paid_at is null;
  if not found then
    raise exception 'Invoice not found or already paid';
  end if;
end $$;

-- 4. Amount and paid status of the invoices of one request, for the customer and for sales
create or replace function public.invoice_payment_info(p_enquiry text)
returns table (invoice_id text, amount numeric, paid_at timestamptz, payment_id text, live boolean)
language sql security definer set search_path = public stable
as $$
  select i.id::text, i.amount, i.paid_at,
         (select p.razorpay_payment_id from payments p
           where p.invoice_id = i.id::text and p.status = 'paid' order by p.paid_at desc limit 1),
         (select p.live from payments p
           where p.invoice_id = i.id::text and p.status = 'paid' order by p.paid_at desc limit 1)
  from invoices i
  join enquiries e on e.id::text = i.enquiry_id::text
  where i.enquiry_id::text = p_enquiry
    and (e.user_id = auth.uid()
         or exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')))
$$;

revoke all on function public.set_invoice_amount(text, numeric) from public, anon;
revoke all on function public.invoice_payment_info(text) from public, anon;
grant execute on function public.set_invoice_amount(text, numeric) to authenticated;
grant execute on function public.invoice_payment_info(text) to authenticated;

-- 5. Table rights (this project does not give them by default)
grant select on public.payments to authenticated;
grant select, insert, update on public.payments to service_role;
grant update (paid_at) on public.invoices to service_role;
grant select on public.email_log to authenticated;   -- lets sales see "Emails to customer"
