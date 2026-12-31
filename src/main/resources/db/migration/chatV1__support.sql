create table conversations(id uuid primary key,user_id uuid not null,login text,status text default 'open',updated_at timestamptz default now());
create unique index open_chat on conversations(user_id) where status='open';
create table messages(id bigint generated always as identity primary key,conversation_id uuid references conversations,sender_role text,body text,created_at timestamptz default now());
create index history on messages(conversation_id,id);
