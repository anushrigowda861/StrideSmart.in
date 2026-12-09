const flakes = document.createDocumentFragment();

for (let index = 0; index < 52; index += 1) {
  const flake = document.createElement('span');
  flake.style.setProperty('--y', `${(index * 61 % 101)}%`);
  flake.style.setProperty('--x', `${(index * 73 % 103) / 1.03}%`);
  flake.style.setProperty('--size', `${2 + (index * 7 % 4)}px`);
  flake.style.setProperty('--duration', `${3 + (index % 6) * 0.7}s`);
  flake.style.setProperty('--delay', `-${(index * 17 % 51) / 8}s`);
  flake.style.setProperty('--opacity', String(0.25 + (index % 7) * 0.09));
  flakes.append(flake);
}
document.querySelectorAll('.snow').forEach((snow) => {
  snow.append(flakes.cloneNode(true));
});

const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.products article')];
const status = document.querySelector('#filter-status');
filters.hidden = false;

function filterBoots(category) {
  filters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });
  cards.forEach((card) => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  });
  const visibleCount = cards.filter((card) => !card.hidden).length;
  status.textContent = `${visibleCount} ${visibleCount === 1 ? 'style' : 'styles'} shown.`;
}

filters.addEventListener('click', (event) => {
  const filter = event.target.closest('button[data-filter]');
  if (filter) filterBoots(filter.dataset.filter);
});

const dialog = document.querySelector('#product-dialog');
const previewImage = document.querySelector('#preview-image');
const previewTitle = document.querySelector('#preview-title');
const previewDescription = document.querySelector('#preview-description');
const specFields = dialog.querySelectorAll('[data-spec]');
const buyForm = document.querySelector('#buy-options');
const colourGrid = document.querySelector('#colour-grid');
const picturedColourNote = document.querySelector('#pictured-colour-note');
const colourSwatches = {
  Espresso: '#49352e',
  Black: '#202020',
  Cognac: '#a86132',
  Ivory: '#eeeadc',
  Sand: '#c7ad8b',
  Charcoal: '#45484c',
  Navy: '#293d5e',
};
const buyFeedback = document.querySelector('#buy-feedback');
const openCart = document.querySelector('#open-cart');
const viewCart = document.querySelector('#view-cart');
const cartDialog = document.querySelector('#cart');
const cartItems = document.querySelector('#cart-items');
const cartSummary = document.querySelector('#cart-summary');
const cart = [];
const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', currencyDisplay: 'code' });
const christmasDiscount = 20;
const cartPrice = document.querySelector('#cart-price');
let selectedPrice = 0;

function formatPrice(cents) {
  return currency.format(cents / 100);
}

function discountedPrice(cents) {
  return Math.round(cents * (100 - christmasDiscount) / 100);
}

function showProductPrice(container, cents) {
  const sale = document.createElement('strong');
  const regular = document.createElement('s');
  sale.textContent = formatPrice(discountedPrice(cents));
  regular.textContent = formatPrice(cents);
  regular.setAttribute('aria-label', `Regular price ${regular.textContent}`);
  container.replaceChildren(sale, regular);
}
openCart.hidden = false;

