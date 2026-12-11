-- "Details needed": sales asks a question on a request, the customer answers with "Send details".
-- Run once in the Supabase SQL editor.

create table if not exists public.enquiry_messages (
  id          uuid primary key default gen_random_uuid(),
  enquiry_id  uuid not null references public.enquiries(id) on delete cascade,
  sender      text not null check (sender in ('sales', 'customer')),
  body        text not null check (char_length(body) between 1 and 2000),
  created_by  uuid not null default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists enquiry_messages_enquiry_idx on public.enquiry_messages (enquiry_id, created_at);
alter table public.enquiry_messages enable row level security;

-- Customers read the messages on their own requests; sales read everything. Nobody writes directly: only the two functions below.
drop policy if exists "customer reads own messages" on public.enquiry_messages;
create policy "customer reads own messages" on public.enquiry_messages for select
  using (exists (select 1 from public.enquiries e where e.id = enquiry_messages.enquiry_id and e.user_id = auth.uid()));

drop policy if exists "staff read messages" on public.enquiry_messages;
create policy "staff read messages" on public.enquiry_messages for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')));

create or replace function public.ask_for_details(enquiry uuid, question text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('sales', 'super_admin')) then
    raise exception 'Not allowed.';
  end if;
  if char_length(trim(coalesce(question, ''))) = 0 then raise exception 'Please write your question.'; end if;
  insert into public.enquiry_messages (enquiry_id, sender, body) values (enquiry, 'sales', left(trim(question), 2000));
end $$;

create or replace function public.send_details(enquiry uuid, details text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.enquiries e where e.id = enquiry and e.user_id = auth.uid()) then
    raise exception 'Not allowed.';
  end if;
  if char_length(trim(coalesce(details, ''))) = 0 then raise exception 'Please write your reply.'; end if;
  insert into public.enquiry_messages (enquiry_id, sender, body) values (enquiry, 'customer', left(trim(details), 2000));
end $$;

grant execute on function public.ask_for_details(uuid, text) to authenticated;
grant execute on function public.send_details(uuid, text) to authenticated;
