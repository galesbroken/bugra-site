## Sorun: uzun sohbet

Claude her mesajda sohbetin **bütün geçmişini baştan okur**. Sen bir satır soruyorsun, o kitabı yeniden okuyor. Sohbet uzadıkça her mesajın maliyeti büyüyor.

Bir haftalık kullanımımı ölçtüm: harcamanın **yarısından fazlası (%57)**, bağlamı 200 bin token'ı geçmiş sohbetlerden geliyordu. Yani pahalı olan tek tek mesajlar değil, uzayan sohbetler.

## Önce kendi rakamını ölç

Yukarıdaki betik Claude Code'un kendi kayıt dosyalarını (`~/.claude/projects` altındaki `.jsonl` dosyaları) okur. Hiçbir şeyi değiştirmez, internete bağlanmaz, yalnız Python standart kütüphanesini kullanır. Şunları yazar:

- son N günde oturum başına istek sayısı, ilk ve en büyük bağlam,
- harcamanın ne kadarının **bağlamı 200 bini geçmiş isteklerden** geldiği,
- Opus, Sonnet ve Haiku arasındaki pay.

"Ağırlık" sütunu faturayı değil kabaca maliyeti gösterir (önbellekten okuma ucuz, çıktı pahalı sayılır). Kesin tutar için Anthropic konsoluna bak.

<p><a href="/indir/token_olcum.py" download>token_olcum.py dosyasını indir</a> · MIT lisanslı</p>

## Kural 1: 120 binde devir notu yaz, sıfırla

Sohbet 120 bin token'a gelince Claude'a 10 satırlık bir devir notu yazdırıyorum, sonra sohbeti temizleyip (`/clear`) yeni sohbete yalnız bu notu veriyorum. Yapılmış işlerin ayrıntısı nota girmez; onlar zaten dosyalarda ve git'te.

<div class="komut">
  <div class="komut-bas"><span>Devir notu şablonu</span><button class="kopyala" type="button" data-hedef="devir" hidden>Kopyala</button></div>
  <pre id="devir"><code>## DEVİR &lt;YYYY-MM-DD&gt;
- Açık işler: &lt;en çok 3 madde, her biri tek satır&gt;
- Karar bekleyen: &lt;varsa tek satır&gt;
- Sıradaki adım: &lt;tek satır, dosya yolu ile&gt;
- Gönderilmemiş commit / dal: &lt;varsa, yoksa "yok"&gt;
- Dikkat: &lt;bir sonraki sohbetin bilmesi gereken tek tuzak&gt;</code></pre>
</div>

## Kural 2: basit iş Sonnet'e, ağır iş Opus'a

Dosya okuma, arama, özet, liste, rapor gibi işleri **Sonnet**'e veriyorum; alt ajan açıyorsam modelini Sonnet seçiyorum. **Opus**'u yalnız mimari karar, çok dosyalı kod ve gerçekten düşünmesi gereken işte kullanıyorum. Tek komutluk kontroller için Haiku yetiyor.

## Kural 3: terminal çıktısını kırp

Claude'un çalıştırdığı komutların çıktısı da bağlama girer. [rtk](https://github.com/rtk-ai/rtk) (Apache-2.0, açık kaynak sürümü Releases sayfasında `rtk-oss` adıyla) bu çıktıyı modele gitmeden süzen bir araç. Kendi denememde:

- `git log` çıktısı yaklaşık **%48**,
- `grep` çıktısı yaklaşık **%49** küçüldü.

Dikkat: lint sarmalayıcısına güvenme. Benim denememde `rtk lint` linter'ı bulamayıp olmayan hatalar gösterdi; lint'i kendi komutuyla çalıştır. Kurduktan sonra telemetriyi kapat:

<div class="komut">
  <div class="komut-bas"><span>rtk telemetrisini kapat</span><button class="kopyala" type="button" data-hedef="telemetri" hidden>Kopyala</button></div>
  <pre id="telemetri"><code>rtk telemetry disable
rtk telemetry status</code></pre>
</div>

## İsteğe bağlı: ikinci bir ölçümle sağla

[ccusage](https://github.com/ccusage/ccusage) aynı kayıt dosyalarını okuyup günlük kullanımı gösteren açık kaynak bir araç. Betiğin rakamlarını onunla karşılaştırabilirsin:

<div class="komut">
  <div class="komut-bas"><span>ccusage ile günlük özet</span><button class="kopyala" type="button" data-hedef="ccusage" hidden>Kopyala</button></div>
  <pre id="ccusage"><code>npx ccusage@latest daily</code></pre>
</div>

*Rakamlar kendi kullanımımdan; seninki farklı çıkabilir. Önce ölç, sonra kıs. Bu sayfanın Anthropic ile bir bağı yok.*
