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
  if(project.image) {
    const img = new Image();
    img.alt=project.title+' website preview'; img.loading='lazy';
    img.onerror=()=>img.remove(); img.src=project.image; card.append(img);
  }
  const label = project.type==='Client work'?'Client work':'Concept';
  card.append(el('small',[label,project.sector].filter(Boolean).join(' · ')),el('h3',project.title),el('p',project.description));
  if(/^https:\/\//i.test(project.url || '')) {
    const link=el('a','View website');link.href=project.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);
  }
  byId('projects').append(card);
  byId('workLink').hidden=byId('work').hidden=false;
}
// The walkthrough is a local simulation. It never reads or submits personal details.
const examples = [
  {
    name: 'Parkside Auto', area: 'Salt Lake', art: 'car', tint: '#ffebd4',
    guide: 'Book a car service as a customer. Then see how the garage owner confirms it.',
    title: 'Choose a service', item: 'Service',
    items: [['Car wash', 399], ['AC check', 599], ['Oil change', 1299]],
    choices: ['10 am', '1 pm', '4 pm'], when: 'tomorrow',
    request: 'Request booking', incoming: 'New booking request', action: 'Confirm booking',
    done: 'Booking confirmed', next: 'The customer now has a time to bring in their car.'
  },
  {
    name: 'Banyan Classes', area: 'New Town', art: 'books', tint: '#deeaf9',
    guide: 'Choose a free trial class as a student. Then reserve the seat as the centre owner.',
    title: 'Choose a free trial', item: 'Class',
    items: [['Class 10 maths', 0], ['Class 12 physics', 0], ['Spoken English', 0]],
    choices: ['3 pm', '5 pm', '7 pm'], when: 'tomorrow',
    request: 'Request a seat', incoming: 'New trial request', action: 'Reserve seat',
    done: 'Seat reserved', next: 'The student now knows when to attend their free trial.'
  },
  {
    name: 'Fold & Pack', area: 'Topsia', art: 'boxes', tint: '#e0efdf',
    guide: 'Choose boxes for a bulk order. Then see how the supplier works out the price and sends a quote.',
    title: 'Choose a box size', item: 'Product',
    items: [['Small box', 8], ['Medium box', 12], ['Large box', 18]],
    choices: ['100', '250', '500'], unit: 'boxes',
    request: 'Request a quote', incoming: 'New quote request', action: 'Send quote',
    done: 'Quote sent', next: 'The buyer can now review the total before placing an order.'
  }
];
const tabs = [...byId('types').querySelectorAll('button')];
const panel = byId('demoPanel');
const rupees = price => price ? '₹' + price.toLocaleString('en-IN') : 'Free';
let business, item, choice;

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
  byId('demoGuide').textContent = business.guide;
  byId('walkthrough').style.setProperty('--tint', business.tint);
  for (const example of examples) {
    byId(example.art).style.display = example === business ? '' : 'none';
  }
  showItems(false);
}

function showItems(focus = true) {
  screen(business.title, focus);
  const list = el('div', '');
  list.className = 'sample-list';
  for (const option of business.items) {
    const row = button(option[0], 'sample-row', () => {
      item = option;
      choice = business.choices[0];
      showOptions();
    });
    row.append(el('span', rupees(option[1]) + (business.unit ? ' each' : '')));
    list.append(row);
  }
  panel.append(list);
}

function showOptions() {
  screen(item[0]);
  const edit = button('Change', 'sample-edit', () => showItems());
  edit.setAttribute('aria-label', 'Change ' + business.item.toLowerCase());
  const prompt = business.unit ? 'How many boxes?' : 'Pick a time for ' + business.when;
  const options = el('div', '');
  options.className = 'sample-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', prompt);
  for (const value of business.choices) {
    const chip = button(value, '', () => {
      choice = value;
      for (const other of options.children) other.setAttribute('aria-pressed', String(other === chip));
    });
    chip.setAttribute('aria-pressed', String(value === choice));
    options.append(chip);
  }
  panel.append(edit, el('p', prompt), options, button(business.request, 'btn black', () => showRequest(false)));
}

function showRequest(complete) {
  const total = rupees(item[1] * (business.unit ? Number(choice) : 1));
  screen(complete ? business.done : business.incoming);
  panel.classList.toggle('sample-done', complete);
  const details = el('dl', '');
  function line(label, value) {
    details.append(el('dt', label), el('dd', value));
  }
  if (!complete) line('Customer', 'Riya Sen · 98••• ••410');
  line(business.item, item[0]);
  if (business.unit) {
    line('Quantity', choice + ' × ' + rupees(item[1]));
    line('Quote total', total);
  } else {
    line('Time', 'Tomorrow, ' + choice);
    line('Price', total);
  }
  panel.append(details);
  if (complete) {
    panel.append(el('p', business.next), button('Try again', 'btn line', () => showItems()));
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
