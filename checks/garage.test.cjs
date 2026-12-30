// Run with Node. Check the production booking handlers with a minimal DOM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
class Element {
  children = [];
  classList = { toggle() {} };
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(k,v) { this[k] = v; }
  focus() {}
  close() { this.open = false; }
  showModal() { this.open = true; }
  text() { return [this.textContent, ...this.children.map(child => child.text())].join(' '); }
}
const html = read('parkside-auto/index.html');
const elements = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m => [m[1], new Element()]));
const triggers = [...html.matchAll(/ data-book(?:="([^"]+)")?>/g)].map(m => ({dataset:{book:m[1]||''}}));
const document = {
  getElementById: id => elements[id], addEventListener() {},
  createElement: () => new Element(), querySelectorAll: () => triggers
};
const model = vm.runInNewContext(read('parkside-auto/booking.js') +
  '\n({services, workshopDays, availableStarts, day, date, clock})', {document});
const samples = vm.runInNewContext(read('main.js').split('const examples = ')[1].split('const tabs =')[0]);
const {fields, estimate, next, prev, booking} = elements;
assert.equal(triggers.length,5);
for (const [i,s] of model.services.entries()) {
  const item = samples[0].items[i];
  assert.deepEqual([s.name,s.price,s.minutes], [item.name,item.price,item.minutes]);
  const card = html.split('<article>')[i+1].split('</article>')[0];
  assert(card.includes(s.name) && card.includes(s.minutes + ' min') && card.includes('₹'+s.price.toLocaleString('en-IN')));
  triggers[i+2].onclick();
  assert(fields.children[1+i].children[0].checked);
}
const dates = model.workshopDays(Date.parse('2027-01-01T18:31:00Z')); // Saturday in Kolkata
assert.equal(dates.length,5);
assert.equal(model.day.format(dates[0]),'Mon');
assert(!dates.some(value => model.day.format(value)==='Sun'));
for (let mask=1;mask<8;mask++) {
  triggers[0].onclick();
  assert(next.disabled);
  let mins=0, price=0;
  for (const [i,s] of model.services.entries()) {
    if (!(mask & (1 << i))) continue;
    const input = fields.children[i+1].children[0];
    input.checked = true;
    input.onchange();
    mins+=s.minutes;price+=s.price;
  }
  const amount='₹'+price.toLocaleString('en-IN');
  assert(!next.disabled && estimate.text().includes(amount) && estimate.text().includes(mins+' min'));
  next.onclick();
  const slots=model.availableStarts(mins);
  assert(slots.length && slots.every(t=>t+mins<=1080));
  const buttons=fields.children[1].children[1].children;
  assert.equal(buttons.length,slots.length);
  buttons.at(-1).onclick();
  next.onclick();
  assert(fields.text().includes(model.clock(slots.at(-1)+mins)));
  prev.onclick();
  assert.equal(fields.children[1].children[1].children.at(-1)['aria-pressed'],'true');
  next.onclick(); next.onclick();
  assert(estimate.text().includes(amount));
  next.onclick();assert(!booking.open);
}
console.log('Passed 7 combinations, closing time, Sunday exclusion, service cards, prices, edit and reset.');
