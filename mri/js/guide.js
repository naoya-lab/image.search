'use strict';

const guideSearch = document.querySelector('#q');
const guideCards = [...document.querySelectorAll('details.p')];
const normalizeGuide = text => text.normalize('NFKC').toLocaleLowerCase('ja');
const guideKeywords = guideCards.map(card => normalizeGuide(card.textContent));
guideSearch.addEventListener('input', () => {
  const query = normalizeGuide(guideSearch.value.trim());
  guideCards.forEach((card, index) => { card.hidden = !guideKeywords[index].includes(query); });
});
document.querySelector('#diagramVertical').addEventListener('change', event => {
  document.body.classList.toggle('vertical-diagrams', event.target.checked);
});

function openGuideAnchor() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); }
  catch { return; }
  const card = document.getElementById(id);
  if (!card?.matches('details.p')) return;
  guideSearch.value = '';
  guideSearch.dispatchEvent(new Event('input'));
  card.open = true;
  requestAnimationFrame(() => card.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange', openGuideAnchor);
openGuideAnchor();

const fallbackEntries = new Map();
document.addEventListener('click', event => {
  const summary = event.target.closest('details.term-inline > summary');
  if (!summary) return;
  event.preventDefault();
  const name = summary.textContent.trim();
  const key = mriTerms.resolve(name);
  if (key) {
    mriTermPanel.open(key);
    return;
  }
  if (!fallbackEntries.has(name)) {
    const content = summary.nextElementSibling;
    const link = content?.querySelector('a[href^="https:"]');
    fallbackEntries.set(name, {name, summary: content?.textContent.replace(link?.textContent || '', '').trim(),
      sources: link ? [{title:'メーカー公式資料', url:link.href}] : []});
  }
  mriTermPanel.openEntry(fallbackEntries.get(name));
});
const fallbackUrl = location.pathname.split('/').pop();
guideCards.forEach(card => {
  card.addEventListener('toggle', () => {
    if (card.open && card.id) {
      mriLibrary.visit({label:card.querySelector('summary').textContent.trim(), url:'./'+fallbackUrl+'#'+card.id});
    }
  });
});
