---
baslik: "instagram-agent-skill: Instagram için 13 Claude skill'i"
seoBaslik: "instagram-agent-skill: Reels için Claude"
aciklama: "Reels kancası, açıklama, karusel, hikâye ve profil denetimi yapan 13 Claude skill'i. Kurulumu ve Türkçe hesapta nasıl kullanılacağını gör."
ozet: "Reels kancası, açıklama, karusel, hikâye ve profil denetimi yapan 13 Claude skill'i."
tarih: 2026-12-01
kelime: reels
taslak: true
kategori: "Sosyal medya"
akis:
  girdi: "/ig-reel ve bir video fikri"
  islem: "ig-reel"
  cikti: "puanlanmış kancalar, ekran yazısı, zamanlama"
  adimlar:
    - "fikirden kanca seçenekleri yazılıyor"
    - "kancalar puanlanıyor"
    - "ekran yazısı ve zamanlama çıkarılıyor"
repo: https://github.com/Jakeschincariol/instagram-agent-skill
gelistirici: "Jakeschincariol (GitHub)"
lisans: "MIT"
onkosul: "Bilgisayarında Claude Code kurulu olmalı. Aşağıdaki / ile başlayan komutlar terminale değil, Claude Code sohbet kutusuna yazılır."
kurulum:
  - baslik: "Claude Code içinde eklenti pazarını ekle"
    komut: "/plugin marketplace add Jakeschincariol/instagram-agent-skill"
  - baslik: "Eklentiyi kur"
    komut: "/plugin install instagram-agent"
  - baslik: "Ya da elle: skill klasörlerini kopyala"
    komut: "git clone https://github.com/Jakeschincariol/instagram-agent-skill.git\ncp -r instagram-agent-skill/skills/ig-* ~/.claude/skills/"
neIseYaradi: "Skill'leri Türkçe hesaba uyarladım. Kanca puanlayıcıyı Türkçe cümlelere göre yeniden yazdım; bu hesabın videolarındaki açılış cümleleri yayından önce onunla puanlanıyor."
---

instagram-agent-skill, bir Instagram hesabını Claude ile yönetmek için yazılmış 13 skill'lik bir set. Her skill tek bir işe bakıyor:

- `/ig-reel`: bir fikirden Reels senaryosu; kancaları puanlar, ekran yazısını ve zamanlamayı çıkarır.
- `/ig-caption`: açıklamayı yazar ve akışta görünen ilk 125 karakteri gösterir.
- `/ig-carousel`, `/ig-story`: karusel ve hikâye dizisi.
- `/ig-profile`: profili 100 puanlık bir ölçüte göre değerlendirir.
- `/ig-audit`: paylaştığın gönderileri hesabının kendi ortalamasına göre sıralar.

Setin içindeki beş küçük Python aracı bağımlılıksız çalışır ve ağa çıkmaz; metnin senin bilgisayarında kalır.

Kurulumdan sonra `templates/voice.md` dosyasını kendi konuşma tarzınla doldurman öneriliyor; bütün skill'ler bu dosyayı okuyor.
