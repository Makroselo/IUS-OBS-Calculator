document.addEventListener('DOMContentLoaded', () => {
    const detaySecim = document.getElementById('detaySecim');
    const dilSecim = document.getElementById('dilSecim');
    const sonDonemCheck = document.getElementById('sonDonemCheck');

    // Metin etiketleri
    const baslik = document.getElementById('baslik');
    const lblDetay = document.getElementById('lblDetay');
    const lblDil = document.getElementById('lblDil');
    const lblSonDonem = document.getElementById('lblSonDonem');

    // Çeviri Sözlüğü
    const ceviriler = {
        tr: { 
            baslik: "Ayarlar", 
            detay: "Detay düzeyi:", 
            dil: "Dil:", 
            sonDonem: "Sadece son dönemi düzenle" 
        },
        en: { 
            baslik: "Settings", 
            detay: "Detail level:", 
            dil: "Language:", 
            sonDonem: "Modify only the latest semester" 
        },
        bs: { 
            baslik: "Postavke", 
            detay: "Nivo detalja:", 
            dil: "Jezik:", 
            sonDonem: "Uredi samo posljednji semestar" 
        }
    };

    function metinleriGuncelle(dil) {
        baslik.innerText = ceviriler[dil].baslik;
        lblDetay.innerText = ceviriler[dil].detay;
        lblDil.innerText = ceviriler[dil].dil;
        lblSonDonem.innerText = ceviriler[dil].sonDonem;
    }

    // Ayarları hafızadan oku
    chrome.storage.local.get(['detayAyari', 'dilAyari', 'sonDonemAyari'], (sonuc) => {
        if (sonuc.detayAyari) detaySecim.value = sonuc.detayAyari;
        
        const seciliDil = sonuc.dilAyari || 'tr';
        dilSecim.value = seciliDil;
        metinleriGuncelle(seciliDil);

        // Checkbox varsayılan olarak seçili gelsin (eğer daha önce false kaydedilmediyse)
        sonDonemCheck.checked = sonuc.sonDonemAyari !== false; 
    });

    // Değişiklikleri kaydet
    detaySecim.addEventListener('change', () => {
        chrome.storage.local.set({ detayAyari: detaySecim.value });
    });

    dilSecim.addEventListener('change', () => {
        const yeniDil = dilSecim.value;
        chrome.storage.local.set({ dilAyari: yeniDil });
        metinleriGuncelle(yeniDil);
    });

    sonDonemCheck.addEventListener('change', () => {
        chrome.storage.local.set({ sonDonemAyari: sonDonemCheck.checked });
    });

    // Combobox üzerinde farenin tekerleği (scroll) ile değer değiştirme özelliği
    function scrollIleDegistir(event) {
        event.preventDefault(); // Sayfanın kendi scroll'unu durdurur
        const select = event.target;
        let seciliIndex = select.selectedIndex;

        if (event.deltaY > 0) {
            // Aşağı kaydırma (Bir sonraki seçeneğe geç)
            seciliIndex = Math.min(seciliIndex + 1, select.options.length - 1);
        } else if (event.deltaY < 0) {
            // Yukarı kaydırma (Bir önceki seçeneğe geç)
            seciliIndex = Math.max(seciliIndex - 1, 0);
        }

        // Eğer değer değiştiyse, yeni değeri seç ve kaydetmesi için 'change' olayını tetikle
        if (seciliIndex !== select.selectedIndex) {
            select.selectedIndex = seciliIndex;
            select.dispatchEvent(new Event('change'));
        }
    }

    // Özelliği her iki menüye de ekliyoruz
    detaySecim.addEventListener('wheel', scrollIleDegistir);
    dilSecim.addEventListener('wheel', scrollIleDegistir);
});