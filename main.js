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

// Each link also works without the dialog. Only the chosen package goes in the URL.
const modal = byId('planner');
const requestFrame = modal.querySelector('iframe');
// Use Google's full page on narrow screens to avoid a second scroll area above the keyboard.
const compact = window.matchMedia('(max-width: 580px)');
if (typeof modal.showModal === 'function') {
  document.querySelectorAll('[data-plan]').forEach(link => {
    link.addEventListener('click', event => {
      if (compact.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = new URL(link.href);
      byId('openForm').href = url.href;
      url.searchParams.set('embedded', 'true');
      requestFrame.src = url.href;
      modal.showModal();
    });
  });
  byId('close').onclick = () => modal.close();
  modal.addEventListener('close', () => requestFrame.removeAttribute('src'));
}
