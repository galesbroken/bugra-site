// Skill terminali: yalnız tarayıcıda çalışır, hiçbir şey sunucuya gitmez ve kaydedilmez.
// Veri: Terminal.astro'nun gömdüğü #term-veri (build sırasında içerik koleksiyonlarından üretilir).

type Oge = {
  id: string; ad: string; ozet: string; tur: 'skill' | 'arac'; kategori: string;
  girdi: string; islem: string; cikti: string; adimlar: string[]; komut: string; repo: string; yol: string; kelime: string; lisans: string;
};
type Veri = {
  ogeler: Oge[];
  kelimeler: { kelime: string; ad: string; yol: string }[];
  altyapilar: { id: string; ad: string; ozet: string; yol: string; github: string | null }[];
  siteler: { id: string; ad: string; ozet: string; yol: string }[];
  odev: { adim: string; ad: string; link: string }[];
  sayilar: { kelime: number; skill: number; site: number; proje: number; teknoloji: number; yildiz: number };
  kisi: { ad: string; hesap: string; hesaplar: { ad: string; url: string }[] };
  avatar: Record<string, string>;
};

const kok = document.querySelector<HTMLElement>('[data-term]');
const cikti = document.getElementById('term-cikti');
const form = document.getElementById('term-form') as HTMLFormElement | null;
const girdi = document.getElementById('term-komut') as HTMLInputElement | null;
const hamVeri = document.getElementById('term-veri')?.textContent;

