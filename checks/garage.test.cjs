// Run the production handlers against a small DOM fixture built from the page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html = read('parkside-auto/index.html');
class Element {
  constructor(text = '', value = '') {
    this.children = [];
    this.textContent = text;
    this.value = value;
    this.dataset = {};
  }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; this.value = nodes[0]?.value ?? ''; }
  focus() {}
  scrollIntoView() {}
  text() { return [this.textContent, ...this.children.map(n => n.text())].join(' '); }
}
const elements = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m => [m[1],new Element()]));
const inputs = [], labels = [];
for (const match of html.matchAll(/id="(\w+)" data-price="(\d+)" data-minutes="(\d+)"[^]*?<strong data-bn="([^"]+)">([^<]+)<\/strong>[^]*?<b>([^<]+)<\/b>[^]*?>(\d+) min/g)) {
  const [,id,price,minutes,bn,en,shown,time] = match;
  const input = elements[id], label = new Element(en);
  label.dataset.bn = bn;
  input.id = id;
  input.dataset = {price,minutes};
  input.closest = () => ({querySelector:()=>label});
  inputs.push(input);
  labels.push(label);
  assert.equal(shown,'₹'+Number(price).toLocaleString('en-IN'));
  assert.equal(minutes,time);
}
assert.equal(inputs.length,3);
elements.car.options = [...html.matchAll(/<option value="([^"]+)" data-bn="([^"]+)">([^<]+)/g)].map(([,val,bn,en])=>{
  const item = new Element(en,val);
  item.dataset.bn = bn;
  return item;
});
elements.car.value='sedan';
const document = {
  getElementById:id=>elements[id], documentElement:{}, createElement:()=>new Element(),
  querySelectorAll:q=>q==='.row input'?inputs:[...labels,...elements.car.options]
};
const storage = new Map();
const localStorage = {getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
class MockDate extends Date { static now(){return Date.parse('2027-01-01T18:31:00Z');} }
const run = () => vm.runInNewContext(read('parkside-auto/booking.js')+
  '\n({days, starts, clock, estimate, getVisits:()=>visits})',
  {document, localStorage, window:{addEventListener(){}}, Option:Element, Date:MockDate});
const model = run();
const samples = vm.runInNewContext(read('main.js').split('const examples = ')[1].split('const tabs =')[0]);
for (const [i,s] of inputs.entries()) {
  const item = samples[0].items[i];
  assert.deepEqual([labels[i].textContent,Number(s.dataset.price),Number(s.dataset.minutes)], [item.name,item.price,item.minutes]);
}
const {services,request,time,date,finish,cost,requests,lang} = elements;
const submit = ()=>services.onsubmit({preventDefault(){}});
const dates = model.days(30);
assert.equal(dates.length,5);
assert.equal(dates[0], Date.UTC(2027,0,4)); // Saturday in Kolkata, next workshop day is Monday.
assert(!dates.some(d=>new Date(d).getUTCDay()===0));
assert(request.disabled);
for (let mask=1;mask<8;mask++) {
  let mins=0,price=0;
  inputs.forEach((s,i)=>{
    s.checked = Boolean(mask & (1<<i));
    if(s.checked){ mins+=Number(s.dataset.minutes);price+=Number(s.dataset.price); }
  });
  services.onchange();
  assert(!request.disabled);
  assert.equal(cost.textContent,'₹'+price.toLocaleString('en-IN'));
  time.value=time.children.at(-1).value;
  services.onchange();
  const start=Number(time.value), day=Number(date.value);
  assert(start+mins<=1080 && start+30+mins>1080);
  assert(finish.text().includes(model.clock(start+mins)));
  submit();
  assert(request.disabled);
  const article=requests.children[0];
  assert(article.text().includes('Awaiting confirmation'));
  const [share] = article.children.at(-1).children;
  assert(new URL(share.href).searchParams.get('text').includes('Demo only'));
  assert(!model.starts(day,30).includes(start));
  assert(!model.starts(day,60).includes(start-30));
  assert(model.starts(day,30).includes(start-30));
  article.children[3].children.at(-1).onclick();
  assert(requests.text().includes('Confirmed by garage'));
  lang.onclick();
  assert(requests.text().includes('গ্যারেজ বুকিং নিশ্চিত করেছে'));
  lang.onclick();
  requests.children[0].children.at(-1).children[1].onclick();
  assert.equal(model.getVisits().length,0);
  assert(model.starts(day,mins).includes(start));
}
inputs[0].checked=true;
services.onchange();
submit();
assert.equal(run().getVisits().length,1);
localStorage.setItem=()=>{throw Error('disabled')};
inputs[1].checked=true;
services.onchange();
submit();
assert(elements.notice.text().includes('Storage unavailable'));
console.log('Passed all 7 combinations, prices, Kolkata dates, closing, overlaps, confirmation, WhatsApp draft, Bengali, removal, reload and storage fallback.');
