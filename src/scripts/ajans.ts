// Ajans diyagramı: adım durumu ve günlük vanilla (GSAP yüklenmese de çalışır); çizgi çizimi ve mesaj paketi GSAP ile.

type Adim = { aktif: string[]; iz: string[]; rapor: boolean; poz: string; mesaj: string; gunluk: [string, string, string][] };

const kok = document.querySelector<HTMLElement>('[data-ajans]');
if (kok) {
  const adimlar = JSON.parse(kok.dataset.adimlar ?? '[]') as Adim[];
  const pozlar = JSON.parse(kok.dataset.pozlar ?? '{}') as Record<string, string>;
  const liler = [...kok.querySelectorAll<HTMLElement>('[data-adim-li]')];
  const dugmeler = [...kok.querySelectorAll<HTMLButtonElement>('[data-adim]')];
  const dugumler = [...kok.querySelectorAll<SVGGElement>('.dg-dugum')];
  const izler = [...kok.querySelectorAll<SVGPathElement>('.dg-iz')];
  const paket = kok.querySelector<SVGRectElement>('[data-ajans-paket]');
  const avatar = kok.querySelector<HTMLImageElement>('[data-ajans-avatar]');
  const pano = kok.querySelector<HTMLElement>('[data-ajans-mesaj]');
  const gunluk = kok.querySelector<HTMLOListElement>('[data-ajans-gunluk]');
  const baslik = kok.querySelector<HTMLElement>('[data-ajans-baslik]');
  const oynatDugme = kok.querySelector<HTMLButtonElement>('[data-ajans-oynat]');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ADIM_MS = 4400; // mesajı okuyup paketi izlemeye yetecek süre
  const GUNLUK_EN_COK = 9;

  let gsapMod: typeof import('gsap') | null = null;
  let zaman: gsap.core.Timeline | null = null;
  let cizim: gsap.core.Tween | null = null;
  let goruldu = false;
  let otomatik: number | undefined;
  let gunlukSayac: number[] = [];
  let oynuyor = false;
  let simdiki = 0;
  let satirNo = 0;
  let dokunuldu = false; // ziyaretçi adım seçtiyse otomatik oynatma kendiliğinden başlamaz

  function oynatDurumu(acik: boolean) {
    oynuyor = acik;
    kok!.classList.toggle('oynuyor', acik);
    if (oynatDugme) oynatDugme.textContent = acik ? 'Duraklat' : simdiki >= adimlar.length - 1 ? 'Baştan oynat' : 'Devam et';
  }

  // Günlük: adımın satırları aralıklı düşer; liste en çok GUNLUK_EN_COK satır tutar
  function gunlukYaz(a: Adim, temizle: boolean, i = 0) {
    if (!gunluk) return;
    for (const t of gunlukSayac) clearTimeout(t);
    gunlukSayac = [];
    const satirEkle = (kim: string, kime: string, ne: string, donus: boolean) => {
      const li = document.createElement('li');
      if (donus) li.className = 'donus';
      const no = document.createElement('span'); no.className = 'g-no'; no.textContent = String(++satirNo).padStart(2, '0');
      const k = document.createElement('span'); k.className = 'g-kim'; k.textContent = kime ? `${kim} > ${kime}` : kim;
      const m = document.createElement('span'); m.className = 'g-ne'; m.textContent = ne;
      li.append(no, k, m);
      gunluk.append(li);
      while (gunluk.children.length > GUNLUK_EN_COK) gunluk.firstElementChild?.remove();
    };
    // Elle bir adıma atlanınca günlük o adıma kadar olan satırlarla baştan kurulur (bağlam kopmasın)
    if (temizle) {
      gunluk.replaceChildren(); satirNo = 0;
      for (const onceki of adimlar.slice(0, i)) for (const [kim, kime, ne] of onceki.gunluk) satirEkle(kim, kime, ne, onceki.rapor);
    }
    for (const eski of gunluk.children) eski.classList.add('eski'); // yalnız bu adımın satırları parlak kalır
    a.gunluk.forEach(([kim, kime, ne], n) => {
      const ekle = () => satirEkle(kim, kime, ne, a.rapor);
      if (sakin || n === 0) ekle(); else gunlukSayac.push(window.setTimeout(ekle, n * 1300));
    });
  }

  function durum(i: number, ilk = false) {
    const a = adimlar[i];
    if (!a) return;
    const bastan = i !== simdiki + 1 || !oynuyor;
    simdiki = i;
    liler.forEach((li, n) => {
      li.classList.remove('aktif');
      if (n === i) {
        if (!ilk) void li.offsetWidth; // ilerleme çizgisi baştan başlasın (ilk yüklemede zorlanmış yerleşim yok)
        li.classList.add('aktif');
      }
    });
    dugmeler.forEach((d, n) => d.setAttribute('aria-pressed', String(n === i)));
    for (const g of dugumler) {
      const on = a.aktif.includes(g.dataset.d ?? '');
      g.classList.toggle('aktif', on);
      g.classList.toggle('rapor', on && a.rapor);
    }
    if (pano) { pano.textContent = a.mesaj; pano.classList.toggle('rapor', a.rapor); }
    if (baslik) baslik.textContent = `${i + 1}. ${liler[i]?.querySelector('.aj-bas')?.textContent ?? ''}`;
    gunlukYaz(a, bastan || ilk, i);
    const cubuk = kok!.querySelector<HTMLElement>('.aj-ilerleme span');
    if (cubuk && !ilk) { cubuk.style.animation = 'none'; void cubuk.offsetWidth; cubuk.style.animation = ''; }
    if (avatar && pozlar[a.poz] && !avatar.src.endsWith(pozlar[a.poz])) avatar.src = pozlar[a.poz];
  }

  function hareket(i: number) {
    const a = adimlar[i];
    const yollar = a.iz.map((k) => kok!.querySelector<SVGPathElement>(`#dg-${k}`)).filter((p): p is SVGPathElement => !!p);
    zaman?.kill();
    if (!gsapMod || sakin || !paket) {
      for (const z of izler) z.classList.toggle('gorunur', yollar.includes(z));
      return;
    }
    const { gsap } = gsapMod;
    for (const z of izler) z.classList.remove('gorunur');
    gsap.set(izler, { strokeDashoffset: 1 });
    paket.classList.toggle('rapor', a.rapor);
    zaman = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    if (pano) zaman.fromTo(pano, { opacity: 0.3, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0);
    for (const y of yollar) {
      const sure = Math.max(0.7, Math.min(1.6, y.getTotalLength() / 150));
      zaman
        .set(paket, { autoAlpha: 1, scale: 1 })
        .to(y, { strokeDashoffset: 0, duration: sure }, '>')
        .to(paket, { motionPath: { path: y, align: y, alignOrigin: [0.5, 0.5] }, duration: sure }, '<');
    }
    zaman.to(paket, { autoAlpha: 0, scale: 2, duration: 0.3, transformOrigin: '50% 50%' });
    // Hedef düğüm paketi alınca kısa bir nabız atar
    const hedef = kok!.querySelector(`.dg-dugum[data-d="${a.aktif[a.aktif.length - 1]}"] .dg-kutu`);
    if (hedef) zaman.fromTo(hedef, { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, '<');
  }

  function git(i: number) { durum(i); hareket(i); }

  function oynat(bas = 0) {
    clearTimeout(otomatik);
    let i = bas;
    oynatDurumu(true);
    const adim = () => {
      git(i);
      i++;
      otomatik = window.setTimeout(() => { if (i < adimlar.length) adim(); else oynatDurumu(false); }, ADIM_MS);
    };
    adim();
  }
  function dur() { clearTimeout(otomatik); oynatDurumu(false); }

  for (const d of dugmeler) {
    d.addEventListener('click', () => { dokunuldu = true; dur(); git(Number(d.dataset.adim)); oynatDurumu(false); });
    d.addEventListener('keydown', (e) => {
      const yon = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!yon) return;
      e.preventDefault();
      const yeni = (simdiki + yon + adimlar.length) % adimlar.length;
      dokunuldu = true;
      dur();
      git(yeni);
      oynatDurumu(false);
      dugmeler[yeni]?.focus();
    });
  }
  oynatDugme?.addEventListener('click', () => {
    dokunuldu = true;
    if (oynuyor) dur();
    else oynat(simdiki >= adimlar.length - 1 ? 0 : simdiki + 1);
  });

  durum(0, true);
  if (oynatDugme) oynatDugme.textContent = 'Oynat';

  // Bölüm ekrana yaklaşınca GSAP'i yükle; görününce bir kez baştan oynat.
  if ('IntersectionObserver' in window) {
    const yukle = new IntersectionObserver((k) => {
      if (!k.some((x) => x.isIntersecting)) return;
      yukle.disconnect();
      if (sakin) return;
      void Promise.all([import('gsap'), import('gsap/MotionPathPlugin')]).then(([g, m]) => {
        g.gsap.registerPlugin(m.MotionPathPlugin);
        gsapMod = g;
        // Ağaç çizgileri görününce bir kez çizilir (SVG çizim animasyonu)
        const hatlar = kok!.querySelectorAll('.dg-hat');
        g.gsap.set(hatlar, { strokeDasharray: 1, strokeDashoffset: 1 });
        cizim = g.gsap.to(hatlar, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.05, paused: true });
        if (goruldu) cizim.play();
      });
    }, { rootMargin: '700px 0px' });
    yukle.observe(kok);

    const gor = new IntersectionObserver((k) => {
      if (!k.some((x) => x.isIntersecting)) return;
      gor.disconnect();
      goruldu = true;
      cizim?.play();
      if (!dokunuldu) oynat(0);
    }, { threshold: 0.35 });
    gor.observe(kok.querySelector('.dg') ?? kok);
  }
}
