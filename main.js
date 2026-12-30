'use strict';
const byId = id => document.getElementById(id);
const config = window.studio || {};
const nav = byId('links'), toggle = byId('toggle');
function menu(isOpen) {
  nav.classList.toggle('open', isOpen);
  toggle.setAttribute('aria-expanded', String(isOpen));
}
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('open')) {menu(false);toggle.focus()} });

function el(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
for(const project of config.projects || []) {
  if (!project.title || !project.description) continue;
  const card = document.createElement('article');
  const copy = el('div', '');
  const label = project.type === 'Client work' ? 'Client work' : 'Concept';
  copy.append(el('small', [label, project.sector].filter(Boolean).join(' · ')),
    el('h3', project.title), el('p', project.description));
  const linked = /^(https:\/\/|\.\/)/i.test(project.url || '');
  if (project.menu && project.draft) {
    card.className = 'whatsapp-project';
    const links = el('div', '');
    const menuLink = el('a', 'View menu ↗');
    menuLink.href = project.menu;
    const draftLink = el('a', 'Try WhatsApp ↗');
    draftLink.href = 'https://wa.me/?text=' + encodeURIComponent(project.draft);
    draftLink.target = '_blank';
    draftLink.rel = 'noopener noreferrer';
    links.append(menuLink, draftLink);
    copy.append(links);
  } else if (linked) {
    const link = el('a', 'View website ↗');
    link.href = project.url;
    link.setAttribute('aria-label', 'View ' + project.title + ' website');
    copy.append(link);
  }
  if (project.image) {
    const cover = el('div', '');
    cover.className = 'cover';
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => cover.remove();
    img.src = project.image;
    cover.append(img);
    card.append(cover);
  }
  card.append(copy);
  byId('projects').append(card);
  byId('workLink').hidden=byId('work').hidden=false;
}
// The walkthrough is a local simulation. It never reads or submits personal details.
const examples = [
  {
    name: 'Parkside Auto', area: 'Salt Lake', art: 'car', tint: '#ffebd4',
    guide: 'Book a service as a customer, then confirm it as the garage owner.',
    ownerGuide: 'You’re the garage owner. Check the service and time, then confirm the booking.',
    resultGuide: 'Your customer gets a booking summary with the price, location and expected finish time.',
    title: 'Choose a service', item: 'Service',
    items: [
      {name: 'Car wash', price: 399, minutes: 30, detail: 'Exterior foam wash, wheel cleaning and a hand dry.'},
      {name: 'AC check', price: 599, minutes: 45, detail: 'Cooling test, vent check and leak inspection. Repairs and gas refills cost extra.'},
      {name: 'Oil change', price: 1299, minutes: 60, detail: 'Includes up to 3 litres of engine oil, a new oil filter and labour.'}
    ],
    choices: [10, 13, 16],
    request: 'Request booking', incoming: 'New booking request', action: 'Confirm booking',
    done: 'Booking confirmed', next: 'Bring your car 10 minutes early and pay at the garage after the service.'
  },
  {
    name: 'Banyan Classes', area: 'New Town', art: 'books', tint: '#deeaf9',
    guide: 'Choose a free trial class as a student. Then reserve the seat as the centre owner.',
    ownerGuide: 'You run the centre. Check the student’s subject and preferred time, then reserve a seat.',
    resultGuide: 'The student gets a class schedule, the centre location and a short list of what to bring.',
    title: 'Choose a free trial', item: 'Class',
    items: [
      {name: 'Class 10 maths', price: 0, minutes: 60, detail: 'Solve quadratic equations with a teacher and practise two exam questions.'},
      {name: 'Class 12 physics', price: 0, minutes: 60, detail: 'Explore electric circuits and work through a sample board exam problem.'},
      {name: 'Spoken English', price: 0, minutes: 45, detail: 'Practise introductions in pairs and get personal feedback on pronunciation.'}
    ],
    choices: [15, 17, 19],
    request: 'Request a seat', incoming: 'New trial request', action: 'Reserve seat',
    done: 'Seat reserved', next: 'Bring a notebook and pen. Check in at reception 5 minutes before class.'
  },
  {
    name: 'Fold & Pack', area: 'Topsia', art: 'boxes', tint: '#e0efdf',
    guide: 'Choose a box size and quantity. Save 5% on 250 or 10% on 500, then try sending the quote as the supplier.',
    ownerGuide: 'You’re the supplier. Check the order size, total and pickup time before sending your quote.',
    resultGuide: 'The buyer gets an itemised quote and a pickup estimate before committing to an order.',
    title: 'Choose a box size', item: 'Product',
    items: [
      {name: 'Small box', price: 8, size: '20 × 15 × 10 cm', detail: 'Lightweight 3-ply cardboard for jewellery, soaps and small gifts.'},
      {name: 'Medium box', price: 12, size: '30 × 25 × 15 cm', detail: '3-ply cardboard for folded clothing, books and gift sets.'},
      {name: 'Large box', price: 18, size: '40 × 30 × 20 cm', detail: 'Reinforced 5-ply cardboard for larger parcels and bundled orders.'}
    ],
    choices: [100, 250, 500], unit: 'boxes',
    request: 'Request a quote', incoming: 'New quote request', action: 'Send quote',
    done: 'Quote sent', next: 'This quote is valid for 7 days. Pickup is free. Delivery costs extra. No order has been placed.'
  }
];
const tabs = [...byId('types').querySelectorAll('button')];
const panel = byId('demoPanel');
const rupees = price => price ? '₹' + price.toLocaleString('en-IN', {minimumFractionDigits: Number.isInteger(price) ? 0 : 2}) : 'Free';
let business, item, choice, appointmentDay;

function tomorrowInKolkata() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short'
  }).format(Date.now() + 86400000);
}

