'use strict';
const get = id => document.getElementById(id);
const key = 'banyan.trials.v1';
const courses = Array.from(document.querySelectorAll('input[name=course]'));
const labels = Array.from(document.querySelectorAll('[data-bn]'));
labels.forEach(el => { el.dataset.en = el.textContent; });
const lessons = {
  maths: ['Solve quadratic equations with a teacher and practise two exam questions.', 'শিক্ষকের সঙ্গে দ্বিঘাত সমীকরণ সমাধান করুন ও পরীক্ষার দুটি প্রশ্নের অনুশীলন করুন।'],
  physics: ['Explore electric circuits and work through a board exam problem.', 'একটি সরল বর্তনীর চিত্র আঁকুন ও বোর্ড পরীক্ষার একটি প্রশ্নের সমাধান করুন।'],
  english: ['Practise introductions in pairs and get feedback on pronunciation.', 'জোড়ায় জোড়ায় নিজের পরিচয় দেওয়ার অনুশীলন করুন ও উচ্চারণের ভুল শুধরে নিন।']
};
const subject = course => course.closest('label').querySelector('strong').textContent;
const courseFor = id => courses.find(course => course.value === id);
const selected = () => courses.find(course => course.checked);
const date = get('date'), role = get('role');
let bn = false, temporary = false, records = [];
const t = (en, bengali) => bn ? bengali : en;
const minute = 60000, day = 86400000, ist = 330 * minute;
const end = (course, start) => start + Number(course.dataset.minutes) * minute;

