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

// النموذج تعليمي فقط؛ لا يُرسل أو يخزّن بيانات شخصية.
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
    formStatus.textContent = 'تم التحقق من النموذج بنجاح. هذه تجربة تعليمية؛ لم تُرسل الرسالة إلى أي جهة.';
    formStatus.classList.add('is-success');
    contactForm.reset();
  });
  contactForm.addEventListener('input', (event) => {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    formStatus.textContent = '';
    formStatus.classList.remove('is-success');
  });
}
