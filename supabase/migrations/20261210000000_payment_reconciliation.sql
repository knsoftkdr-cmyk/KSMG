-- Payment reconciliation: an invoice can only be paid when it matches its request and accepted quote.
-- Run once in the Supabase SQL editor (after 20261130000000_payments.sql).

-- 1. Which quote version an invoice is for, why its total differs (if it does), and voiding of wrongly attached invoices
alter table public.invoices add column if not exists quote_version integer;
alter table public.invoices add column if not exists adjustment_reason text;
alter table public.invoices add column if not exists voided_at timestamptz;
alter table public.invoices add column if not exists void_reason text;

-- 2. Last-update time on payments (pending / paid / failed shown with the time)
alter table public.payments add column if not exists updated_at timestamptz not null default now();
update public.payments set updated_at = coalesce(paid_at, created_at);
create or replace function public.touch_payment() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists payments_touch on public.payments;
create trigger payments_touch before update on public.payments for each row execute function public.touch_payment();

-- 3. The one rule for "may this invoice be paid?". Returns NULL when payment is allowed, else the reason.
create or replace function public.invoice_hold_reason(p_invoice text)
returns text language sql security definer set search_path = public stable as $$
  select case
    when i.voided_at is not null then 'voided'
    when i.file_name ~* 'RFQ-[0-9]{4}-[0-9]{4}' and position(upper(e.rfq_id) in upper(i.file_name)) = 0 then 'filename'
    when i.amount is null then 'no_amount'
    when q.total is not null and abs(i.amount - q.total) > 0.5 and coalesce(trim(i.adjustment_reason), '') = '' then 'amount'
    else null end
  from invoices i
  join enquiries e on e.id::text = i.enquiry_id::text
  left join lateral (
    select round(qv.unit_price * qv.quantity * (1 + qv.gst_percent / 100), 2) as total
    from quote_versions qv
    where qv.enquiry_id::text = i.enquiry_id::text and qv.response = 'accepted'
    order by qv.version desc limit 1) q on true
  where i.id::text = p_invoice
$$;
revoke all on function public.invoice_hold_reason(text) from public, anon, authenticated;
grant execute on function public.invoice_hold_reason(text) to service_role;

-- 4. Everything the portal needs to show an invoice: totals, paid, balance, adjustment, last payment state
drop function if exists public.invoice_payment_info(text);
create or replace function public.invoice_payment_info(p_enquiry text)
returns table (invoice_id text, amount numeric, paid_at timestamptz, payment_id text, live boolean,
               quote_version integer, quote_total numeric, adjustment_reason text, voided boolean, hold_reason text,
               paid_amount numeric, last_status text, last_status_at timestamptz, last_error text, last_method text)
language sql security definer set search_path = public stable as $$
  select i.id::text, i.amount, i.paid_at,
         (select p.razorpay_payment_id from payments p where p.invoice_id = i.id::text and p.status = 'paid' order by p.paid_at desc limit 1),
         (select p.live from payments p where p.invoice_id = i.id::text and p.status = 'paid' order by p.paid_at desc limit 1),
         coalesce(i.quote_version, q.version), q.total, i.adjustment_reason, (i.voided_at is not null),
         public.invoice_hold_reason(i.id::text),
         coalesce((select sum(p.amount_paise) / 100.0 from payments p where p.invoice_id = i.id::text and p.status = 'paid'), 0),
         lp.status, lp.updated_at, lp.error, lp.method
  from invoices i
  join enquiries e on e.id::text = i.enquiry_id::text
  left join lateral (
    select qv.version, round(qv.unit_price * qv.quantity * (1 + qv.gst_percent / 100), 2) as total
    from quote_versions qv
    where qv.enquiry_id::text = i.enquiry_id::text and qv.response = 'accepted'
    order by qv.version desc limit 1) q on true
  left join lateral (
    select p.status, p.updated_at, p.error, p.method from payments p
    where p.invoice_id = i.id::text order by p.updated_at desc limit 1) lp on true
  where i.enquiry_id::text = p_enquiry
    and (e.user_id = auth.uid()
         or exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')))
$$;
revoke all on function public.invoice_payment_info(text) from public, anon;
grant execute on function public.invoice_payment_info(text) to authenticated;

-- 5. Sales: set the amount together with the quote version and (when it differs from the quote) the reason
create or replace function public.set_invoice_details(p_invoice text, p_amount numeric, p_quote_version integer, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then raise exception 'Not allowed'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 50000000 then raise exception 'Amount must be between Rs 1 and Rs 5,00,00,000'; end if;
  update invoices set amount = round(p_amount, 2), quote_version = p_quote_version,
         adjustment_reason = nullif(left(trim(coalesce(p_reason, '')), 500), '')
   where id::text = p_invoice and paid_at is null and voided_at is null;
  if not found then raise exception 'Invoice not found, already paid or removed'; end if;
end $$;

-- 6. Sales: take an unpaid invoice that was attached to the wrong request out of the customer's view
create or replace function public.void_invoice(p_invoice text, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and role in ('sales', 'super_admin')) then raise exception 'Not allowed'; end if;
  update invoices set voided_at = now(), void_reason = left(trim(coalesce(p_reason, '')), 300)
   where id::text = p_invoice and paid_at is null and voided_at is null;
  if not found then raise exception 'Invoice not found, already paid or already removed'; end if;
end $$;

revoke all on function public.set_invoice_details(text, numeric, integer, text) from public, anon;
revoke all on function public.void_invoice(text, text) from public, anon;
grant execute on function public.set_invoice_details(text, numeric, integer, text) to authenticated;
grant execute on function public.void_invoice(text, text) to authenticated;

grant update (quote_version, adjustment_reason, voided_at, void_reason) on public.invoices to service_role;
