// Run the supplier flow with the labels, prices and quantities in the actual catalogue.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html = read('fold-and-pack/index.html'), prices = read('fold-and-pack/prices.js');
const main = read('main.js');
class Element {
  constructor(text = '') {
    this.textContent = text;
    this.children = [];
    this.dataset = {};
    this.classList = {toggle:(key,active)=>{this[key]=active;}};
  }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  focus() {}
  scrollIntoView() {}
  text() { return [this.textContent,...this.children.map(n=>n.text())].join(' '); }
}
const elems = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const labels = [], inputs = [];
for (const [,id,bn,en,base,price,size,opts] of html.matchAll(/<label for="(\w+)" data-bn="([^"]+)">([^<]+)<\/label><b>₹(\d+)<\/b>[^]*?<select id="\1" data-price="(\d+)" data-size="([^"]+)">([^]*?)<\/select>/g)) {
  const field = elems[id], label = new Element(en);
  assert.equal(price,base);
  label.dataset.bn = bn;
  field.labels = [label];
  field.dataset = {price,size};
  field.options = [...opts.matchAll(/<option[^>]*>(\d+)/g)].map(m=>({value:m[1]}));
  assert.deepEqual(field.options.map(o=>+o.value),[0,100,250,500]);
  inputs.push(field);
  labels.push(label);
}
assert.equal(inputs.length,3);
const document = {createElement:()=>new Element(),documentElement:{},getElementById:id=>elems[id],
  querySelectorAll:q=>q==='[data-bn]'?labels:inputs};
const storage = new Map();
const localStorage = {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
let now=Date.parse('2026-12-30T16:00:00Z'), printed=false;
class Clock extends Date { static now(){return now;} }
const start = ()=>vm.runInNewContext(prices+'\n'+read('fold-and-pack/quotes.js')+
  '\n({calculate,records:()=>records})',{document,Date:Clock,localStorage,window:{addEventListener(){},print(){printed=true;}}});
const {catalogue,request,list,items,language,notice} = elems;
const model=start();
const submit=()=>catalogue.onsubmit({preventDefault(){}});
const choose=counts=>{inputs.forEach((input,i)=>{input.value=String(counts[i]);});catalogue.onchange();};
const example=vm.runInNewContext(main.split('const examples = ')[1].split('const tabs =')[0])[2];
const inline=vm.runInNewContext(prices+'\n'+main.slice(main.indexOf('const rupees'), main.indexOf('function button('))+
  '\n((b,i,n)=>{business=b;item=i;choice=n;return [amount(),pickupTime()];})');
for (const [i,product] of example.items.entries()) {
  assert.equal(product.name,labels[i].textContent);
  assert.equal(product.price,Number(inputs[i].dataset.price));
  assert.equal(product.size,inputs[i].dataset.size);
  for (const n of example.choices) {
    const value=model.calculate(inputs.map((_,j)=>i===j?n:0));
    const [amount,lead]=inline(example,product,n);
    assert.equal(amount,'₹'+value.total.toLocaleString('en-IN'));
    assert.equal(lead,value.days+' working days');
  }
}
const qty=[0,100,250,500];
for(const s of qty) for(const m of qty) for(const l of qty) {
  const counts=[s,m,l], count=s+m+l;
  choose(counts);
  const result=model.calculate(counts);
  const expected=[0,800,1900,3600][qty.indexOf(s)]+[0,1200,2850,5400][qty.indexOf(m)]+[0,1800,4275,8100][qty.indexOf(l)];
  assert.equal(result.total,expected);
  assert.equal(result.saving,8*s+12*m+18*l-expected);
  assert.equal(result.days,count>=500?'4–5':'2–3');
  assert.equal(request.disabled,!count);
  assert(items.text().includes('₹'+expected.toLocaleString('en-IN')));
  if(!count){submit();assert.equal(list.children.length,0);}
}
choose([0,250,500]);submit();submit();
assert.equal(list.children.length,1);
const first=list.children[0];
assert(first.text().includes('Awaiting quote'));
first.children[4].children.at(-1).onclick();
const ready=list.children[0];
assert(ready.text().includes('Quote ready'));
assert(ready.text().includes('6 Jan 2027'));
const [print,share,copy]=ready.children.at(-1).children;
print.onclick();
assert(printed && ready.printing);
const message=new URL(share.href).searchParams.get('text');
assert(message.includes('₹10,950') && message.includes('No order placed') && message.includes('30 × 25 × 15 cm'));
choose([0,0,0]);copy.onclick();
assert.deepEqual(inputs.map(i=>i.value),['0','250','500']);
language.onclick();assert(list.text().includes('কোটেশন তৈরি'));
language.onclick();
now+=7*86400000;
const reloaded=start();
assert(list.text().includes('Quote expired'));
list.children[0].children.at(-1).children.at(-1).onclick();
assert.equal(reloaded.records().length,0);
localStorage.setItem=()=>{throw Error('disabled')};submit();
assert(notice.text().includes('Storage unavailable'));
console.log('Passed 64 quantity combinations, 9 walkthrough totals, pickup tiers, duplicate handling, issue, print, share, reuse, Bengali, expiry, removal and fallback.');
