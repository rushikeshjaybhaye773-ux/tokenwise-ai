-- TokenWise AI initial schema
-- Keeps public report data strictly separated from private lead/subscription PII.

create table if not exists public_reports (
  id text primary key,
  workloads_json jsonb not null,
  result_json jsonb not null,
  total_current_monthly numeric(12, 2) not null,
  total_optimized_monthly numeric(12, 2) not null,
  total_monthly_savings numeric(12, 2) not null,
  total_annual_savings numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_public_reports_created_at
  on public_reports (created_at desc);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id text references public_reports(id) on delete set null,
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  wants_consultation boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_report_id on leads (report_id);
create index if not exists idx_leads_email on leads (email);
create index if not exists idx_leads_created_at on leads (created_at desc);

create table if not exists price_drop_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  report_id text references public_reports(id) on delete set null,
  watched_models text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_price_drop_email on price_drop_subscriptions (email);
