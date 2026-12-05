import { $, $$, debounce, uid, esc, fmt, mmss } from './util.js';
import { ic } from './icons.js';
import { t, setLang, getLang, detectLang } from './i18n.js';
import { state, load, subscribe, commit, get, remove, restore, upsert, resetAll, importData, loadDemo, brewTitle, clearDemo, ratio } from './store.js';
import { anim, enter, RM, watchLoops } from './motion.js';
import { toast, confirmSheet, sheetDepth, openSheet } from './ui.js';
import { LIB } from './recipes.js';
import { navIc } from './bloom.js';
import { ui, viewBrews, viewProducts, viewProduct, viewBrew, viewGear, viewMore, brewListHtml, productListHtml } from './views.js';
import { productForm, brewForm, equipForm, methodForm, compareSheet, profileForm } from './forms.js';
import { openQR, openScanner, recipeUrl, profileUrl, parseShared, deliver, presetFromRecipe } from './share.js';
import { brewScene } from './brewscene.js';
import { maybeShowInstallGuide, showInstallGuide } from './install.js';
import { exportJSON, exportCSV, printJournal } from './export.js';

load();
setLang(state.settings.lang || detectLang());
applyTheme();

const view = $('#view');
let route = { name: 'products', id: null };
let lastDepth = 0;
let installEvt = null;
const scrollMem = {};

function applyTheme() {
  const th = state.settings.theme;
  if (th === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = th;
  const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name=theme-color]')?.setAttribute('content', th === 'black' ? '#000000' : dark ? '#1a1613' : '#ece2d0');
}

function parse() {
  const [, name = 'products', id = null] = location.hash.split('/');
  return { name: ['brews', 'products', 'gear', 'more', 'product', 'brew'].includes(name) ? name : 'products', id };
}
const depth = (r) => (r.name === 'product' || r.name === 'brew' || r.name === 'gear' ? 1 : 0);
const tabOf = (r) => (r.name === 'product' ? 'products' : r.name === 'brew' ? 'brews' : r.name === 'gear' ? 'more' : r.name);

/* ───────── Tab bar ───────── */
function buildTabbar() {
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tab = (k, icon, label) => `<button type="button" class="tab" data-tab="${k}" ${tabOf(route) === k ? 'aria-current="page"' : ''}>${icon}<span>${esc(label)}</span></button>`;
  $('#tabbar').innerHTML = `${tab('products', ic('bean', 26), t('tab_coffees'))}
    <button type="button" class="tab" data-act="new-brew" aria-label="${esc(t('new_brew'))}">${navIc('kettle')}<span>${esc(t('tab_brew'))}</span></button>
    ${tab('brews', navIc('notes'), t('tab_brews'))}${tab('more', navIc('person'), t('tab_more'))}`;
}
/* ───────── Rendering ───────── */
function html() {
  switch (route.name) {
    case 'products': return viewProducts();
    case 'gear': return viewGear();
    case 'more': return viewMore(!!installEvt);
    case 'product': return viewProduct(route.id);
    case 'brew': return viewBrew(route.id);
    case 'brews': return viewBrews();
    default: return viewProducts();
  }
}

