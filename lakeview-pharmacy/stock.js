'use strict';
const goods = [
  {name:['Cotton wool','তুলো'],pack:['50 g pack','৫০ গ্রাম'],price:45,stock:3},
  {name:['Adhesive bandages','ব্যান্ডেজ স্ট্রিপ'],pack:['Pack of 10','১০টির প্যাক'],price:40,stock:2},
  {name:['Digital thermometer','ডিজিটাল থার্মোমিটার'],pack:['1 piece','১টি'],price:180,stock:1},
  {name:['Hand wash','হ্যান্ড ওয়াশ'],pack:['250 ml bottle','২৫০ মিলি'],price:95,stock:3},
  {name:['Paper tape','পেপার টেপ'],pack:['1 roll','১টি রোল'],price:55,stock:0}
];
const windows = [['10 am – noon','সকাল ১০টা–দুপুর ১২টা'],['2 – 4 pm','দুপুর ২টো–বিকেল ৪টে'],['6 – 8 pm','সন্ধ্যা ৬টা–রাত ৮টা']];
function slots(now=Date.now()) {
  const today = Math.floor((now+ist)/day)*day;
  const result=[];
  for (let d=0;d<3;d++) {
    for (let i=0;i<windows.length;i++) {
      const time=today+d*day+(10+4*i)*3600000-ist;
      if (time >= now+3600000) result.push(time);
    }
  }
  return result;
}
const slotName = time=> dateLabel(time)+' · '+tr(...windows[(new Date(time+ist).getUTCHours()-10)/4]);
const quantities = goods.map(()=>0);
const validItems = qty => Array.isArray(qty) && qty.length===goods.length && qty.some(Boolean) &&
  qty.every((n,i)=>Number.isInteger(n) && n>=0 && n<=goods[i].stock);
const total = qty=>goods.reduce((sum,item,i)=>sum+item.price*qty[i],0);
function renderItems() {
  const products=get('products');
  products.replaceChildren();
  goods.forEach((item,i)=>{
    const row=tag('div','','product between');
    const details=tag('div');
    const label=tag('label',tr(...item.name));
    const field=tag('select');
    field.id=label.htmlFor='qty'+i;
    field.disabled=!item.stock;
    choices(field,Array.from({length:item.stock+1},(_,n)=>n),String);
    field.value=String(quantities[i]);
    field.onchange=()=>{quantities[i]=Number(field.value); bill();};
    const status = item.stock ? tr(item.stock+' in stock',item.stock+'টি আছে') : tr('Out of stock','স্টক নেই');
    details.append(label,tag('strong',money(item.price)),tag('p',tr(...item.pack)+' · '+status));
    row.append(details,field);
    products.append(row);
  });
}
function bill() {
  const output=get('bill');
  output.replaceChildren();
  for (const [i,n] of quantities.entries()) {
    if (!n) continue;
    const row=tag('div','','between');
    row.append(tag('span',tr(...goods[i].name)+' × '+n),tag('b',money(n*goods[i].price)));
    output.append(row);
  }
  if (!validItems(quantities)) output.append(tag('p',tr('Select at least one item.','অন্তত একটি সামগ্রী বেছে নিন।')));
  const line=tag('div','','between total');
  line.append(tag('span',tr('Estimated total','আনুমানিক খরচ')),tag('strong',money(total(quantities))));
  output.append(line);
  get('request').disabled=!validItems(quantities);
}
const orders=historyFor({
  valid:r=>validItems(r.qty) && Number.isSafeInteger(r.time) && r.time>0 && r.time<8640000000000000 &&
    [10,14,18].includes(new Date(r.time+ist).getUTCHours()) && (r.time+ist)%3600000===0,
  same:(a,b)=>a.time===b.time && a.qty.every((n,i)=>b.qty[i]===n),
  expired:r=>r.time+7200000<Date.now(),
  past:['Past pickup','আগের পিকআপ'],
  empty:['No pickups yet. Choose items above to try a request.','এখনও কোনও অনুরোধ নেই। উপরে সামগ্রী বেছে নিন।'],
  pending:['Waiting for the pharmacy','দোকানের অনুমোদন বাকি'],
  done:['Pickup confirmed','পিকআপ নিশ্চিত হয়েছে'],
  desk:['Try the pharmacy counter view','দোকানের দিক থেকে দেখুন'],
  guide:['Check the items and pickup time, then confirm this sample request.','সামগ্রী ও সময় মিলিয়ে ডেমো অনুরোধটি নিশ্চিত করুন।'],
  action:['Confirm pickup','পিকআপ নিশ্চিত করুন'],
  again:['Use these items again','আবার বাছুন'],
  summary:r=>[goods.map((item,i)=>r.qty[i] ? tr(...item.name)+' × '+r.qty[i] : '').filter(Boolean).join(', '),
    slotName(r.time)+' · '+money(total(r.qty))],
  reuse:r=>{
    quantities.splice(0,goods.length,...r.qty);
    renderItems();
    bill();
    choices(get('slot'),slots(),slotName);
    reveal(get('slot'));
  }
});
get('browse').onsubmit=e=>{
  e.preventDefault();
  const time=Number(get('slot').value);
  if (!validItems(quantities)) return;
  if (!slots().includes(time)) {
    choices(get('slot'),slots(),slotName);
    get('warning').textContent=tr('Please choose a new pickup time.','নতুন সময় বেছে নিন।');
    return;
  }
  const data={qty:quantities.slice(),time};
  get('warning').textContent='';
  quantities.fill(0);
  renderItems();
  bill();
  orders.add(data);
};
start(()=>{
  renderItems();
  bill();
  choices(get('slot'),slots(),slotName);
  orders.display();
});
