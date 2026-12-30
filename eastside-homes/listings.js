'use strict';
const areas = [['New Town','নিউ টাউন'],['Salt Lake','সল্ট লেক'],['Rajarhat','রাজারহাট']];
const homes = [
  {area:2,beds:1,feet:520,rent:14000,feature:['Furnished','আসবাবসহ']},
  {area:0,beds:2,feet:930,rent:23000,feature:['Balcony','বারান্দা']},
  {area:1,beds:3,feet:1420,rent:36000,feature:['Covered parking','ঢাকা পার্কিং']},
  {area:0,beds:2,feet:980,lakh:62,feature:['Unfurnished','আসবাব ছাড়া']},
  {area:2,beds:2,feet:1040,lakh:54,feature:['East facing','পূর্বমুখী']},
  {area:1,beds:3,feet:1510,lakh:98,feature:['Lift and parking','লিফট ও পার্কিং']}
];
const times = [['10 am','সকাল ১০টা'],['1 pm','দুপুর ১টা'],['4 pm','বিকেল ৪টে']];
const nameOf = h => h.beds + ' BHK · ' + tr(...areas[h.area]);
const price = h => h.rent ? money(h.rent)+tr(' / month',' প্রতি মাসে') : money(h.lakh)+tr(' lakh',' লক্ষ');
const features = h => h.feet+tr(' sq ft',' বর্গফুট')+' · '+tr(...h.feature);
const saved = read('saved',[]);
const favourites = new Set(Array.isArray(saved) ? saved.filter(i=>Number.isInteger(i) && homes[i]) : []);
let active = null;
function matches(h,i) {
  const mode = h.rent ? 'rent' : 'buy';
  return (!get('only').checked || favourites.has(i)) &&
    (get('mode').value==='all' || get('mode').value===mode) &&
    (get('area').value==='all' || Number(get('area').value)===h.area) &&
    (get('beds').value==='all' || Number(get('beds').value)===h.beds);
}
function renderHomes() {
  const results = get('results');
  results.replaceChildren();
  homes.forEach((home,i)=>{
    if (!matches(home,i)) return;
    const card = tag('article','','listing');
    const image = tag('div','','room');
    image.style.backgroundPosition = (i%3*50)+'% '+(i<3?0:100)+'%';
    image.setAttribute('role','img');
    image.setAttribute('aria-label',tr('Sample interior, ','ঘরের নমুনা ছবি, ')+nameOf(home));
    const info = tag('div');
    const controls = tag('div','','actions');
    const favourite = button('',()=>{
      if (favourites.has(i)) favourites.delete(i);
      else favourites.add(i);
      write('saved',[...favourites]);
      if (get('only').checked) {
        if (active===i) closeVisit();
        renderHomes();
        get('only').focus({preventScroll:true});
      } else updateFavourite();
    });
    function updateFavourite() {
      const on = favourites.has(i);
      favourite.textContent = on ? tr('Saved','সেভ করা') : tr('Save','সেভ করুন');
      favourite.setAttribute('aria-pressed',String(on));
      favourite.setAttribute('aria-label',favourite.textContent+' · '+nameOf(home));
    }
    updateFavourite();
    const view = button(tr('Plan visit','দেখতে চাই'),()=>showVisit(i),'primary');
    view.setAttribute('aria-label',view.textContent+' · '+nameOf(home));
    controls.append(view,favourite);
    info.append(tag('h3',nameOf(home)),tag('p',features(home)),
      tag('strong',price(home)),tag('small',home.rent?tr(' · Rent',' · ভাড়া'):tr(' · Sale',' · বিক্রি')),controls);
    card.append(image,info);
    results.append(card);
  });
  const count = results.children.length;
  get('count').textContent = count ? tr(count===1?'1 flat':count+' flats',count+'টি ফ্ল্যাট')
    : tr('No matches. Try resetting the filters.','কোনও ফ্ল্যাট মেলেনি। সব ফ্ল্যাট দেখুন।');
}
function closeVisit() {
  active = null;
  get('visit').hidden = true;
}
function updateVisit() {
  if (active===null) return;
  const h = homes[active];
  get('selection').textContent = nameOf(h)+' · '+features(h)+' · '+price(h);
  choices(get('date'),nextDates(1),dateLabel);
  choices(get('time'),times.map((_,i)=>i),i=>tr(...times[i]));
  get('warning').textContent = '';
}
function showVisit(i) {
  active = i;
  get('visit').hidden = false;
  updateVisit();
  reveal(get('visit'));
}
const visits = historyFor({
  valid: r=> Number.isInteger(r.home) && !!homes[r.home] && Number.isInteger(r.slot) && !!times[r.slot] &&
    Number.isInteger(r.date) && r.date>0 && r.date<8640000000000000 && r.date%day===0 && new Date(r.date).getUTCDay()!==1,
  same:(a,b)=>a.home===b.home && a.date===b.date && a.slot===b.slot,
  expired:r=> r.date+(10+3*r.slot)*3600000-ist < Date.now(),
  empty:['No visits yet. Choose a flat and select Plan visit.','এখনও কোনও ভিজিট নেই। একটি ফ্ল্যাট বেছে নিন।'],
  pending:['Waiting for the agent','এজেন্টের অনুমোদন বাকি'],
  done:['Visit confirmed','ভিজিট নিশ্চিত হয়েছে'],
  desk:['Try the agent’s view','এজেন্টের দিক থেকে দেখুন'],
  guide:['Check the flat and time, then confirm the demo viewing.','ফ্ল্যাট ও সময় দেখে ডেমো ভিজিট নিশ্চিত করুন।'],
  action:['Confirm visit','ভিজিট নিশ্চিত করুন'],
  again:['Plan another visit','আবার সময় বাছুন'],
  summary:r=>[nameOf(homes[r.home])+' · '+price(homes[r.home]),dateLabel(r.date)+' · '+tr(...times[r.slot])],
  reuse:r=>{ resetFilters(); showVisit(r.home); }
});
function resetFilters() {
  for (const id of ['mode','area','beds']) get(id).value='all';
  get('only').checked = false;
  closeVisit();
  renderHomes();
}
for (const id of ['mode','area','beds','only']) get(id).onchange=()=>{closeVisit();renderHomes();};
get('cancel').onclick=()=>{closeVisit();get('browse').scrollIntoView();};
get('clear').onclick=resetFilters;
get('schedule').onsubmit=e=>{
  e.preventDefault();
  const date = Number(get('date').value);
  if (!nextDates(1).includes(date)) {
    updateVisit();
    get('warning').textContent = tr('Dates changed. Check the day again.','তারিখ বদলেছে। দিনটি আবার দেখে নিন।');
    return;
  }
  const data = {home:active,date,slot:Number(get('time').value)};
  closeVisit();
  visits.add(data);
};
start(()=>{
  choices(get('area'),['all',0,1,2],i=>i==='all'?tr('All areas','সব এলাকা'):tr(...areas[i]));
  renderHomes();
  updateVisit();
  visits.display();
});
