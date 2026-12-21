'use strict';

/* ===== 1. Делегирование событий: мобильное меню + категории ===== */
document.addEventListener('click', function (event) {
  const burger = event.target.closest('.burger');
  if (burger) {
    const menu = document.querySelector('.main-menu');
    if (menu) {
      const isOpen = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
    }
    return;
  }

  // Делегирование клика по ссылкам бокового меню категорий
  const catLink = event.target.closest('#category-list a');
  if (catLink) {
    document.querySelectorAll('#category-list a').forEach(a => a.removeAttribute('aria-current'));
    catLink.setAttribute('aria-current', 'true');
  }
});

/* ===== 2. Focus / Blur: подсветка полей формы ===== */
document.addEventListener('focusin', function (event) {
  if (event.target.matches('input, textarea, select')) {
    event.target.classList.add('is-focused');
  }
});
document.addEventListener('focusout', function (event) {
  if (event.target.matches('input, textarea, select')) {
    event.target.classList.remove('is-focused');
  }
});

/* ===== 3. Отправка формы: событие submit + валидация ===== */
document.addEventListener('submit', function (event) {
  const form = event.target;

  // Форма обратной связи в подвале
  if (form.id === 'feedback-form') {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    const name = form.querySelector('[name="name"]');
    const email = form.querySelector('[name="email"]');
    const message = form.querySelector('[name="message"]');

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      status.textContent = 'Пожалуйста, заполните все поля.';
      status.classList.add('form-status--error');
      status.classList.remove('form-status');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      status.textContent = 'Введите корректный e-mail.';
      status.classList.add('form-status--error');
      return;
    }

    status.classList.remove('form-status--error');
    status.classList.add('form-status');
    status.textContent = 'Спасибо! Ваше сообщение отправлено.';
    form.reset();
    return;
  }

  // Форма заказа на странице товара (product.html)
  if (form.id === 'order-form') {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    const name = form.querySelector('[name="name"]');
    const phone = form.querySelector('[name="phone"]');
    const email = form.querySelector('[name="email"]');

    if (!name.value.trim() || !phone.value.trim() || !email.value.trim()) {
      status.textContent = 'Заполните все поля заказа.';
      status.classList.add('form-status--error');
      return;
    }
    status.classList.remove('form-status--error');
    status.textContent = 'Заказ оформлен! Мы свяжемся с вами.';
    form.reset();
  }
});

/* ===== 4. Внутренний поиск по FAQ ===== */
(function initFaqSearch() {
  const input = document.getElementById('faq-search');
  const status = document.getElementById('faq-search-status');
  const details = document.querySelectorAll('.faq details');
  if (!input) return;

  input.addEventListener('input', function () {
    const query = input.value.trim().toLowerCase();
    if (query.length < 2) {
      if (status) status.textContent = '';
      details.forEach(d => { d.style.display = ''; });
      return;
    }
    let found = 0;
    details.forEach(d => {
      const text = d.textContent.toLowerCase();
      const match = text.includes(query);
      d.style.display = match ? '' : 'none';
      if (match) found++;
    });
    if (status) {
      status.textContent = found
        ? `Найдено вопросов: ${found}`
        : 'Ничего не найдено. Попробуйте другой запрос.';
    }
  });
})();

/* ===== 5. Внутренний поиск на главной ===== */
(function initSiteSearch() {
  const input = document.getElementById('site-search');
  if (!input) return;
  const form = input.closest('form');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const query = input.value.trim();
    if (query.length < 2) {
      alert('Введите минимум 2 символа для поиска.');
      return;
    }
    window.location.href = 'catalog.html?q=' + encodeURIComponent(query);
  });
})();

