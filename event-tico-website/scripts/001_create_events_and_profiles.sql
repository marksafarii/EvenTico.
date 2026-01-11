-- Create profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create events table
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date timestamp with time zone not null,
  location text not null,
  price decimal(10, 2) not null,
  image_url text,
  category text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  user_id uuid references auth.users(id) on delete set null
);

-- Create bookings table
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  status text default 'confirmed',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.bookings enable row level security;

-- Policies for profiles
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Policies for events
create policy "Events are viewable by everyone" on public.events for select using (true);
create policy "Authenticated users can create events" on public.events for insert with check (auth.role() = 'authenticated');

-- Policies for bookings
create policy "Users can view own bookings" on public.bookings for select using (auth.uid() = user_id);
create policy "Users can create own bookings" on public.bookings for insert with check (auth.uid() = user_id);

-- Profile trigger
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seed events
insert into public.events (title, description, date, location, price, image_url, category)
values 
('Summer Music Festival', 'The biggest music event of the summer.', '2026-07-15 18:00:00+00', 'Central Park, NY', 89.99, '/placeholder.svg?height=400&width=600', 'Concert'),
('Tech Conference 2026', 'Exploring the future of AI and Web3.', '2026-09-10 09:00:00+00', 'Convention Center, SF', 299.00, '/placeholder.svg?height=400&width=600', 'Conference'),
('Gourmet Food Tour', 'A culinary journey through the city.', '2026-05-20 12:00:00+00', 'Downtown, Chicago', 45.00, '/placeholder.svg?height=400&width=600', 'Food');
