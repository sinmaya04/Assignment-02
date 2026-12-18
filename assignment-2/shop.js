// Shop page product catalog, filtering, sorting, and quick-view behavior.
(() => {
  'use strict';

  const products = [
    { id: 'amber-bud-vase', name: 'Amber bud vase', price: 48, category: 'vases', rating: 4.9, badge: 'Studio pick', description: 'A hand-glazed little vessel for one favourite stem.', size: '14 cm', material: 'Glazed stoneware', kind: 'vase', tone: 'amber' },
    { id: 'peach-flower-vase', name: 'Peach flower vase', price: 62, category: 'vases', rating: 4.8, badge: 'Bestseller', description: 'Soft peach clay with a gently rounded, sculptural shape.', size: '20 cm', material: 'Peach stoneware', kind: 'vase', tone: 'peach' },
    { id: 'mineral-pitcher', name: 'Mineral pitcher', price: 78, category: 'vases', rating: 4.9, badge: 'Small batch', description: 'A generous pitcher finished in our mineral white glaze.', size: '24 cm', material: 'Glazed stoneware', kind: 'vase', tone: 'white' },
    { id: 'citrus-stem-vase', name: 'Citrus stem vase', price: 56, category: 'vases', rating: 4.7, badge: 'New', description: 'A bright citrus glaze that makes even a single stem glow.', size: '18 cm', material: 'Glazed stoneware', kind: 'vase', tone: 'citrus' },
    { id: 'citrus-bowl', name: 'Citrus bowl', price: 32, category: 'tableware', rating: 4.8, badge: 'Handmade', description: 'A low, generous bowl for fruit, bread or a slow breakfast.', size: '22 cm', material: 'White stoneware', kind: 'bowl', tone: 'white' },
    { id: 'everyday-cup', name: 'Everyday cup', price: 24, category: 'tableware', rating: 4.6, badge: 'Pair well', description: 'A comfortable, tactile cup for your everyday cup of tea.', size: '250 ml', material: 'Stoneware', kind: 'cup', tone: 'peach' },
    { id: 'trinket-dish', name: 'Trinket dish', price: 28, category: 'tableware', rating: 4.8, badge: 'Little things', description: 'A small catch-all dish for rings, keys and other keepsakes.', size: '12 cm', material: 'Chalk-glazed ceramic', kind: 'dish', tone: 'white' },
    { id: 'dried-citrus-bundle', name: 'Dried citrus bundle', price: 36, category: 'botanicals', rating: 4.9, badge: 'Seasonal', description: 'Naturally dried citrus slices, bundled for a sunny shelf.', size: '8 slices', material: 'Dried orange', kind: 'plant', tone: 'citrus' },
    { id: 'olive-stems', name: 'Olive stems', price: 42, category: 'botanicals', rating: 4.7, badge: 'Long lasting', description: 'Air-dried olive branches with soft, muted green leaves.', size: '45 cm', material: 'Dried olive', kind: 'plant', tone: 'white' },
    { id: 'morning-set', name: 'Morning set', price: 96, category: 'rituals', rating: 5.0, badge: 'Gift set', description: 'A candle, a little citrus and a dish for an unhurried start.', size: '3 pieces', material: 'Ceramic, soy wax & citrus', kind: 'set', tone: 'citrus' },
    { id: 'slow-candle', name: 'Slow candle', price: 34, category: 'rituals', rating: 4.8, badge: 'Small batch', description: 'A gentle citrus and cedar scent poured in a ceramic cup.', size: '180 g', material: 'Soy wax & stoneware', kind: 'candle', tone: 'peach' },
    { id: 'glaze-sampler', name: 'Glaze sampler', price: 54, category: 'rituals', rating: 4.7, badge: 'Studio made', description: 'Four small glaze test tiles in our warm seasonal palette.', size: '4 pieces', material: 'Glazed stoneware', kind: 'dish', tone: 'amber' }
  ];

  const grid = document.querySelector('[data-product-grid]');
  if (!grid) return;
  const categoryLabels = { vases: 'Vases', tableware: 'Tableware', botanicals: 'Botanicals', rituals: 'Rituals' };
  const wishlistKey = 'citra-wishlist-v1';
  const state = { category: 'all', search: '', sort: 'featured', maxPrice: 120, wishlistOnly: false };
  let wishlist = [];
  let quickProduct = null;
  let quickQuantity = 1;
  try {
    const saved = JSON.parse(localStorage.getItem(wishlistKey) || '[]');
    if (Array.isArray(saved)) wishlist = saved.filter(id => products.some(product => product.id === id));
  } catch { wishlist = []; }

  function saveWishlist() {
    try { localStorage.setItem(wishlistKey, JSON.stringify(wishlist)); }
    catch { window.Citra?.showToast('Your browser could not save the wishlist.', true); }
    renderProducts();
  }

  function categoryCounts() {
    document.querySelectorAll('[data-category-count]').forEach(node => {
      const key = node.dataset.categoryCount;
      node.textContent = String(key === 'all' ? products.length : products.filter(product => product.category === key).length);
    });
  }

  function getFiltered() {
    let result = products.filter(product => {
      const matchesCategory = state.category === 'all' || product.category === state.category;
      const matchesText = `${product.name} ${product.category} ${product.description} ${product.badge}`.toLowerCase().includes(state.search.trim().toLowerCase());
      return matchesCategory && matchesText && product.price <= state.maxPrice && (!state.wishlistOnly || wishlist.includes(product.id));
    });
    if (state.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (state.sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    if (state.sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function highlightText(value) {
    const safe = escapeHtml(value);
    if (!state.search.trim()) return safe;
    const query = state.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${query})`, 'ig'), '<mark>$1</mark>');
  }

  function renderProducts() {
    const items = getFiltered();
    grid.replaceChildren();
    items.forEach(product => {
      const card = document.createElement('article');
      card.className = 'product-card-shop';
      card.innerHTML = `<div class="product-art-shop" data-kind="${product.kind}" data-tone="${product.tone}" role="img" aria-label="${product.name}"><span class="product-shape"></span><span class="product-badge">${product.badge}</span><button class="wishlist-button product-wishlist${wishlist.includes(product.id) ? ' is-saved' : ''}" type="button" data-wishlist="${product.id}" aria-label="${wishlist.includes(product.id) ? 'Remove from' : 'Add to'} wishlist" aria-pressed="${wishlist.includes(product.id)}">${wishlist.includes(product.id) ? '♥' : '♡'}</button></div><div class="product-info"><div class="product-info-top"><span>${categoryLabels[product.category]}</span><span class="rating">★ ${product.rating.toFixed(1)}</span></div><h2>${highlightText(product.name)}</h2><p>${highlightText(product.description)}</p><div class="product-card-actions"><strong class="product-price">$${product.price}</strong><button class="soft-button" type="button" data-view-product="${product.id}">View</button><button class="primary-button" type="button" data-add-product="${product.id}">Add</button></div></div>`;
      grid.append(card);
    });
    const count = document.querySelector('[data-result-count]');
    if (count) count.textContent = String(items.length);
    document.querySelector('[data-empty-state]')?.toggleAttribute('hidden', items.length > 0);
    document.querySelectorAll('[data-category]').forEach(button => button.classList.toggle('is-active', button.dataset.category === state.category));
    document.querySelectorAll('[data-wishlist]').forEach(button => {
      button.classList.toggle('is-saved', wishlist.includes(button.dataset.wishlist));
      button.setAttribute('aria-pressed', String(wishlist.includes(button.dataset.wishlist)));
    });
  }

  function toggleWishlist(id) {
    wishlist = wishlist.includes(id) ? wishlist.filter(saved => saved !== id) : [...wishlist, id];
    saveWishlist();
    const product = products.find(entry => entry.id === id);
    window.Citra?.showToast(wishlist.includes(id) ? `${product.name} saved to your wishlist.` : `${product.name} removed from your wishlist.`);
    updateQuickWishlist();
  }

  function updateQuickWishlist() {
    const button = document.querySelector('[data-quick-wishlist]');
    if (!button || !quickProduct) return;
    const saved = wishlist.includes(quickProduct.id);
    button.classList.toggle('is-saved', saved);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', saved ? 'Remove from wishlist' : 'Add to wishlist');
    button.textContent = saved ? '♥' : '♡';
  }

  function updateQuickQuantity() {
    document.querySelector('[data-quick-quantity]').textContent = String(quickQuantity);
    document.querySelector('[data-quick-total]').textContent = `$${(quickProduct.price * quickQuantity).toFixed(2)}`;
  }

  function closeQuick() {
    const modal = document.querySelector('[data-quick-modal]');
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
    document.querySelector('[data-quick-backdrop]')?.classList.remove('is-open');
    document.body.classList.remove('backdrop-lock');
  }

  function openQuick(product) {
    quickProduct = product;
    quickQuantity = 1;
    const modal = document.querySelector('[data-quick-modal]');
    const art = document.querySelector('[data-quick-art]');
    modal.querySelector('[data-quick-category]').textContent = categoryLabels[product.category];
    modal.querySelector('[data-quick-rating]').textContent = `★ ${product.rating.toFixed(1)}`;
    modal.querySelector('[data-quick-title]').textContent = product.name;
    modal.querySelector('[data-quick-price]').textContent = `$${product.price}`;
    modal.querySelector('[data-quick-description]').textContent = product.description;
    modal.querySelector('[data-quick-size]').textContent = product.size;
    modal.querySelector('[data-quick-material]').textContent = product.material;
    art.dataset.kind = product.kind;
    art.dataset.tone = product.tone;
    art.setAttribute('aria-label', `${product.name} product image`);
    modal.dataset.productId = product.id;
    updateQuickWishlist();
    updateQuickQuantity();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.querySelector('[data-quick-backdrop]')?.classList.add('is-open');
    document.body.classList.add('backdrop-lock');
    modal.querySelector('[data-quick-close]')?.focus();
  }

  document.addEventListener('click', event => {
    const category = event.target.closest('[data-category]');
    if (category) { state.category = category.dataset.category; renderProducts(); }
    const wish = event.target.closest('[data-wishlist]');
    if (wish) toggleWishlist(wish.dataset.wishlist);
    const view = event.target.closest('[data-view-product]');
    if (view) {
      const product = products.find(entry => entry.id === view.dataset.viewProduct);
      if (product) openQuick(product);
    }
    const qty = event.target.closest('[data-quick-qty]');
    if (qty && quickProduct) { quickQuantity = Math.max(1, quickQuantity + Number(qty.dataset.quickQty)); updateQuickQuantity(); }
    if (event.target.closest('[data-quick-close], [data-quick-backdrop]')) closeQuick();
    if (event.target.closest('[data-quick-add]') && quickProduct) {
      window.Citra?.addToBag(quickProduct.id, quickQuantity);
      closeQuick();
    }
    if (event.target.closest('[data-quick-wishlist]') && quickProduct) toggleWishlist(quickProduct.id);
    if (event.target.closest('[data-clear-filters]')) {
      state.category = 'all'; state.search = ''; state.sort = 'featured'; state.maxPrice = 120; state.wishlistOnly = false;
      document.querySelector('[data-search]').value = '';
      document.querySelector('[data-sort]').value = 'featured';
      document.querySelector('[data-max-price]').value = '120';
      document.querySelector('[data-wishlist-only]').checked = false;
      document.querySelector('[data-price-value]').textContent = '$120';
      const params = new URLSearchParams(window.location.search); params.delete('cat'); params.delete('product');
      history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`);
      renderProducts();
    }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeQuick(); });
  document.querySelector('[data-search]').addEventListener('input', event => { state.search = event.target.value; renderProducts(); });
  document.querySelector('[data-sort]').addEventListener('change', event => { state.sort = event.target.value; renderProducts(); });
  document.querySelector('[data-max-price]').addEventListener('input', event => {
    state.maxPrice = Number(event.target.value);
    document.querySelector('[data-price-value]').textContent = `$${state.maxPrice}`;
    renderProducts();
  });
  document.querySelector('[data-wishlist-only]').addEventListener('change', event => { state.wishlistOnly = event.target.checked; renderProducts(); });
  window.addEventListener('storage', event => {
    if (event.key === wishlistKey) {
      try { wishlist = JSON.parse(event.newValue || '[]'); } catch { wishlist = []; }
      renderProducts(); updateQuickWishlist();
    }
  });

  categoryCounts();
  const params = new URLSearchParams(window.location.search);
  if (categoryLabels[params.get('cat')]) state.category = params.get('cat');
  renderProducts();
  if (params.has('product')) {
    const product = products.find(entry => entry.id === params.get('product'));
    if (product) openQuick(product);
  }
})();
