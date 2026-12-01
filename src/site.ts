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

// Karakter (Buğra avatarı, v2). Dosyalar public/img/avatar altında: 512 px şeffaf webp, yanında 256 px küçük hâli.
// Kaynak: marka kiti v2 (poz_*.png). Eski "Bugi" çizimleri emekli.
const poz = (ad: string) => ({ src: `/img/avatar/${ad}.webp`, kucuk: `/img/avatar/${ad}-256.webp` });
export const AVATAR = {
  laptop: { ...poz('laptop'), alt: 'Buğra avatarı laptop başında' },
  selam: { ...poz('selam'), alt: 'Buğra avatarı el sallıyor' },
  isaret: { ...poz('isaret'), alt: 'Buğra avatarı parmağıyla işaret ediyor' },
  saskin: { ...poz('saskin'), alt: 'Buğra avatarı şaşkın' },
  anlatiyor: { ...poz('anlatiyor'), alt: 'Buğra avatarı anlatıyor' },
  basparmak: { ...poz('basparmak'), alt: 'Buğra avatarı başparmağını kaldırıyor' },
  dusunceli: { ...poz('dusunceli'), alt: 'Buğra avatarı düşünüyor' },
  notr: { ...poz('notr'), alt: 'Buğra avatarı' },
  profil: { src: '/img/avatar/profil-512.webp', png: '/img/avatar/profil-512.png', kucuk: '/img/avatar/profil-192.webp', alt: 'Buğra avatarı, profil resmi' },
} as const;
export type Poz = Exclude<keyof typeof AVATAR, 'profil'>;
