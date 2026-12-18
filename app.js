// Shared site behavior: bag state, navigation, toasts, and page utilities.
(() => {
  'use strict';

  const BAG_KEY = 'citra-bag-v1';
  const catalog = {
    'amber-bud-vase': { name: 'Amber bud vase', price: 48, finish: 'Amber glaze' },
    'peach-column-vase': { name: 'Peach column vase', price: 42, finish: 'Peach clay' },
    'chalk-moon-vase': { name: 'Chalk moon vase', price: 64, finish: 'Mineral glaze' },
    'mineral-pitcher': { name: 'Mineral pitcher', price: 78, finish: 'Mineral glaze' },
    'citrus-stem-vase': { name: 'Citrus stem vase', price: 56, finish: 'Citrus glaze' },
    'citrus-bowl': { name: 'Citrus fruit bowl', price: 56, finish: 'Mineral white' },
    'morning-cup': { name: 'Morning cup', price: 18, finish: 'Stoneware' },
    'trinket-dish': { name: 'Trinket dish', price: 14, finish: 'Chalk glaze' },
    'golden-hour-candle': { name: 'Golden hour candle', price: 24, finish: 'Neroli and amber' },
    'orange-peel-tin': { name: 'Orange peel tin', price: 16, finish: 'Citrus soy candle' },
    'dried-pampas-bundle': { name: 'Dried pampas bundle', price: 22, finish: 'Dried botanicals' },
    'olive-stems': { name: 'Olive stem bunch', price: 28, finish: 'Dried botanicals' },
    'dried-citrus-garland': { name: 'Dried citrus garland', price: 19, finish: 'Dried orange' },
    'morning-set': { name: 'Morning set', price: 96, finish: 'Candle, oranges & slice' },
    'slow-candle': { name: 'Slow candle', price: 34, finish: 'Citrus & cedar' },
    'glaze-sampler': { name: 'Glaze sampler', price: 54, finish: 'Four studio glazes' }
  };
  const readBag = () => {
    try {
      const value = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
      return Array.isArray(value) ? value.filter(item => catalog[item.id] && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    } catch {
      return [];
    }
  };
  let bag = readBag();
  const money = value => `$${value.toFixed(2)}`;

  function persistBag() {
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch { showToast('Your browser could not save the bag.', true); }
    renderBag();
    window.dispatchEvent(new CustomEvent('citra:bag-updated', { detail: { items: bag } }));
  }

  function showToast(message, isError = false) {
    const region = document.querySelector('.toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = `toast${isError ? ' is-error' : ''}`;
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }

  function addToBag(id, quantity = 1) {
    const product = catalog[id];
    if (!product) return;
    const current = bag.find(item => item.id === id);
    if (current) current.quantity += quantity;
    else bag.push({ id, quantity, finish: product.finish });
    persistBag();
    showToast(`${product.name} added to your bag.`);
  }

  function setQuantity(id, quantity) {
    const item = bag.find(entry => entry.id === id);
    if (!item) return;
    const name = catalog[id].name;
    if (quantity < 1) {
      bag = bag.filter(entry => entry.id !== id);
      showToast(`${name} removed from your bag.`);
    } else {
      item.quantity = quantity;
      showToast(`${name} quantity updated.`);
    }
    persistBag();
  }

  function renderBag() {
    const count = bag.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('[data-bag-count]').forEach(node => { node.textContent = String(count); });
    const container = document.querySelector('[data-bag-items]');
    if (!container) return;
    container.replaceChildren();
    if (!bag.length) {
      const empty = document.createElement('p');
      empty.className = 'drawer-empty';
      empty.textContent = 'Your bag is waiting for something sunny.';
      container.append(empty);
    }
    let subtotal = 0;
    bag.forEach(item => {
      const product = catalog[item.id];
      const linePrice = product.price * item.quantity;
      subtotal += linePrice;
      const row = document.createElement('article');
      row.className = 'drawer-line';
      row.innerHTML = `<div><h3>${product.name}</h3><p>${product.finish} · ${money(product.price)}</p></div><div class="drawer-line-end"><strong>${money(linePrice)}</strong><div class="qty-control" aria-label="Quantity for ${product.name}"><button type="button" data-bag-qty="-1" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-bag-qty="1" data-id="${item.id}" aria-label="Increase quantity">+</button></div><button class="remove-item" type="button" data-remove-id="${item.id}">Remove</button></div>`;
      container.append(row);
    });
    document.querySelectorAll('[data-bag-subtotal]').forEach(node => { node.textContent = money(subtotal); });
    const remaining = Math.max(0, 80 - subtotal);
    const note = document.querySelector('[data-shipping-note]');
    if (note) note.textContent = subtotal >= 80 ? 'Your order ships free — thank you!' : `${money(remaining)} away from free shipping.`;
    const fill = document.querySelector('[data-shipping-fill]');
    if (fill) fill.style.width = `${Math.min(100, subtotal / 80 * 100)}%`;
  }

  function openBag() {
    const drawer = document.querySelector('.bag-drawer');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelector('.drawer-backdrop')?.classList.add('is-open');
    document.querySelector('.bag-open')?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('backdrop-lock');
    drawer.querySelector('[data-bag-close]')?.focus();
  }

  function closeBag() {
    const drawer = document.querySelector('.bag-drawer');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.querySelector('.drawer-backdrop')?.classList.remove('is-open');
    document.querySelector('.bag-open')?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('backdrop-lock');
  }

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add-product]');
    if (add) addToBag(add.dataset.addProduct, Number(add.dataset.quantity || 1));
    if (event.target.closest('.bag-open')) openBag();
    if (event.target.closest('[data-bag-close], [data-bag-backdrop]')) closeBag();
    const change = event.target.closest('[data-bag-qty]');
    if (change) setQuantity(change.dataset.id, (bag.find(item => item.id === change.dataset.id)?.quantity || 0) + Number(change.dataset.bagQty));
    const remove = event.target.closest('[data-remove-id]');
    if (remove) {
      const product = catalog[remove.dataset.removeId];
      bag = bag.filter(item => item.id !== remove.dataset.removeId);
      persistBag();
      showToast(`${product.name} removed from your bag.`);
    }
    if (event.target.closest('[data-checkout]')) {
      if (!bag.length) { showToast('Add something to your bag first.', true); return; }
      const orderNumber = `CC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      bag = [];
      persistBag();
      closeBag();
      showToast(`Order ${orderNumber} placed — thank you!`);
    }
    const menuButton = event.target.closest('.menu-toggle');
    if (menuButton) {
      const nav = document.querySelector('.main-nav');
      const isOpen = nav?.classList.toggle('is-open') || false;
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      menuButton.textContent = isOpen ? '×' : '☰';
    }
    if (event.target.closest('.main-nav a')) {
      document.querySelector('.main-nav')?.classList.remove('is-open');
      const toggle = document.querySelector('.menu-toggle');
      toggle?.setAttribute('aria-expanded', 'false');
      toggle?.setAttribute('aria-label', 'Open navigation');
      if (toggle) toggle.textContent = '☰';
    }
    if (event.target.closest('.back-top')) window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeBag(); });
  window.addEventListener('scroll', () => document.querySelector('.back-top')?.classList.toggle('is-visible', window.scrollY > 600), { passive: true });
  document.querySelectorAll('[data-current-year]').forEach(node => { node.textContent = String(new Date().getFullYear()); });
  renderBag();
  window.Citra = { addToBag, showToast, catalog, money, readBag };
})();
