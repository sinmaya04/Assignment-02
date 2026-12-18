// Home page interactions for the hero, collection, and featured products.
(() => {
  'use strict';

  const greeting = document.querySelector('#greeting');
  if (!greeting) return;

  function setGreeting() {
    const hour = new Date().getHours();
    const words = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    greeting.textContent = `${words} · Autumn edit ${new Date().getFullYear()}`;
  }
  setGreeting();
  window.setInterval(setGreeting, 60_000);

  const finishNames = { citrus: 'Citrus glaze', peach: 'Peach clay', mist: 'Mineral white' };
  document.querySelectorAll('[data-finish]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-finish]').forEach(dot => {
      const selected = dot === button;
      dot.classList.toggle('is-selected', selected);
      dot.setAttribute('aria-pressed', String(selected));
    });
    document.querySelector('.hero-vase-main').dataset.vaseFinish = button.dataset.finish;
    document.querySelector('.finish-label').textContent = `${finishNames[button.dataset.finish]} · 3 finishes`;
  }));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('[data-count]').forEach(animateCount);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll('.reveal, [data-count]').forEach(element => observer.observe(element.classList.contains('reveal') ? element : element.closest('.proof-bar')));

  function animateCount(node) {
    if (node.dataset.counted === 'true') return;
    node.dataset.counted = 'true';
    const target = Number(node.dataset.count || 0);
    const suffix = node.dataset.suffix || '';
    const end = target >= 10000 ? Math.round(target / 1000) : target;
    const startTime = performance.now();
    const duration = 1250;
    const tick = now => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const value = Math.floor(end * eased);
      node.textContent = `${value}${progress === 1 ? suffix : (target >= 10000 ? 'k+' : '')}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const testimonials = [
    { text: '“Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.”', author: '— Nimal P., Galle' },
    { text: '“The peach vase changed the whole mood of our living room. It feels like golden hour all day long.”', author: '— Amara L., Colombo' },
    { text: '“Every piece feels thoughtful. Our little breakfast ritual is now the best part of the day.”', author: '— Kavindi R., Kandy' },
    { text: '“The studio team helped me find the perfect piece. It arrived wrapped with so much care.”', author: '— Dilan M., Matara' }
  ];
  let testimonialIndex = 0;
  let timer = null;
  const testimonialCard = document.querySelector('.testimonial');
  const dotHost = document.querySelector('[data-testimonial-dots]');
  testimonials.forEach((item, index) => {
    const dot = document.createElement('button');
    dot.className = `slider-dot${index === 0 ? ' is-active' : ''}`;
    dot.type = 'button'; dot.setAttribute('aria-label', `Show testimonial ${index + 1}`);
    dot.addEventListener('click', () => showTestimonial(index));
    dotHost.append(dot);
  });
  function showTestimonial(index) {
    testimonialIndex = (index + testimonials.length) % testimonials.length;
    document.querySelector('[data-testimonial-text]').textContent = testimonials[testimonialIndex].text;
    document.querySelector('[data-testimonial-author]').textContent = testimonials[testimonialIndex].author;
    dotHost.querySelectorAll('.slider-dot').forEach((dot, position) => {
      dot.classList.toggle('is-active', position === testimonialIndex);
      dot.setAttribute('aria-current', String(position === testimonialIndex));
    });
  }
  function startTestimonials() { window.clearInterval(timer); timer = window.setInterval(() => showTestimonial(testimonialIndex + 1), 5200); }
  document.querySelector('[data-testimonial-prev]').addEventListener('click', () => { showTestimonial(testimonialIndex - 1); startTestimonials(); });
  document.querySelector('[data-testimonial-next]').addEventListener('click', () => { showTestimonial(testimonialIndex + 1); startTestimonials(); });
  testimonialCard.addEventListener('mouseenter', () => window.clearInterval(timer));
  testimonialCard.addEventListener('mouseleave', startTestimonials);
  testimonialCard.addEventListener('focusin', () => window.clearInterval(timer));
  testimonialCard.addEventListener('focusout', event => { if (!testimonialCard.contains(event.relatedTarget)) startTestimonials(); });
  startTestimonials();

  const collections = [
    { name: 'Small rituals', description: 'Tableware, candles and trinket dishes for slow mornings.', category: 'rituals', items: [['Cup', 'cup'], ['Dish', 'dish'], ['Candle', 'candle']] },
    { name: 'Quiet botanicals', description: 'Dried stems and citrus details to bring a little outdoors in.', category: 'botanicals', items: [['Olive stems', 'cup'], ['Citrus', 'dish'], ['Vase', 'candle']] },
    { name: 'Glow & scent', description: 'Soft candlelight and small objects for the end of the day.', category: 'rituals', items: [['Candle', 'candle'], ['Dish', 'dish'], ['Vase', 'cup']] }
  ];
  let collectionIndex = 0;
  const collectionDots = document.querySelector('[data-collection-dots]');
  collections.forEach((collection, index) => {
    const dot = document.createElement('button');
    dot.className = `slider-dot${index === 0 ? ' is-active' : ''}`;
    dot.type = 'button'; dot.setAttribute('aria-label', `Show ${collection.name} collection`);
    dot.addEventListener('click', () => showCollection(index));
    collectionDots.append(dot);
  });
  function showCollection(index) {
    collectionIndex = (index + collections.length) % collections.length;
    const collection = collections[collectionIndex];
    document.querySelector('[data-collection-name]').textContent = collection.name;
    document.querySelector('[data-collection-description]').textContent = collection.description;
    document.querySelector('[data-collection-link]').href = `shop.html?cat=${collection.category}`;
    const host = document.querySelector('[data-collection-items]'); host.replaceChildren();
    collection.items.forEach(([name, kind]) => {
      const item = document.createElement('div'); item.className = 'mini-item';
      const shape = document.createElement('span'); shape.className = `mini-${kind}`;
      const label = document.createElement('small'); label.textContent = name;
      item.append(shape, label); host.append(item);
    });
    collectionDots.querySelectorAll('.slider-dot').forEach((dot, position) => dot.classList.toggle('is-active', position === collectionIndex));
  }

  const oranges = [
    { name: 'Valencia', color: 'valencia', size: 'large', label: 'Valencia orange' },
    { name: 'Blood orange', color: 'blood', size: 'small', label: 'Blood orange' },
    { name: 'Mandarin', color: 'mandarin', size: 'large', label: 'Mandarin orange' }
  ];
  let orangeIndex = 0;
  function showOrange(index) {
    orangeIndex = (index + oranges.length) % oranges.length;
    const orange = oranges[orangeIndex];
    const image = document.querySelector('.fresh-orange');
    image.dataset.orangeColor = orange.color; image.dataset.orangeSize = orange.size; image.setAttribute('aria-label', orange.label);
    document.querySelector('[data-orange-name]').textContent = orange.name;
  }
  document.querySelector('[data-orange-prev]').addEventListener('click', () => showOrange(orangeIndex - 1));
  document.querySelector('[data-orange-next]').addEventListener('click', () => showOrange(orangeIndex + 1));

  const pickColors = { amber: 'Amber', peach: 'Peach', mineral: 'Mineral white', stone: 'Stone', citrus: 'Citrus' };
  document.querySelectorAll('[data-pick-color]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-pick-color]').forEach(swatch => {
      const selected = swatch === button; swatch.classList.toggle('is-selected', selected); swatch.setAttribute('aria-pressed', String(selected));
    });
    document.querySelector('[data-pick-vase]').dataset.pickVase = button.dataset.pickColor;
    document.querySelector('[data-pick-finish]').textContent = pickColors[button.dataset.pickColor];
  }));

  const journalButton = document.querySelector('[data-journal-toggle]');
  journalButton.addEventListener('click', () => {
    const expanded = journalButton.getAttribute('aria-expanded') !== 'true';
    journalButton.setAttribute('aria-expanded', String(expanded));
    journalButton.textContent = expanded ? 'Show less' : 'Read the journal';
    document.querySelector('[data-extra-tips]').hidden = !expanded;
    document.querySelector('[data-reading-time]').textContent = expanded ? '07' : '05';
  });

  const newsletter = document.querySelector('[data-newsletter-form]');
  const emailInput = newsletter.querySelector('input[type="email"]');
  const message = document.querySelector('[data-newsletter-message]');
  emailInput.addEventListener('input', () => { message.textContent = ''; emailInput.closest('.newsletter-card').classList.remove('shake'); });
  newsletter.addEventListener('submit', event => {
    event.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (!valid) {
      message.textContent = 'Please enter a valid email address.';
      const card = emailInput.closest('.newsletter-card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      emailInput.focus(); return;
    }
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('citra-newsletter-v1') || '[]'); if (!Array.isArray(saved)) saved = []; }
    catch { saved = []; }
    if (saved.includes(email)) { message.textContent = 'You’re already on the list.'; return; }
    saved.push(email);
    try { localStorage.setItem('citra-newsletter-v1', JSON.stringify(saved)); }
    catch { message.textContent = 'Your browser could not save this email. Please try again.'; return; }
    message.textContent = 'Welcome to the Citra letter — look out for a note from us soon.';
    emailInput.value = '';
    window.Citra?.showToast('You joined the Citra letter.');
  });

  document.querySelector('[data-studio-years]').textContent = String(new Date().getFullYear() - 2019);
})();
