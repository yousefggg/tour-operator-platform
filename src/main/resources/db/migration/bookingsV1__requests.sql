create table bookings(id uuid primary key, user_id uuid not null,email text not null,request_id uuid not null,
 tour_id uuid not null,phone_number text not null,people_count int check(people_count>0),booking_date date not null,
 notes text,medical_info text,payment_method text,status text default 'processing',tour_title text, price bigint,
 total_price bigint generated always as (price*people_count) stored,created_at timestamptz default now(),unique(user_id,request_id));
create index personal on bookings(user_id,created_at desc);
create table outbox(id uuid primary key, email text not null, message text not null, created timestamptz default now());
