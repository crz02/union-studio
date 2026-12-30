'use strict';
const get = id => document.getElementById(id);
const menu = get('menu');
function showMenu(open) {
  get('nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menu.focus();
  }
});

// Fictional inventory. No personal data, network requests or persistent storage.
const services = [
  {id: 'wash', name: 'Car wash', price: 399, minutes: 30},
  {id: 'ac', name: 'AC check', price: 599, minutes: 45},
  {id: 'oil', name: 'Oil change', price: 1299, minutes: 60}
];
const money = amount => '₹' + amount.toLocaleString('en-IN');
const clock = m => ((Math.floor(m / 60) % 12) || 12) + (m % 60 ? ':' + String(m % 60).padStart(2,'0') : '') + (m >= 720 ? ' pm' : ' am');
const indianDate = options => new Intl.DateTimeFormat('en-IN', {timeZone: 'Asia/Kolkata', ...options});
const day = indianDate({weekday: 'short'});
const date = indianDate({day: 'numeric', month: 'short'});
function workshopDays(now) {
  const result = [];
  for (let offset = 1; result.length < 5; offset++) {
    const next = now + offset * 86400000;
    if (day.format(next) !== 'Sun') result.push(next);
  }
  return result;
}
function availableStarts(minutes) {
  return [9, 11, 13, 15, 16, 17].map(hour => hour * 60).filter(start => start + minutes <= 18 * 60);
}
const modal = get('booking');
const fields = get('fields');
const estimate = get('estimate');
const next = get('next');
const prev = get('prev');
const titles = ['Choose services', 'Pick a date & time', 'Review your visit', 'Sample request ready'];
const actions = ['Choose a slot →', 'Review visit →', 'Create demo request', 'Done'];
let chosen, days, visit, start, step;

function node(tag, text) {
  const part = document.createElement(tag);
  part.textContent = text;
  return part;
}
function selected() { return services.filter(service => chosen.has(service.id)); }
function duration() { return selected().reduce((sum, s) => sum + s.minutes, 0); }
function totals() {
  const price = selected().reduce((sum, s) => sum + s.price, 0);
  next.disabled = !chosen.size;
  estimate.replaceChildren(node('span', 'Estimate · ' + duration() + ' min'), node('strong', money(price)));
}
function chooseServices() {
  fields.append(node('p', 'Pick one or more for the same visit.'));
  for (const service of services) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = chosen.has(service.id);
    input.onchange = () => {
      if (input.checked) chosen.add(service.id);
      else chosen.delete(service.id);
      if (!availableStarts(duration()).includes(start)) start = null;
      totals();
    };
    const text = node('span', service.name);
    text.append(node('small', service.minutes + ' min'));
    label.append(input, text, node('b', money(service.price)));
    fields.append(label);
  }
}
function choiceGroup(legend, values, active, choose, isTime) {
  const group = document.createElement('fieldset');
  const options = document.createElement('div');
  options.className = isTime ? 'choices times' : 'choices';
  for (const value of values) {
    const button = node('button', isTime ? clock(value) : day.format(value));
    if (!isTime) button.append(node('strong', date.format(value)));
    button.setAttribute('aria-pressed', String(active === value));
    button.onclick = () => {
      for (const option of options.children) option.setAttribute('aria-pressed', String(option === button));
      choose(value);
    };
    options.append(button);
  }
  group.append(node('legend', legend), options);
  fields.append(group);
}
function pickSlot() {
  const times = availableStarts(duration());
  if (!times.includes(start)) start = times[0];
  const summary = node('p', '');
  summary.className = 'note';
  summary.setAttribute('aria-live', 'polite');
  function refresh() {
    summary.textContent = day.format(visit) + ', ' + date.format(visit) + ' · ' + clock(start) + ' – ' + clock(start + duration());
  }
  choiceGroup('Next workshop days', days, visit, value => { visit = value; refresh(); }, false);
  choiceGroup('Start time in Kolkata', times, start, value => { start = value; refresh(); }, true);
  refresh();
  fields.append(summary);
}
function review() {
  fields.append(node('p', step === 2 ? 'Check your estimate before creating a sample request.' : 'Here’s what the garage would receive. A real appointment would need confirmation from the team.'));
  const list = document.createElement('dl');
  function row(key, value) {
    const div = document.createElement('div');
    div.append(node('dt', key), node('dd', value));
    list.append(div);
  }
  row('Garage', 'Salt Lake, Kolkata');
  row('Date', day.format(visit) + ', ' + date.format(visit));
  row('Time', clock(start) + ' – ' + clock(start + duration()));
  for (const service of selected()) row(service.name, money(service.price));
  fields.append(list);
}
function render(index) {
  step = index;
  get('step').textContent = step === 3 ? 'Parkside Auto · Demo' : 'Demo booking · Step ' + (step + 1) + ' of 3';
  get('stepTitle').textContent = titles[step];
  prev.hidden = step === 0;
  prev.textContent = step === 3 ? 'Start again' : 'Back';
  next.textContent = actions[step];
  fields.replaceChildren();
  if (step === 0) chooseServices();
  else if (step === 1) pickSlot();
  else review();
  totals();
  modal.scrollTop = 0;
  if (modal.open) get('stepTitle').focus({preventScroll:true});
}
function reset(id) {
  chosen = new Set(id ? [id] : []);
  days = workshopDays(Date.now());
  visit = days[0];
  start = null;
  render(0);
}
for (const trigger of document.querySelectorAll('[data-book]')) {
  trigger.onclick = () => {
    reset(trigger.dataset.book);
    modal.showModal();
    get('stepTitle').focus({preventScroll:true});
  };
}
get('close').onclick = () => modal.close();
prev.onclick = () => step === 3 ? reset() : render(step - 1);
next.onclick = () => {
  if (step === 3) modal.close();
  else if (chosen.size) render(step + 1);
};
