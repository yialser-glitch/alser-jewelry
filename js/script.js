'use strict';

// قائمة الموبايل: تزامن الحالة المرئية مع حالة الوصول.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');
if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  };
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    navigation.classList.toggle('is-open', !isOpen);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.matchMedia('(min-width: 769px)').addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });
}

document.querySelectorAll('[data-year]').forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});

// فلترة المنتجات، مع قبول التصنيفات المعروفة فقط من رابط الصفحة.
const filterButtons = document.querySelectorAll('[data-filter]');
const productCards = document.querySelectorAll('[data-category]');
const productCount = document.querySelector('#product-count');
function filterProducts(category) {
  let count = 0;
  productCards.forEach((card) => {
    const show = category === 'all' || card.dataset.category === category;
    card.hidden = !show;
    if (show) count += 1;
  });
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === category;
    button.setAttribute('aria-pressed', String(selected));
    button.classList.toggle('is-active', selected);
  });
  if (productCount) productCount.textContent = `${count} قطع في المجموعة`;
}
filterButtons.forEach((button) => button.addEventListener('click', () => filterProducts(button.dataset.filter)));
if (filterButtons.length) {
  const requested = new URLSearchParams(window.location.search).get('category');
  const allowed = ['all', 'rings', 'necklaces', 'bracelets', 'earrings'];
  filterProducts(allowed.includes(requested) ? requested : 'all');
}

// التحقق من حقول الاستفسار.
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = contactForm.elements.namedItem('name');
    const message = contactForm.elements.namedItem('message');
    name.setCustomValidity(name.value.trim() ? '' : 'يرجى كتابة الاسم، وليس مسافات فقط.');
    message.setCustomValidity(message.value.trim() ? '' : 'يرجى كتابة رسالتك، وليس مسافات فقط.');
    if (!contactForm.reportValidity()) return;
    formStatus.textContent = 'تم التحقق من البيانات بنجاح. خدمة الإرسال غير مفعّلة؛ لم تُرسل الرسالة إلى أي جهة.';
    formStatus.classList.add('is-success');
    contactForm.reset();
  });
  contactForm.addEventListener('input', (event) => {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    formStatus.textContent = '';
    formStatus.classList.remove('is-success');
  });
}


// حفظ الثيم في رابط الصفحة ونقله بين الصفحات دون تخزين بيانات في المتصفح.
const themeNames = { ivory: 'العاجي', midnight: 'الليلي', sage: 'الزيتوني' };
const themeButtons = document.querySelectorAll('[data-theme-choice]');
function applyTheme(value) {
  const theme = Object.prototype.hasOwnProperty.call(themeNames, value) ? value : 'ivory';
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
  const current = new URL(window.location.href);
  if (theme === 'ivory') current.searchParams.delete('theme');
  else current.searchParams.set('theme', theme);
  try { window.history.replaceState(null, '', current.href); } catch { /* الملفات المحلية قد تمنع تحديث الرابط. */ }
  document.querySelectorAll('a[href]').forEach((link) => {
    const target = new URL(link.getAttribute('href'), window.location.href);
    if (target.protocol !== current.protocol || target.host !== current.host || !target.pathname.endsWith('.html')) return;
    if (theme === 'ivory') target.searchParams.delete('theme');
    else target.searchParams.set('theme', theme);
    link.setAttribute('href', target.href);
  });
  const status = document.querySelector('#theme-status');
  if (status) status.textContent = `المظهر ${themeNames[theme]} مفعّل`;
}
themeButtons.forEach((button) => button.addEventListener('click', () => applyTheme(button.dataset.themeChoice)));
applyTheme(new URLSearchParams(window.location.search).get('theme'));
const viewButtons = document.querySelectorAll('[data-view]');
const productGrid = document.querySelector('.product-grid');
viewButtons.forEach((button) => button.addEventListener('click', () => {
  if (!productGrid) return;
  const view = button.dataset.view === 'list' ? 'list' : 'grid';
  productGrid.classList.toggle('is-list', view === 'list');
  viewButtons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.view === view)));
}));
