const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
class Element {
  constructor(text='',value='') {
    this.textContent=text;this.value=value;this.dataset={};this.children=[];this.style={};
  }
  setAttribute(k,v){this[k]=v;}
  append(...els){this.children.push(...els);}
  replaceChildren(...els){this.children=els;this.value=els[0]?.value || '';}
  focus(){}
  scrollIntoView(){}
  text(){return [this.textContent,...this.children.map(el=>el.text())].join(' ');}
}
const storage=new Map();
const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
class Clock extends Date {static now(){return Date.parse('2027-01-02T12:00:00Z');}}
function load(dir,js,extra) {
  const html=read(dir+'/index.html');
  const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  for(const name of ['mode','beds']) if(els[name])els[name].value='all';
  const document={getElementById:id=>els[id],querySelectorAll:()=>[],createElement:()=>new Element(),
    documentElement:{},body:{dataset:{store:html.match(/data-store="([^"]+)"/)[1]}}};
  const api=vm.runInNewContext(read('shared/local.js')+'\n'+read(dir+'/'+js+'.js')+'\n('+extra+')',
    {Date:Clock,document,localStorage,Option:Element});
  return {...els,...api};
}
const home=()=>load('eastside-homes','listings','{homes,nextDates,matches,showVisit}');
const rx=()=>load('lakeview-pharmacy','stock','{goods,slots,total,validItems,slotName}');
const submit=form=>form.onsubmit({preventDefault(){}});
const confirm=list=>list.children[0].children.find(n=>n.children.some(c=>c.className==='primary')).children.at(-1).onclick();
let h=home();
assert.equal(h.results.children.length,6);
assert.equal(h.nextDates(1).length,5);
assert(h.nextDates(1).every(d=>new Date(d).getUTCDay()!==1));
for(const mode of ['rent','buy'])for(const area of ['0','1','2']){
  h.mode.value=mode;h.area.value=area;h.mode.onchange();
  assert.equal(h.results.children.length,1);
}
h.clear.onclick();
const controls=h.results.children[0].children[1].children.at(-1);
controls.children[1].onclick();
h.only.checked=true;h.only.onchange();
assert.equal(h.results.children.length,1);
h.showVisit(0);h.language.onclick();
assert(h.selection.text().includes('রাজারহাট'));
h.language.onclick();
h.schedule.onsubmit({preventDefault(){}});
assert(h.list.text().includes('Waiting for the agent'));
confirm(h.list);
h=home();
assert(h.list.text().includes('Visit confirmed'));
h.only.checked=true;h.only.onchange();
assert.equal(h.results.children.length,1);
h.list.children[0].children.at(-1).children.at(-1).onclick();
assert.equal(h.list.children.length,0);
let p=rx();
assert.equal(p.list.children.length,0);
assert.equal(p.products.children[4].children[1].disabled,true);
assert.equal(p.request.disabled,true);
for(let hr=0;hr<24;hr++) {
  const now=Date.UTC(2027,0,1,hr,30);
  const slots=p.slots(now);
  assert(slots.length>=6 && slots.every(t=>t>=now+3600000 && p.slotName(t).includes('–')));
}
assert(!p.validItems([0,0,0,0,1]));
assert(!p.validItems([0,0,2,0,0]));
assert(p.validItems([2,1,0,0,0]));
for(const [i,n] of [[0,2],[1,1]]) {
  const select=p.products.children[i].children[1];
  select.value=String(n);select.onchange();
}
assert(p.bill.text().includes('₹130'));
p.language.onclick();assert(p.bill.text().includes('তুলো'));
p.language.onclick();submit(p.browse);
assert(p.request.disabled && p.list.text().includes('₹130'));
confirm(p.list);p=rx();
assert(p.list.text().includes('Pickup confirmed'));
p.list.children[0].children.at(-1).children[0].onclick();
assert(p.bill.text().includes('₹130'));
const window={};
vm.runInNewContext(read('studio.js'),{window});
const projects=window.studio.projects;
assert.equal(projects.length,6);
const stall=projects.find(p=>p.menu);
assert(!stall.url && stall.menu.endsWith('.jpg'));
assert(stall.draft.includes('₹185') && read('whatsapp/roll-adda-replies.txt').includes('₹185'));
assert(!fs.readdirSync(path.join(__dirname,'../whatsapp')).some(file=>/\.(html?|css|js)$/i.test(file)));
console.log('Passed filters, saved flats, closed days, visit confirmation, pickup hours, stock limits, request history, Bengali, WhatsApp-only assets and portfolio count.');