/* ===== 6. Корзина (выезжающая панель) ===== */
(function initCartPanel() {
  const STORAGE_KEY = 'autolider-cart';
  const panel = document.getElementById('cart-panel');
  const overlay = document.getElementById('cart-overlay');
  const openBtn = document.getElementById('cart-open');
  const closeBtn = document.getElementById('cart-close');
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const emptyEl = document.getElementById('cart-empty');
  const totalEl = document.getElementById('cart-total');
  const clearBtn = document.getElementById('cart-clear');
  const checkoutBtn = document.getElementById('cart-checkout');
  const orderSection = document.getElementById('order');
  const checkoutForm = document.getElementById('checkout-form');
  if (!panel) return;

  let cart = load();

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
  function fmt(n) { return n.toLocaleString('ru-RU') + ' ₽'; }

  function render() {
    itemsEl.innerHTML = '';
    const count = cart.reduce((s, i) => s + i.qty, 0);
    if (countEl) countEl.textContent = count;

    if (!cart.length) {
      emptyEl.hidden = false;
      totalEl.textContent = fmt(0);
      return;
    }
    emptyEl.hidden = true;

    let total = 0;
    cart.forEach(item => {
      const sum = item.price * item.qty;
      total += sum;

      const div = document.createElement('div');
      div.className = 'cart-item';
      div.dataset.id = item.id;
      div.innerHTML =
        '<div class="cart-item__name">' + item.name + '</div>' +
        '<div class="cart-item__price">' + fmt(item.price) + '</div>' +
        '<div class="cart-item__controls">' +
          '<button type="button" data-minus aria-label="Уменьшить количество">−</button>' +
          '<span class="cart-item__qty">' + item.qty + '</span>' +
          '<button type="button" data-plus aria-label="Увеличить количество">+</button>' +
        '</div>' +
        '<div class="cart-item__price">' + fmt(sum) + '</div>' +
        '<button type="button" class="cart-item__remove" data-remove>Удалить</button>';
      itemsEl.appendChild(div);
    });
    totalEl.textContent = fmt(total);
  }

  function add(id, name, price) {
    const found = cart.find(i => i.id === id);
    if (found) found.qty += 1;
    else cart.push({ id, name, price, qty: 1 });
    save(); render();
  }
  function remove(id) { cart = cart.filter(i => i.id !== id); save(); render(); }
  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty < 1) remove(id);
    else { save(); render(); }
  }

  function openPanel() {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    overlay.hidden = false;
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }
  function closePanel() {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    overlay.hidden = true;
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  }

  if (openBtn) openBtn.addEventListener('click', openPanel);
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (overlay) overlay.addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
  });

  /* Делегирование: кнопки «В корзину» в карточках товаров */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const holder = btn.closest('[data-id]');
    if (!holder) return;
    add(holder.dataset.id, holder.dataset.name, parseInt(holder.dataset.price, 10));
    openPanel();
  });

  /* Делегирование внутри панели */
  itemsEl.addEventListener('click', function (e) {
    const item = e.target.closest('.cart-item');
    if (!item) return;
    const id = item.dataset.id;
    if (e.target.closest('[data-plus]')) changeQty(id, 1);
    else if (e.target.closest('[data-minus]')) changeQty(id, -1);
    else if (e.target.closest('[data-remove]')) remove(id);
  });

  if (clearBtn) clearBtn.addEventListener('click', function () {
    if (!cart.length) return;
    if (confirm('Очистить корзину?')) { cart = []; save(); render(); }
  });

  if (checkoutBtn && orderSection) checkoutBtn.addEventListener('click', function () {
    if (!cart.length) { alert('Корзина пуста'); return; }
    closePanel();
    orderSection.hidden = false;
    orderSection.scrollIntoView({ behavior: 'smooth' });
  });

  if (checkoutForm) checkoutForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const status = checkoutForm.querySelector('.form-status');
    const name = checkoutForm.querySelector('[name="name"]').value.trim();
    const email = checkoutForm.querySelector('[name="email"]').value.trim();
    const phone = checkoutForm.querySelector('[name="phone"]').value.trim();
    if (!name || !email || !phone) {
      status.textContent = 'Заполните обязательные поля.';
      status.classList.add('form-status--error');
      return;
    }
    status.classList.remove('form-status--error');
    status.textContent = 'Заказ отправлен! Мы свяжемся с вами.';
    cart = []; save(); render();
    checkoutForm.reset();
    orderSection.hidden = true;
  });

  render();
})();