function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  openCart.textContent = `Cart (${count})`;
  viewCart.hidden = count === 0;
  cartSummary.textContent = count === 0
    ? 'Your cart is empty.'
    : `${count} ${count === 1 ? 'pair' : 'pairs'} in your demo cart.`;

  if (cartPrice) {
    const regular = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + discountedPrice(item.price) * item.quantity, 0);
    cartPrice.hidden = count === 0 || regular === 0;
    cartPrice.textContent = `Demo subtotal ${formatPrice(subtotal)} · Christmas savings ${formatPrice(regular - subtotal)}`;
  }

  cartItems.replaceChildren();
  cart.forEach((item, index) => {
    const row = document.createElement('li');
    const info = document.createElement('span');
    const remove = document.createElement('button');
    info.textContent = `${item.style} · ${item.size} · ${item.colour} · Qty ${item.quantity}`;
    if (item.price) info.textContent += ` · ${formatPrice(discountedPrice(item.price) * item.quantity)}`;
    remove.type = 'button';
    remove.className = 'text-link';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.style}, ${item.size}, ${item.colour}`);
    remove.addEventListener('click', () => {
      cart.splice(index, 1);
      renderCart();
      cartSummary.focus();
    });
    row.append(info, remove);
    cartItems.append(row);
  });
}

buyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(buyForm);
  const style = previewTitle.textContent;
  const size = data.get('size');
  const colour = data.get('colour');
  const quantity = Number(data.get('quantity'));
  if (!style || !size || !colour || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;

  const existing = cart.find((item) => item.style === style && item.size === size && item.colour === colour);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ style, size, colour, quantity, price: selectedPrice });
  }
  renderCart();
  buyFeedback.textContent = `Added ${quantity} ${quantity === 1 ? 'pair' : 'pairs'} to your demo cart.`;
});

openCart.addEventListener('click', () => cartDialog.showModal());
viewCart.addEventListener('click', () => {
  dialog.close();
  cartDialog.showModal();
  cartDialog.addEventListener('close', () => openCart.focus(), { once: true });
});


let activeLineupColourPicker;

function populateBootColours(grid, card, name, selectedColour) {
  const colours = [card.dataset.colour, ...card.dataset.alternateColours.split(',')];
  grid.replaceChildren();

  colours.forEach((colour) => {
    const label = document.createElement('label');
    const option = document.createElement('input');
    const swatch = document.createElement('span');
    const colourName = document.createElement('span');
    option.type = 'radio';
    option.name = name;
    option.value = colour;
    option.required = name === 'colour';
    option.defaultChecked = colour === selectedColour;
    swatch.className = 'colour-swatch';
    swatch.style.backgroundColor = colourSwatches[colour];
    swatch.setAttribute('aria-hidden', 'true');
    colourName.className = 'colour-name';
    colourName.textContent = colour;
    label.title = colour;
    label.append(option, swatch, colourName);
    grid.append(label);
  });
}

colourGrid.addEventListener('change', (event) => {
  const colour = event.target.value;
  const options = [...activeLineupColourPicker.querySelectorAll('input')];
  options.find((option) => option.value === colour).checked = true;
  activeLineupColourPicker.querySelector('legend span').textContent = colour;
});

cards.forEach((card, index) => {
  const button = card.querySelector('[data-preview]');
  const picker = card.querySelector('.lineup-colours');
  const grid = picker.querySelector('.lineup-colour-grid');
  const selected = picker.querySelector('legend span');
  populateBootColours(grid, card, `lineup-colour-${index}`, card.dataset.colour);
  selected.textContent = card.dataset.colour;
  picker.hidden = false;
  picker.addEventListener('change', (event) => {
    selected.textContent = event.target.value;
  });

  const regularPrice = Number(card.dataset.price) || 0;
  if (regularPrice) {
    const cardPrice = document.createElement('p');
    cardPrice.className = 'offer-price';
    showProductPrice(cardPrice, regularPrice);
    picker.before(cardPrice);
  }

  button.hidden = false;
  button.addEventListener('click', () => {
    selectedPrice = regularPrice;
    const previewPrice = dialog.querySelector('#preview-price');
    if (regularPrice && previewPrice) showProductPrice(previewPrice, regularPrice);
    activeLineupColourPicker = picker;
    const image = card.querySelector('img');
    previewImage.src = image.src;
    previewImage.alt = image.alt;
    previewTitle.textContent = card.querySelector('h3').textContent;
    previewDescription.textContent = card.querySelector('h3 + p').textContent;
    specFields.forEach((field) => {
      field.textContent = card.dataset[field.dataset.spec];
    });
    dialog.querySelector('.boot-specs').open = false;
    buyForm.reset();
    populateBootColours(colourGrid, card, 'colour', picker.querySelector('input:checked').value);
    picturedColourNote.textContent = `Photo shows ${card.dataset.colour}.`;
    buyFeedback.textContent = '';
    dialog.showModal();
  });
});

const lineup = document.querySelector('#collection');
const lineupPreview = document.querySelector('#lineup-preview');

function showLineup() {
  if (!lineupPreview.open) return;

  lineupPreview.close();
  filterBoots('all');

  if (window.location.hash !== '#collection') {
    window.history.pushState(null, '', '#collection');
  }
  lineup.querySelector('h2').focus({ preventScroll: true });
  lineup.scrollIntoView({ block: 'start' });
}

document.querySelectorAll('[data-lineup-preview]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.shiftKey || event.altKey) return;

    if (typeof lineupPreview.showModal !== 'function') {
      filterBoots('all');
      return;
    }

    event.preventDefault();
    lineupPreview.showModal();
  });
});

lineupPreview.querySelector('button').addEventListener('click', showLineup);
lineupPreview.addEventListener('cancel', (event) => {
  event.preventDefault();
  showLineup();
});

const appPreview = document.querySelector('#app-preview');
const openAppPreview = document.querySelector('#open-app-preview');
const appPreviewVideo = appPreview.querySelector('video');
const appPreviewPlay = appPreview.querySelector('#app-preview-play');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function playAppPreview() {
  appPreviewPlay.hidden = true;
  appPreviewVideo.play().catch(() => {
    appPreviewPlay.hidden = false;
  });
}

openAppPreview.hidden = false;
openAppPreview.addEventListener('click', () => {
  appPreview.showModal();
  appPreviewVideo.currentTime = 0;
  appPreviewPlay.textContent = 'Play video';
  appPreviewPlay.hidden = !reducedMotion.matches;
  if (!reducedMotion.matches) playAppPreview();
});

appPreviewPlay.addEventListener('click', () => {
  appPreviewVideo.currentTime = 0;
  playAppPreview();
});

appPreviewVideo.addEventListener('ended', () => {
  appPreviewPlay.textContent = 'Replay';
  appPreviewPlay.hidden = false;
});

appPreview.addEventListener('close', () => {
  appPreviewVideo.pause();
});

const testimonialTrack = document.querySelector('#testimonial-track');
const testimonialControls = document.querySelector('.testimonial-controls');
const testimonialPlayback = document.querySelector('#testimonial-playback');
let testimonialTimer = null;

function moveTestimonials(direction) {
  const [first, second] = testimonialTrack.children;
  const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  const end = testimonialTrack.scrollWidth - testimonialTrack.clientWidth;
  const current = testimonialTrack.scrollLeft;
  let left = Math.max(0, Math.min(end, current + direction * distance));

  if (direction > 0 && current >= end - 2) left = 0;
  if (direction < 0 && current <= 2) left = end;

  testimonialTrack.scrollTo({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}

function stopTestimonials() {
  window.clearInterval(testimonialTimer);
  testimonialTimer = null;
  testimonialPlayback.textContent = 'Play';
}

function startTestimonials() {
  testimonialPlayback.textContent = 'Pause';
  testimonialTimer = window.setInterval(() => {
    const { top, bottom } = testimonialTrack.getBoundingClientRect();
    if (document.hidden || top >= window.innerHeight || bottom <= 0
        || testimonialTrack.matches(':hover, :focus-within')) return;

    moveTestimonials(1);
  }, 5500);
}

testimonialControls.hidden = false;
if (reducedMotion.matches) stopTestimonials();
else startTestimonials();

reducedMotion.addEventListener('change', (event) => {
  if (event.matches) stopTestimonials();
});

testimonialPlayback.addEventListener('click', () => {
  if (testimonialTimer === null) startTestimonials();
  else stopTestimonials();
});

testimonialControls.querySelectorAll('[data-testimonial-step]').forEach((button) => {
  button.addEventListener('click', () => {
    stopTestimonials();
    moveTestimonials(Number(button.dataset.testimonialStep));
  });
});