if (kok && cikti && form && girdi && hamVeri) {
  const veri = JSON.parse(hamVeri) as Veri;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gecmis: string[] = [];
  let gecmisYer = -1;
  let sira = 0; // aynı komutun satırları kademeli gelsin
  let mesgul = false;
  let dokunuldu = false;

  const kucuk = (s: string) => s.toLocaleLowerCase('tr');
  const bekle = (ms: number) => new Promise((r) => setTimeout(r, sakin ? 0 : ms));

  // --- çıktı yardımcıları (kullanıcı metni her zaman textContent ile yazılır) ---
  function ekle<T extends HTMLElement>(el: T): T {
    el.classList.add('ts-yeni');
    el.style.setProperty('--i', String(sira++));
    cikti!.appendChild(el);
    cikti!.scrollTop = cikti!.scrollHeight;
    return el;
  }
  function satir(metin: string, sinif = '') {
    const p = document.createElement('p');
    p.className = `ts ${sinif}`.trim();
    p.textContent = metin;
    return ekle(p);
  }
  function ikili(sol: string, sag: string, dar = false) {
    const p = document.createElement('p');
    p.className = dar ? 'ts ts-ikili dar' : 'ts ts-ikili';
    const a = document.createElement('span'); a.textContent = sol;
    const b = document.createElement('span'); b.textContent = sag;
    p.append(a, b);
    return ekle(p);
  }
  function dugme(etiket: string, komut: string) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ts-btn'; b.textContent = etiket; b.dataset.komut = komut;
    if (etiket === komut) b.classList.add('ts-cip');
    return b;
  }
  function baglanti(etiket: string, url: string) {
    const a = document.createElement('a');
    a.className = 'ts-btn'; a.textContent = etiket; a.href = url;
    if (/^https?:/.test(url)) a.rel = 'noopener';
    return a;
  }
  function dugmeSatiri(parcalar: (HTMLElement | string)[], sinif = '') {
    const p = document.createElement('p');
    p.className = `ts ${sinif}`.trim();
    p.append(...parcalar);
    return ekle(p);
  }

  // --- avatar tepkisi ---
  const avatarKutu = kok.querySelector<HTMLElement>('[data-avatar]');
  const avatarImg = avatarKutu?.querySelector('img') ?? null;
  const ilkSrc = avatarImg?.getAttribute('src') ?? '';
  const ilkSrcset = avatarImg?.getAttribute('srcset') ?? '';
  let pozSayaci: number | undefined;
  function poz(ad: string, sure = 2600) {
    const src = veri.avatar[ad];
    if (!avatarImg || !avatarKutu || !src) return;
    clearTimeout(pozSayaci);
    avatarImg.removeAttribute('srcset');
    avatarImg.src = src;
    if (!sakin) {
      avatarKutu.classList.remove('pop');
      void avatarKutu.offsetWidth;
      avatarKutu.classList.add('pop');
    }
    pozSayaci = window.setTimeout(() => {
      avatarImg.src = ilkSrc;
      if (ilkSrcset) avatarImg.setAttribute('srcset', ilkSrcset);
    }, sure);
  }

  // --- arama ---
  function ogeBul(ad: string): Oge | undefined {
    const q = kucuk(ad.trim().replace(/^\//, ''));
    if (!q) return undefined;
    return veri.ogeler.find((o) => o.id === q || o.kelime === q || kucuk(o.ad) === q)
      ?? veri.ogeler.find((o) => o.id.startsWith(q) || kucuk(o.ad).startsWith(q))
      ?? veri.ogeler.find((o) => o.id.includes(q) || kucuk(o.ad).includes(q));
  }
  const ogeYok = (ad: string) => {
    satir(ad ? `"${ad}" adında bir skill ya da araç yok.` : 'Bir ad yaz. Örnek: skill info ' + (veri.ogeler[0]?.id ?? ''), 'ts-hata');
    dugmeSatiri(['liste için: ', dugme('skill list', 'skill list')], 'ts-soluk');
    poz('saskin');
  };

  async function kopyala(metin: string) {
    try { await navigator.clipboard.writeText(metin); return true; } catch { return false; }
  }

  // --- komutlar ---
  const KOMUTLAR: Record<string, { ac: string; calis: (arg: string) => void | Promise<void> }> = {
    help: { ac: 'komutları gösterir', calis: () => {
      satir('komutlar', 'ts-soluk');
      const liste: [string, string][] = [
        ['skill list', 'skill ve araçları listeler'],
        ['skill info <ad>', 'kartını burada açar'],
        ['demo <ad>', 'adım adım ne yaptığını oynatır'],
        ['kur <ad>', 'kurulum komutunu kopyalar'],
        ['ac <ad>', 'sayfasına gider'],
        ['kelime, altyapi, site', 'listeler'],
        ['odev', 'son gece kiti: 4 ücretsiz site'],
        ['ajans', '12 oturumluk düzen'],
        ['whoami', 'sen kimsin, ben kimim'],
        ['ara <kelime>', 'sitede arar'],
        ['say, clear', 'sayılar; ekranı temizle'],
      ];
      for (const [a, b] of liste) ikili(a, b);
      satir('Tab tamamlar, yukarı ve aşağı ok geçmişte gezer.', 'ts-soluk');
      poz('anlatiyor');
    } },
    skill: { ac: 'skill list | skill info <ad>', calis: (arg) => {
      const [alt, ...kalan] = arg.split(/\s+/);
      if (!alt || alt === 'list' || alt === 'ls') return skillList();
      if (alt === 'info' || alt === 'ac') return skillInfo(kalan.join(' '));
      return skillInfo(arg);
    } },
    demo: { ac: 'girdi ve çıktıyı oynatır', calis: demo },
    kur: { ac: 'kurulum komutunu kopyalar', calis: kur },
    ac: { ac: 'sayfasına gider', calis: (arg) => {
      const q = kucuk(arg.trim().replace(/^\//, ''));
      const o = ogeBul(arg);
      const hedef = o?.yol
        ?? veri.kelimeler.find((k) => k.kelime === q)?.yol
        ?? veri.altyapilar.find((r) => r.id === q || kucuk(r.ad) === q)?.yol
        ?? veri.siteler.find((s) => s.id === q)?.yol;
      if (!hedef) return ogeYok(arg);
      satir(`açılıyor: ${hedef}`, 'ts-tamam');
      setTimeout(() => { location.href = hedef; }, sakin ? 0 : 350);
    } },
    kelime: { ac: 'DM kelimeleri', calis: () => {
      satir(`${veri.kelimeler.length} DM kelimesi. Videoda söylenen kelime, bugra.site/<kelime> adresidir.`, 'ts-soluk');
      for (const k of veri.kelimeler) dugmeSatiri([baglanti(`/${k.kelime}`, k.yol), `  ${k.ad}`]);
    } },
    altyapi: { ac: 'açık kaynak projelerim', calis: () => {
      satir(`${veri.altyapilar.length} açık kaynak proje`, 'ts-soluk');
      for (const r of veri.altyapilar) dugmeSatiri([baglanti(r.ad, r.yol), `  ${r.ozet}`]);
    } },
    site: { ac: 'ücretsiz site yazıları', calis: () => {
      satir(`${veri.siteler.length} site yazısı`, 'ts-soluk');
      for (const s of veri.siteler) dugmeSatiri([baglanti(s.ad, s.yol), `  ${s.ozet}`]);
    } },
    odev: { ac: 'son gece kiti', calis: () => {
      satir('son gece kiti: sunum ve rapor için dört ücretsiz site', 'ts-soluk');
      veri.odev.forEach((a, i) => dugmeSatiri([`${i + 1}  ${a.adim}: `, baglanti(a.ad, a.link)]));
      dugmeSatiri([baglanti('ücretsiz sınırlarıyla tam sayfa', '/odev')], 'ts-eylem');
      poz('basparmak');
    } },
    ajans: { ac: '12 oturumluk düzen', calis: () => {
      const hedef = document.getElementById('ajans');
      satir('sen > genel müdür > çalışan > alt ajan > rapor', 'ts-sari');
      if (!hedef) { satir('Diyagram ana sayfada.', 'ts-soluk'); return; }
      satir('diyagrama iniyorum.', 'ts-soluk');
      setTimeout(() => hedef.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'start' }), sakin ? 0 : 500);
    } },
    say: { ac: 'sitedeki sayılar', calis: () => {
      const s = veri.sayilar;
      ikili(String(s.kelime), 'DM kelimesi', true);
      ikili(String(s.skill), 'skill yazısı', true);
      ikili(String(s.site), 'site yazısı', true);
      ikili(String(s.proje), 'açık kaynak proje', true);
      ikili(String(s.teknoloji), 'projelerde kullanılan teknoloji', true);
      if (s.yildiz > 0) ikili(String(s.yildiz), 'GitHub yıldızı', true);
      satir('Hepsi içerik dosyalarından sayılır.', 'ts-soluk');
    } },
    whoami: { ac: 'kim kimdir', calis: () => {
      ikili('sen', 'ziyaretçi. Bu terminal yalnız tarayıcında çalışır, yazdıkların kaydedilmez.', true);
      ikili('ben', `${veri.kisi.ad}, full-stack geliştirici. ${veri.kisi.hesap}`, true);
      dugmeSatiri(veri.kisi.hesaplar.map((h) => baglanti(h.ad, h.url)), 'ts-eylem');
      poz('selam');
    } },
    ara: { ac: 'sitede arar', calis: (arg) => {
      satir('arama açılıyor.', 'ts-soluk');
      document.dispatchEvent(new CustomEvent('palet:ac', { detail: arg }));
    } },
    clear: { ac: 'ekranı temizler', calis: () => { cikti!.replaceChildren(); cikti!.classList.remove('acilis'); sira = 0; } },
    ls: { ac: 'bölümleri listeler', calis: () => {
      for (const [ad, yol] of [['skiller/', '/skiller'], ['siteler/', '/siteler'], ['altyapilar/', '/altyapilar'], ['araclar/', '/araclar'], ['demo/', '/demo'], ['paket/', '/paket'], ['hakkimda', '/hakkimda']]) {
        dugmeSatiri([baglanti(ad, yol)]);
      }
    } },
    cd: { ac: 'bölüme gider', calis: (arg) => {
      const ad = arg.replace(/^\/|\/$/g, '');
      const yollar = ['skiller', 'siteler', 'altyapilar', 'araclar', 'odev', 'demo', 'paket', 'hakkimda', 'iletisim', 'gizlilik'];
      if (!ad || ad === '~' || ad === '..') { location.href = '/'; return; }
      if (!yollar.includes(ad)) { satir(`cd: böyle bir bölüm yok: ${arg}`, 'ts-hata'); return; }
      location.href = `/${ad}`;
    } },
    sudo: { ac: '', calis: () => { satir('İzin yok. Bu oturumda yetkili yalnız genel müdür.', 'ts-hata'); poz('dusunceli'); } },
    exit: { ac: '', calis: () => { satir('Sekmeyi kapatmak sende. Ben buradayım.', 'ts-soluk'); poz('selam'); } },
  };
  const TAKMA: Record<string, string> = { yardim: 'help', yardım: 'help', '?': 'help', temizle: 'clear', cls: 'clear', kelimeler: 'kelime', dm: 'kelime', altyapilar: 'altyapi', repo: 'altyapi', siteler: 'site', stats: 'say', sayilar: 'say', open: 'ac', aç: 'ac', install: 'kur', skills: 'skill', skiller: 'skill', kimim: 'whoami', ödev: 'odev', kit: 'odev' };
  const GORUNEN = ['help', 'skill', 'demo', 'kur', 'ac', 'odev', 'kelime', 'altyapi', 'site', 'ajans', 'say', 'whoami', 'ara', 'clear', 'ls', 'cd'];

  function skillList() {
    satir(`${veri.ogeler.length} kayıt. Birine dokun, kartı açılsın.`, 'ts-soluk');
    for (const o of veri.ogeler) {
      dugmeSatiri([dugme(o.id, `skill info ${o.id}`), `  ${o.tur === 'skill' ? 'skill' : 'araç'}, ${kucuk(o.kategori)}`]);
    }
  }

  function skillInfo(ad: string) {
    const o = ogeBul(ad);
    if (!o) return ogeYok(ad);
    const kart = document.createElement('div');
    kart.className = 'ts ts-kart';
    const bas = document.createElement('p'); bas.className = 'ts ts-sari'; bas.textContent = `${o.ad}  (${o.tur === 'skill' ? 'skill' : 'araç'}, ${kucuk(o.kategori)})`;
    const oz = document.createElement('p'); oz.className = 'ts'; oz.textContent = o.ozet;
    const g = document.createElement('p'); g.className = 'ts ts-soluk'; g.textContent = `girdi: ${o.girdi}`;
    const c = document.createElement('p'); c.className = 'ts ts-soluk'; c.textContent = `çıktı: ${o.cikti}`;
    kart.append(bas, oz, g, c);
    if (o.komut) { const pre = document.createElement('pre'); pre.textContent = o.komut; kart.append(pre); }
    const ey = document.createElement('p'); ey.className = 'ts ts-eylem';
    ey.append(dugme('demo', `demo ${o.id}`));
    if (o.komut) ey.append(dugme('kur (kopyala)', `kur ${o.id}`));
    ey.append(baglanti('sayfası', o.yol), baglanti('GitHub', o.repo));
    kart.append(ey);
    ekle(kart);
    const vitrinKart = document.getElementById(`v-${o.id}`);
    if (vitrinKart) { vitrinKart.classList.add('vurgu'); setTimeout(() => vitrinKart.classList.remove('vurgu'), 4000); }
    poz('isaret');
  }

  async function demo(ad: string) {
    const o = ogeBul(ad);
    if (!o) return ogeYok(ad);
    satir(`${o.ad}: temsili akış (burada gerçekten çalışmıyor)`, 'ts-soluk');
    const g = satir('', 'ts');
    const metin = `girdi  ${o.girdi}`;
    if (sakin) g.textContent = metin;
    else for (let i = 1; i <= metin.length; i++) { g.textContent = metin.slice(0, i); await bekle(16); }
    sira = 0;
    satir(`       ${o.islem} devrede`, 'ts-sari');
    const cark = ['|', '/', '-', String.fromCharCode(92)];
    for (const [n, a] of o.adimlar.entries()) {
      sira = 0;
      const d = satir(`  ${cark[0]}  ${a}`, 'ts-soluk');
      for (let i = 1; i <= 5 && !sakin; i++) { d.textContent = `  ${cark[i % 4]}  ${a}`; await bekle(110); }
      d.textContent = `  ${n + 1}/${o.adimlar.length}  ${a}`;
    }
    sira = 0;
    satir(`çıktı  ${o.cikti}`, 'ts-tamam');
    const son: HTMLElement[] = [];
    if (o.komut) son.push(dugme('kur (kopyala)', `kur ${o.id}`));
    son.push(baglanti('sayfasını aç', o.yol));
    dugmeSatiri(son, 'ts-eylem');
    poz('basparmak');
  }

  async function kur(ad: string) {
    const o = ogeBul(ad);
    if (!o) return ogeYok(ad);
    if (!o.komut) {
      satir(`${o.ad} için tek satırlık kurulum komutu yok.`, 'ts-soluk');
      dugmeSatiri([baglanti('GitHub deposunu aç', o.repo)]);
      return;
    }
    const tamam = await kopyala(o.komut);
    satir(tamam ? 'panoya kopyalandı:' : 'kopyalanamadı, elle seç:', tamam ? 'ts-tamam' : 'ts-hata');
    for (const s of o.komut.split('\n')) satir(s);
    if (o.komut.startsWith('/')) satir('Not: / ile başlayan komutlar Claude Code sohbet kutusuna yazılır.', 'ts-soluk');
    if (tamam) poz('basparmak');
  }

  // --- çalıştırma ---
  async function calistir(ham: string) {
    const metin = ham.trim();
    if (!metin || mesgul) return;
    cikti!.classList.remove('acilis');
    if (dokunuldu) kok!.classList.add('genis'); // ziyaretçi kullanmaya başlayınca çıktı alanı büyür
    sira = 0;
    const p = document.createElement('p'); p.className = 'ts ts-komut'; p.textContent = metin; ekle(p);
    if (gecmis[gecmis.length - 1] !== metin) gecmis.push(metin);
    gecmisYer = gecmis.length;

    const [ilk, ...kalan] = metin.split(/\s+/);
    let ad = kucuk(ilk);
    const arg = kalan.join(' ');
    ad = TAKMA[ad] ?? ad;
    const komut = KOMUTLAR[ad];
    mesgul = true;
    try {
      if (komut) await komut.calis(arg);
      else if (metin.startsWith('/') && veri.kelimeler.some((k) => k.kelime === kucuk(metin.slice(1)))) await KOMUTLAR.ac.calis(metin);
      else if (ogeBul(metin)) skillInfo(metin);
      else {
        satir(`komut bulunamadı: ${ilk}`, 'ts-hata');
        const yakin = GORUNEN.find((k) => k.startsWith(ad.slice(0, 2)));
        dugmeSatiri(yakin ? ['bunu mu demek istedin: ', dugme(yakin, yakin), '   ', dugme('help', 'help')] : ['komutlar için: ', dugme('help', 'help')], 'ts-soluk');
        poz('saskin');
      }
    } finally {
      mesgul = false;
      // Çıktı uzunsa komut satırı üstte kalsın: ziyaretçi baştan okur, gerisini kaydırır
      // Çıktı kutuya sığıyorsa sona kay (eylemler görünsün); sığmıyorsa komut satırı üstte kalsın
      const tasti = cikti!.scrollHeight - p.offsetTop > cikti!.clientHeight + 8;
      // Taşan çıktıda komut satırı üstte kalır (kart baştan okunur); demo adım adım aktığı için sonda kalır
      cikti!.scrollTop = tasti && ad !== 'demo' ? p.offsetTop - 8 : cikti!.scrollHeight;
    }
  }

  // Çıktının devamı aşağıdaysa ipucu göster
  const govde = cikti.parentElement;
  const asagiBak = () => govde?.classList.toggle('asagi-var', cikti.scrollTop + cikti.clientHeight < cikti.scrollHeight - 6);
  cikti.addEventListener('scroll', asagiBak, { passive: true });
  new MutationObserver(() => requestAnimationFrame(asagiBak)).observe(cikti, { childList: true, subtree: true });

  // --- Tab tamamlama ---
  function adaylar(deger: string): string[] {
    const parca = deger.replace(/^\s+/, '').split(/\s+/);
    const ogeAdlari = veri.ogeler.map((o) => o.id);
    if (parca.length <= 1) return GORUNEN.filter((k) => k.startsWith(kucuk(parca[0] ?? '')));
    const k = TAKMA[kucuk(parca[0])] ?? kucuk(parca[0]);
    const son = kucuk(parca[parca.length - 1]);
    const on = parca.slice(0, -1).join(' ');
    let havuz: string[] = [];
    if (k === 'skill' && parca.length === 2) havuz = ['list', 'info'];
    else if (k === 'skill' || k === 'demo' || k === 'kur') havuz = ogeAdlari;
    else if (k === 'ac') havuz = [...ogeAdlari, ...veri.kelimeler.map((x) => x.kelime), ...veri.altyapilar.map((x) => x.id)];
    else if (k === 'cd') havuz = ['skiller', 'siteler', 'altyapilar', 'araclar', 'demo', 'paket', 'hakkimda'];
    return [...new Set(havuz)].filter((h) => h.startsWith(son)).map((h) => `${on} ${h}`);
  }
  function ortakOnEk(liste: string[]) {
    let on = liste[0] ?? '';
    for (const s of liste) while (!s.startsWith(on)) on = on.slice(0, -1);
    return on;
  }

  girdi.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && girdi.value.trim()) {
      const liste = adaylar(girdi.value);
      if (!liste.length) return; // aday yoksa Tab odağı normal ilerletsin
      e.preventDefault();
      if (liste.length === 1) girdi.value = liste[0] + ' ';
      else {
        const on = ortakOnEk(liste);
        if (on.length > girdi.value.trimStart().length) girdi.value = on;
        else { sira = 0; satir(liste.map((l) => l.split(' ').pop()).join('   '), 'ts-soluk'); }
      }
    } else if (e.key === 'ArrowUp') {
      if (!gecmis.length) return;
      e.preventDefault();
      gecmisYer = Math.max(0, gecmisYer - 1);
      girdi.value = gecmis[gecmisYer] ?? '';
    } else if (e.key === 'ArrowDown') {
      if (!gecmis.length) return;
      e.preventDefault();
      gecmisYer = Math.min(gecmis.length, gecmisYer + 1);
      girdi.value = gecmis[gecmisYer] ?? '';
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      KOMUTLAR.clear.calis('');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = girdi.value;
    girdi.value = '';
    void calistir(v);
  });

  // Çipler ve çıktıdaki komut düğmeleri (dokunmatikte klavye açmadan çalışır)
  kok.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-komut]');
    if (!b) return;
    void calistir(b.dataset.komut ?? '');
  });

  // Açılıştan sonra ziyaretçi dokunmadıysa terminal kendi kendine `skill list` yazar: boş kutu yerine tıklanabilir liste
  for (const olay of ['pointerdown', 'keydown', 'focusin']) kok.addEventListener(olay, () => { dokunuldu = true; }, { once: true });
  if (!sakin) {
    window.setTimeout(async () => {
      const k = kok.getBoundingClientRect();
      if (dokunuldu || k.bottom < 0 || k.top > innerHeight) return;
      const komut = 'skill list';
      for (let i = 1; i <= komut.length && !dokunuldu; i++) { girdi.placeholder = komut.slice(0, i); await bekle(70); }
      await bekle(350);
      girdi.placeholder = 'help';
      if (!dokunuldu) void calistir(komut);
    }, 2000);
  }

  // Sayfanın başka yerinden komut çalıştırma (ör. vitrin kartındaki "terminalde aç")
  document.addEventListener('term:calistir', (e) => {
    const k = (e as CustomEvent<string>).detail;
    kok.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'center' });
    void calistir(k);
  });
}
