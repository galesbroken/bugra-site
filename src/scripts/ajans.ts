// Ajans diyagramı: adım durumu vanilla (GSAP yüklenmese de çalışır); çizgi çizimi ve mesaj paketi GSAP ile.

type Adim = { aktif: string[]; iz: string[]; rapor: boolean; poz: string; mesaj: string };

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
  const oynatDugme = kok.querySelector<HTMLButtonElement>('[data-ajans-oynat]');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ADIM_MS = 5200; // mesajı okuyup paketi izlemeye yetecek süre

  let gsapMod: typeof import('gsap') | null = null;
  let zaman: gsap.core.Timeline | null = null;
  let cizim: gsap.core.Tween | null = null;
  let goruldu = false;
  let otomatik: number | undefined;
  let oynuyor = false;
  let simdiki = 0;
  let dokunuldu = false; // ziyaretçi adım seçtiyse otomatik oynatma kendiliğinden başlamaz

  function oynatDurumu(acik: boolean) {
    oynuyor = acik;
    kok!.classList.toggle('oynuyor', acik);
    if (oynatDugme) oynatDugme.textContent = acik ? 'Duraklat' : simdiki >= adimlar.length - 1 ? 'Baştan oynat' : 'Devam et';
  }

  function durum(i: number) {
    const a = adimlar[i];
    if (!a) return;
    simdiki = i;
    liler.forEach((li, n) => {
      li.classList.remove('aktif');
      if (n === i) { void li.offsetWidth; li.classList.add('aktif'); } // ilerleme çubuğu baştan başlasın
    });
    dugmeler.forEach((d, n) => d.setAttribute('aria-pressed', String(n === i)));
    for (const g of dugumler) {
      const on = a.aktif.includes(g.dataset.d ?? '');
      g.classList.toggle('aktif', on);
      g.classList.toggle('rapor', on && a.rapor);
    }
    if (pano) { pano.textContent = a.mesaj; pano.classList.toggle('rapor', a.rapor); }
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

  durum(0);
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
