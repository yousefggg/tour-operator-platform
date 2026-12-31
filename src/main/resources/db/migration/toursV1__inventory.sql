create table tours(id uuid primary key default gen_random_uuid(),title text not null,location text not null,
 country text not null, season text not null, price bigint not null check(price>0), image_url text,description text, includes text,
 capacity int not null default 20 check(capacity>0),active boolean default true,created bigint generated always as identity);
create table holds(id uuid primary key, tour uuid references tours, day date not null, people int check(people>0),title text,price bigint,released boolean default false);
create index holds_by_date on holds(tour,day) where not released;
