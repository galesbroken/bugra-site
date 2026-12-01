// RFC 4180'e yakın küçük CSV okuyucu: tırnaklı alan, alan içinde virgül, satır sonu ve "" kaçışı.
export function csvOku(metin: string): Record<string, string>[] {
  const satirlar: string[][] = [];
  let alan = '';
  let satir: string[] = [];
  let tirnak = false;
  const s = metin.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (tirnak) {
      if (c === '"' && s[i + 1] === '"') { alan += '"'; i++; }
      else if (c === '"') tirnak = false;
      else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ',') { satir.push(alan); alan = ''; }
    else if (c === '\n') { satir.push(alan); satirlar.push(satir); satir = []; alan = ''; }
    else alan += c;
  }
  if (alan !== '' || satir.length) { satir.push(alan); satirlar.push(satir); }
  const [baslik, ...veri] = satirlar.filter((r) => r.some((h) => h.trim() !== ''));
  return veri.map((r) => Object.fromEntries(baslik.map((b, i) => [b.trim(), (r[i] ?? '').trim()])));
}
