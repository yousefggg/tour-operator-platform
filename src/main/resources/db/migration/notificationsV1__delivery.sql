create table delivery(id uuid primary key,email text not null,message text not null,sent timestamptz,attempts int default 0,retry_at timestamptz default now());
