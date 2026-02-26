// ── Supabase Configuration ──
// Replace these values with your actual Supabase project credentials
const SUPABASE_CONFIG = {
  url: 'https://wbkrwkadykuqrwykmzxp.supabase.co',           // e.g. https://xxxxxxxxxxxx.supabase.co
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6India3J3a2FkeWt1cXJ3eWttenhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMzEzNDEsImV4cCI6MjA4NzcwNzM0MX0.CsfBXon573TSALj9MwVbNe1lT3TmIQyuW9hKGgH1dyk',  // Found in Settings > API
};

// Detect if configured
const IS_CONFIGURED = (
  SUPABASE_CONFIG.url !== 'YOUR_SUPABASE_URL' &&
  SUPABASE_CONFIG.anonKey !== 'YOUR_SUPABASE_ANON_KEY'
);

// ── Low-level fetch wrapper ──
async function sbFetch(path, options = {}) {
  if (!IS_CONFIGURED) {
    throw new Error('Supabase not configured. Please update SUPABASE_CONFIG in supabase.js');
  }

  const url = `${SUPABASE_CONFIG.url}${path}`;
  const headers = {
    'apikey': SUPABASE_CONFIG.anonKey,
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = AppState.session?.access_token;
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(data?.message || data?.error_description || 'Request failed');
  }

  return data;
}

// ── Auth API ──
const SupabaseAuth = {
  async signUp(email, password, metadata = {}) {
    return sbFetch('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, data: metadata }),
    });
  },

  async signIn(email, password) {
    return sbFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async signOut() {
    await sbFetch('/auth/v1/logout', { method: 'POST' });
  },

  async getUser(token) {
    return sbFetch('/auth/v1/user', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};

// ── REST API (PostgREST) ──
const SupabaseDB = {
  async select(table, query = '') {
    return sbFetch(`/rest/v1/${table}?${query}`, {
      headers: { Prefer: 'return=representation' },
    });
  },

  async insert(table, body) {
    return sbFetch(`/rest/v1/${table}`, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { Prefer: 'return=representation' },
    });
  },

  async update(table, id, body) {
    return sbFetch(`/rest/v1/${table}?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
      headers: { Prefer: 'return=representation' },
    });
  },

  async delete(table, id) {
    return sbFetch(`/rest/v1/${table}?id=eq.${id}`, {
      method: 'DELETE',
    });
  },
};

// ── Demo / Mock Data (used when Supabase is not configured) ──
const DemoData = {
  users: [
    { id: '1', email: 'admin@demo.com', password: 'admin123', role: 'admin', full_name: 'Admin User', created_at: new Date().toISOString() },
    { id: '2', email: 'user@demo.com', password: 'user123', role: 'user', full_name: 'Regular User', created_at: new Date().toISOString() },
  ],
  products: [
    { id: '1', name: 'Mechanical Keyboard', sku: 'KB-001', category: 'Electronics', price: 129.99, quantity: 45, low_stock_threshold: 10, supplier: 'TechParts Co.', status: 'active', created_at: new Date().toISOString() },
    { id: '2', name: 'Wireless Mouse', sku: 'MS-002', category: 'Electronics', price: 59.99, quantity: 8, low_stock_threshold: 10, supplier: 'TechParts Co.', status: 'active', created_at: new Date().toISOString() },
    { id: '3', name: 'USB-C Hub', sku: 'HB-003', category: 'Electronics', price: 39.99, quantity: 120, low_stock_threshold: 20, supplier: 'Gadget World', status: 'active', created_at: new Date().toISOString() },
    { id: '4', name: 'Monitor Stand', sku: 'ST-004', category: 'Furniture', price: 89.00, quantity: 0, low_stock_threshold: 5, supplier: 'Office Depot', status: 'inactive', created_at: new Date().toISOString() },
    { id: '5', name: 'Desk Lamp', sku: 'LM-005', category: 'Furniture', price: 44.99, quantity: 62, low_stock_threshold: 15, supplier: 'Office Depot', status: 'active', created_at: new Date().toISOString() },
    { id: '6', name: 'Laptop Sleeve 15"', sku: 'SL-006', category: 'Accessories', price: 24.99, quantity: 3, low_stock_threshold: 10, supplier: 'Gadget World', status: 'active', created_at: new Date().toISOString() },
    { id: '7', name: 'Webcam HD 1080p', sku: 'WC-007', category: 'Electronics', price: 79.00, quantity: 25, low_stock_threshold: 8, supplier: 'TechParts Co.', status: 'active', created_at: new Date().toISOString() },
    { id: '8', name: 'Cable Organizer Kit', sku: 'CO-008', category: 'Accessories', price: 12.99, quantity: 200, low_stock_threshold: 30, supplier: 'Gadget World', status: 'active', created_at: new Date().toISOString() },
  ],
  categories: ['Electronics', 'Furniture', 'Accessories', 'Clothing', 'Food & Beverage', 'Tools'],
  suppliers: [
    { id: '1', name: 'TechParts Co.', email: 'sales@techparts.com', phone: '+1-555-0100', website: 'techparts.com', products_count: 3, status: 'active' },
    { id: '2', name: 'Gadget World', email: 'orders@gadgetworld.com', phone: '+1-555-0200', website: 'gadgetworld.com', products_count: 3, status: 'active' },
    { id: '3', name: 'Office Depot', email: 'wholesale@officedepot.com', phone: '+1-555-0300', website: 'officedepot.com', products_count: 2, status: 'active' },
  ],
  orders: [
    { id: 'ORD-001', supplier: 'TechParts Co.', items: 3, total: 540.00, status: 'delivered', created_at: '2024-01-15' },
    { id: 'ORD-002', supplier: 'Gadget World', items: 5, total: 289.95, status: 'processing', created_at: '2024-01-18' },
    { id: 'ORD-003', supplier: 'Office Depot', items: 2, total: 133.99, status: 'pending', created_at: '2024-01-20' },
    { id: 'ORD-004', supplier: 'TechParts Co.', items: 1, total: 79.00, status: 'shipped', created_at: '2024-01-21' },
  ],
};

// ── App State ──
const AppState = {
  session: null,
  user: null,
  currentPage: 'login',
  demoProducts: [...DemoData.products],
  demoSuppliers: [...DemoData.suppliers],
  demoOrders: [...DemoData.orders],
  demoUsers: [...DemoData.users],

  nextId() {
    return String(Date.now());
  },
};