// Start at tomorrow in Kolkata and show two weeks of the selected batch.
function slots(course, now = Date.now()) {
  const days = course.dataset.days.split(',').map(Number);
  const midnight = Math.floor((now + ist) / day) * day;
  const result = [];
  for (let i = 1; i <= 14; i++) {
    const local = midnight + i * day;
    if (days.includes(new Date(local).getUTCDay())) {
      result.push(local + Number(course.dataset.hour) * 60 * minute - ist);
    }
  }
  return result;
}
function when(course, start) {
  const locale = t('en-IN', 'bn-IN');
  const fmt = options => new Intl.DateTimeFormat(locale, {timeZone:'Asia/Kolkata', ...options});
  const dayName = fmt({weekday:'short',day:'numeric',month:'short'}).format(start);
  const time = fmt({hour:'numeric',minute:'2-digit',hour12:true});
  return dayName + ' · ' + time.format(start) + ' – ' + time.format(end(course,start));
}
function load() {
  try {
    bn = localStorage.getItem('banyan.language') === 'bn';
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(data)) records = data.filter(r => {
      const course = r && courseFor(r.id);
      return course && ['student','parent'].includes(r.role) && typeof r.confirmed === 'boolean' &&
        Number.isSafeInteger(r.start) && r.start > Date.now() && slots(course, r.start-day).includes(r.start);
    });
  } catch { temporary = true; }
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(records)); }
  catch { temporary = true; }
  refresh();
  renderList();
}
function refresh() {
  const course = selected();
  const saved = records.find(r => r.id === course.value);
  const times = slots(course);
  const previous = Number(date.value);
  get('subject').textContent = subject(course) + ' · ' + course.dataset.minutes + t(' min',' মিনিট');
  get('lesson').textContent = t(...lessons[course.value]);
  date.replaceChildren(...times.map(start => new Option(when(course,start),String(start))));
  if (times.includes(previous)) date.value = String(previous);
  else if (saved && times.includes(saved.start)) {
    role.value = saved.role;
    date.value = String(saved.start);
  }
  get('error').textContent = '';
  updateButton();
}
function updateButton() {
  const record = records.find(r => r.id === selected().value);
  const same = record && record.start === Number(date.value) && record.role === role.value;
  const button = get('register');
  button.disabled = false;
  button.textContent = same ? t('View my trial','আমার ক্লাস দেখুন')
    : record ? t('Update trial request','অনুরোধ বদলান') : t('Request a free trial','ফ্রি ক্লাসের আবেদন করুন');
}
function el(tag, text) {
  const elem = document.createElement(tag);
  elem.textContent = text;
  return elem;
}
function button(text, action) {
  const b = el('button', text);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function reveal(section) {
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
}
function renderList() {
  const list = get('list');
  list.replaceChildren();
  get('status').textContent = !records.length
    ? t('No trial requests yet. Choose a course above to try one.', 'এখনও কোনও আবেদন নেই। উপরে একটি কোর্স বেছে নিন।')
    : temporary ? t('Storage unavailable. Requests will disappear on reload.', 'রিলোড করলে আবেদন মুছে যাবে।')
    : t('Demo requests are saved only in this browser.', 'ডেমো আবেদন শুধু এই ব্রাউজারে থাকে।');
  for (const record of records) {
    const course = courseFor(record.id);
    const time = when(course, record.start);
    const status = record.confirmed ? t('Seat reserved','আসন সংরক্ষিত') : t('Awaiting confirmation','অনুমোদন বাকি');
    const person = record.role === 'parent' ? t('Parent or guardian','অভিভাবক') : t('Student','শিক্ষার্থী');
    const item = el('article','');
    item.append(el('h3',subject(course) + ' · ' + status), el('p',time),
      el('p',person + ' · ' + t('New Town, Kolkata · Free trial', 'নিউ টাউন, কলকাতা · ফ্রি ক্লাস')));
    if (record.confirmed) {
      item.append(el('p',t('Bring a notebook and pen. Arrive 5 minutes early.', 'খাতা ও কলম নিয়ে ৫ মিনিট আগে আসুন।')));
    } else {
      const desk = el('details','');
      desk.append(el('summary',t('Try the centre owner’s view','সেন্টার মালিকের দিক থেকে দেখুন')),
        el('p',t('Check the course and time above, then reserve the seat.', 'কোর্স ও সময় দেখে আসন সংরক্ষণ করুন।')),
        button(t('Reserve seat','আসন সংরক্ষণ করুন'), () => {
          record.confirmed = true;
          save();
          reveal(get('registrations'));
        }));
      item.append(desk);
    }
    const actions = el('div','');
    actions.className = 'actions';
    const share = el('a',t('Share on WhatsApp','WhatsApp-এ শেয়ার করুন'));
    share.className = 'button';
    share.target = '_blank';
    share.rel = 'noopener noreferrer';
    const message = ['Banyan Classes · New Town, Kolkata', t('Demo only. No real seat is booked.', 'এটি ডেমো। আসল আসন বুক হয়নি।'), subject(course), time, status].join('\n');
    share.href = 'https://wa.me/?text=' + encodeURIComponent(message);
    actions.append(share, button(t('Change trial','ক্লাস বদলান'), () => {
      course.checked = true;
      role.value = record.role;
      refresh();
      if (slots(course).includes(record.start)) date.value = String(record.start);
      updateButton();
      date.focus({preventScroll:true});
      get('trial').scrollIntoView({block:'start'});
    }), button(t('Remove','মুছুন'), () => {
      records = records.filter(r => r !== record);
      save();
      reveal(get('registrations'));
    }));
    item.append(actions);
    list.append(item);
  }
}
function translate() {
  document.documentElement.lang = t('en-IN','bn');
  get('language').textContent = t('বাংলা','English');
  get('language').lang = t('bn','en');
  labels.forEach(el => { el.textContent = t(el.dataset.en,el.dataset.bn); });
  refresh();
  renderList();
}
get('language').onclick = () => {
  bn = !bn;
  try { localStorage.setItem('banyan.language',t('en','bn')); } catch {}
  translate();
};
for (const course of courses) course.onchange = refresh;
date.onchange = role.onchange = updateButton;
get('courses').onsubmit = event => {
  event.preventDefault();
  const course = selected();
  const start = Number(date.value);
  if (!slots(course).includes(start)) {
    refresh();
    get('error').textContent = t('Please check the new dates and try again.', 'নতুন তারিখ দেখে আবার চেষ্টা করুন।');
    return;
  }
  const saved = records.find(r => r.id === course.value);
  const confirmed = Boolean(saved && saved.start === start && saved.confirmed);
  records = records.filter(r => r.id !== course.value);
  records.unshift({id:course.value,start,role:role.value,confirmed});
  save();
  reveal(get('registrations'));
};
window.addEventListener('storage', event => {
  if (event.key !== key || temporary) return;
  load();
  translate();
});
load();
translate();
