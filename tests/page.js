// Runs the page's own <script> in a Node vm against a small DOM stub.
// No dependencies. Set CHECK_HTML to test another copy of the page.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const file = process.env.CHECK_HTML || path.join(__dirname, '..', 'fbc_energy_check_tool.html');
const html = fs.readFileSync(file, 'utf8');
const text = h => h.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function makeElement(tag, body) {
  const attr = name => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];
  let value = attr('value') || '', inner = body, submit;
  const options = [...body.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);
  return {
    style: {}, className: attr('class') || '', checked: false,
    get value() { return value; },
    set value(v) { value = tag.startsWith('<select') && !options.includes(String(v)) ? '' : String(v); },
    get innerHTML() { return inner; }, set innerHTML(v) { inner = String(v); },
    get textContent() { return text(inner); }, set textContent(v) { inner = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;'); },
    addEventListener(ev, fn) { submit = fn; }, submit() { submit({ preventDefault() {} }); }
  };
}

function openPage() {
  const els = {};
  const markup = html.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of markup.matchAll(/<(\w+)\b[^>]*\sid="([^"]+)"[^>]*>/g)) {
    const rest = markup.slice(m.index + m[0].length);
    els[m[2]] = makeElement(m[0], m[1] === 'input' ? '' : rest.slice(0, rest.indexOf(`</${m[1]}>`)));
  }
  const ctx = vm.createContext({ console: { log() {}, error() {} }, alert() {}, document: { getElementById: id => els[id] || null } });
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], ctx);
  const page = {
    els, text: text(markup),
    // Fields a given copy of the page does not have are skipped
    check(values) {
      for (const [k, v] of Object.entries(values)) if (els[k]) { if (typeof v === 'boolean') els[k].checked = v; else els[k].value = v; }
      els.energyCheckForm.submit();
      return page;
    },
    get shown() { return els.results.style.display === 'block'; },
    get error() { return els['message-area'].textContent; },
    get overall() { return els.overallStatus.textContent; },
    get score() { return +els.oasisScore.textContent; },
    get gauge() { return els.oasisScoreGaugeBar.style.backgroundColor.match(/gauge-(\w+)/)[1]; },
    status(row) { return (els['req' + row].textContent.match(/\((PASS|FAIL|NOT VERIFIED|Not Applicable)\)/) || [])[1]; }
  };
  return page;
}

module.exports = { openPage };
