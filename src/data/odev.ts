// "Son gece kiti" (/odev): ilk videonun DM kelimesi ÖDEV. Sayfa, terminaldeki `odev` komutu ve arama dizini bu listeden beslenir.
// Ücretsiz sınırları her aracın kendi resmî sayfasından okundu (tarih: DOGRULAMA). Doğrulanamayan sayı yazılmaz.
export const ODEV_DOGRULAMA = '2026-12-01';

export type OdevArac = {
  id: string; adim: string; ad: string; eskiAd?: string; neYapar: string; neZaman: string;
  ucretsiz: string; rozetler: string[]; kaynak: { ad: string; url: string }; link: string; linkAd: string;
};

export const ODEV: OdevArac[] = [
  {
    id: 'gemini-notebook',
    rozetler: ['Gmail ile ücretsiz','100 not defteri','defter başına 50 kaynak'],
    adim: 'Anla',
    ad: 'Gemini Notebook',
    eskiAd: 'NotebookLM',
    neYapar: 'PDF’ini kaynak olarak yüklersin; özetini çıkarır, sorularını o kaynağa dayanarak yanıtlar.',
    neZaman: 'Okumaya vaktin yokken, önce konuyu anlamak için.',
    ucretsiz: 'Gmail hesabıyla ücretsiz. Ücretsiz kullanımda 100 not defteri ve defter başına 50 kaynak sınırı var; Google bu sınırların değişebileceğini yazıyor.',
    kaynak: { ad: 'Google yardım sayfası: planlar', url: 'https://support.google.com/gemininotebook/answer/16213268' },
    link: 'https://notebook.google/',
    linkAd: 'Gemini Notebook’u aç',
  },
  {
    id: 'google-akademik',
    rozetler: ['ücretsiz arama','hazır atıf biçimleri'],
    adim: 'Kaynak bul',
    ad: 'Google Akademik',
    neYapar: 'Makale, tez ve kitap arar. Sonucun altındaki “Alıntı yap” bağlantısı kaynağı APA gibi biçimlerde hazır verir.',
    neZaman: 'Sunuma ya da rapora dayanak gösterecek akademik kaynak lazım olduğunda.',
    ucretsiz: 'Arama ücretsiz. Sayısal bir kullanım sınırı doğrulayamadım; ayrıntı için resmî yardım sayfasına bak.',
    kaynak: { ad: 'Google Akademik yardım', url: 'https://scholar.google.com/intl/tr/scholar/help.html' },
    link: 'https://scholar.google.com/',
    linkAd: 'Google Akademik’i aç',
  },
  {
    id: 'gamma',
    rozetler: ['400 kredi','komut başına 10 slayt','kredi kartı istemez'],
    adim: 'Sunumu çıkar',
    ad: 'Gamma',
    neYapar: 'Yapıştırdığın özeti ya da yüklediğin PDF’i slaytlara çevirir.',
    neZaman: 'İçerik hazır, tasarıma ayıracak vaktin yokken.',
    ucretsiz: 'Ücretsiz planda kayıt olurken 400 kredi, komut başına en çok 10 slayt, PDF ve PPTX içe aktarma, PDF, PPTX, PNG ve Google Slaytlar olarak dışa aktarma var; kredi kartı istemiyor. Gamma markasını kaldırmak ücretli planda.',
    kaynak: { ad: 'Gamma fiyat sayfası', url: 'https://gamma.app/pricing' },
    link: 'https://gamma.app/',
    linkAd: 'Gamma’yı aç',
  },
  {
    id: 'zotero',
    rozetler: ['ücretsiz','açık kaynak','300 MB eşitleme'],
    adim: 'Kaynakçayı düzelt',
    ad: 'Zotero',
    neYapar: 'Kaynaklarını toplar, düzenler ve kaynakçayı seçtiğin atıf biçiminde üretir.',
    neZaman: 'Kaynak sayısı arttığında ve kaynakçayı elle biçimlemek istemediğinde.',
    ucretsiz: 'Program ücretsiz ve açık kaynak. Eşitleme için 300 MB depolama ücretsiz; fazlası ücretli (2 GB yılda 20 dolar).',
    kaynak: { ad: 'Zotero depolama sayfası', url: 'https://www.zotero.org/storage' },
    link: 'https://www.zotero.org/',
    linkAd: 'Zotero’yu aç',
  },
];