function render({ animate = true, dir = 0 } = {}) {
  const key = location.hash;
  let out = html();
  if (out == null) { location.hash = '#/' + (route.name === 'product' ? 'products' : 'brews'); return; }
  view.innerHTML = out;
  watchSticky();
  watchLoops(view);
  $$('[data-tab]').forEach((b) => (b.dataset.tab === tabOf(route) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (animate) {
    if (dir) anim(view, { opacity: [0, 1], x: [dir * 28, 0] }, { duration: 0.38 });
    else anim(view, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3 });
    enter($$('[data-enter]', view), { delay: 0.04 });
    anim($$('[data-bar]', view), { scaleY: [0, 1] }, { stagger: 0.05, delay: 0.15, duration: 0.5 });
  }
  window.scrollTo(0, scrollMem[key] || 0);
}

function watchSticky() {
  const s = $('[data-sentinel]', view);
  const bar = $('[data-topbar]', view);
  if (!s || !bar || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => bar.classList.toggle('stuck', !e.isIntersecting)).observe(s);
}

/** A scanned/opened link like #/r/<data> (recipe) or #/u/<data> (profile): show it, then go back to the journal. */
let splashing = false;
const afterSplash = [];
const whenReady = (fn) => (splashing ? afterSplash.push(fn) : fn());
function checkShared() {
  const o = parseShared(location.hash);
  if (!o) return;
  history.replaceState(null, '', location.pathname + location.search + '#/brews');
  whenReady(() => setTimeout(() => deliver(o), 250));
}

function showSplash() {
  let seen = false;
  try { seen = sessionStorage.getItem('cj-splash') === '1'; sessionStorage.setItem('cj-splash', '1'); } catch { /* private mode */ }
  if (seen || /#\/[ru]\//.test(location.hash)) return;
  const el = document.createElement('div');
  el.id = 'splash';
  el.setAttribute('role', 'presentation');
  el.innerHTML = `${brewScene({ cls: 'play' })}<h1>${esc(t('app'))}</h1><p>${esc(t('splash_sub'))}</p><span class="skip-hint">${esc(t('splash_skip'))}</span>`;
  document.body.appendChild(el);
  splashing = true;
  anim($$('h1, p', el), { opacity: [0, 1], y: [12, 0] }, { delay: 0.5, stagger: 0.12, duration: 0.5 });
  let done = false;
  const end = async () => {
    if (done) return;
    done = true;
    await Promise.race([anim(el, { opacity: [1, 0], scale: [1, 1.03] }, { duration: 0.35, ease: 'linear' }), new Promise((r) => setTimeout(r, 500))]);
    el.remove();
    splashing = false;
    afterSplash.splice(0).forEach((f) => f());
  };
  el.addEventListener('click', end);
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter') { document.removeEventListener('keydown', k); end(); } });
  setTimeout(end, RM.matches ? 900 : 5200);
}

function go() {
  checkShared();
  navs++;
  scrollMem[currentKey] = window.scrollY;
  const next = parse();
  const dir = depth(next) > lastDepth ? 1 : depth(next) < lastDepth ? -1 : 0;
  lastDepth = depth(next);
  route = next;
  currentKey = location.hash;
  ui.compare = false; ui.sel.clear();
  render({ dir });
}
let currentKey = location.hash;
let navs = 0;
window.addEventListener('hashchange', go);

function refresh() {
  // data changed: re-render without the entrance choreography, keep scroll
  const y = window.scrollY;
  const input = document.activeElement;
  const keep = input?.id && (input.id === 'q' || input.id === 'pq') ? { id: input.id, s: input.selectionStart } : null;
  render({ animate: false });
  window.scrollTo(0, y);
  if (keep) { const el = $('#' + keep.id); el?.focus(); el?.setSelectionRange?.(keep.s, keep.s); }
}
subscribe(refresh);

/* ───────── Live list updates (search) ───────── */
const updateBrewList = () => { const l = $('#brewList'); if (l) { l.innerHTML = brewListHtml(); enter($$('[data-enter]', l), { duration: 0.25 }); } };
const updateProductList = () => { const l = $('#productList'); if (l) { l.innerHTML = productListHtml(); enter($$('[data-enter]', l), { duration: 0.25 }); } };
view.addEventListener('input', debounce((e) => {
  if (e.target.id === 'q') { ui.q = e.target.value; updateBrewList(); }
  if (e.target.id === 'pq') { ui.pq = e.target.value; updateProductList(); }
}, 120));
view.addEventListener('change', (e) => {
  const el = e.target.closest('[data-setting]');
  if (!el) return;
  const { name, value } = el;
  if (name === 'lang') { state.settings.lang = value; setLang(value); buildTabbar(); }
  else state.settings[name] = value;
  applyTheme();
  commit();
});

/* ───────── Actions ───────── */
const A = {
  back() { if (navs > 0) history.back(); else location.hash = route.name === 'product' ? '#/products' : route.name === 'gear' ? '#/more' : '#/brews'; },
  'pick-bean'(el) {
    if (ui.pid === el.dataset.id) return;
    ui.pid = el.dataset.id;
    const wrap = $('.folder-wrap', view);
    if (!wrap) { refresh(); return; }
    // swap only the folder part: header art stays put, no flicker, tab strip keeps its scroll
    const left = $('.folders', wrap)?.scrollLeft || 0;
    const tmp = document.createElement('div');
    tmp.innerHTML = viewProducts();
    wrap.replaceWith($('.folder-wrap', tmp));
    const nw = $('.folder-wrap', view);
    const strip = $('.folders', nw);
    strip.scrollLeft = left;
    const on = $('.ftab.on', strip);
    if (on) { const r = on.getBoundingClientRect(), sr = strip.getBoundingClientRect(); if (r.left < sr.left + 8 || r.right > sr.right - 8) strip.scrollTo({ left: strip.scrollLeft + (r.left + r.width / 2) - (sr.left + sr.width / 2), behavior: RM.matches ? 'auto' : 'smooth' }); }
    anim($('.folder-card', nw), { opacity: [0.4, 1], y: [10, 0] }, { duration: 0.28 });
  },
  'lib-open'(el) { openLib(el.dataset.id); },
  'new-brew'() { brewForm(); },
  'new-product'() { productForm(); },
  'edit-product'(el) { productForm(el.dataset.id); },
  'brew-product'(el) { brewForm({ productId: el.dataset.id }); },
  'edit-brew'(el) { brewForm({ id: el.dataset.id }); },
  'dup-brew'(el) {
    const b = get('brew', el.dataset.id);
    const { id, rating, notes, favorite, date, ...rest } = b;
    brewForm({ preset: { ...rest, rating: 0, notes: '' } });
    toast(t('copied'));
  },
  'toggle-fav'(el) { const b = get('brew', el.dataset.id); upsert('brew', { ...b, favorite: !b.favorite }); },
  'del-brew'(el) { deleteWithUndo('brew', el.dataset.id, t('confirm_del_brew'), '#/brews'); },
  async 'del-product'(el) {
    const p = get('product', el.dataset.id);
    if (!await confirmSheet({ title: t('delete'), text: t('confirm_del_product', { name: p.name || p.roastery }), yes: t('confirm_yes') })) return;
    state.brews.forEach((b) => { if (b.productId === p.id) { b.productName = b.productName || p.name; b.productId = ''; } });
    const rec = remove('product', p.id);
    location.hash = '#/products';
    toast(t('deleted'), { action: t('undo'), onAction: () => restore('product', rec) });
  },
  'new-equip'() { equipForm(); },
  'edit-equip'(el) { equipForm(el.dataset.id); },
  'new-method'() { methodForm(); },
  'scan-qr'() { openScanner(); },
  'my-qr'() { openQR({ title: t('prof_qr'), url: profileUrl(), hint: t('qr_profile_hint') }); },
  'edit-profile'() { profileForm(); },
  'brew-qr'(el) { openQR({ title: t('qr_recipe_t'), url: recipeUrl(get('brew', el.dataset.id)), hint: t('qr_recipe_hint') }); },
  'brew-recipe'(el) {
    const b = get('brew', el.dataset.id);
    brewForm({ preset: presetFromRecipe({ m: b.method, d: b.dose, w: b.water, t: b.temp, g: b.grind, f: b.flavors, c: b.coffee || (b.productName ? { n: b.productName } : null), e: b.gear }) });
  },
  'install-guide'() { showInstallGuide(); },
  'clear-demo'() { clearDemo(); toast(t('demo_cleared')); },
  'del-method'(el) { const rec = remove('method', el.dataset.id); toast(t('deleted'), { action: t('undo'), onAction: () => restore('method', rec) }); },
  filter(el) { ui.filter = el.dataset.f; refresh(); },
  'clear-q'() { ui.q = ''; refresh(); $('#q')?.focus(); },
  'toggle-compare'() { ui.compare = !ui.compare; ui.sel.clear(); refresh(); },
  'toggle-sel'(el) {
    const id = el.dataset.id;
    if (ui.sel.has(id)) ui.sel.delete(id); else if (ui.sel.size < 2) ui.sel.add(id);
    refresh();
  },
  'do-compare'() { const ids = [...ui.sel]; ui.compare = false; ui.sel.clear(); refresh(); compareSheet(ids); },
  demo() { loadDemo(getLang()); toast(t('demo_loaded')); },
  'exp-json'() { exportJSON(); },
  'exp-csv'() { exportCSV(); },
  'exp-pdf'() { printJournal(); },
  'imp-json'() { $('#importFile').click(); },
  async install() { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; refresh(); } },
  async 'reset-all'() { if (await confirmSheet({ title: t('reset_all'), text: t('reset_confirm'), yes: t('confirm_yes') })) { resetAll(); toast(t('deleted')); } },
};

function openLib(id) {
  const r = LIB.find((x) => x.id === id);
  if (!r) return;
  const L = (pair) => pair[getLang() === 'ru' ? 0 : 1];
  const rt = ratio(r.d, r.w);
  openSheet({
    title: L(r.title),
    html: `<p class="muted">${esc(r.brand)} · ${esc(r.method)}</p>
      <div class="pills" style="margin-top:12px">${rt ? `<span class="pill accent">1:${fmt(rt, 1)}</span>` : ''}<span class="pill">${fmt(r.d)} → ${fmt(r.w)} g</span>${r.t != null ? `<span class="pill">${fmt(r.t)}°C</span>` : ''}${r.s ? `<span class="pill">${mmss(r.s)}</span>` : ''}<span class="pill">${esc(L(r.g))}</span></div>
      <h3 class="section-t" style="font-size:17px">${esc(t('lib_steps'))}</h3>
      <ol class="lib-steps">${r.steps.map((x) => `<li>${esc(L(x))}</li>`).join('')}</ol>
      <div class="note" style="margin-top:14px">${esc(L(r.note))}</div>
      <p class="hint" style="margin-top:12px">${esc(t('lib_src'))}: <a href="${esc(r.src[1])}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">${esc(r.src[0])}</a></p>
      <div class="sheet-foot"><button type="button" class="btn" data-brew>${ic('cup', 20)}${esc(t('lib_brew'))}</button></div>`,
    onMount(api) {
      $('[data-brew]', api.sheet).addEventListener('click', async () => {
        await api.close();
        brewForm({ preset: { ...presetFromRecipe({ m: r.method, d: r.d, w: r.w, t: r.t, g: L(r.g), e: r.gear ? { br: r.gear } : null }), time: r.s, notes: L(r.note) } });
      });
    },
  });
}

function deleteWithUndo(kind, id, question, after) {
  confirmSheet({ title: t('delete'), text: question, yes: t('confirm_yes') }).then((ok) => {
    if (!ok) return;
    const rec = remove(kind, id);
    if (after) location.hash = after;
    toast(t('deleted'), { action: t('undo'), onAction: () => restore(kind, rec) });
  });
}

document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab) { location.hash = '#/' + tab.dataset.tab; return; }
  const el = e.target.closest('[data-act]');
  if (el && A[el.dataset.act]) { e.preventDefault(); A[el.dataset.act](el); }
});
document.addEventListener('app:delete-equip', (e) => {
  const rec = remove('equip', e.detail);
  toast(t('deleted'), { action: t('undo'), onAction: () => restore('equip', rec) });
});

$('#importFile').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  try { toast(t('imported', { n: importData(JSON.parse(await f.text())) })); } catch { toast(t('import_err')); }
});

/* ───────── Boot ───────── */
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (route.name === 'more') refresh(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
document.title = t('app');
const openedViaLink = !!parseShared(location.hash);
checkShared();
route = parse();
lastDepth = depth(route);
buildTabbar();
render();
showSplash();
if (!openedViaLink) whenReady(() => setTimeout(maybeShowInstallGuide, 900));

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// handy for demos / screenshots: ?demo=1 loads sample data, ?open=brew|product|compare opens a sheet
const q = new URLSearchParams(location.search);
if (q.get('demo') && !state.brews.length) loadDemo(getLang());
if (q.get('open') === 'brew') setTimeout(() => brewForm(), 300);
if (q.get('open') === 'product') setTimeout(() => productForm(), 300);
void uid; void sheetDepth; void RM; void brewTitle;
