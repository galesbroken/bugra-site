// Sitenin tek ayar dosyası. Hesap linkleri yalnız doğrulandıktan sonra eklenir.
export const SITE = {
  url: 'https://bugra.site',
  ad: 'bugralogs',
  alanAdi: 'bugra.site',
  kisi: 'Buğrahan Şimşek',
  dil: 'tr-TR',
  github: 'https://github.com/bugrahvn',
  // Hesap linkleri doğrulandı (1 Ara 2026). Boş bırakılan hesap hiçbir yerde gösterilmez.
  instagram: 'https://www.instagram.com/bugralogs/',
  tiktok: 'https://www.tiktok.com/@bugralogs',
  armes: 'https://armesbilisim.com',
} as const;

export const HESAPLAR = [
  { ad: 'GitHub', url: SITE.github, kullanici: 'bugrahvn' },
  { ad: 'Instagram', url: SITE.instagram, kullanici: '@bugralogs' },
  { ad: 'TikTok', url: SITE.tiktok, kullanici: '@bugralogs' },
].filter((h) => h.url);

export const MENU = [
  { ad: 'Araçlar', yol: '/araclar' },
  { ad: 'Skiller', yol: '/skiller' },
  { ad: 'Siteler', yol: '/siteler' },
  { ad: 'Altyapılar', yol: '/altyapilar' },
  { ad: 'Hakkımda', yol: '/hakkimda' },
];
