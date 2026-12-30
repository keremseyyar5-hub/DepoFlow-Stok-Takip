(function () {
  'use strict';
  const STORAGE_KEY = 'depoflow_v1';
  const $ = (id) => document.getElementById(id);
  const today = new Date();
  $('todayLabel').textContent = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(today);

  const initialProducts = [
    { id: 'p1001', name: 'Kablosuz Mouse', code: 'ELK-001', category: 'Elektronik', stock: 24, minimum: 8, price: 349.90, supplier: 'Tekno Tedarik' },
    { id: 'p1002', name: 'Mekanik Klavye', code: 'ELK-002', category: 'Elektronik', stock: 6, minimum: 8, price: 1249.00, supplier: 'Tekno Tedarik' },
    { id: 'p1003', name: 'A4 Fotokopi Kağıdı', code: 'OFS-001', category: 'Ofis', stock: 42, minimum: 10, price: 189.50, supplier: 'Ofis Dünyası' },
    { id: 'p1004', name: 'USB-C Kablo', code: 'AKS-001', category: 'Aksesuar', stock: 0, minimum: 5, price: 119.90, supplier: 'Mobil Market' },
    { id: 'p1005', name: 'Masa Lambası', code: 'OFS-002', category: 'Ofis', stock: 13, minimum: 4, price: 579.00, supplier: 'Aydınlatma A.Ş.' }
  ];
  const initialMovements = [
    { id: 'm1', productId: 'p1001', productName: 'Kablosuz Mouse', type: 'new', quantity: 24, date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), note: 'İlk ürün kaydı' },
    { id: 'm2', productId: 'p1002', productName: 'Mekanik Klavye', type: 'new', quantity: 10, date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), note: 'İlk ürün kaydı' },
    { id: 'm3', productId: 'p1003', productName: 'A4 Fotokopi Kağıdı', type: 'new', quantity: 42, date: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), note: 'İlk ürün kaydı' },
    { id: 'm4', productId: 'p1004', productName: 'USB-C Kablo', type: 'new', quantity: 0, date: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(), note: 'İlk ürün kaydı' },
    { id: 'm5', productId: 'p1005', productName: 'Masa Lambası', type: 'new', quantity: 13, date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), note: 'İlk ürün kaydı' },
    { id: 'm6', productId: 'p1002', productName: 'Mekanik Klavye', type: 'out', quantity: 4, date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), note: 'Satış işlemi' }
  ];
  let state = loadState();
  let activeView = 'dashboard';
  let toastTimer;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.products) && Array.isArray(parsed.movements)) return parsed;
      }
    } catch (error) { console.warn('Kayıtlı veriler okunamadı:', error); }
    return { products: initialProducts, movements: initialMovements };
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { toast('Veriler tarayıcıya kaydedilemedi.', 'error'); }
  }
  const money = (amount) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 }).format(Number(amount) || 0);
  const number = (value) => new Intl.NumberFormat('tr-TR').format(Number(value) || 0);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const statusOf = (product) => product.stock <= 0 ? 'out' : product.stock <= product.minimum ? 'low' : 'normal';
  const statusLabel = (status) => ({ normal: 'Normal', low: 'Kritik seviye', out: 'Stokta yok' }[status]);
  const dateText = (value) => new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
  const relativeTime = (value) => {
    const diff = Math.max(0, Date.now() - new Date(value).getTime());
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Az önce';
    if (mins < 60) return `${mins} dk. önce`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} sa. önce`;
    const days = Math.floor(hours / 24);
    return `${days} gün önce`;
  };
  function toast(message, type = 'success') {
    const region = $('toastRegion');
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.remove(), 3200);
  }
  function render() {
    renderStats(); renderOverview(); renderProducts(); renderMovements(); renderCategoryFilter();
    $('navProductCount').textContent = state.products.length;
  }
  function renderStats() {
    const products = state.products;
    $('statProducts').textContent = number(products.length);
    $('statUnits').textContent = number(products.reduce((sum, p) => sum + Number(p.stock || 0), 0));
    $('statValue').textContent = money(products.reduce((sum, p) => sum + Number(p.stock || 0) * Number(p.price || 0), 0));
    $('statLow').textContent = number(products.filter(p => statusOf(p) !== 'normal').length);
  }
  function productCell(product) {
    const initial = escapeHtml((product.name || '?').trim().charAt(0).toLocaleUpperCase('tr-TR'));
    return `<div class="overview-product"><div class="product-avatar">${initial}</div><div><div class="product-name">${escapeHtml(product.name)}</div><div class="product-code">${escapeHtml(product.code || 'Kod yok')}</div></div></div>`;
  }
  function renderOverview() {
    const body = $('overviewTableBody');
    const products = [...state.products].sort((a, b) => ({ out: 0, low: 1, normal: 2 }[statusOf(a)] - { out: 0, low: 1, normal: 2 }[statusOf(b)])).slice(0, 5);
    body.innerHTML = products.map(p => `<tr><td>${productCell(p)}</td><td>${escapeHtml(p.category)}</td><td><span class="stock-strong">${number(p.stock)}</span> <span class="stock-unit">adet</span></td><td>${money(p.price)}</td><td><span class="badge ${statusOf(p)}">${statusLabel(statusOf(p))}</span></td></tr>`).join('');
    $('overviewEmpty').classList.toggle('hidden', products.length > 0);
    const activity = [...state.movements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    $('recentActivity').innerHTML = activity.map(m => {
      const kind = m.type === 'in' ? 'Giriş yapıldı' : m.type === 'out' ? 'Çıkış yapıldı' : 'Ürün kaydedildi';
      const symbol = m.type === 'in' ? '+' : m.type === 'out' ? '−' : '✓';
      const amount = m.type === 'new' ? `${number(m.quantity)} adet başlangıç stoğu` : `${number(m.quantity)} adet ${m.type === 'in' ? 'eklendi' : 'çıkarıldı'}`;
      return `<div class="activity-item"><div class="activity-symbol ${m.type}">${symbol}</div><div class="activity-copy"><strong>${escapeHtml(m.productName)} · ${kind}</strong><p>${amount}</p></div><span class="activity-time">${relativeTime(m.date)}</span></div>`;
    }).join('');
    $('activityEmpty').classList.toggle('hidden', activity.length > 0);
  }
  function renderCategoryFilter() {
    const select = $('categoryFilter');
    const selected = select.value || 'all';
    const categories = [...new Set(state.products.map(p => p.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
    select.innerHTML = '<option value="all">Tüm kategoriler</option>' + categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    select.value = categories.includes(selected) ? selected : 'all';
  }
  function renderProducts() {
    const query = $('productSearch').value.trim().toLocaleLowerCase('tr-TR');
    const category = $('categoryFilter').value;
    const status = $('statusFilter').value;
    const products = state.products.filter(p => {
      const matchesText = !query || `${p.name} ${p.code} ${p.category} ${p.supplier || ''}`.toLocaleLowerCase('tr-TR').includes(query);
      return matchesText && (category === 'all' || p.category === category) && (status === 'all' || statusOf(p) === status);
    }).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    $('productsTableBody').innerHTML = products.map(p => `<tr><td>${productCell(p)}</td><td>${escapeHtml(p.category)}</td><td><span class="stock-strong">${number(p.stock)}</span> <span class="stock-unit">adet</span></td><td>${number(p.minimum)} adet</td><td>${money(p.price)}</td><td><span class="badge ${statusOf(p)}">${statusLabel(statusOf(p))}</span></td><td><div class="row-actions"><button class="row-action" data-action="in" data-id="${escapeHtml(p.id)}" title="Stok girişi" aria-label="Stok girişi">＋</button><button class="row-action" data-action="out" data-id="${escapeHtml(p.id)}" title="Stok çıkışı" aria-label="Stok çıkışı">−</button><button class="row-action" data-action="edit" data-id="${escapeHtml(p.id)}" title="Düzenle" aria-label="Düzenle">✎</button><button class="row-action delete" data-action="delete" data-id="${escapeHtml(p.id)}" title="Sil" aria-label="Sil">⌫</button></div></td></tr>`).join('');
    $('productResultCount').textContent = `${products.length} ürün gösteriliyor`;
    $('productsEmpty').classList.toggle('hidden', products.length > 0);
    document.querySelector('.products-table').classList.toggle('hidden', products.length === 0);
  }
  function renderMovements() {
    const query = $('movementSearch').value.trim().toLocaleLowerCase('tr-TR');
    const type = $('movementTypeFilter').value;
    const movements = [...state.movements].filter(m => (!query || `${m.productName} ${m.note || ''}`.toLocaleLowerCase('tr-TR').includes(query)) && (type === 'all' || m.type === type)).sort((a, b) => new Date(b.date) - new Date(a.date));
    $('movementsTableBody').innerHTML = movements.map(m => {
      const labels = { in: 'Stok girişi', out: 'Stok çıkışı', new: 'İlk kayıt' };
      const sign = m.type === 'in' ? '+' : m.type === 'out' ? '−' : '';
      return `<tr><td><span class="activity-symbol ${m.type}" style="display:inline-grid;vertical-align:middle;margin-right:7px;width:24px;height:24px">${sign || '✓'}</span><span style="font-size:10px;color:#718097">${escapeHtml(m.id.toUpperCase())}</span></td><td><strong style="color:#3c4a60;font-size:10px">${escapeHtml(m.productName)}</strong></td><td>${labels[m.type]}</td><td><strong style="color:${m.type === 'out' ? '#d58a32' : '#159b72'}">${sign}${number(m.quantity)}</strong> adet</td><td>${dateText(m.date)}</td><td>${escapeHtml(m.note || '—')}</td></tr>`;
    }).join('');
    $('movementResultCount').textContent = `${movements.length} hareket`;
    $('movementsEmpty').classList.toggle('hidden', movements.length > 0);
    $('movementsTableBody').closest('table').classList.toggle('hidden', movements.length === 0);
  }
  function showView(view) {
    activeView = view;
    document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === `${view}View`));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    $('breadcrumbCurrent').textContent = ({ dashboard: 'Genel Bakış', products: 'Ürünler', movements: 'Stok Hareketleri' })[view];
    $('sidebar').classList.remove('open');
    if (view === 'products') renderProducts();
    if (view === 'movements') renderMovements();
  }
  function openModal(id) { $(id).classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
  function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(el => el.classList.add('hidden')); document.body.style.overflow = ''; }
  function openProductModal(product = null) {
    $('productForm').reset(); $('editProductId').value = product?.id || '';
    $('productModalTitle').textContent = product ? 'Ürünü düzenle' : 'Yeni ürün ekle';
    $('productName').value = product?.name || '';
    $('productCode').value = product?.code || '';
    $('productCategory').value = product?.category || '';
    $('productStock').value = product ? product.stock : '';
    $('productMinimum').value = product ? product.minimum : 5;
    $('productPrice').value = product ? product.price : '';
    $('productSupplier').value = product?.supplier || '';
    openModal('productModal');
    window.setTimeout(() => $('productName').focus(), 50);
  }
  function openMovementModal(product, type) {
    $('movementForm').reset(); $('movementProductId').value = product.id;
    $('selectedProductInfo').textContent = `${product.name} · Mevcut stok: ${number(product.stock)} adet`;
    document.querySelector(`input[name="movementType"][value="${type}"]`).checked = true;
    $('movementQuantity').max = type === 'out' ? Math.max(1, product.stock) : 1000000;
    openModal('movementModal'); window.setTimeout(() => $('movementQuantity').focus(), 50);
  }
  function makeId(prefix) { return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`; }

  $('productForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const id = $('editProductId').value;
    const name = $('productName').value.trim();
    const code = $('productCode').value.trim();
    const category = $('productCategory').value.trim();
    const stock = Number($('productStock').value);
    const minimum = Number($('productMinimum').value);
    const price = Number($('productPrice').value);
    const supplier = $('productSupplier').value.trim();
    if (!name || !category || !Number.isInteger(stock) || stock < 0 || !Number.isInteger(minimum) || minimum < 0 || !Number.isFinite(price) || price < 0) { toast('Lütfen zorunlu alanları doğru doldur.', 'error'); return; }
    if (code && state.products.some(p => p.code.toLocaleLowerCase('tr-TR') === code.toLocaleLowerCase('tr-TR') && p.id !== id)) { toast('Bu ürün kodu zaten kullanılıyor.', 'error'); $('productCode').focus(); return; }
    if (id) {
      const product = state.products.find(p => p.id === id);
      if (!product) return;
      const oldStock = product.stock;
      Object.assign(product, { name, code, category, stock, minimum, price, supplier });
      if (stock !== oldStock) state.movements.push({ id: makeId('m'), productId: id, productName: name, type: stock > oldStock ? 'in' : 'out', quantity: Math.abs(stock - oldStock), date: new Date().toISOString(), note: 'Ürün düzenleme sırasında stok güncellendi' });
      toast('Ürün bilgileri güncellendi.');
    } else {
      const newProduct = { id: makeId('p'), name, code, category, stock, minimum, price, supplier };
      state.products.push(newProduct);
      state.movements.push({ id: makeId('m'), productId: newProduct.id, productName: name, type: 'new', quantity: stock, date: new Date().toISOString(), note: 'İlk ürün kaydı' });
      toast('Yeni ürün başarıyla eklendi.');
    }
    saveState(); closeModals(); render();
  });

  $('movementForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const product = state.products.find(p => p.id === $('movementProductId').value);
    const quantity = Number($('movementQuantity').value);
    const type = document.querySelector('input[name="movementType"]:checked').value;
    const note = $('movementNote').value.trim();
    if (!product || !Number.isInteger(quantity) || quantity < 1) { toast('Geçerli bir miktar gir.', 'error'); return; }
    if (type === 'out' && quantity > product.stock) { toast(`Yetersiz stok. Mevcut miktar: ${product.stock}`, 'error'); return; }
    product.stock += type === 'in' ? quantity : -quantity;
    state.movements.push({ id: makeId('m'), productId: product.id, productName: product.name, type, quantity, date: new Date().toISOString(), note: note || (type === 'in' ? 'Stok girişi' : 'Stok çıkışı') });
    saveState(); closeModals(); render(); toast(type === 'in' ? 'Stok girişi kaydedildi.' : 'Stok çıkışı kaydedildi.');
  });

  function exportCsv(filename, rows) {
    const csv = '\ufeff' + rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    toast('CSV dosyası indirildi.');
  }
  $('exportProductsBtn').addEventListener('click', () => exportCsv('depoflow-urunler.csv', [['Ürün adı', 'Ürün kodu', 'Kategori', 'Stok', 'Minimum stok', 'Birim fiyat (TL)', 'Tedarikçi', 'Durum'], ...state.products.map(p => [p.name, p.code, p.category, p.stock, p.minimum, p.price, p.supplier, statusLabel(statusOf(p))])]));
  $('exportMovementsBtn').addEventListener('click', () => exportCsv('depoflow-stok-hareketleri.csv', [['İşlem no', 'Ürün', 'İşlem türü', 'Miktar', 'Tarih', 'Açıklama'], ...state.movements.map(m => [m.id, m.productName, ({ in: 'Stok girişi', out: 'Stok çıkışı', new: 'İlk kayıt' })[m.type], m.quantity, dateText(m.date), m.note])]));

  document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showView(button.dataset.go)));
  document.querySelectorAll('[data-open-add]').forEach(button => button.addEventListener('click', () => openProductModal()));
  $('quickAddBtn').addEventListener('click', () => openProductModal());
  $('addProductBtn').addEventListener('click', () => openProductModal());
  document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeModals));
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModals(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });
  $('mobileMenu').addEventListener('click', () => $('sidebar').classList.toggle('open'));
  ['productSearch', 'categoryFilter', 'statusFilter'].forEach(id => $(id).addEventListener(id === 'productSearch' ? 'input' : 'change', renderProducts));
  ['movementSearch', 'movementTypeFilter'].forEach(id => $(id).addEventListener(id === 'movementSearch' ? 'input' : 'change', renderMovements));
  $('clearFiltersBtn').addEventListener('click', () => { $('productSearch').value = ''; $('categoryFilter').value = 'all'; $('statusFilter').value = 'all'; renderProducts(); });
  $('productsTableBody').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]'); if (!button) return;
    const product = state.products.find(p => p.id === button.dataset.id); if (!product) return;
    const action = button.dataset.action;
    if (action === 'edit') openProductModal(product);
    if (action === 'in' || action === 'out') openMovementModal(product, action);
    if (action === 'delete') {
      if (!window.confirm(`“${product.name}” ürününü silmek istediğine emin misin? İlgili eski hareket kayıtları korunur.`)) return;
      state.products = state.products.filter(p => p.id !== product.id); saveState(); render(); toast('Ürün envanterden silindi.');
    }
  });
  document.querySelectorAll('input[name="movementType"]').forEach(radio => radio.addEventListener('change', () => {
    const product = state.products.find(p => p.id === $('movementProductId').value);
    if (!product) return;
    const type = document.querySelector('input[name="movementType"]:checked').value;
    $('movementQuantity').max = type === 'out' ? Math.max(1, product.stock) : 1000000;
  }));

  render();
})();
