-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- Semua tabel dipisah per prefix modul, dilengkapi CHECK constraint & index.

-- ==========================================
-- 1. Company Profile
-- ==========================================
create table if not exists public.company_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_company_messages_created_at
  on public.company_messages (created_at desc);

-- ==========================================
-- 2. Toko Online (SIN STORE)
-- ==========================================
create table if not exists public.shop_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  status text not null default 'PENDING',
  total_amount integer not null check (total_amount >= 0),
  created_at timestamptz not null default now()
);
create index if not exists idx_shop_orders_created_at
  on public.shop_orders (created_at desc);

create table if not exists public.shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete cascade,
  product_id uuid not null references public.shop_products(id),
  quantity integer not null check (quantity > 0),
  price integer not null check (price >= 0)
);
create index if not exists idx_shop_order_items_order_id
  on public.shop_order_items (order_id);

-- ==========================================
-- 3. Inventory (SIN Inventory)
-- ==========================================
create table if not exists public.inv_items (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category text not null,
  quantity integer not null default 0 check (quantity >= 0),
  unit text not null default 'pcs',
  updated_at timestamptz not null default now()
);

create table if not exists public.inv_movements (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.inv_items(id) on delete cascade,
  type text not null check (type in ('IN', 'OUT')),
  quantity integer not null check (quantity > 0),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_inv_movements_item_created
  on public.inv_movements (item_id, created_at desc);

-- ==========================================
-- 4. Library (Trilogi Digital Library)
-- ==========================================
create table if not exists public.lib_books (
  id uuid primary key default gen_random_uuid(),
  isbn text not null unique,
  title text not null,
  author text not null,
  year integer,
  available integer not null default 1 check (available >= 0),
  total integer not null default 1 check (total >= 1 and available <= total)
);

create table if not exists public.lib_loans (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.lib_books(id) on delete cascade,
  borrower_name text not null,
  borrowed_at timestamptz not null default now(),
  returned_at timestamptz
);
create index if not exists idx_lib_loans_book_returned
  on public.lib_loans (book_id, returned_at);

-- ==========================================
-- 5. Tiket (SIN Tix)
-- ==========================================
create table if not exists public.ticket_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  venue text not null,
  event_date timestamptz not null,
  price integer not null check (price >= 0),
  quota integer not null check (quota >= 0)
);
create index if not exists idx_ticket_events_date
  on public.ticket_events (event_date asc);

create table if not exists public.ticket_bookings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.ticket_events(id) on delete cascade,
  buyer_name text not null,
  buyer_email text not null,
  quantity integer not null default 1 check (quantity > 0),
  booking_code text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists idx_ticket_bookings_event_created
  on public.ticket_bookings (event_id, created_at desc);

-- ==========================================
-- OPSIONAL (PRODUKSI KETAT):
-- Jika SUPABASE_SERVICE_ROLE_KEY sudah diisi di Vercel Environment Variables,
-- jalankan perintah berikut agar akses publik langsung via anon key diblokir:
--
-- alter table public.company_messages enable row level security;
-- alter table public.shop_products enable row level security;
-- alter table public.shop_orders enable row level security;
-- alter table public.shop_order_items enable row level security;
-- alter table public.inv_items enable row level security;
-- alter table public.inv_movements enable row level security;
-- alter table public.lib_books enable row level security;
-- alter table public.lib_loans enable row level security;
-- alter table public.ticket_events enable row level security;
-- alter table public.ticket_bookings enable row level security;
-- ==========================================
