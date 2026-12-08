-- Base inicial para un proyecto Supabase de desarrollo. Aplicar una sola vez.
begin;
create type public.team_role as enum ('propietario','administrador','encargado','empleado');
create table public.companies(id uuid primary key default gen_random_uuid(), name text not null, sector text, timezone text not null default 'Europe/Madrid');
create table public.profiles(id uuid primary key references auth.users on delete cascade, display_name text);
create table public.members(company_id uuid references public.companies, user_id uuid references auth.users, role public.team_role not null, primary key(company_id,user_id));
create table public.worksites(id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies, name text not null, unique(company_id,id));
create table public.departments(id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies, name text not null,unique(company_id,id),unique(company_id,name));
create table public.employees(id uuid primary key default gen_random_uuid(),company_id uuid not null references public.companies,user_id uuid,name text not null,job text,email text,phone text,weekly_hours numeric check(weekly_hours between 0 and 168),active boolean default true,department_id uuid,site_id uuid,unique(company_id,id),foreign key(company_id,user_id) references public.members,foreign key(company_id,department_id) references public.departments(company_id,id),foreign key(company_id,site_id) references public.worksites(company_id,id));
alter table public.departments add column lead_id uuid, add foreign key(company_id,lead_id) references public.employees(company_id,id);
create table public.shifts(id uuid primary key default gen_random_uuid(),company_id uuid not null references public.companies,employee_id uuid,starts_at timestamptz not null,ends_at timestamptz not null,break_minutes int not null default 0 check(break_minutes>=0),kind text not null,note text,published boolean default false,check(ends_at>starts_at),foreign key(company_id,employee_id) references public.employees(company_id,id));
create table public.punches(id uuid primary key default gen_random_uuid(),company_id uuid not null,employee_id uuid not null,starts_at timestamptz not null,ends_at timestamptz,breaks jsonb not null default '[]',foreign key(company_id,employee_id) references public.employees(company_id,id),check(ends_at>=starts_at));
create unique index one_open_punch on public.punches(company_id,employee_id) where ends_at is null;
create table public.requests(id uuid primary key default gen_random_uuid(),company_id uuid not null,employee_id uuid not null,peer_id uuid,kind text not null,date_from date not null,date_to date not null,status text default 'Pendiente' check(status in ('Pendiente','Aprobada','Rechazada')),note text,check(date_to>=date_from),foreign key(company_id,employee_id) references public.employees(company_id,id),foreign key(company_id,peer_id) references public.employees(company_id,id));
create table public.leave_balances(company_id uuid not null,employee_id uuid not null,year int not null,allowance numeric not null,primary key(company_id,employee_id,year),foreign key(company_id,employee_id) references public.employees(company_id,id));
create table public.documents(id uuid primary key default gen_random_uuid(),company_id uuid not null references public.companies,employee_id uuid,name text not null,category text not null,storage_key text,created_at timestamptz default now(),foreign key(company_id,employee_id) references public.employees(company_id,id));
create table public.notifications(id uuid primary key default gen_random_uuid(),company_id uuid not null,user_id uuid not null,title text not null,detail text,read_at timestamptz,created_at timestamptz default now(),foreign key(company_id,user_id) references public.members(company_id,user_id));
create table public.subscriptions(company_id uuid primary key references public.companies, plan text not null,status text not null default 'demo');
-- Las mutaciones están cerradas hasta implementar los comandos validados de servidor.
do $$ declare t text; begin
 foreach t in array array['companies','profiles','members','worksites','departments','employees','shifts','punches','requests','leave_balances','documents','notifications','subscriptions'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 end loop;
end $$;
create policy own_profile on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy own_membership on public.members for select to authenticated using(user_id=(select auth.uid()));
create policy member_company on public.companies for select to authenticated using(exists(select 1 from public.members m where m.company_id=id and m.user_id=(select auth.uid())));
do $$ declare t text; begin
 foreach t in array array['worksites','departments'] loop
 execute format('create policy company_read on public.%I for select to authenticated using (exists(select 1 from public.members m where m.company_id=%I.company_id and m.user_id=(select auth.uid())))',t,t);
 end loop;
 foreach t in array array['employees','shifts','requests','punches','documents','leave_balances','subscriptions'] loop
 execute format('create policy manager_read on public.%I for select to authenticated using (exists(select 1 from public.members m where m.company_id=%I.company_id and m.user_id=(select auth.uid()) and m.role in (''propietario'',''administrador'',''encargado'')))',t,t);
 end loop;
end $$;
create policy own_employee on public.employees for select to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.members m where m.company_id=employees.company_id and m.user_id=(select auth.uid())));
do $$ declare t text; gate text; begin
 foreach t in array array['shifts','punches','requests','leave_balances','documents'] loop
 gate:=case when t='shifts' then 'published and ' else '' end;
 execute format('create policy own_records on public.%I for select to authenticated using (%sexists(select 1 from public.employees e where e.company_id=%I.company_id and e.id=%I.employee_id and e.user_id=(select auth.uid())))',t,gate,t,t);
 end loop;
end $$;
create policy team_documents on public.documents for select to authenticated using(employee_id is null and exists(select 1 from public.members m where m.company_id=documents.company_id and m.user_id=(select auth.uid())));
create policy personal_notifications on public.notifications for select to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.members m where m.company_id=notifications.company_id and m.user_id=(select auth.uid())));
commit;

