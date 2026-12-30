'use strict';
const get = id => document.getElementById(id);
const products = Array.from(document.querySelectorAll('select[data-price]'));
const labels = Array.from(document.querySelectorAll('[data-bn]'));
labels.forEach(label => { label.dataset.en = label.textContent; });
const storeKey = 'foldpack.quotes.v1';
const week = 7 * 86400000;
let records = [], bn = false, temporary = false;
const t = (en, bengali) => bn ? bengali : en;
const money = amount => '₹' + amount.toLocaleString('en-IN', {minimumFractionDigits: Number.isInteger(amount) ? 0 : 2});
const dateText = time => new Intl.DateTimeFormat(t('en-IN','bn-IN'), {
  timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'
}).format(time);
const selected = () => products.map(input => Number(input.value));
const valid = counts => Array.isArray(counts) && counts.length === products.length &&
  counts.some(Boolean) && counts.every(n => [0,100,250,500].includes(n));
function calculate(counts) {
  let count = 0, total = 0, base = 0;
  const lines = [];
  products.forEach((product,i) => {
    const qty = counts[i];
    if (!qty) return;
    const price = Number(product.dataset.price);
    const rate = boxRate(price,qty);
    const amount = Math.round(rate * qty * 100) / 100;
    lines.push({name: product.labels[0].textContent, size:product.dataset.size, qty, rate, amount});
    count += qty;
    base += qty * price;
    total += amount;
  });
  return {count, total, lines, saving:base-total, days:boxLeadTime(count)};
}
function node(tag, text='', style='') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = style;
  return element;
}
function button(title, action) {
  const btn = node('button',title);
  btn.type = 'button';
  btn.onclick = action;
  return btn;
}
function summary(container, counts, detailed) {
  const {count,total,lines,saving,days} = calculate(counts);
  const message = [];
  container.replaceChildren();
  function add(title, value, style='', detail='') {
    const row = node('div','','line ' + style);
    const text = node('span',title);
    if (detail) text.append(node('small',detail));
    row.append(text,node('b',value));
    container.append(row);
    message.push([title, detail, value].filter(Boolean).join(' · '));
  }
  for (const line of lines) {
    const detail = line.qty + ' × ' + money(line.rate);
    add(line.name,money(line.amount),'',detailed ? line.size + ' · ' + detail : detail);
  }
  if (saving) add(t('You save','সাশ্রয়'),money(saving),'saving');
  add(t('Total for ' + count + ' boxes',count + 'টি বাক্সের মোট দাম'),money(total),'total');
  if (count) {
    const timing = t('Ready in ' + days + ' working days after order confirmation.',
      'অর্ডার নিশ্চিত হলে ' + days + ' কর্মদিবসে তৈরি হবে।');
    container.append(node('p',timing,'note'));
    message.push(timing);
  } else {
    container.append(node('p',t('Choose a quantity for at least one size.', 'অন্তত একটি মাপের জন্য সংখ্যা বেছে নিন।')));
  }
  return message;
}
function refresh() {
  const counts = selected();
  summary(get('items'),counts,false);
  get('request').disabled = !valid(counts);
}
function load() {
  try {
    bn = localStorage.getItem('foldpack.language') === 'bn';
    const saved = JSON.parse(localStorage.getItem(storeKey) || '[]');
    if (Array.isArray(saved)) records = saved.filter(q => q && valid(q.counts) &&
      Number.isSafeInteger(q.created) && q.created > 0 && q.created <= Date.now() &&
      (q.issued === null || (Number.isSafeInteger(q.issued) && q.issued >= q.created && q.issued <= Date.now())));
  } catch { temporary = true; }
}
function save() {
  try { localStorage.setItem(storeKey,JSON.stringify(records)); }
  catch { temporary = true; }
  renderList();
  get('quotes').focus({preventScroll:true});
  get('quotes').scrollIntoView({block:'start'});
}
function renderList() {
  const list = get('list');
  list.replaceChildren();
  get('notice').textContent = !records.length
    ? t('No quotes yet. Choose quantities above to request one.', 'এখনও কোনও কোটেশন নেই। উপরে বাক্সের সংখ্যা বেছে নিন।')
    : temporary ? t('Storage unavailable. Requests will disappear on reload.', 'রিলোড করলে অনুরোধ মুছে যাবে।')
    : t('Demo quotes are saved only in this browser.', 'ডেমো কোটেশন শুধু এই ব্রাউজারে থাকে।');
  for (const record of records) {
    const article = node('article');
    const title = !record.issued ? t('Awaiting quote','কোটেশনের অপেক্ষায়')
      : Date.now() >= record.issued + week ? t('Quote expired','মেয়াদ শেষ') : t('Quote ready','কোটেশন তৈরি');
    const ref = 'FP-' + record.created.toString(36).toUpperCase();
    const heading = 'Fold & Pack · ' + ref;
    const note = t('Demo · Topsia, Kolkata · Free pickup. Delivery costs extra. No order placed.',
      'ডেমো · তপসিয়া, কলকাতা · পিকআপ ফ্রি। ডেলিভারির খরচ আলাদা। কোনও অর্ডার হয়নি।');
    const receipt = node('div');
    const lines = summary(receipt,record.counts,true);
    article.append(node('h3',title),node('p',heading),receipt,node('p',note,'note'));
    const actions = node('div','','actions');
    if (!record.issued) {
      const desk = node('details');
      desk.append(node('summary',t('Try the supplier’s view','সরবরাহকারীর দিক থেকে দেখুন')),
        node('p',t('Check the quantities, prices and pickup time. The quote will be valid for 7 days.',
          'সংখ্যা, দাম ও পিকআপের সময় দেখে নিন। কোটেশনটি ৭ দিন বৈধ থাকবে।')),
        button(t('Issue demo quote','ডেমো কোটেশন দিন'),() => {
          record.issued = Date.now();
          records = [record,...records.filter(r => r !== record)];
          save();
        }));
      article.append(desk);
    } else {
      const period = t('Issued ','প্রকাশিত ') + dateText(record.issued) +
        t(' · Valid until ',' · মেয়াদ শেষ ') + dateText(record.issued + week);
      article.append(node('p',period));
      const share = node('a',t('Share on WhatsApp','WhatsApp-এ শেয়ার করুন'),'button');
      share.href = 'https://wa.me/?text=' + encodeURIComponent([heading,note,...lines,period].join('\n'));
      share.target = '_blank';
      share.rel = 'noopener noreferrer';
      actions.append(button(t('Print quote','প্রিন্ট করুন'),() => {
        for (const item of list.children) item.classList.toggle('printing',item === article);
        window.print();
      }),share);
    }
    actions.append(button(t('Use quantities','এই সংখ্যা নিন'),() => {
      products.forEach((product,i) => { product.value = String(record.counts[i]); });
      refresh();
      products[0].focus({preventScroll:true});
      get('catalogue').scrollIntoView({block:'start'});
    }),button(t('Remove','মুছুন'),() => {
      records = records.filter(q => q !== record);
      save();
    }));
    article.append(actions);
    list.append(article);
  }
}
function translate() {
  document.documentElement.lang = t('en-IN','bn');
  get('language').textContent = t('বাংলা','English');
  get('language').lang = t('bn','en');
  labels.forEach(label => { label.textContent = t(label.dataset.en,label.dataset.bn); });
  for (const product of products) {
    for (const option of product.options) {
      const value = option.value;
      option.value = value;
      option.textContent = value + t(' boxes','টি');
    }
  }
  refresh();
  renderList();
}
get('language').onclick = () => {
  bn = !bn;
  try { localStorage.setItem('foldpack.language', t('en','bn')); } catch {}
  translate();
};
get('catalogue').onchange = refresh;
get('catalogue').onsubmit = event => {
  event.preventDefault();
  const counts = selected();
  if (!valid(counts)) return;
  const existing = records.find(record => !record.issued && record.counts.every((n,i) => n === counts[i]));
  const quote = existing || {counts,created:Date.now(),issued:null};
  records = [quote,...records.filter(record => record !== quote)];
  save();
};
window.addEventListener("afterprint", () => {
  for (const item of get("list").children) item.classList.toggle("printing",false);
});
window.addEventListener('storage',event => {
  if (event.key !== storeKey || temporary) return;
  load();
  translate();
});
load();
translate();
