// Komut paleti (Ctrl/Cmd+K). <dialog> ile: Esc ve odak yönetimi tarayıcıdan gelir.
// Arama dizini statik /ara.json; palet ilk açıldığında bir kez indirilir.

type Kayit = { b: string; o: string; u: string; t: string; a?: string };

const dlg = document.getElementById('palet') as HTMLDialogElement | null;
const kutu = document.getElementById('palet-kutu') as HTMLInputElement | null;
const liste = document.getElementById('palet-liste') as HTMLUListElement | null;

let dizin: Kayit[] | null = null;
let gorunen: Kayit[] = [];
let secili = 0;
let hazir = false;

const kucuk = (s: string) => s.toLocaleLowerCase('tr');

async function dizinYukle() {
  if (dizin) return;
  try {
    const y = await fetch('/ara.json');
    dizin = y.ok ? ((await y.json()) as Kayit[]) : [];
  } catch { dizin = []; }
}

function puan(k: Kayit, q: string) {
  const b = kucuk(k.b);
  if (b === q) return 100;
  if (b.startsWith(q)) return 80;
  if (b.includes(q)) return 60;
  if (kucuk(k.a ?? '').includes(q)) return 50;
  if (kucuk(k.o).includes(q)) return 30;
  return 0;
}

// Eşleşen parçayı <mark> ile gösterir (metin düğümleriyle; HTML basılmaz)
function vurgula(el: HTMLElement, metin: string, q: string) {
  const i = q ? kucuk(metin).indexOf(q) : -1;
  if (i < 0 || kucuk(metin).length !== metin.length) { el.textContent = metin; return; }
  const m = document.createElement('mark'); m.textContent = metin.slice(i, i + q.length);
  el.append(metin.slice(0, i), m, metin.slice(i + q.length));
}

function ciz() {
  if (!liste || !kutu) return;
  const q = kucuk(kutu.value.trim());
  const hepsi = dizin ?? [];
  gorunen = q
    ? hepsi.map((k) => ({ k, p: puan(k, q) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p).map((x) => x.k).slice(0, 12)
    : hepsi.filter((k) => k.t === 'sayfa' || k.t === 'bölüm').slice(0, 9);
  secili = Math.min(secili, Math.max(0, gorunen.length - 1));
  liste.replaceChildren();
  if (!gorunen.length) {
    const p = document.createElement('li');
    p.className = 'palet-bos';
    p.setAttribute('role', 'presentation');
    p.textContent = dizin === null ? 'Dizin yükleniyor.' : 'Bu adla bir şey yok. Kelimeyi kısaltıp yeniden dene.';
    liste.append(p);
    kutu.removeAttribute('aria-activedescendant');
    return;
  }
  gorunen.forEach((k, i) => {
    const li = document.createElement('li');
    li.id = `palet-o-${i}`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(i === secili));
    const a = document.createElement('a');
    a.href = k.u; a.tabIndex = -1;
    const ad = document.createElement('span'); ad.className = 'p-ad'; vurgula(ad, k.b, q);
    const oz = document.createElement('span'); oz.className = 'p-oz';
    // Eşleşme yalnız görünmeyen ek metindeyse (ör. araç adı, özet) o parçayı göster: neden çıktığı belli olsun
    const gizliEslesme = q && !kucuk(k.b).includes(q) && !kucuk(k.o).includes(q) && k.a && kucuk(k.a).includes(q);
    if (gizliEslesme) { const i = kucuk(k.a!).indexOf(q); const a = k.a!; let bas = Math.max(0, i - 28); let son = Math.min(a.length, i + q.length + 44);
      // Parçayı kelime sınırından kes
      if (bas > 0) { const b = a.indexOf(' ', bas); if (b > -1 && b < i) bas = b + 1; }
      if (son < a.length) { const s = a.lastIndexOf(' ', son); if (s > i + q.length) son = s; }
      vurgula(oz, (bas ? '… ' : '') + a.slice(bas, son) + (son < a.length ? ' …' : ''), q); }
    else vurgula(oz, k.o, q);
    const tur = document.createElement('span'); tur.className = 'p-tur'; tur.textContent = k.t;
    a.append(ad, oz, tur);
    li.append(a);
    liste.append(li);
  });
  kutu.setAttribute('aria-activedescendant', `palet-o-${secili}`);
}

function sec(i: number) {
  if (!liste || !gorunen.length) return;
  secili = (i + gorunen.length) % gorunen.length;
  [...liste.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === secili)));
  kutu?.setAttribute('aria-activedescendant', `palet-o-${secili}`);
  liste.children[secili]?.scrollIntoView({ block: 'nearest' });
}

function kur() {
  if (hazir || !dlg || !kutu || !liste) return;
  hazir = true;
  kutu.addEventListener('input', () => { secili = 0; ciz(); });
  kutu.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sec(secili + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sec(secili - 1); }
    else if (e.key === 'Home' && gorunen.length) { e.preventDefault(); sec(0); }
    else if (e.key === 'End' && gorunen.length) { e.preventDefault(); sec(gorunen.length - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const k = gorunen[secili];
      if (!k) return;
      dlg.close();
      location.href = k.u;
    }
  });
  liste.addEventListener('pointermove', (e) => {
    const li = (e.target as HTMLElement).closest('li[role="option"]');
    if (li) { const i = [...liste.children].indexOf(li); if (i !== secili) sec(i); }
  });
  liste.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) dlg.close(); });
  // closedby="any" desteklenmeyen tarayıcıda: perdeye tıklayınca kapat
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

export async function ac(ilk = '') {
  if (!dlg || !kutu) return;
  kur();
  if (dlg.open) { dlg.close(); return; }
  kutu.value = ilk;
  secili = 0;
  dlg.showModal();
  ciz();
  kutu.focus();
  await dizinYukle();
  ciz();
}
