---
baslik: "anthropics/skills: Claude'un resmî skill deposu"
seoBaslik: "Anthropic resmî Claude skill'leri: kurulum"
aciklama: "Claude'a Word, PDF, Excel ve PowerPoint ürettiren resmî skill deposu. Hangi skill ne işe yarar, Claude Code'a nasıl kurulur, adım adım gör."
ozet: "Claude'a belge, sunum ve tablo ürettiren resmî skill örnekleri; tek komutla kurulur."
tarih: 2026-12-01
kelime: claude
taslak: true
kategori: "Belge"
akis:
  girdi: "“Bu notları sunuma çevir”"
  islem: "pptx skill’i"
  cikti: "açılabilir sunum.pptx dosyası"
  adimlar:
    - "notlar okunuyor"
    - "slayt başlıkları ve sırası çıkarılıyor"
    - "sunum.pptx dosyası yazılıyor"
repo: https://github.com/anthropics/skills
gelistirici: "Anthropic"
lisans: "Skill başına ayrı (depodaki LICENSE dosyalarına bak)"
onkosul: "Bilgisayarında Claude Code kurulu olmalı. Aşağıdaki / ile başlayan komutlar terminale değil, Claude Code sohbet kutusuna yazılır."
kurulum:
  - baslik: "Claude Code içinde depoyu eklenti pazarı olarak ekle"
    komut: "/plugin marketplace add anthropics/skills"
  - baslik: "Belge skill'lerini kur (docx, pdf, pptx, xlsx)"
    komut: "/plugin install document-skills@anthropic-agent-skills"
  - baslik: "Örnek skill'leri kur (skill-creator, mcp-builder, frontend-design ve diğerleri)"
    komut: "/plugin install example-skills@anthropic-agent-skills"
neIseYaradi: "Belge, sunum ve tablo hazırlarken docx, pptx, xlsx ve pdf skill'lerini kullanıyorum. Skill olmadan Claude dosyanın içeriğini yazar ama biçimi tutturamaz; skill ile doğrudan açılabilir dosya çıkıyor."
---

Skill, Claude'un bir işi nasıl yapacağını anlatan klasördür: içinde bir `SKILL.md` talimat dosyası ve gerekirse betikler olur. Claude, istediğin iş o skill'in alanına girince talimatı kendisi yükler; her seferinde uzun prompt yazman gerekmez.

`anthropics/skills`, Anthropic'in kendi yayınladığı skill deposu. 1 Aralık 2026 itibarıyla depoda 19 skill var. En çok işe yarayanlar:

- **docx, pdf, pptx, xlsx:** Word, PDF, PowerPoint ve Excel dosyası oluşturma ve düzenleme.
- **skill-creator:** Kendi skill'ini yazdırmak için rehber skill.
- **mcp-builder:** MCP sunucusu yazarken izlenecek yol.
- **frontend-design** ve **webapp-testing:** Arayüz tasarımı ve web uygulamasını test etme.

Kurulumdan sonra skill'in adını anman yeterli. Örnek: "PDF skill'ini kullanarak bu formdaki alanları çıkar."
