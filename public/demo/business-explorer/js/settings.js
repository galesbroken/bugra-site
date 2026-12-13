document.addEventListener('DOMContentLoaded', () => {
  const backupBtn = document.getElementById('triggerBackupBtn');
  if (backupBtn) backupBtn.addEventListener('click', () => window.triggerBackup());
  const cleanupBtn = document.getElementById('executeCleanupBtn');
  if (cleanupBtn) cleanupBtn.addEventListener('click', () => window.executeCleanup());
});

/**
 * Triggers manual database backup creation.
 */
window.triggerBackup = async function() {
  try {
    const res = await fetch('/api/data/backup', { method: 'POST' });
    const data = await res.json();

    if (data.error) throw new Error(data.error);

    showToast('Yedek başarıyla oluşturuldu.', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } catch (error) {
    showToast(error.message || 'Yedek oluşturulamadı.', 'error');
  }
};

/**
 * Initiates database cleaning.
 */
window.executeCleanup = async function() {
  const cleanOldSearches = document.getElementById('cleanOldSearches').checked;
  const cleanArchived = document.getElementById('cleanArchived').checked;
  const cleanAll = document.getElementById('cleanAll').checked;

  if (!cleanOldSearches && !cleanArchived && !cleanAll) {
    showToast('Lütfen temizlemek istediğiniz bir işlem seçin.', 'error');
    return;
  }

  // 1. Initial Confirmation
  let confirmMessage = 'Seçilen verileri temizlemek istediğinize emin misiniz?\nİşlem öncesinde otomatik olarak yedek dosyası oluşturulacaktır.';
  if (cleanAll) {
    confirmMessage = 'DİKKAT: Sistemdeki tüm işletmeler, notlar, AI analizleri ve arama geçmişi silinecektir!\nDevam etmek istiyor musunuz?';
  }

  if (!confirm(confirmMessage)) return;

  // 2. Secondary confirmation for complete wipe out
  if (cleanAll) {
    const doubleCheck = confirm('BU İŞLEM GERİ ALINAMAZ!\nTüm veritabanı kayıtlarının tamamen silinmesini onaylıyor musunuz?');
    if (!doubleCheck) return;
  }

  try {
    const res = await fetch('/api/data/cleanup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ cleanOldSearches, cleanArchived, cleanAll })
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    showToast(data.message || 'Temizleme işlemi tamamlandı.', 'success');
    
    // Clear checkmarks
    document.getElementById('cleanOldSearches').checked = false;
    document.getElementById('cleanArchived').checked = false;
    document.getElementById('cleanAll').checked = false;

    setTimeout(() => {
      window.location.reload();
    }, 1500);

  } catch (error) {
    showToast(error.message || 'Temizleme işlemi başarısız oldu.', 'error');
  }
};
