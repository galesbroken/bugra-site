// Skill vitrini: süzgeç + arama (vanilla) ve akış animasyonu (GSAP, vitrin ekrana yaklaşınca yüklenir).
// Akışın varsayılan hâli "tamamlanmış" son karedir: JS yoksa, GSAP yüklenmezse ya da hareket azaltılmışsa öyle kalır.

const kok = document.querySelector<HTMLElement>('[data-vitrin]');
if (kok) {
  const kartlar = [...kok.querySelectorAll<HTMLLIElement>('.vitrin > li')];
  const liste = kok.querySelector('.vitrin');
  const kutu = kok.querySelector<HTMLInputElement>('#vitrin-ara');
  const dugmeler = [...kok.querySelectorAll<HTMLButtonElement>('[data-suz]')];
  const bos = kok.querySelector<HTMLElement>('[data-vitrin-bos]');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let suz = '';
  let oynatGorunenler: (() => void) | null = null;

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
    const onceSuzuldu = liste?.classList.contains('suzuldu');
    liste?.classList.toggle('suzuldu', gorunen !== kartlar.length);
    liste?.classList.toggle('geri', !!onceSuzuldu && gorunen === kartlar.length);
  }
  for (const d of dugmeler) {
    d.addEventListener('click', () => {
      suz = d.dataset.suz ?? '';
      for (const x of dugmeler) x.setAttribute('aria-pressed', String(x.dataset.suz === suz));
      gecisle(uygula);
    });
  }
  kutu?.addEventListener('input', () => gecisle(uygula));

  // Süzgeçte kartlar zıplamasın: her karta geçici bir view-transition adı verilir, tarayıcı eski ve yeni yeri arasında kaydırır.
  // Desteklenmiyorsa ya da hareket azaltılmışsa değişiklik doğrudan uygulanır.
  function gecisle(degistir: () => void) {
    const baslat = (document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } }).startViewTransition;
    if (!baslat || sakin) { degistir(); return; }
    kartlar.forEach((li, i) => { li.style.viewTransitionName = `vk-${i}`; });
    document.documentElement.classList.add('vt-ic');
    const temizle = () => { kartlar.forEach((li) => { li.style.viewTransitionName = ''; }); document.documentElement.classList.remove('vt-ic'); };
    try { baslat.call(document, degistir).finished.then(temizle, temizle); } catch { temizle(); degistir(); }
  }

  // "Terminalde aç": terminal bu sayfadaysa komutu oraya gönderir
  kok.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-term-komut]');
    if (b) document.dispatchEvent(new CustomEvent('term:calistir', { detail: b.dataset.termKomut }));
  });

  if (!sakin && 'IntersectionObserver' in window) {
    const gozcu = new IntersectionObserver((kayitlar) => {
      if (!kayitlar.some((k) => k.isIntersecting)) return;
      gozcu.disconnect();
      void akislariKur();
    }, { rootMargin: '600px 0px' });
    gozcu.observe(kok);
  }

  async function akislariKur() {
    const { gsap } = await import('gsap');
    const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const zamanlar = new WeakMap<Element, gsap.core.Timeline>();

    function kur(akis: HTMLElement) {
      const adimlar = [...akis.querySelectorAll<HTMLElement>('[data-a="adim"]')];
      const paket = akis.querySelector<HTMLElement>('[data-a="paket"]');
      const tik = akis.querySelector<HTMLElement>('[data-a="tik"]');
      if (adimlar.length < 3 || !paket) return null;
      // Paket rayda, adım satırlarının ortasından geçer (ölçüm oynatma anında: kart genişliği değişmiş olabilir)
      const y = (i: number) => adimlar[i].offsetTop + adimlar[i].offsetHeight / 2 - 8;
      const yak = (i: number) => () => adimlar[i].classList.remove('sonuk');
      const vur = (i: number) => gsap.fromTo(adimlar[i], { x: 0 }, { keyframes: [{ x: 7, duration: 0.12 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, 0.45)' }] });
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
      tl.call(() => { for (const a of adimlar) a.classList.add('sonuk'); akis.classList.add('oynuyor'); }, [], 0)
        .set(tik, { scale: 0, opacity: 0 }, 0)
        .fromTo(paket, { y: () => y(0), scale: 0, opacity: 1 }, { scale: 1, duration: 0.25, ease: 'back.out(3)', immediateRender: false }, 0.05)
        .call(yak(0), [], 0.25)
        .add(vur(0), 0.25)
        .to(paket, { y: () => y(1), duration: 0.55 }, 0.75)
        .call(yak(1), [], 1.25)
        .add(vur(1), 1.25)
        .to(paket, { scale: 1.5, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.3)
        .to(paket, { y: () => y(2), duration: 0.55 }, 2.15)
        .call(yak(2), [], 2.65)
        .add(vur(2), 2.65)
        .to(paket, { scale: 3, opacity: 0, duration: 0.4, ease: 'power2.out' }, 2.65)
        .to(tik, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(4)' }, 2.75)
        .call(() => { akis.classList.remove('oynuyor'); for (const a of adimlar) a.classList.remove('sonuk'); }, [], 3.2);
      zamanlar.set(akis, tl);
      return tl;
    }

    const akislar = [...kok!.querySelectorAll<HTMLElement>('[data-akis]')];
    const gorunur = new Set<Element>();
    let sira = 0;
    const gir = new IntersectionObserver((kayitlar) => {
      for (const k of kayitlar) {
        if (k.isIntersecting) {
          gorunur.add(k.target);
          if (k.target.hasAttribute('data-oynadi')) continue;
          k.target.setAttribute('data-oynadi', '');
          // Aynı anda görünen kartlar sırayla başlasın (dalga)
          const tl = zamanlar.get(k.target);
          const gecikme = sira++ * 0.22;
          setTimeout(() => { sira = Math.max(0, sira - 1); }, 400);
          tl?.delay(gecikme).restart(true);
        } else gorunur.delete(k.target);
      }
    }, { threshold: 0.45 });
    for (const a of akislar) {
      if (!kur(a)) continue;
      gir.observe(a);
      const kart = a.closest('.vk');
      const oynat = () => { const tl = zamanlar.get(a); if (tl && !tl.isActive()) tl.delay(0).restart(); };
      a.addEventListener('click', oynat);
      if (ince) kart?.addEventListener('pointerenter', oynat);
    }
    // Süzgeç değişince ekranda kalan kartlar yeniden oynar
    oynatGorunenler = () => {
      let n = 0;
      for (const a of akislar) {
        if (a.closest('li')?.hidden || !gorunur.has(a)) continue;
        zamanlar.get(a)?.delay(n++ * 0.15).restart(true);
      }
    };
  }
}
