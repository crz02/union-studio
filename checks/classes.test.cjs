// Exercise the actual page's inputs and handlers with a lightweight DOM.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..', file),'utf8');
const html = read('banyan-classes/index.html');
class Element {
  constructor(text = '', value = '') {
    this.textContent = text;
    this.value = value;
    this.children = [];
    this.dataset = {};
  }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; this.value = nodes[0]?.value ?? ''; }
  focus() {}
  scrollIntoView() {}
  text() { return [this.textContent,...this.children.map(n=>n.text())].join(' '); }
}
const elems = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const inputs = [], labels = [];
for (const [,id,days,hour,minutes,bn,en] of html.matchAll(/name="course" value="(\w+)" data-days="([\d,]+)" data-hour="(\d+)" data-minutes="(\d+)"[^]*?<strong data-bn="([^"]+)">([^<]+)/g)) {
  const input = new Element('',id), label = new Element(en);
  label.dataset.bn = bn;
  input.dataset = {days,hour,minutes};
  input.closest = ()=>({querySelector:()=>label});
  inputs.push(input);
  labels.push(label);
}
assert.equal(inputs.length,3);
const {role,date,courses,list,language,register} = elems;
role.value = 'student';
inputs[0].checked = true;
const document = {getElementById:id=>elems[id],documentElement:{},createElement:()=>new Element(),
  querySelectorAll:q=>q==='[data-bn]'?labels:inputs};
const storage = new Map();
const localStorage = {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
class Clock extends Date { static now(){ return Date.parse('2026-12-30T18:31:00Z'); } }
const start = () => vm.runInNewContext(read('banyan-classes/trials.js')+'\n({slots,records:()=>records})',
  {Date:Clock, Option:Element, document,localStorage,window:{addEventListener(){}}});
let model = start();
const samples = vm.runInNewContext(read('main.js').split('const examples = ')[1].split('const tabs =')[0])[1];
const submit = () => courses.onsubmit({preventDefault(){}});
for(const [i,course] of inputs.entries()) {
  const sample = samples.items[i];
  assert.equal(labels[i].textContent,sample.name);
  assert.equal(Number(course.dataset.minutes),sample.minutes);
  assert(samples.choices.includes(Number(course.dataset.hour)));
  inputs.forEach(s=>s.checked=s===course);
  course.onchange();
  assert.equal(date.children.length,4);
  for (const option of date.children) {
    const local = new Date(Number(option.value)+330*60000);
    assert(local.toISOString().slice(0,10)>'2026-12-31');
    assert(course.dataset.days.split(',').includes(String(local.getUTCDay())));
    assert.equal(local.getUTCHours(),Number(course.dataset.hour));
  }
  role.value = 'parent';
  date.value = date.children[1].value;
  const choice = date.value;
  language.onclick();
  assert.equal(date.value,choice);
  assert.equal(elems.subject.text().includes(labels[i].dataset.bn),true);
  language.onclick();
  submit(); submit();
  assert.equal(list.children.length,i+1);
  const item = list.children[0];
  assert(item.text().includes('Parent or guardian'));
  item.children[3].children.at(-1).onclick();
  assert(list.children[0].text().includes('Seat reserved'));
  assert.equal(register.textContent,'View my trial');
  const [share,edit] = list.children[0].children.at(-1).children;
  assert(new URL(share.href).searchParams.get('text').includes('Demo only'));
  edit.onclick();
  date.value = date.children[2].value;
  date.onchange();
  submit();
  assert(list.children[0].text().includes('Awaiting confirmation'));
  assert.equal(model.records().length,i+1);
}
model = start();
assert.equal(model.records().length,3);
date.value = '0';
submit();
assert(elems.error.textContent);
while(list.children.length) list.children[0].children.at(-1).children.at(-1).onclick();
assert.equal(model.records().length,0);
localStorage.setItem=()=>{throw Error('denied')};
submit();
assert(elems.status.text().includes('Storage unavailable'));
console.log('Passed all courses, Kolkata year boundary, timetable, Bengali, parent request, duplicate prevention, confirmation, rescheduling, sharing, reload and removal.');
