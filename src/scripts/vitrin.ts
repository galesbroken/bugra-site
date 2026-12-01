// Skill vitrini: süzgeç + arama (hemen, vanilla) ve akış önizlemeleri (GSAP, vitrin ekrana yaklaşınca yüklenir).

const kok = document.querySelector<HTMLElement>('[data-vitrin]');
if (kok) {
  const kartlar = [...kok.querySelectorAll<HTMLLIElement>('.vitrin > li')];
  const kutu = kok.querySelector<HTMLInputElement>('#vitrin-ara');
  const dugmeler = [...kok.querySelectorAll<HTMLButtonElement>('[data-suz]')];
  const bos = kok.querySelector<HTMLElement>('[data-vitrin-bos]');
  let suz = '';

  function uygula() {
    const q = (kutu?.value ?? '').trim().toLocaleLowerCase('tr');
    const [tip, deger] = suz.split(':');
    let gorunen = 0;
    for (const li of kartlar) {
      const turUy = !suz || (tip === 'tur' ? li.dataset.tur === deger : li.dataset.kat === deger);
      const araUy = !q || (li.dataset.arama ?? '').includes(q);
      li.hidden = !(turUy && araUy);
      if (!li.hidden) gorunen++;
    }
    if (bos) bos.textContent = gorunen ? (gorunen === kartlar.length ? `${gorunen} kayıt` : `${kartlar.length} kayıttan ${gorunen} tanesi gösteriliyor`) : 'Bu süzgeçle eşleşen kayıt yok. Aramayı kısalt ya da "Hepsi"ne dön.';
    const liste = kok!.querySelector('.vitrin');
    const onceSuzuldu = liste?.classList.contains('suzuldu');
    liste?.classList.toggle('suzuldu', gorunen !== kartlar.length);
    liste?.classList.toggle('geri', !!onceSuzuldu && gorunen === kartlar.length);
  }
  function sec(yeni: string) {
    suz = yeni;
    for (const d of dugmeler) d.setAttribute('aria-pressed', String(d.dataset.suz === suz));
    uygula();
  }
  for (const d of dugmeler) {
    d.addEventListener('click', () => {
      const yeni = d.dataset.suz ?? '';
      sec(yeni);
    });
  }
  kutu?.addEventListener('input', uygula);

  // "Terminalde aç": terminal bu sayfadaysa komutu oraya gönderir
  kok.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-term-komut]');
    if (b) document.dispatchEvent(new CustomEvent('term:calistir', { detail: b.dataset.termKomut }));
  });

  // Akış önizlemeleri: hareket istemeyenlerde hiç yüklenmez (içerik zaten görünür)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const gozcu = new IntersectionObserver((kayitlar) => {
      if (!kayitlar.some((k) => k.isIntersecting)) return;
      gozcu.disconnect();
      void akislariKur();
    }, { rootMargin: '500px 0px' });
    gozcu.observe(kok);
  }

  async function akislariKur() {
    const { gsap } = await import('gsap');
    const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const zamanlar = new WeakMap<Element, gsap.core.Timeline>();

    function kur(akis: HTMLElement) {
      const girdi = akis.querySelector('[data-a="girdi"]');
      const islem = akis.querySelector('[data-a="islem"]');
      const cikti = akis.querySelector('[data-a="cikti"]');
      const hatlar = akis.querySelectorAll('[data-a="hat"] path');
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
      // Metin hiçbir an kaybolmaz: adımlar soluk bekler, sırası gelen parlar; oklar çizilir
      const SOLUK = 0.6;
      const isin = akis.querySelector('[data-a="isin"]');
      const yol = () => Math.max(0, akis.clientHeight - 44);
      tl.fromTo(isin, { y: 0, opacity: 0 }, { y: yol, opacity: 1, duration: 1.9, ease: 'none', immediateRender: false }, 0)
        .to(isin, { opacity: 0, duration: 0.3 }, 1.9)
        .set([islem, cikti], { opacity: SOLUK, immediateRender: false }, 0)
        .set(hatlar, { strokeDasharray: 1, strokeDashoffset: 1, immediateRender: false }, 0)
        .fromTo(girdi, { opacity: SOLUK, x: -6 }, { opacity: 1, x: 0, duration: 0.35, immediateRender: false }, 0)
        .to(hatlar[0], { strokeDashoffset: 0, duration: 0.4, ease: 'power1.inOut' })
        .to(islem, { opacity: 1, duration: 0.2 })
        .fromTo(islem, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false })
        .to(hatlar[1], { strokeDashoffset: 0, duration: 0.4, ease: 'power1.inOut' })
        .fromTo(cikti, { x: -6 }, { opacity: 1, x: 0, duration: 0.35, immediateRender: false });
      zamanlar.set(akis, tl);
      return tl;
    }

    const akislar = [...kok!.querySelectorAll<HTMLElement>('[data-akis]')];
    const gir = new IntersectionObserver((kayitlar) => {
      for (const k of kayitlar) {
        if (!k.isIntersecting) continue;
        gir.unobserve(k.target);
        (zamanlar.get(k.target) ?? kur(k.target as HTMLElement)).restart(true);
      }
    }, { threshold: 0.35 });
    for (const a of akislar) {
      kur(a);
      gir.observe(a);
      const kart = a.closest('.vk');
      const oynat = () => { const tl = zamanlar.get(a); if (tl && !tl.isActive()) tl.restart(); };
      a.querySelector('[data-akis-oynat]')?.addEventListener('click', oynat);
      if (ince) kart?.addEventListener('pointerenter', oynat);
    }
  }
}
