const productList = document.getElementById('product-list');
const cartList = document.getElementById('cart-list');
const couponForm = document.getElementById('coupon-form');
const couponInput = document.getElementById('coupon-code');
const couponMessage = document.getElementById('coupon-message');
const orderMessage = document.getElementById('order-message');
const placeOrderButton = document.getElementById('place-order');

let products = [];
let cart = new Map();
let coupon = null;

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || 'The request could not be completed.');
  return body;
}

function totals() {
  const subtotal = [...cart.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 200 ? 0 : 25;
  const discount = coupon && subtotal >= 100 ? coupon.discount : 0;
  return { subtotal, deliveryFee, discount, total: subtotal - discount + deliveryFee };
}

function renderProducts() {
  productList.replaceChildren();
  for (const product of products) {
    const card = document.createElement('article');
    card.className = 'product-card';
    const art = document.createElement('div');
    art.className = 'product-art';
    art.setAttribute('aria-hidden', 'true');
    art.textContent = ({ burger: '🍔', fries: '🍟', pizza: '🍕' })[product.id] || '🥗';
    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = product.name;
    const description = document.createElement('p');
    description.textContent = ({ burger: 'A juicy classic with all the good things.', fries: 'Crisp, golden and made to share.', pizza: 'Tomato, basil and a little mozzarella.' })[product.id] || 'A FoodDash favourite.';
    const price = document.createElement('span');
    price.className = 'product-price';
    price.textContent = `${product.price} EGP`;
    info.append(title, description, price);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-add';
    button.dataset.testid = `add-${product.id}`;
    button.textContent = 'Add';
    button.addEventListener('click', () => addToCart(product));
    card.append(art, info, button);
    productList.append(card);
  }
  document.getElementById('menu-count').textContent = `${products.length} favourites`;
}

function addToCart(product) {
  const current = cart.get(product.id) || { ...product, quantity: 0 };
  current.quantity += 1;
  cart.set(product.id, current);
  orderMessage.textContent = '';
  renderCart();
}

function renderCart() {
  cartList.replaceChildren();
  const entries = [...cart.values()];
  if (entries.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Your basket is empty. Add a favourite to get started.';
    cartList.append(empty);
  }
  for (const item of entries) {
    const row = document.createElement('li');
    row.className = 'cart-item';
    const left = document.createElement('span');
    left.className = 'cart-item-main';
    const quantity = document.createElement('span');
    quantity.className = 'quantity-badge';
    quantity.textContent = String(item.quantity);
    const name = document.createElement('span');
    name.textContent = item.name;
    left.append(quantity, name);
    const linePrice = document.createElement('strong');
    linePrice.textContent = `${item.price * item.quantity} EGP`;
    row.append(left, linePrice);
    cartList.append(row);
  }
  const amount = totals();
  document.getElementById('cart-count').textContent = String(entries.reduce((sum, item) => sum + item.quantity, 0));
  document.getElementById('subtotal').textContent = String(amount.subtotal);
  document.getElementById('delivery-fee').textContent = String(amount.deliveryFee);
  document.getElementById('discount').textContent = String(amount.discount);
  document.getElementById('discount-row').hidden = amount.discount === 0;
  document.getElementById('total').textContent = String(amount.total);
  placeOrderButton.disabled = entries.length === 0;
}

couponForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  couponMessage.textContent = '';
  couponMessage.classList.remove('error');
  try {
    coupon = await api('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: couponInput.value, subtotal: totals().subtotal }),
    });
    couponMessage.textContent = 'SAVE10 applied — 10 EGP off your basket.';
    renderCart();
  } catch (error) {
    coupon = null;
    couponMessage.textContent = error.message;
    couponMessage.classList.add('error');
    renderCart();
  }
});

document.getElementById('clear-cart').addEventListener('click', () => {
  cart.clear();
  coupon = null;
  couponInput.value = '';
  couponMessage.textContent = '';
  orderMessage.textContent = '';
  renderCart();
});

placeOrderButton.addEventListener('click', async () => {
  placeOrderButton.disabled = true;
  orderMessage.textContent = '';
  try {
    const order = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: [...cart.values()].map((item) => ({ productId: item.id, quantity: item.quantity })),
        couponCode: coupon?.code || '',
      }),
    });
    orderMessage.textContent = `Demo order #${order.id} placed. No payment was made.`;
    cart.clear();
    coupon = null;
    couponInput.value = '';
    couponMessage.textContent = '';
    renderCart();
  } catch (error) {
    orderMessage.textContent = error.message;
    placeOrderButton.disabled = cart.size === 0;
  }
});

async function start() {
  try {
    products = await api('/api/products');
    renderProducts();
    renderCart();
  } catch (error) {
    document.getElementById('menu-count').textContent = error.message;
    productList.textContent = 'The menu is temporarily unavailable.';
  }
}

start();
