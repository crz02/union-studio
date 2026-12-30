'use strict';
const get = id => document.getElementById(id);
const labels = [...document.querySelectorAll('[data-bn]')];
labels.forEach(el => { el.dataset.en = el.textContent; });
const key = document.body.dataset.store;
let temporary = false;
function read(name,fallback) {
  try { return JSON.parse(localStorage.getItem(key+'.'+name) || 'null') ?? fallback; }
  catch { return fallback; }
}
function write(name,data) {
  try { localStorage.setItem(key+'.'+name,JSON.stringify(data)); }
  catch { temporary = true; }
}
let bn = read('language',false) === true;
const tr = (english,bengali) => bn ? bengali : english;
const money = n => '₹'+n.toLocaleString('en-IN');
function tag(type,text='',style='') {
  const node = document.createElement(type);
  node.textContent = text;
  node.className = style;
  return node;
}
function button(text,click,style='') {
  const btn = tag('button',text,style);
  btn.type = 'button';
  btn.onclick = click;
  return btn;
}
function reveal(node) {
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'start'});
}
function start(render) {
  function refresh() {
    document.documentElement.lang = tr('en-IN','bn');
    get('language').textContent = tr('বাংলা','English');
    get('language').lang = tr('bn','en');
    labels.forEach(el => { el.textContent = tr(el.dataset.en,el.dataset.bn); });
    render();
  }
  get('language').onclick = () => {
    bn = !bn;
    write('language',bn);
    refresh();
  };
  refresh();
}
const day = 86400000, ist = 330 * 60000;
function nextDates(closed,now=Date.now()) {
  const base = Math.floor((now+ist)/day)*day;
  const dates = [];
  for (let i=1; dates.length<5; i++) {
    const date = base+i*day;
    if (new Date(date).getUTCDay() !== closed) dates.push(date);
  }
  return dates;
}
function dateLabel(time) {
  return new Intl.DateTimeFormat(tr('en-IN','bn-IN'),{timeZone:'Asia/Kolkata',weekday:'short',month:'short',day:'numeric'}).format(time);
}
function choices(field,values,format) {
  const current = field.value;
  field.replaceChildren(...values.map(value => new Option(format(value),String(value))));
  if (values.some(v => String(v)===current)) field.value = current;
}
// Local simulation only. Save catalogue IDs, quantities or times and confirmation state.
function historyFor(config) {
  const saved = read('requests',[]);
  let requests = Array.isArray(saved) ? saved.filter(r => r && typeof r.done==='boolean' && config.valid(r)) : [];
  function save() {
    write('requests',requests);
    display();
    reveal(get('history'));
  }
  function display() {
    const list = get('list');
    list.replaceChildren();
    get('status').textContent = !requests.length ? tr(...config.empty) : temporary
      ? tr('Storage unavailable. Refreshing clears these requests.','রিলোড করলে অনুরোধগুলি মুছে যাবে।')
      : tr('Demo only. Saved in this browser.','শুধু ডেমো। এই ব্রাউজারেই সংরক্ষিত।');
    for (const request of requests) {
      const receipt = tag('article','','receipt');
      const expired = config.expired?.(request);
      const title = expired ? tr(...(config.past || ['Past visit','আগের ভিজিট'])) : tr(...(request.done ? config.done : config.pending));
      receipt.append(tag('h3',title));
      for (const line of config.summary(request)) receipt.append(tag('p',line));
      if (!request.done && !expired) {
        const desk = tag('details');
        desk.append(tag('summary',tr(...config.desk)),tag('p',tr(...config.guide)),button(tr(...config.action),()=>{
          request.done = true;
          requests = [request,...requests.filter(r=>r!==request)];
          save();
        },'primary'));
        receipt.append(desk);
      }
      const actions = tag('div','','actions');
      actions.append(button(tr(...config.again),()=>config.reuse(request)),button(tr('Remove','মুছুন'),()=>{
        requests = requests.filter(r=>r!==request);
        save();
      }));
      receipt.append(actions);
      list.append(receipt);
    }
  }
  return {display, add(data) {
    if (!config.valid(data)) return;
    const existing = requests.find(r => config.same(r,data));
    const next = existing || {...data,done:false};
    requests = [next,...requests.filter(r => r!==next)];
    save();
  }};
}
