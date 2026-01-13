-- Create Profiles Table (Linked to Auth)
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  role text default 'user',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Companies Table
create table public.companies (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  owner_name text,
  mobile_number text,
  email text,
  commercial_record text,
  tax_number text,
  activities jsonb default '[]'::jsonb,
  logo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Companies
alter table public.companies enable row level security;

create policy "Users can view own companies"
  on companies for select
  using ( auth.uid() = user_id );

create policy "Users can insert own companies"
  on companies for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own companies"
  on companies for update
  using ( auth.uid() = user_id );

create policy "Users can delete own companies"
  on companies for delete
  using ( auth.uid() = user_id );

-- Services Table
create table public.services (
  id uuid default uuid_generate_v4() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  name text not null,
  category text,
  start_date date,
  end_date date,
  due_date date,
  status text default 'active',
  doc_url text,
  logo_url text,
  items jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Services
alter table public.services enable row level security;

-- Policy: Users can see services if they own the company
create policy "Users can view services of own companies"
  on services for select
  using (
    exists (
      select 1 from companies
      where companies.id = services.company_id
      and companies.user_id = auth.uid()
    )
  );

create policy "Users can insert services to own companies"
  on services for insert
  with check (
    exists (
      select 1 from companies
      where companies.id = company_id -- Corrected reference
      and companies.user_id = auth.uid()
    )
  );

create policy "Users can update services of own companies"
  on services for update
  using (
      exists (
      select 1 from companies
      where companies.id = services.company_id
      and companies.user_id = auth.uid()
    )
  );

create policy "Users can delete services of own companies"
  on services for delete
  using (
      exists (
      select 1 from companies
      where companies.id = services.company_id
      and companies.user_id = auth.uid()
    )
  );

-- Employees Table
create table public.employees (
  id uuid default uuid_generate_v4() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  name text not null,
  job_title text,
  nationality text,
  salary numeric(10,2),
  documents jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.employees enable row level security;

create policy "Employee Access Policy"
  on employees
  using (
    company_id in (select id from companies where user_id = auth.uid())
  )
  with check (
    company_id in (select id from companies where user_id = auth.uid())
  );

-- Tasks Table (Global or Company based? Assuming User based for now)
create table public.tasks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  title text not null,
  description text,
  status text default 'pending',
  due_date date,
  priority text default 'medium',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tasks enable row level security;

create policy "Users can view own tasks"
  on tasks for select
  using ( auth.uid() = user_id );

create policy "Users can manage own tasks"
  on tasks for all
  using ( auth.uid() = user_id );


-- STORAGE SETUP
-- Insert a bucket for uploads
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true);

-- Storage Policy: Allow public read
create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'uploads' );

-- Storage Policy: Allow authenticated insert
create policy "Authenticated Uploads"
  on storage.objects for insert
  with check ( bucket_id = 'uploads' and auth.role() = 'authenticated' );
