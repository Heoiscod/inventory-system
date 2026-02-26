// ── Toast System ──
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const iconMap = { success: 'checkCircle', error: 'xCircle', warning: 'alertTriangle', info: 'info' };
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-icon ${type}">${icon(iconMap[type] || 'info')}</div>
    <span class="toast-message">${message}</span>
    <button class="toast-dismiss" onclick="this.parentElement.remove()">${icon('x')}</button>
  `;
  container.prepend(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Modal System ──
function openModal(title, content, footer = '') {
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button class="modal-close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-body">${content}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    </div>`;
  backdrop.classList.remove('hidden');
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); }, { once: true });
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

// ── Auth Functions ──
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = e.target.querySelector('.btn-primary');

  if (!email || !password) return showToast('Please fill in all fields', 'warning');

  btn.textContent = 'Signing in...';
  btn.disabled = true;

  try {
    if (!IS_CONFIGURED) {
      // Demo mode
      const user = DemoData.users.find(u => u.email === email && u.password === password);
      if (!user) throw new Error('Invalid email or password');
      AppState.user = user;
      AppState.session = { access_token: 'demo-token' };
    } else {
      const data = await SupabaseAuth.signIn(email, password);
      AppState.session = data;
      const userData = await SupabaseAuth.getUser(data.access_token);
      AppState.user = {
        id: userData.id,
        email: userData.email,
        role: userData.user_metadata?.role || 'user',
        full_name: userData.user_metadata?.full_name || userData.email,
      };
    }
    showToast(`Welcome back, ${AppState.user.full_name || AppState.user.email}!`, 'success');
    navigateTo('dashboard');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const fullName = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const role = document.getElementById('reg-role').value;
  const btn = e.target.querySelector('.btn-primary');

  if (!fullName || !email || !password || !confirm) return showToast('Please fill in all fields', 'warning');
  if (password !== confirm) return showToast('Passwords do not match', 'error');
  if (password.length < 6) return showToast('Password must be at least 6 characters', 'warning');

  btn.textContent = 'Creating account...';
  btn.disabled = true;

  try {
    if (!IS_CONFIGURED) {
      const exists = DemoData.users.find(u => u.email === email);
      if (exists) throw new Error('Email already registered');
      const newUser = {
        id: AppState.nextId(),
        email, password,
        role: role,
        full_name: fullName,
        created_at: new Date().toISOString()
      };
      DemoData.users.push(newUser);
      AppState.demoUsers.push(newUser);
    } else {
      await SupabaseAuth.signUp(email, password, { full_name: fullName, role });
    }
    showToast('Account created! Please sign in.', 'success');
    navigateTo('login');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

async function handleLogout() {
  try {
    if (IS_CONFIGURED) await SupabaseAuth.signOut();
  } catch (_) {}
  AppState.session = null;
  AppState.user = null;
  navigateTo('login');
  showToast('You have been signed out.', 'info');
}

// ── Navigation ──
function navigateTo(page) {
  AppState.currentPage = page;
  render();
}

function isLoggedIn() {
  return AppState.session && AppState.user;
}

function isAdmin() {
  return AppState.user?.role === 'admin';
}

// ── Password Toggle ──
function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  const btn = field.nextElementSibling;
  if (field.type === 'password') {
    field.type = 'text';
    btn.innerHTML = icon('eyeOff');
  } else {
    field.type = 'password';
    btn.innerHTML = icon('eye');
  }
}

// ── Render Auth Pages ──
function renderLogin() {
  return `
    <div class="auth-wrap">
      <div class="auth-brand">
        <div class="brand-logo">
          <div class="brand-logo-icon">${icon('box')}</div>
          <span class="brand-name">INVENTRA</span>
        </div>
        <h1 class="brand-tagline">Manage inventory<br>with <span>precision</span>.</h1>
        <p class="brand-desc">A professional inventory management system with real-time tracking, supplier management, and advanced reporting.</p>
        <div class="brand-stats">
          <div class="stat-item">
            <div class="stat-value">99.9%</div>
            <div class="stat-label">Uptime</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">10K+</div>
            <div class="stat-label">Products</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">50+</div>
            <div class="stat-label">Integrations</div>
          </div>
        </div>
      </div>
      <div class="auth-form-area">
        <div class="auth-card">
          <h2 class="auth-card-title">Sign in</h2>
          <p class="auth-card-sub">New here? <a href="#" onclick="navigateTo('register'); return false;">Create an account</a></p>
          ${!IS_CONFIGURED ? `
          <div class="config-banner">
            ${icon('alertTriangle')}
            <div><strong>Demo Mode</strong> — Try with <code>admin@demo.com</code> / <code>admin123</code> or <code>user@demo.com</code> / <code>user123</code>. Add your Supabase credentials in <code>js/supabase.js</code> to use a real database.</div>
          </div>` : ''}
          <form onsubmit="handleLogin(event)">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <div class="input-wrap">
                <span class="input-icon">${icon('mail')}</span>
                <input id="login-email" type="email" class="form-input" placeholder="you@company.com" autocomplete="email" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="input-wrap" style="gap:8px">
                <span class="input-icon">${icon('lock')}</span>
                <input id="login-password" type="password" class="form-input" placeholder="••••••••" autocomplete="current-password" required>
                <button type="button" class="btn btn-secondary btn-icon" style="flex-shrink:0;" onclick="togglePassword('login-password')">${icon('eye')}</button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">${icon('lock')} Sign In</button>
          </form>
        </div>
      </div>
    </div>`;
}

function renderRegister() {
  return `
    <div class="auth-wrap">
      <div class="auth-brand">
        <div class="brand-logo">
          <div class="brand-logo-icon">${icon('box')}</div>
          <span class="brand-name">INVENTRA</span>
        </div>
        <h1 class="brand-tagline">Join the<br><span>platform</span>.</h1>
        <p class="brand-desc">Create your account and start managing your inventory with our powerful tools and real-time insights.</p>
        <div class="brand-stats">
          <div class="stat-item">
            <div class="stat-value">Free</div>
            <div class="stat-label">To Start</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">2</div>
            <div class="stat-label">User Roles</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">24/7</div>
            <div class="stat-label">Support</div>
          </div>
        </div>
      </div>
      <div class="auth-form-area">
        <div class="auth-card">
          <h2 class="auth-card-title">Create account</h2>
          <p class="auth-card-sub">Already have an account? <a href="#" onclick="navigateTo('login'); return false;">Sign in</a></p>
          <form onsubmit="handleRegister(event)">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <div class="input-wrap">
                <span class="input-icon">${icon('user')}</span>
                <input id="reg-name" type="text" class="form-input" placeholder="John Smith" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <div class="input-wrap">
                <span class="input-icon">${icon('mail')}</span>
                <input id="reg-email" type="email" class="form-input" placeholder="you@company.com" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Password</label>
                <div class="input-wrap" style="gap:8px">
                  <span class="input-icon">${icon('lock')}</span>
                  <input id="reg-password" type="password" class="form-input" placeholder="Min 6 chars" required>
                  <button type="button" class="btn btn-secondary btn-icon" style="flex-shrink:0;" onclick="togglePassword('reg-password')">${icon('eye')}</button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Confirm</label>
                <div class="input-wrap">
                  <span class="input-icon">${icon('lock')}</span>
                  <input id="reg-confirm" type="password" class="form-input" placeholder="Repeat password" required>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Account Role</label>
              <div class="input-wrap">
                <span class="input-icon">${icon('shield')}</span>
                <select id="reg-role" class="form-select">
                  <option value="user">User — Standard Access</option>
                  <option value="admin">Admin — Full Access</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">${icon('user')} Create Account</button>
          </form>
        </div>
      </div>
    </div>`;
}

// ── Sidebar ──
function renderSidebar() {
  const navItems = [
    { page: 'dashboard', label: 'Dashboard', icon: 'dashboard', section: 'main' },
    { page: 'inventory', label: 'Inventory', icon: 'inventory', section: 'main' },
    { page: 'categories', label: 'Categories', icon: 'categories', section: 'main' },
    { page: 'suppliers', label: 'Suppliers', icon: 'suppliers', section: 'main' },
    { page: 'orders', label: 'Orders', icon: 'orders', section: 'main' },
    { page: 'reports', label: 'Reports', icon: 'reports', section: 'analytics' },
    { page: 'users', label: 'Users', icon: 'users', section: 'admin', adminOnly: true },
    { page: 'settings', label: 'Settings', icon: 'settings', section: 'admin' },
  ];

  const lowStock = AppState.demoProducts.filter(p => p.quantity <= p.low_stock_threshold && p.quantity > 0).length;
  const outOfStock = AppState.demoProducts.filter(p => p.quantity === 0).length;

  const sections = {
    main: { label: 'Main Menu', items: [] },
    analytics: { label: 'Analytics', items: [] },
    admin: { label: 'Administration', items: [] },
  };

  navItems.forEach(item => {
    if (item.adminOnly && !isAdmin()) return;
    sections[item.section].items.push(item);
  });

  const badgeMap = {
    inventory: outOfStock > 0 ? `<span class="nav-badge danger">${outOfStock}</span>` : lowStock > 0 ? `<span class="nav-badge warning">${lowStock}</span>` : '',
  };

  const renderSection = (sec) => {
    if (!sec.items.length) return '';
    return `
      <div class="nav-section">
        <div class="nav-section-label">${sec.label}</div>
        ${sec.items.map(item => `
          <button class="nav-item ${AppState.currentPage === item.page ? 'active' : ''}" onclick="navigateTo('${item.page}')">
            ${icon(item.icon)}
            <span>${item.label}</span>
            ${badgeMap[item.page] || ''}
          </button>
        `).join('')}
      </div>`;
  };

  const initials = (AppState.user?.full_name || AppState.user?.email || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <div class="sidebar-logo-icon">${icon('box')}</div>
          <span class="sidebar-logo-text">INVENTRA</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        ${Object.values(sections).map(renderSection).join('')}
      </nav>
      <div class="sidebar-footer">
        <div class="user-card" onclick="navigateTo('settings')">
          <div class="user-avatar">${initials}</div>
          <div class="user-info">
            <div class="user-name">${AppState.user?.full_name || AppState.user?.email || 'User'}</div>
            <div class="user-role ${isAdmin() ? 'admin' : ''}">${isAdmin() ? 'Administrator' : 'Standard User'}</div>
          </div>
          ${icon('settings')}
        </div>
      </div>
    </aside>`;
}

// ── Topbar ──
function renderTopbar(title, breadcrumb = '') {
  return `
    <div class="topbar">
      <div class="topbar-left">
        <div class="page-title">${title}</div>
        ${breadcrumb ? `<div class="page-breadcrumb">${breadcrumb}</div>` : ''}
      </div>
      <div class="topbar-right">
        <button class="btn btn-secondary btn-icon" title="Notifications">${icon('bell')}</button>
        <button class="btn btn-secondary btn-sm" onclick="handleLogout()">
          ${icon('logout')} Sign Out
        </button>
      </div>
    </div>`;
}

// ── Dashboard Page ──
function renderDashboard() {
  const products = AppState.demoProducts;
  const totalProducts = products.length;
  const totalValue = products.reduce((s, p) => s + (p.price * p.quantity), 0);
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.low_stock_threshold).length;
  const outOfStock = products.filter(p => p.quantity === 0).length;

  const recentProducts = [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  return `
    <main class="main-content">
      ${renderTopbar('Dashboard', 'Overview / Analytics')}
      <div class="page-body">
        ${!IS_CONFIGURED ? `
        <div class="config-banner">
          ${icon('alertTriangle')}
          <div><strong>Demo Mode Active</strong> — Connect your Supabase database by editing <code>js/supabase.js</code> with your <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code>.</div>
        </div>` : ''}
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon blue">${icon('layers')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${totalProducts}</div>
              <div class="stat-card-label">Total Products</div>
              <div class="stat-card-change up">${icon('trendingUp')} Active catalog</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">${icon('dollarSign')}</div>
            <div class="stat-info">
              <div class="stat-card-value">$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
              <div class="stat-card-label">Inventory Value</div>
              <div class="stat-card-change up">${icon('trendingUp')} Total stock value</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon yellow">${icon('alertTriangle')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${lowStock}</div>
              <div class="stat-card-label">Low Stock Items</div>
              <div class="stat-card-change ${lowStock > 0 ? 'down' : 'up'}">${lowStock > 0 ? icon('trendingDown') + ' Needs restock' : icon('checkCircle') + ' All good'}</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon red">${icon('xCircle')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${outOfStock}</div>
              <div class="stat-card-label">Out of Stock</div>
              <div class="stat-card-change ${outOfStock > 0 ? 'down' : 'up'}">${outOfStock > 0 ? icon('trendingDown') + ' Action needed' : icon('checkCircle') + ' None'}</div>
            </div>
          </div>
        </div>

        <div class="section-header">
          <div class="section-title">Recent Products</div>
          <button class="btn btn-secondary btn-sm" onclick="navigateTo('inventory')">${icon('inventory')} View All</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Status</th>
            </tr></thead>
            <tbody>
              ${recentProducts.map(p => {
                const stockStatus = p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.low_stock_threshold ? 'Low Stock' : 'In Stock';
                const stockClass = p.quantity === 0 ? 'badge-red' : p.quantity <= p.low_stock_threshold ? 'badge-yellow' : 'badge-green';
                return `<tr>
                  <td><div class="product-cell">
                    <div class="product-thumb">${icon('package')}</div>
                    <div>
                      <div class="product-name">${p.name}</div>
                      <div class="product-sku">${p.sku}</div>
                    </div>
                  </div></td>
                  <td><span class="badge badge-blue">${p.category}</span></td>
                  <td class="mono">$${p.price.toFixed(2)}</td>
                  <td class="mono">${p.quantity}</td>
                  <td><span class="badge ${stockClass}">${stockStatus}</span></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

// ── Inventory Page ──
let inventorySearch = '';
let inventoryCategory = '';
let inventoryStatus = '';

function renderInventory() {
  const products = AppState.demoProducts.filter(p => {
    const matchSearch = !inventorySearch || p.name.toLowerCase().includes(inventorySearch.toLowerCase()) || p.sku.toLowerCase().includes(inventorySearch.toLowerCase());
    const matchCat = !inventoryCategory || p.category === inventoryCategory;
    const matchStatus = !inventoryStatus ||
      (inventoryStatus === 'active' && p.status === 'active') ||
      (inventoryStatus === 'inactive' && p.status === 'inactive') ||
      (inventoryStatus === 'low' && p.quantity > 0 && p.quantity <= p.low_stock_threshold) ||
      (inventoryStatus === 'out' && p.quantity === 0);
    return matchSearch && matchCat && matchStatus;
  });

  const categories = [...new Set(AppState.demoProducts.map(p => p.category))];

  return `
    <main class="main-content">
      ${renderTopbar('Inventory', 'Products / Stock Management')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">All Products <span class="text-muted mono" style="font-size:0.8rem;margin-left:8px;">(${products.length})</span></div>
          <div class="section-actions">
            ${isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="openAddProductModal()">
              ${icon('plus')} Add Product
            </button>` : ''}
            <button class="btn btn-secondary btn-sm">${icon('download')} Export</button>
          </div>
        </div>
        <div class="filter-bar">
          <div class="search-input-wrap">
            ${icon('search')}
            <input class="search-input" placeholder="Search by name or SKU..." 
              value="${inventorySearch}"
              oninput="inventorySearch=this.value; updateInventoryTable()">
          </div>
          <select class="filter-select" onchange="inventoryCategory=this.value; updateInventoryTable()">
            <option value="">All Categories</option>
            ${categories.map(c => `<option value="${c}" ${inventoryCategory === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <select class="filter-select" onchange="inventoryStatus=this.value; updateInventoryTable()">
            <option value="">All Status</option>
            <option value="active" ${inventoryStatus === 'active' ? 'selected' : ''}>Active</option>
            <option value="inactive" ${inventoryStatus === 'inactive' ? 'selected' : ''}>Inactive</option>
            <option value="low" ${inventoryStatus === 'low' ? 'selected' : ''}>Low Stock</option>
            <option value="out" ${inventoryStatus === 'out' ? 'selected' : ''}>Out of Stock</option>
          </select>
        </div>
        <div id="inventory-table-wrap">
          ${renderInventoryTable(products)}
        </div>
      </div>
    </main>`;
}

function renderInventoryTable(products) {
  if (!products.length) return `
    <div class="table-wrap">
      <div class="empty-state">
        <div class="empty-icon">${icon('package')}</div>
        <h3>No products found</h3>
        <p>Try adjusting your filters or add a new product.</p>
        ${isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="openAddProductModal()">${icon('plus')} Add Product</button>` : ''}
      </div>
    </div>`;

  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th>Product</th>
          <th>Category</th>
          <th>Price</th>
          <th>Qty</th>
          <th>Threshold</th>
          <th>Supplier</th>
          <th>Status</th>
          <th style="text-align:right;">Actions</th>
        </tr></thead>
        <tbody>
          ${products.map(p => {
            const stockClass = p.quantity === 0 ? 'badge-red' : p.quantity <= p.low_stock_threshold ? 'badge-yellow' : 'badge-green';
            const stockLabel = p.quantity === 0 ? 'Out' : p.quantity <= p.low_stock_threshold ? 'Low' : 'OK';
            return `<tr>
              <td><div class="product-cell">
                <div class="product-thumb">${icon('package')}</div>
                <div>
                  <div class="product-name">${p.name}</div>
                  <div class="product-sku">${p.sku}</div>
                </div>
              </div></td>
              <td><span class="badge badge-blue">${p.category}</span></td>
              <td class="mono">$${p.price.toFixed(2)}</td>
              <td class="mono"><span class="badge ${stockClass}">${p.quantity}</span></td>
              <td class="mono text-muted">${p.low_stock_threshold}</td>
              <td>${p.supplier}</td>
              <td><span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-gray'}">${p.status === 'active' ? 'Active' : 'Inactive'}</span></td>
              <td style="text-align:right;">
                <div style="display:flex;gap:4px;justify-content:flex-end;">
                  ${isAdmin() ? `
                    <button class="btn btn-secondary btn-icon btn-sm" title="Edit" onclick="openEditProductModal('${p.id}')">${icon('edit')}</button>
                    <button class="btn btn-danger btn-icon btn-sm" title="Delete" onclick="deleteProduct('${p.id}')">${icon('trash')}</button>
                  ` : `
                    <button class="btn btn-secondary btn-icon btn-sm" title="View" onclick="viewProduct('${p.id}')">${icon('eye')}</button>
                  `}
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function updateInventoryTable() {
  const products = AppState.demoProducts.filter(p => {
    const matchSearch = !inventorySearch || p.name.toLowerCase().includes(inventorySearch.toLowerCase()) || p.sku.toLowerCase().includes(inventorySearch.toLowerCase());
    const matchCat = !inventoryCategory || p.category === inventoryCategory;
    const matchStatus = !inventoryStatus ||
      (inventoryStatus === 'active' && p.status === 'active') ||
      (inventoryStatus === 'inactive' && p.status === 'inactive') ||
      (inventoryStatus === 'low' && p.quantity > 0 && p.quantity <= p.low_stock_threshold) ||
      (inventoryStatus === 'out' && p.quantity === 0);
    return matchSearch && matchCat && matchStatus;
  });
  document.getElementById('inventory-table-wrap').innerHTML = renderInventoryTable(products);
}

function openAddProductModal() {
  const categories = [...new Set(AppState.demoProducts.map(p => p.category)), ...DemoData.categories].filter((v, i, a) => a.indexOf(v) === i);
  openModal('Add New Product', `
    <form onsubmit="saveProduct(event, null)" id="product-form">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Product Name</label>
          <div class="input-wrap"><span class="input-icon">${icon('tag')}</span>
          <input id="pf-name" type="text" class="form-input" placeholder="Product name" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">SKU</label>
          <div class="input-wrap"><span class="input-icon">${icon('hash')}</span>
          <input id="pf-sku" type="text" class="form-input" placeholder="e.g. KB-001" required></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Category</label>
          <div class="input-wrap"><span class="input-icon">${icon('categories')}</span>
          <select id="pf-category" class="form-select">
            ${categories.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select></div>
        </div>
        <div class="form-group">
          <label class="form-label">Supplier</label>
          <div class="input-wrap"><span class="input-icon">${icon('building')}</span>
          <select id="pf-supplier" class="form-select">
            ${AppState.demoSuppliers.map(s => `<option>${s.name}</option>`).join('')}
          </select></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Price ($)</label>
          <div class="input-wrap"><span class="input-icon">${icon('dollarSign')}</span>
          <input id="pf-price" type="number" min="0" step="0.01" class="form-input" placeholder="0.00" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">Quantity</label>
          <div class="input-wrap"><span class="input-icon">${icon('layers')}</span>
          <input id="pf-qty" type="number" min="0" class="form-input" placeholder="0" required></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Low Stock Threshold</label>
          <div class="input-wrap"><span class="input-icon">${icon('alertTriangle')}</span>
          <input id="pf-threshold" type="number" min="0" class="form-input" placeholder="10" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <div class="input-wrap"><span class="input-icon">${icon('checkCircle')}</span>
          <select id="pf-status" class="form-select">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select></div>
        </div>
      </div>
    </form>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="document.getElementById('product-form').requestSubmit()">${icon('plus')} Add Product</button>`
  );
}

function openEditProductModal(id) {
  const p = AppState.demoProducts.find(x => x.id === id);
  if (!p) return;
  const categories = [...new Set(AppState.demoProducts.map(x => x.category)), ...DemoData.categories].filter((v, i, a) => a.indexOf(v) === i);
  openModal('Edit Product', `
    <form onsubmit="saveProduct(event, '${id}')" id="product-form">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Product Name</label>
          <div class="input-wrap"><span class="input-icon">${icon('tag')}</span>
          <input id="pf-name" type="text" class="form-input" value="${p.name}" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">SKU</label>
          <div class="input-wrap"><span class="input-icon">${icon('hash')}</span>
          <input id="pf-sku" type="text" class="form-input" value="${p.sku}" required></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Category</label>
          <div class="input-wrap"><span class="input-icon">${icon('categories')}</span>
          <select id="pf-category" class="form-select">
            ${categories.map(c => `<option value="${c}" ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select></div>
        </div>
        <div class="form-group">
          <label class="form-label">Supplier</label>
          <div class="input-wrap"><span class="input-icon">${icon('building')}</span>
          <select id="pf-supplier" class="form-select">
            ${AppState.demoSuppliers.map(s => `<option ${p.supplier === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
          </select></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Price ($)</label>
          <div class="input-wrap"><span class="input-icon">${icon('dollarSign')}</span>
          <input id="pf-price" type="number" min="0" step="0.01" class="form-input" value="${p.price}" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">Quantity</label>
          <div class="input-wrap"><span class="input-icon">${icon('layers')}</span>
          <input id="pf-qty" type="number" min="0" class="form-input" value="${p.quantity}" required></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Low Stock Threshold</label>
          <div class="input-wrap"><span class="input-icon">${icon('alertTriangle')}</span>
          <input id="pf-threshold" type="number" min="0" class="form-input" value="${p.low_stock_threshold}" required></div>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <div class="input-wrap"><span class="input-icon">${icon('checkCircle')}</span>
          <select id="pf-status" class="form-select">
            <option value="active" ${p.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="inactive" ${p.status === 'inactive' ? 'selected' : ''}>Inactive</option>
          </select></div>
        </div>
      </div>
    </form>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-success" onclick="document.getElementById('product-form').requestSubmit()">${icon('edit')} Save Changes</button>`
  );
}

async function saveProduct(e, id) {
  e.preventDefault();
  const product = {
    name: document.getElementById('pf-name').value.trim(),
    sku: document.getElementById('pf-sku').value.trim(),
    category: document.getElementById('pf-category').value,
    supplier: document.getElementById('pf-supplier').value,
    price: parseFloat(document.getElementById('pf-price').value),
    quantity: parseInt(document.getElementById('pf-qty').value),
    low_stock_threshold: parseInt(document.getElementById('pf-threshold').value),
    status: document.getElementById('pf-status').value,
  };

  try {
    if (!IS_CONFIGURED) {
      if (id) {
        const idx = AppState.demoProducts.findIndex(p => p.id === id);
        AppState.demoProducts[idx] = { ...AppState.demoProducts[idx], ...product };
        showToast('Product updated successfully', 'success');
      } else {
        AppState.demoProducts.push({ id: AppState.nextId(), ...product, created_at: new Date().toISOString() });
        showToast('Product added successfully', 'success');
      }
    } else {
      if (id) await SupabaseDB.update('products', id, product);
      else await SupabaseDB.insert('products', product);
      showToast(id ? 'Product updated' : 'Product added', 'success');
    }
    closeModal();
    navigateTo('inventory');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function deleteProduct(id) {
  openModal('Confirm Delete', `<p style="color:var(--text-secondary)">Are you sure you want to delete this product? This action cannot be undone.</p>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-danger" onclick="confirmDelete('${id}')">${icon('trash')} Delete</button>`
  );
}

async function confirmDelete(id) {
  try {
    if (!IS_CONFIGURED) {
      AppState.demoProducts = AppState.demoProducts.filter(p => p.id !== id);
      showToast('Product deleted', 'success');
    } else {
      await SupabaseDB.delete('products', id);
      showToast('Product deleted', 'success');
    }
    closeModal();
    navigateTo('inventory');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function viewProduct(id) {
  const p = AppState.demoProducts.find(x => x.id === id);
  if (!p) return;
  openModal(`${p.name}`, `
    <div style="display:grid;gap:1rem;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
        <div><div class="form-label" style="margin-bottom:4px">SKU</div><div class="mono">${p.sku}</div></div>
        <div><div class="form-label" style="margin-bottom:4px">Category</div><span class="badge badge-blue">${p.category}</span></div>
        <div><div class="form-label" style="margin-bottom:4px">Price</div><div class="mono">$${p.price.toFixed(2)}</div></div>
        <div><div class="form-label" style="margin-bottom:4px">Quantity</div><div class="mono">${p.quantity}</div></div>
        <div><div class="form-label" style="margin-bottom:4px">Supplier</div><div>${p.supplier}</div></div>
        <div><div class="form-label" style="margin-bottom:4px">Status</div><span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-gray'}">${p.status}</span></div>
      </div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Close</button>`
  );
}

// ── Categories Page ──
function renderCategories() {
  const categoryCounts = {};
  AppState.demoProducts.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  });
  const categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  return `
    <main class="main-content">
      ${renderTopbar('Categories', 'Inventory / Categories')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">Product Categories</div>
          ${isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="addCategory()">${icon('plus')} Add Category</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Category</th>
              <th>Products</th>
              <th>Total Value</th>
              <th>Status</th>
            </tr></thead>
            <tbody>
              ${categories.map(([cat, count]) => {
                const value = AppState.demoProducts.filter(p => p.category === cat).reduce((s, p) => s + p.price * p.quantity, 0);
                return `<tr>
                  <td><div class="flex-center" style="gap:10px">
                    <div class="product-thumb">${icon('categories')}</div>
                    <strong>${cat}</strong>
                  </div></td>
                  <td><span class="badge badge-blue">${count} products</span></td>
                  <td class="mono">$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td><span class="badge badge-green">Active</span></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

function addCategory() {
  openModal('Add Category', `
    <div class="form-group">
      <label class="form-label">Category Name</label>
      <div class="input-wrap"><span class="input-icon">${icon('categories')}</span>
      <input id="cat-name" type="text" class="form-input" placeholder="e.g. Electronics"></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="confirmAddCategory()">${icon('plus')} Add</button>`
  );
}

function confirmAddCategory() {
  const name = document.getElementById('cat-name').value.trim();
  if (!name) return showToast('Please enter a category name', 'warning');
  if (!DemoData.categories.includes(name)) DemoData.categories.push(name);
  closeModal();
  showToast(`Category "${name}" added`, 'success');
  navigateTo('categories');
}

// ── Suppliers Page ──
function renderSuppliers() {
  return `
    <main class="main-content">
      ${renderTopbar('Suppliers', 'Inventory / Suppliers')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">Supplier Directory</div>
          ${isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="openAddSupplierModal()">${icon('plus')} Add Supplier</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Supplier</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Website</th>
              <th>Products</th>
              <th>Status</th>
              ${isAdmin() ? '<th style="text-align:right">Actions</th>' : ''}
            </tr></thead>
            <tbody>
              ${AppState.demoSuppliers.map(s => `<tr>
                <td><div class="flex-center" style="gap:10px">
                  <div class="product-thumb">${icon('building')}</div>
                  <strong>${s.name}</strong>
                </div></td>
                <td>${s.email}</td>
                <td class="mono">${s.phone}</td>
                <td><a href="https://${s.website}" target="_blank" style="color:var(--accent)">${s.website}</a></td>
                <td><span class="badge badge-blue">${s.products_count}</span></td>
                <td><span class="badge badge-green">${s.status}</span></td>
                ${isAdmin() ? `<td style="text-align:right"><div style="display:flex;gap:4px;justify-content:flex-end;">
                  <button class="btn btn-secondary btn-icon btn-sm" onclick="editSupplier('${s.id}')">${icon('edit')}</button>
                  <button class="btn btn-danger btn-icon btn-sm" onclick="deleteSupplier('${s.id}')">${icon('trash')}</button>
                </div></td>` : ''}
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

function openAddSupplierModal() {
  openModal('Add Supplier', `
    <div class="form-group">
      <label class="form-label">Company Name</label>
      <div class="input-wrap"><span class="input-icon">${icon('building')}</span>
      <input id="sf-name" type="text" class="form-input" placeholder="Supplier name" required></div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Email</label>
        <div class="input-wrap"><span class="input-icon">${icon('mail')}</span>
        <input id="sf-email" type="email" class="form-input" placeholder="sales@supplier.com"></div>
      </div>
      <div class="form-group">
        <label class="form-label">Phone</label>
        <div class="input-wrap"><span class="input-icon">${icon('phone')}</span>
        <input id="sf-phone" type="text" class="form-input" placeholder="+1-555-0000"></div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Website</label>
      <div class="input-wrap"><span class="input-icon">${icon('globe')}</span>
      <input id="sf-website" type="text" class="form-input" placeholder="supplier.com"></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="saveSupplier()">${icon('plus')} Add Supplier</button>`
  );
}

function saveSupplier() {
  const name = document.getElementById('sf-name').value.trim();
  if (!name) return showToast('Company name is required', 'warning');
  const s = {
    id: AppState.nextId(),
    name,
    email: document.getElementById('sf-email').value.trim(),
    phone: document.getElementById('sf-phone').value.trim(),
    website: document.getElementById('sf-website').value.trim(),
    products_count: 0,
    status: 'active',
  };
  AppState.demoSuppliers.push(s);
  closeModal();
  showToast('Supplier added', 'success');
  navigateTo('suppliers');
}

function editSupplier(id) {
  const s = AppState.demoSuppliers.find(x => x.id === id);
  if (!s) return;
  openModal('Edit Supplier', `
    <div class="form-group">
      <label class="form-label">Company Name</label>
      <div class="input-wrap"><span class="input-icon">${icon('building')}</span>
      <input id="sf-name" type="text" class="form-input" value="${s.name}" required></div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Email</label>
        <div class="input-wrap"><span class="input-icon">${icon('mail')}</span>
        <input id="sf-email" type="email" class="form-input" value="${s.email}"></div>
      </div>
      <div class="form-group">
        <label class="form-label">Phone</label>
        <div class="input-wrap"><span class="input-icon">${icon('phone')}</span>
        <input id="sf-phone" type="text" class="form-input" value="${s.phone}"></div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Website</label>
      <div class="input-wrap"><span class="input-icon">${icon('globe')}</span>
      <input id="sf-website" type="text" class="form-input" value="${s.website}"></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-success" onclick="updateSupplier('${id}')">${icon('edit')} Save</button>`
  );
}

function updateSupplier(id) {
  const idx = AppState.demoSuppliers.findIndex(x => x.id === id);
  AppState.demoSuppliers[idx] = {
    ...AppState.demoSuppliers[idx],
    name: document.getElementById('sf-name').value.trim(),
    email: document.getElementById('sf-email').value.trim(),
    phone: document.getElementById('sf-phone').value.trim(),
    website: document.getElementById('sf-website').value.trim(),
  };
  closeModal();
  showToast('Supplier updated', 'success');
  navigateTo('suppliers');
}

function deleteSupplier(id) {
  openModal('Confirm Delete', `<p style="color:var(--text-secondary)">Remove this supplier from the system?</p>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-danger" onclick="AppState.demoSuppliers=AppState.demoSuppliers.filter(x=>x.id!=='${id}');closeModal();showToast('Supplier removed','success');navigateTo('suppliers')">${icon('trash')} Delete</button>`
  );
}

// ── Orders Page ──
function renderOrders() {
  const statusClass = { delivered: 'badge-green', processing: 'badge-blue', pending: 'badge-yellow', shipped: 'badge-gray' };
  return `
    <main class="main-content">
      ${renderTopbar('Orders', 'Inventory / Purchase Orders')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">Purchase Orders</div>
          ${isAdmin() ? `<button class="btn btn-primary btn-sm" onclick="createOrder()">${icon('plus')} New Order</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Order ID</th>
              <th>Supplier</th>
              <th>Items</th>
              <th>Total</th>
              <th>Date</th>
              <th>Status</th>
              ${isAdmin() ? '<th style="text-align:right">Actions</th>' : ''}
            </tr></thead>
            <tbody>
              ${AppState.demoOrders.map(o => `<tr>
                <td><span class="mono" style="color:var(--accent)">${o.id}</span></td>
                <td>${o.supplier}</td>
                <td class="mono">${o.items}</td>
                <td class="mono">$${o.total.toFixed(2)}</td>
                <td>${o.created_at}</td>
                <td><span class="badge ${statusClass[o.status] || 'badge-gray'}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span></td>
                ${isAdmin() ? `<td style="text-align:right"><div style="display:flex;gap:4px;justify-content:flex-end;">
                  <button class="btn btn-secondary btn-icon btn-sm" onclick="viewOrder('${o.id}')">${icon('eye')}</button>
                </div></td>` : ''}
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

function createOrder() {
  openModal('New Purchase Order', `
    <div class="form-group">
      <label class="form-label">Supplier</label>
      <div class="input-wrap"><span class="input-icon">${icon('building')}</span>
      <select id="ord-supplier" class="form-select">
        ${AppState.demoSuppliers.map(s => `<option>${s.name}</option>`).join('')}
      </select></div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Items</label>
        <div class="input-wrap"><span class="input-icon">${icon('layers')}</span>
        <input id="ord-items" type="number" min="1" class="form-input" placeholder="1"></div>
      </div>
      <div class="form-group">
        <label class="form-label">Total ($)</label>
        <div class="input-wrap"><span class="input-icon">${icon('dollarSign')}</span>
        <input id="ord-total" type="number" min="0" step="0.01" class="form-input" placeholder="0.00"></div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Status</label>
      <div class="input-wrap"><span class="input-icon">${icon('checkCircle')}</span>
      <select id="ord-status" class="form-select">
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
      </select></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="saveOrder()">${icon('plus')} Create Order</button>`
  );
}

function saveOrder() {
  const o = {
    id: 'ORD-' + String(AppState.demoOrders.length + 1).padStart(3, '0'),
    supplier: document.getElementById('ord-supplier').value,
    items: parseInt(document.getElementById('ord-items').value) || 1,
    total: parseFloat(document.getElementById('ord-total').value) || 0,
    status: document.getElementById('ord-status').value,
    created_at: new Date().toISOString().split('T')[0],
  };
  AppState.demoOrders.push(o);
  closeModal();
  showToast('Order created', 'success');
  navigateTo('orders');
}

function viewOrder(id) {
  const o = AppState.demoOrders.find(x => x.id === id);
  if (!o) return;
  openModal(`Order ${o.id}`, `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
      <div><div class="form-label">Supplier</div>${o.supplier}</div>
      <div><div class="form-label">Date</div>${o.created_at}</div>
      <div><div class="form-label">Items</div><span class="mono">${o.items}</span></div>
      <div><div class="form-label">Total</div><span class="mono">$${o.total.toFixed(2)}</span></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Close</button>`
  );
}

// ── Reports Page ──
function renderReports() {
  const products = AppState.demoProducts;
  const byCategory = {};
  products.forEach(p => { byCategory[p.category] = (byCategory[p.category] || { count: 0, value: 0 }); byCategory[p.category].count++; byCategory[p.category].value += p.price * p.quantity; });

  const maxValue = Math.max(...Object.values(byCategory).map(v => v.value));

  return `
    <main class="main-content">
      ${renderTopbar('Reports', 'Analytics / Insights')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">Inventory Reports</div>
          <button class="btn btn-secondary btn-sm">${icon('download')} Export CSV</button>
        </div>
        <div class="stats-grid" style="margin-bottom:2rem">
          <div class="stat-card">
            <div class="stat-icon blue">${icon('layers')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${products.length}</div>
              <div class="stat-card-label">Total SKUs</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">${icon('dollarSign')}</div>
            <div class="stat-info">
              <div class="stat-card-value">$${products.reduce((s, p) => s + p.price * p.quantity, 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
              <div class="stat-card-label">Total Inventory Value</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon yellow">${icon('alertTriangle')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${products.filter(p => p.quantity <= p.low_stock_threshold).length}</div>
              <div class="stat-card-label">Items Need Attention</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon blue">${icon('categories')}</div>
            <div class="stat-info">
              <div class="stat-card-value">${Object.keys(byCategory).length}</div>
              <div class="stat-card-label">Categories</div>
            </div>
          </div>
        </div>

        <div class="section-header"><div class="section-title">Value by Category</div></div>
        <div class="table-wrap" style="padding:1.5rem;margin-bottom:1.5rem">
          ${Object.entries(byCategory).sort((a, b) => b[1].value - a[1].value).map(([cat, data]) => `
            <div style="margin-bottom:1.2rem">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.85rem">
                <span style="font-weight:600">${cat}</span>
                <span class="mono">$${data.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
              </div>
              <div style="height:8px;background:var(--bg-hover);border-radius:4px;overflow:hidden">
                <div style="height:100%;width:${(data.value/maxValue*100).toFixed(1)}%;background:var(--accent);border-radius:4px;transition:width 0.5s ease"></div>
              </div>
            </div>`).join('')}
        </div>

        <div class="section-header"><div class="section-title">Low Stock Alert</div></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Product</th><th>SKU</th><th>Current Qty</th><th>Threshold</th><th>Status</th></tr></thead>
            <tbody>
              ${products.filter(p => p.quantity <= p.low_stock_threshold).sort((a, b) => a.quantity - b.quantity).map(p => `
                <tr>
                  <td><div class="product-cell"><div class="product-thumb">${icon('package')}</div><strong>${p.name}</strong></div></td>
                  <td class="mono">${p.sku}</td>
                  <td><span class="badge ${p.quantity === 0 ? 'badge-red' : 'badge-yellow'} mono">${p.quantity}</span></td>
                  <td class="mono text-muted">${p.low_stock_threshold}</td>
                  <td><span class="badge ${p.quantity === 0 ? 'badge-red' : 'badge-yellow'}">${p.quantity === 0 ? 'Out of Stock' : 'Low Stock'}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

// ── Users Page (Admin Only) ──
function renderUsers() {
  return `
    <main class="main-content">
      ${renderTopbar('User Management', 'Administration / Users')}
      <div class="page-body">
        <div class="section-header">
          <div class="section-title">System Users</div>
          <button class="btn btn-primary btn-sm" onclick="navigateTo('register')">${icon('plus')} Add User</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th></tr></thead>
            <tbody>
              ${AppState.demoUsers.map(u => `<tr>
                <td><div class="flex-center" style="gap:10px">
                  <div class="user-avatar" style="width:32px;height:32px;font-size:0.7rem">${(u.full_name || u.email).split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}</div>
                  <strong>${u.full_name || '—'}</strong>
                </div></td>
                <td>${u.email}</td>
                <td><span class="badge ${u.role === 'admin' ? 'badge-blue' : 'badge-gray'}">${u.role === 'admin' ? icon('shield') + ' Admin' : 'User'}</span></td>
                <td>${new Date(u.created_at).toLocaleDateString()}</td>
                <td><span class="badge badge-green">Active</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </main>`;
}

// ── Settings Page ──
function renderSettings() {
  return `
    <main class="main-content">
      ${renderTopbar('Settings', 'Administration / Settings')}
      <div class="page-body">
        <div class="section-header"><div class="section-title">Account Settings</div></div>
        <div class="table-wrap" style="padding:1.5rem;max-width:540px;margin-bottom:1.5rem">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <div class="input-wrap"><span class="input-icon">${icon('user')}</span>
            <input type="text" class="form-input" value="${AppState.user?.full_name || ''}" placeholder="Your full name"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <div class="input-wrap"><span class="input-icon">${icon('mail')}</span>
            <input type="email" class="form-input" value="${AppState.user?.email || ''}" disabled style="opacity:0.6"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Role</label>
            <div class="input-wrap"><span class="input-icon">${icon('shield')}</span>
            <input type="text" class="form-input" value="${AppState.user?.role === 'admin' ? 'Administrator' : 'Standard User'}" disabled style="opacity:0.6"></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:0.5rem">
            <button class="btn btn-secondary" style="width:auto;margin-top:0" onclick="showToast('Profile saved','success')">${icon('checkCircle')} Save Changes</button>
            <button class="btn btn-danger btn-sm" onclick="handleLogout()">${icon('logout')} Sign Out</button>
          </div>
        </div>

        <div class="section-header"><div class="section-title">Database Connection</div></div>
        <div class="table-wrap" style="padding:1.5rem;max-width:540px">
          <div class="config-banner" style="margin-bottom:1rem">
            ${icon('info')}
            <div><strong>Configure Supabase</strong> — Edit <code>js/supabase.js</code> and replace <code>YOUR_SUPABASE_URL</code> and <code>YOUR_SUPABASE_ANON_KEY</code> with your project credentials from the Supabase dashboard.</div>
          </div>
          <div class="form-group">
            <label class="form-label">Supabase URL</label>
            <div class="input-wrap"><span class="input-icon">${icon('globe')}</span>
            <input type="text" class="form-input" value="${SUPABASE_CONFIG.url}" placeholder="https://xxxx.supabase.co"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Connection Status</label>
            <div style="margin-top:4px">
              <span class="badge ${IS_CONFIGURED ? 'badge-green' : 'badge-yellow'}">${IS_CONFIGURED ? icon('checkCircle') + ' Connected' : icon('alertTriangle') + ' Demo Mode'}</span>
            </div>
          </div>
        </div>
      </div>
    </main>`;
}

// ── Main Router ──
function render() {
  const root = document.getElementById('root');

  if (!isLoggedIn()) {
    if (AppState.currentPage === 'register') {
      root.innerHTML = renderRegister();
    } else {
      root.innerHTML = renderLogin();
    }
    return;
  }

  const pageRenderers = {
    dashboard: renderDashboard,
    inventory: renderInventory,
    categories: renderCategories,
    suppliers: renderSuppliers,
    orders: renderOrders,
    reports: renderReports,
    users: renderUsers,
    settings: renderSettings,
  };

  const pageContent = (pageRenderers[AppState.currentPage] || renderDashboard)();

  root.innerHTML = `
    <div class="app-layout">
      ${renderSidebar()}
      ${pageContent}
    </div>`;
}

// ── Init ──
window.addEventListener('DOMContentLoaded', () => {
  render();
});