function clock(minutes) {
  const hour = Math.floor(minutes / 60);
  const part = minutes % 60;
  return (hour % 12 || 12) + (part ? ':' + String(part).padStart(2, '0') : '') + (hour < 12 ? ' am' : ' pm');
}

function timeRange() {
  return clock(choice * 60) + ' – ' + clock(choice * 60 + item.minutes);
}

function pickupTime() {
  return boxLeadTime(choice) + ' working days';
}

function itemInfo(product) {
  return product.size || product.minutes + ' min';
}

function amount() {
  return rupees(business.unit ? choice * boxRate(item.price, choice) : item.price);
}

function button(text, style, handle) {
  const node = el('button', text);
  node.className = style;
  node.onclick = handle;
  return node;
}

function screen(title, focus = true) {
  panel.classList.remove('sample-done');
  byId('shopName').textContent = business.name;
  byId('shopArea').textContent = business.area + ', Kolkata';
  const heading = el('h3', title);
  heading.tabIndex = -1;
  panel.replaceChildren(heading);
  if (focus) heading.focus({preventScroll: true});
}

function showBusiness(index) {
  business = examples[index];
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
  byId('walkthrough').style.setProperty('--tint', business.tint);
  for (const example of examples) {
    byId(example.art).style.display = example === business ? '' : 'none';
  }
  showItems(false);
}

function showItems(focus = true) {
  byId('demoGuide').textContent = business.guide;
  screen(business.title, focus);
  const list = el('div', '');
  list.className = 'sample-list';
  for (const option of business.items) {
    const row = button('', 'sample-row', () => {
      appointmentDay = business.unit ? null : tomorrowInKolkata();
      item = option;
      choice = business.choices[0];
      showOptions();
    });
    const label = el('span', option.name);
    label.append(el('small', itemInfo(option)));
    row.append(label, el('span', rupees(option.price) + (business.unit ? ' each' : '')));
    list.append(row);
  }
  panel.append(list);
}

function showOptions() {
  byId('demoGuide').textContent = business.guide;
  screen(item.name);
  const edit = button('Change', 'sample-edit', () => showItems());
  edit.setAttribute('aria-label', 'Change ' + business.item.toLowerCase());
  const description = el('p', item.detail);
  description.className = 'sample-detail';
  const prompt = business.unit ? 'How many boxes?' : 'Pick a time · ' + appointmentDay;
  const estimate = el('output', '');
  estimate.className = 'sample-estimate';
  estimate.setAttribute('aria-live', 'polite');
  function updateEstimate() {
    const summary = business.unit ? choice + ' × ' + rupees(boxRate(item.price, choice)) : timeRange();
    estimate.replaceChildren(el('span', summary), el('strong', amount()));
  }
  updateEstimate();
  const options = el('div', '');
  options.className = 'sample-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', prompt);
  for (const value of business.choices) {
    const chip = button(business.unit ? String(value) : clock(value * 60), '', () => {
      choice = value;
      updateEstimate();
      for (const other of options.children) other.setAttribute('aria-pressed', String(other === chip));
    });
    chip.setAttribute('aria-pressed', String(value === choice));
    options.append(chip);
  }
  const label = el('p', prompt);
  label.className = 'sample-prompt';
  panel.append(edit, description, label, options, estimate,
    button(business.request, 'btn black', () => showRequest(false)));
}

function showRequest(complete) {
  byId('demoGuide').textContent = complete ? business.resultGuide : business.ownerGuide;
  screen(complete ? business.done : business.incoming);
  panel.classList.toggle('sample-done', complete);
  const details = el('dl', '');
  function line(label, value) {
    details.append(el('dt', label), el('dd', value));
  }
  if (!complete) line('Customer', 'Riya Sen · 98••• ••410');
  line(business.item, item.name);
  if (complete) line('Location', business.area + ', Kolkata');
  if (business.unit) {
    line('Dimensions', item.size);
    line('Quantity', choice + ' × ' + rupees(boxRate(item.price, choice)));
    line('Ready in', pickupTime());
    line('Quote total', amount());
  } else {
    line('Date', appointmentDay);
    line('Time', timeRange());
    line('Price', amount());
  }
  panel.append(details);
  if (complete) {
    const next = el('p', business.next);
    next.className = 'sample-next';
    panel.append(next, button('Try again', 'btn line', () => showItems()));
  } else {
    panel.append(button('Edit', 'sample-edit', showOptions),
      button(business.action, 'btn black', () => showRequest(true)));
  }
  byId('shopName').textContent = complete ? business.name : 'Owner’s inbox';
  byId('shopArea').textContent = complete ? 'Customer view' : business.name;
}

tabs.forEach((tab, i) => tab.onclick = () => showBusiness(i));
showBusiness(0);
byId('walkthrough').hidden = false;

// Each link also works without the dialog. Only the chosen package goes in the URL.
const modal = byId('planner');
const requestFrame = modal.querySelector('iframe');
// Use Google's full page on narrow screens to avoid a second scroll area above the keyboard.
const compact = window.matchMedia('(max-width: 580px)');
if (typeof modal.showModal === 'function') {
  document.querySelectorAll('[data-plan]').forEach(link => {
    link.addEventListener('click', event => {
      if (compact.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = new URL(link.href);
      byId('openForm').href = url.href;
      url.searchParams.set('embedded', 'true');
      requestFrame.src = url.href;
      modal.showModal();
    });
  });
  byId('close').onclick = () => modal.close();
  modal.addEventListener('close', () => requestFrame.removeAttribute('src'));
}
