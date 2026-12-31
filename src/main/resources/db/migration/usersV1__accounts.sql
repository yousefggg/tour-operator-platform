create table accounts(id uuid primary key,email text unique not null, login text not null,password_hash text not null,role text not null);
create table sessions(id uuid primary key, owner uuid references accounts, refresh uuid unique not null,expires timestamptz not null);
create index sessions_owner on sessions(owner);
create table outbox(id uuid primary key, email text not null, message text not null, created timestamptz default now());
