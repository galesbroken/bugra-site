---
baslik: "PageSpeed Insights: siten ne kadar hızlı?"
seoBaslik: "PageSpeed Insights nasıl kullanılır? LCP, INP, CLS rehberi"
aciklama: "Google'ın ücretsiz hız aracı PageSpeed Insights'ta hangi 3 değere bakmalısın? LCP, INP ve CLS'yi sade dille öğren, sitenin hızını şimdi ölç."
ozet: "Google'ın ücretsiz hız ölçümü. Puandan önce bakılacak 3 değer: LCP, INP, CLS."
tarih: 2026-12-01
taslak: true
link: https://pagespeed.web.dev/
ucret: "Ücretsiz (Google)"
adimlar:
  - "pagespeed.web.dev adresini aç, sitenin adresini yapıştır, Analiz et'e bas."
  - "Önce Mobil sekmesine bak; Google siteyi mobil sürümüyle değerlendiriyor."
  - "Üstteki gerçek kullanıcı verisinde LCP, INP ve CLS değerlerine bak (site yeterince ziyaret alıyorsa görünür)."
  - "Alttaki Lighthouse puanı laboratuvar ölçümüdür; öneriler listesi neyi düzelteceğini söyler."
---

PageSpeed Insights, bir sayfanın ne kadar hızlı açıldığını ve kullanıcıya nasıl hissettirdiğini ölçen ücretsiz Google aracı. Hesap açmak gerekmez.

Büyük renkli puan dikkat çekse de asıl bakılacak üç değer var:

- **LCP (Largest Contentful Paint):** sayfadaki en büyük görsel ya da yazı bloğunun ekrana gelme süresi. 2,5 saniyenin altı iyi.
- **INP (Interaction to Next Paint):** bir düğmeye bastığında sayfanın tepki verme süresi. 200 milisaniyenin altı iyi.
- **CLS (Cumulative Layout Shift):** sayfa yüklenirken içeriğin kayması. 0,1'in altı iyi.

En sık rastlanan sebep büyük ve sıkıştırılmamış fotoğraflardır; ilk düzeltme çoğu zaman görseli küçültmek olur.
