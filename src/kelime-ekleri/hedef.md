Kaynak: Boris Cherny'nin 23 Aralık 2026 tarihli X gönderisi ([orijinali](https://x.com/bcherny/status/2135821781680509089), [tek sayfada oku](https://threadreaderapp.com/thread/2135821781680509089.html)). Aşağıdakiler birebir çeviri değil, her maddenin kendi cümlelerimizle kısa özeti.

## 12 madde

1. **İşinin çoğu Projects'te.** Eskiden aynı deponun birçok kopyasını ayrı terminal sekmelerinde açıp aralarında gidip geliyordu. Artık birkaç projeye büyük işler veriyor; Claude işi alt ajanlara bölüyor, takılınca ona soruyor. Projede değilse Slack'te Tag kullanıyor, terminali (CLI) pek kullanmıyor.
2. **Her şey bulutta çalışıyor.** Dizüstünü açık tutma, yerel kopyaları ve worktree'leri temizleme derdi bitti. Claude saatlerce, günlerce gözetimsiz çalışabiliyor. Yalnız bilgisayarın kendisiyle ilgili işler yerelde kalıyor.
3. **Otomatik mod hep açık.** Her komuta "evet" demek yerine kararı ikinci bir Claude veriyor. Yanlış engellediğinde `/permissions` ile bir kerelik ya da kalıcı izin veriliyor; kullandıkça daha isabetli oluyor.
4. **Claude'a kendi işini kontrol etme yolu veriyor.** Bir yıl önce de en önemli ipucuydu, hâlâ öyle. Simülatör, tarayıcı eklentisi ya da çalışan bir Docker servisiyle Claude yaptığını uçtan uca deniyor, hatayı kendisi buluyor. Önerisi: `.claude/skills/` altına talimatlı bir "verify" skill'i koymak.
5. **Rutin görevler.** Claude'a belirli aralıkla bakım işleri yaptırıyor: ölü kodu silmek, çökme aramak, kararsız testleri düzeltmek, CI'ı hızlandırmak, paket boyutunu küçültmek, belgeleri güncel tutmak. Mükemmel komut yazmaya gerek yok, ne istediğini söylemek yetiyor.
6. **Adım adım tarif değil, hedef veriyor.** Eski modellere her adımı tek tek söylemek gerekiyordu. Şimdi bir iş arkadaşına anlatır gibi yazıyor. Kötü örnek: "Şu klasördeki testleri beş kez çalıştır, sonucu dosyaya yaz, sonra bana listele." İyi örnek: "Kararsız testlerin kök nedenini bul ve düzelt, her hafta tekrarla."
7. **Araçlarını ve MCP'lerini veriyor.** Claude yanlış karar verdiğinde çoğu zaman bağlam eksiktir. GitHub, Datadog, Slack, BigQuery, Google Docs gibi işte kullandığı araçları Claude'a bağlayınca Claude onun gördüğünü görüyor.
8. **İlkeleri depoya yazıyor.** `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md` gibi dosyalarla ürün, tasarım ve güvenlik ilkelerini anlatıyor. Özellikle tehdit modeli yazılınca Claude gereksiz temkinli davranmayı bırakıyor.
9. **Kod incelemesi ve onaylar otomatik.** Anthropic'te incelemelerin, testleri düzeltip PR'ı birleşmeye hazırlama işinin ve onayların çoğunu Claude yapıyor. Ona göre bu kaliteyi de artırıyor. İnceleme `/code-review` ile istenen düzeyde çalıştırılabiliyor.
10. **Optimizasyonu Claude'a bırakıyor.** CI süresi, paket boyutu, sayfa hızı gibi işlerde ölçülebilir hedef veriyor ("CI 5 dakikanın altına insin, her hafta ayarla"). 4. maddeyle birlikte kullanınca Claude ölçüp deneyerek ilerliyor.
11. **Açıklayıcı video ve artifact istiyor.** Yeni bir kod tabanında ya da karmaşık bir sistemde Claude'dan etkileşimli anlatımlar alıyor; tahtada biriyle çalışmak gibi. Bunları kod incelemelerinde ve ekip tartışmalarında da paylaşıyor.
12. **"Fazla zor" sandığı işleri istiyor.** En çok yanlış yapılan nokta: insanlar YZ'yi ilk başladıkları gibi kullanmaya devam ediyor. Bir testi değil bütün testleri düzeltip düzgün tutmasını, bir hatayı değil geri bildirim kuyruğunu izleyip her hatayı düzeltmesini istemek. Olmuyorsa bir iki ay sonra yeniden dene.

## Videoda seçtiğim üç madde

6, 3 ve 4: hedef ver, otomatik modu aç, Claude'a kendi işini test ettir. Bugün başlamak için en kısa yol bunlar.

*Bu sayfa bilgilendirme amaçlı bir özettir; içerik Boris Cherny'ye aittir. Anthropic ile bir bağımız yok.*
