create table if not exists accounts(id uuid primary key default gen_random_uuid(),email text unique not null, password text not null,customer text unique);
create table if not exists sessions(token text primary key,owner uuid references accounts on delete cascade,expires timestamptz default now()+interval '14 days');
create table if not exists attempts(key text primary key, hits int, expires timestamptz);
create table if not exists brands(id uuid primary key default gen_random_uuid(),owner uuid not null references accounts on delete cascade,name text not null,site text not null, memory text default '', rivals text default '',created timestamptz default now());
create index if not exists owner_idx on brands(owner);
create table if not exists campaigns(id uuid primary key default gen_random_uuid(),brand uuid not null references brands on delete cascade,name text not null,brief text not null,status text default 'Active',created timestamptz default now(),unique(id,brand));
create table if not exists jobs(id uuid primary key default gen_random_uuid(),brand uuid not null references brands on delete cascade,campaign uuid,foreign key(campaign,brand) references campaigns(id,brand),kind text not null,agent text not null,prompt text not null,output text default '',state text not null,due timestamptz not null,days int default 0,review boolean default true,peer text default '',created timestamptz default now(),started timestamptz,finished timestamptz,error text default '',external_id text);
create index if not exists queue_idx on jobs(due) where state='Queued';
create index if not exists feed_idx on jobs(brand,created desc);
create table if not exists oauth(state text primary key,brand uuid references brands on delete cascade,expires timestamptz default now()+interval '10 minutes');
create table if not exists channels(brand uuid primary key references brands on delete cascade,token text not null,person text not null,expires timestamptz not null);
create table if not exists subscriptions(id text primary key,owner uuid references accounts on delete cascade,status text,updated bigint);
create table if not exists metrics(
 brand uuid not null, campaign uuid not null, day date not null, channel text not null,
 impressions integer not null, clicks integer not null, conversions integer not null,
 spend numeric(14,2) not null, revenue numeric(14,2) not null,
 primary key(brand,campaign,day,channel),
 foreign key(campaign,brand) references campaigns(id,brand)
);
