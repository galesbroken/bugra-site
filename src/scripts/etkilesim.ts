// Boşta yüklenen küçük etkileşimler: hero'da fare ışığı, kartlarda 3B eğim + parlama, sayaçlar.
// Hepsi süs: çalışmazsa içerik aynı kalır. Hareket istemeyenlerde ve dokunmatikte eğim/ışık kapalı.

const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1) Fare ışığı (hero zemini)
const giris = document.querySelector<HTMLElement>('.giris');
const isik = giris?.querySelector<HTMLElement>('.giris-isik');
if (giris && isik && ince && !sakin) {
  let bekleyen = 0;
  giris.addEventListener('pointermove', (e) => {
    if (bekleyen) return;
    bekleyen = requestAnimationFrame(() => {
      bekleyen = 0;
      const k = isik.getBoundingClientRect();
      isik.style.setProperty('--mx', `${e.clientX - k.left}px`);
      isik.style.setProperty('--my', `${e.clientY - k.top}px`);
    });
  }, { passive: true });
}

// 2) Kart eğimi ve parlama
if (ince && !sakin) {
  for (const kart of document.querySelectorAll<HTMLElement>('[data-egim]')) {
    let bekleyen = 0;
    kart.addEventListener('pointermove', (e) => {
      if (bekleyen) return;
      bekleyen = requestAnimationFrame(() => {
        bekleyen = 0;
        const k = kart.getBoundingClientRect();
        const x = (e.clientX - k.left) / k.width;
        const y = (e.clientY - k.top) / k.height;
        kart.style.setProperty('--ry', `${((x - 0.5) * 14).toFixed(2)}deg`);
        kart.style.setProperty('--rx', `${((0.5 - y) * 10).toFixed(2)}deg`);
        kart.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        kart.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
    }, { passive: true });
    kart.addEventListener('pointerleave', () => {
      kart.style.setProperty('--rx', '0deg');
      kart.style.setProperty('--ry', '0deg');
    });
  }
}

// 3) Sayaçlar: sayfadaki gerçek değer (HTML'de yazılı) hedeftir; görünce 0'dan o değere sayar.
const sayaclar = [...document.querySelectorAll<HTMLElement>('[data-say]')];
if (sayaclar.length && !sakin && 'IntersectionObserver' in window) {
  const gozcu = new IntersectionObserver((kayitlar) => {
    for (const k of kayitlar) {
      if (!k.isIntersecting) continue;
      gozcu.unobserve(k.target);
      const el = k.target as HTMLElement;
      const hedef = Number(el.dataset.say);
      if (!Number.isFinite(hedef) || hedef <= 0) continue;
      const sure = 700 + Math.min(hedef, 20) * 30;
      const bas = performance.now();
      const kare = (t: number) => {
        const p = Math.min(1, (t - bas) / sure);
        el.textContent = String(Math.round(hedef * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(kare);
      };
      requestAnimationFrame(kare);
    }
  }, { threshold: 0.6 });
  for (const s of sayaclar) gozcu.observe(s);
}
