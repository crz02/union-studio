'use strict';
const byId = id => document.getElementById(id);
const config = window.studio || {};
const nav = byId('links'), toggle = byId('toggle');
function menu(isOpen) {
  nav.classList.toggle('open', isOpen);
  toggle.setAttribute('aria-expanded', String(isOpen));
}
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('open')) {menu(false);toggle.focus()} });

function el(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
for(const project of config.projects || []) {
  if (!project.title || !project.description) continue;
  const card = document.createElement('article');
  if(project.image) {
    const img = new Image();
    img.alt=project.title+' website preview'; img.loading='lazy';
    img.onerror=()=>img.remove(); img.src=project.image; card.append(img);
  }
  const label = project.type==='Client work'?'Client work':'Concept';
  card.append(el('small',[label,project.sector].filter(Boolean).join(' · ')),el('h3',project.title),el('p',project.description));
  if(/^https:\/\//i.test(project.url || '')) {
    const link=el('a','View website');link.href=project.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);
  }
  byId('projects').append(card);
  byId('workLink').hidden=byId('work').hidden=false;
}
const examples = [
  ['Request a service',['What does your car need?','General servicing','AC repair','Dent and paint work'],['When should we call?','This morning','This afternoon','Tomorrow morning'],(job,time)=>'Hi, I’d like to book '+job.toLowerCase()+'. Could you call me '+time.toLowerCase()+' with an estimate and the next available slot?'],
  ['Request a trial class',['Which course?','Class 10 maths','Class 12 physics','Spoken English'],['Preferred batch','Weekday evenings','Weekend mornings','Weekend afternoons'],(course,time)=>'Hello, I’d like a trial class for '+course+'. My preferred time is '+time.toLowerCase()+'. Could you share the next start date and fees?'],
  ['Request a quote',['Box size (cm)','20 × 15 × 10','30 × 25 × 15','40 × 30 × 20'],['Quantity','100','500','1,000'],(size,qty)=>'Hi, can you quote for '+qty+' corrugated boxes in size '+size+' cm? Please include the unit price and production time.']
];
const tabs=[...byId('types').querySelectorAll('button')];
let current=0;
function preview(visible) {
  byId('demo').hidden=visible;
  byId('received').hidden=!visible;
}
function showDemo(i) {
  current=i;
  const [title,...rest]=examples[i];
  tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)));
  byId('demoTitle').textContent=title;
  byId('questions').replaceChildren();
  rest.slice(0,2).forEach(([question,...options])=>{
    const label=el('label',question), select=document.createElement('select');
    for(const opt of options) select.add(new Option(opt,opt));
    label.append(select);byId('questions').append(label);
  });
  preview(false);
}
tabs.forEach((tab,i)=>tab.onclick=()=>showDemo(i));
showDemo(0);
byId('demo').onsubmit=e=>{
  e.preventDefault();
  const values=[...byId('questions').querySelectorAll('select')].map(s=>s.value);
  byId('example').textContent=examples[current][3](...values);
  preview(true);byId('back').focus({preventScroll:true});
};
byId('back').onclick=()=>{preview(false); byId('questions').querySelector('select').focus({preventScroll:true})};

const modal=byId('planner'), form=byId('brief'), send=byId('send');
function mode(result) {
  form.hidden=result;byId('result').hidden=!result;
  byId('planTitle').textContent=result?'Your project brief':'Plan your website';
  byId('status').textContent='';
  modal.scrollTop=0;
}
document.querySelectorAll('[data-plan]').forEach(button=>button.onclick=()=>{
  if(button.dataset.plan)form.elements.namedItem('package').value=button.dataset.plan;
  mode(false);modal.showModal();byId('planTitle').focus();
});
byId('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
byId('edit').onclick=()=>{mode(false);form.querySelector('input').focus()};
form.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  const brief=['Hello Union Studio, I’d like to discuss a website.', '', 'Business: '+data.business.trim(),data.area.trim()?'Area: '+data.area.trim():null,'Goal: '+data.goal,'Package: '+data.package,data.notes.trim()||null].filter(v=>v!==null).join('\n');
  byId('draft').textContent=brief;
  const phone=(config.whatsapp||'').replace(/\D/g,'');
  if(!phone && config.email) {
    send.textContent='Open email';send.href='mailto:'+config.email+'?subject=Website%20enquiry&body='+encodeURIComponent(brief);
  } else {
    send.textContent=phone?'Open WhatsApp':'Share on WhatsApp';
    send.href='https://wa.me/'+phone+'?text='+encodeURIComponent(brief);
  }
  mode(true);byId('planTitle').focus();
};
byId('copy').onclick=async()=>{
  try {await navigator.clipboard.writeText(byId('draft').textContent);byId('status').textContent='Brief copied.'}
  catch {
    const range=document.createRange();range.selectNodeContents(byId('draft'));
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    byId('status').textContent='Brief selected. Use Copy on your device.';
  }
};
