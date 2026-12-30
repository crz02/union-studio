'use strict';
const get = id => document.getElementById(id);
const dayMs = 86400000;
const storageKey = 'parkside.demo.v2';
const services = Array.from(document.querySelectorAll('.row input'));
const translated = Array.from(document.querySelectorAll('[data-bn]'));
translated.forEach(el => { el.dataset.en = el.textContent; });
const t = (en, bn) => bengali ? bn : en;
const money = price => '₹' + price.toLocaleString('en-IN');
const dayLabel = date => new Intl.DateTimeFormat(t('en-IN','bn-IN'), {
  timeZone:'Asia/Kolkata', weekday:'short', day:'numeric', month:'short'
}).format(date);
const clock = minutes => {
  const h = Math.floor(minutes / 60);
  const time = (h % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0');
  const period = h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : 'সন্ধ্যা';
  return t(time + (h < 12 ? ' am' : ' pm'), period + ' ' + time);
};
const node = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
let bengali = false;
let temporary = false;
let visits = [];
const dateField = get('date'), timeField = get('time');
const carType = id => Array.from(get('car').options).find(option => option.value === id);
const chosen = () => services.filter(s => s.checked).map(s => s.id);
function estimate(ids) {
  const selected = services.filter(s => ids.includes(s.id));
  return {
    price: selected.reduce((sum, s) => sum + Number(s.dataset.price), 0),
    minutes: selected.reduce((sum, s) => sum + Number(s.dataset.minutes), 0),
    names: selected.map(s => s.closest('label').querySelector('strong').textContent).join(', ')
  };
}

// Dates are represented by UTC midnight of the Kolkata calendar day.
const today = () => Math.floor((Date.now() + 330 * 60000) / dayMs) * dayMs;
function starts(date, minutes) {
  const result = [];
  const reserved = visits.filter(v => v.date === date);
  for (let start = 540; start + minutes <= 1080; start += 30) {
    if (!reserved.some(v => start < v.start + estimate(v.ids).minutes && start + minutes > v.start)) {
      result.push(start);
    }
  }
  return result;
}
function days(minutes) {
  const result = [];
  for (let date = today() + dayMs; result.length < 5; date += dayMs) {
    if (new Date(date).getUTCDay() && starts(date, minutes).length) result.push(date);
  }
  return result;
}
function populate(field, values, format) {
  const previous = Number(field.value);
  field.replaceChildren(...values.map(value => new Option(format(value), String(value))));
  if (values.includes(previous)) field.value = String(previous);
}
function refresh() {
  const {price, minutes} = estimate(chosen());
  populate(dateField, days(minutes || 30), dayLabel);
  populate(timeField, starts(Number(dateField.value), minutes || 30), clock);
  get('cost').textContent = money(price);
  const finish = clock(Number(timeField.value) + minutes);
  get('finish').textContent = minutes
    ? t(minutes + ' min · Ready around ' + finish, minutes + ' মিনিট · কাজ শেষ হবে প্রায় ' + finish)
    : t('Select a service to see the finish time.', 'প্রথমে একটি পরিষেবা বেছে নিন।');
  get('request').disabled = !minutes;
  get('error').textContent = '';
}
function valid(v) {
  return v && carType(v.car) && Array.isArray(v.ids) && v.ids.length && v.ids.length <= services.length &&
    v.ids.every(id => services.some(s => s.id === id)) && Number.isSafeInteger(v.date) &&
    v.date > 0 && v.date < 8640000000000000 && v.date % dayMs === 0 &&
    Number.isInteger(v.start) && v.start % 30 === 0 && v.start >= 540 &&
    v.start + estimate(v.ids).minutes <= 1080 && typeof v.confirmed === 'boolean';
}
function loadVisits() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    visits = Array.isArray(saved) ? saved.filter(valid) : [];
    bengali = localStorage.getItem('parkside.language') === 'bn';
  } catch { temporary = true; }
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(visits)); }
  catch { temporary = true; }
  refresh();
  renderVisits();
}
function action(label, handler) {
  const button = node('button', label);
  button.type = 'button';
  button.onclick = handler;
  return button;
}
function showVisits() {
  get('visits').focus({preventScroll:true});
  get('visits').scrollIntoView({block:'start'});
}
function renderVisits() {
  const list = get('requests');
  list.replaceChildren();
  get('notice').textContent = !visits.length
    ? t('No bookings yet. Choose a service above to get started.', 'এখনও কোনও বুকিং নেই। উপরে একটি পরিষেবা বেছে নিন।')
    : temporary
      ? t('Storage unavailable. Demo bookings will disappear on reload.', 'রিলোড করলে ডেমো বুকিং মুছে যাবে।')
      : t('Demo bookings are saved only in this browser.', 'ডেমো বুকিং শুধু এই ব্রাউজারে থাকে।');
  for (const visit of visits) {
    const item = node('article', '');
    const {names,price,minutes} = estimate(visit.ids);
    const past = visit.date < today() || (visit.date === today() && Date.now() >= visit.date + (visit.start - 330) * 60000);
    const status = past ? t('Past booking','পুরনো বুকিং') : visit.confirmed
      ? t('Confirmed by garage', 'গ্যারেজ বুকিং নিশ্চিত করেছে') : t('Awaiting confirmation','গ্যারেজের অনুমোদন বাকি');
    const when = dayLabel(visit.date) + ' · ' + clock(visit.start) + ' – ' + clock(visit.start + minutes);
    const what = carType(visit.car).textContent + ' · ' + names + ' · ' + money(price);
    item.append(node('h3', status), node('p', when), node('p', what));
    if (!visit.confirmed && !past) {
      const desk = node('details', '');
      desk.append(node('summary', t('Try the garage owner’s view', 'গ্যারেজ মালিকের দিক থেকে দেখুন')),
        node('p', t('Check the requested time and services above, then confirm the visit.', 'সময় ও পরিষেবা দেখে বুকিং নিশ্চিত করুন।')),
        action(t('Confirm booking','বুকিং নিশ্চিত করুন'), () => {
          visit.confirmed = true;
          save();
          showVisits();
        }));
      item.append(desk);
    }
    const actions = node('div','');
    actions.className = 'actions';
    const share = node('a', t('Share on WhatsApp','WhatsApp-এ শেয়ার করুন'));
    share.className = 'share';
    share.target = '_blank';
    share.rel = 'noopener noreferrer';
    const message = ['Parkside Auto · Salt Lake, Kolkata',t('Demo only. No real appointment.', 'ডেমো মাত্র। আসল বুকিং নয়।'),status,when,what].join('\n');
    share.href = 'https://wa.me/?text=' + encodeURIComponent(message);
    actions.append(share, action(t('Remove booking','বুকিং মুছুন'), () => {
      visits = visits.filter(v => v !== visit);
      save();
      showVisits();
    }));
    item.append(actions);
    list.append(item);
  }
}
function translate() {
  document.documentElement.lang = t('en-IN', 'bn');
  get('lang').textContent = t('বাংলা','English');
  get('lang').lang = t('bn','en');
  translated.forEach(el => { el.textContent = t(el.dataset.en, el.dataset.bn); });
  refresh();
  renderVisits();
}
get('lang').onclick = () => {
  bengali = !bengali;
  try { localStorage.setItem('parkside.language', t('en','bn')); } catch {}
  translate();
};
get('services').onchange = refresh;
get('services').onsubmit = event => {
  event.preventDefault();
  const ids = chosen(), date = Number(dateField.value), start = Number(timeField.value);
  const {minutes} = estimate(ids);
  if (!minutes || !days(minutes).includes(date) || !starts(date, minutes).includes(start)) {
    refresh();
    get('error').textContent = t('Please select services and check your time again.', 'পরিষেবা ও সময় আবার দেখে নিন।');
    return;
  }
  visits.unshift({ids, date, start, car:get('car').value, confirmed:false});
  services.forEach(s => { s.checked = false; });
  save();
  showVisits();
};
window.addEventListener('storage', event => {
  if (event.key !== storageKey || temporary) return;
  loadVisits();
  translate();
});
loadVisits();
translate();
