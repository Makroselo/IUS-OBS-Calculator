function notlariHesaplaVeYazdir() {
    // 1. YENİLİK: sonDonemAyari da hafızadan okunuyor
    chrome.storage.local.get(['detayAyari', 'dilAyari', 'sonDonemAyari'], (sonuc) => {
        const mod = sonuc.detayAyari || 'Full';
        const dil = sonuc.dilAyari || 'tr';
        // Eğer ayar hiç yoksa (ilk kurulum) varsayılan olarak true kabul et
        const sadeceSonDonem = sonuc.sonDonemAyari !== false; 

        const metinler = {
            tr: { gecildi: "Geçildi" },
            en: { gecildi: "Passed" },
            bs: { gecildi: "Položeno" }
        };
        const gecildiYazisi = metinler[dil].gecildi;

        const harfHedefleri = [
            { harf: 'A', sinir: 95 },
            { harf: 'A-', sinir: 85 },
            { harf: 'B+', sinir: 80 },
            { harf: 'B', sinir: 75 },
            { harf: 'B-', sinir: 70 },
            { harf: 'C+', sinir: 65 },
            { harf: 'C', sinir: 55 },
            { harf: 'E', sinir: 45 }
        ];

        let grupIndex = 0; // DÖNEM (Grup) sayacı

        while (true) {
            // 2. YENİLİK: Sadece son dönem seçiliyse ve 0. indeksli dönemi bitirdiysek döngüyü tamamen durdur!
            if (sadeceSonDonem && grupIndex > 0) break;

            let formatliGrupIndex = grupIndex < 10 ? '0' + grupIndex : grupIndex.toString();

            let doneminIlkDersiId = `#rptGrup_ctl${formatliGrupIndex}_rptDers_ctl00_tdYid`;
            if (!document.querySelector(doneminIlkDersiId)) break; 

            let dersIndex = 0; // DERS sayacı

            while (true) {
                let formatliDersIndex = dersIndex < 10 ? '0' + dersIndex : dersIndex.toString();

                let vizeId = `#rptGrup_ctl${formatliGrupIndex}_rptDers_ctl${formatliDersIndex}_tdYid`;
                let oranId = `#rptGrup_ctl${formatliGrupIndex}_rptDers_ctl${formatliDersIndex}_divFinalAdi`;
                let hedefId = `#rptGrup_ctl${formatliGrupIndex}_rptDers_ctl${formatliDersIndex}_tdHbn`;

                let vizeElementi = document.querySelector(vizeId);
                if (!vizeElementi) break; 

                let hedefElementi = document.querySelector(hedefId);
                let inputed = document.querySelector(oranId);

                if (hedefElementi && inputed) {

                    if (!hedefElementi.dataset.orijinalHtml) {
                        hedefElementi.dataset.orijinalHtml = hedefElementi.innerHTML;
                    }

                    let tempDiv = document.createElement('div');
                    tempDiv.innerHTML = hedefElementi.dataset.orijinalHtml;

                    let mevcutBadge = tempDiv.querySelector('.badge');
                    let alinanHarf = null;

                    if (mevcutBadge) {
                        let eslesme = mevcutBadge.innerText.trim().match(/^([A-F][+-]?)/);
                        if (eslesme) alinanHarf = eslesme[1];

                        if ((mod === 'Normal' || mod === 'Minimal') && !/^[EF][+-]?$/.test(alinanHarf)) {
                            hedefElementi.innerHTML = hedefElementi.dataset.orijinalHtml;
                            dersIndex++;
                            continue;
                        }
                    }

                    const oranMetni = inputed.innerText;
                    const oranEslesme = oranMetni.match(/%(\d+)/);

                    if (oranEslesme) {
                        const finalEtkisi = Number(oranEslesme[1]) / 100;
                        const vizeEtkisi = 1 - finalEtkisi;

                        const vizeMetni = vizeElementi.innerText.trim();

                        if (vizeMetni !== "" && vizeMetni !== "-") {
                            const vizeNotu = parseFloat(vizeMetni);
                            let sonucHTML = "";
                            let eBadgeHTML = ""; 

                            for (let hedef of harfHedefleri) {

                                if (mod === 'Minimal' && hedef.harf !== 'C' && hedef.harf !== 'E') continue;
                                if (mod === 'Minimal' && hedef.harf === 'E' && alinanHarf !== 'E') continue;

                                let gerekenFinal = (hedef.sinir - (vizeNotu * vizeEtkisi)) / finalEtkisi;
                                gerekenFinal = Math.ceil(parseFloat(gerekenFinal.toFixed(4)));

                                if (mevcutBadge && alinanHarf === 'E' && hedef.harf === 'E') {
                                    let ozelBadge = mevcutBadge.cloneNode(true);
                                    ozelBadge.innerText = `E: ${gerekenFinal}`;
                                    eBadgeHTML = `
                                        <div style="text-align: center; margin-top: 5px; font-size: 13px;">
                                            ${ozelBadge.outerHTML}
                                        </div>
                                    `;
                                    continue; 
                                }

                                if (mevcutBadge && alinanHarf === hedef.harf && mod === 'Full' && !/^[EF][+-]?$/.test(alinanHarf)) {
                                    let ozelBadge = mevcutBadge.cloneNode(true);
                                    ozelBadge.innerText = `${hedef.harf}: ${gerekenFinal}`;
                                    sonucHTML += `
                                        <div style="text-align: center; margin: 3px 0; font-size: 13px;">
                                            ${ozelBadge.outerHTML}
                                        </div>
                                    `;
                                    continue;
                                }

                                let makyajDurumu = /^[EF][+-]?$/.test(alinanHarf);
                                let goster = (gerekenFinal > 0 && gerekenFinal <= 100) || (makyajDurumu && hedef.harf === 'C' && gerekenFinal > 100);

                                if (goster) {
                                    sonucHTML += `
                                        <div style="text-align: center; font-size: 13px; color: #2c3e50; font-weight: bold; line-height: 1.4;">
                                            ${hedef.harf}: ${gerekenFinal}
                                        </div>
                                    `;
                                }
                                else if (mod === 'Minimal' && hedef.harf === 'C' && gerekenFinal <= 0) {
                                    sonucHTML += `
                                        <div style="text-align: center; font-size: 13px; color: #27ae60; font-weight: bold; line-height: 1.4;">
                                            ${gecildiYazisi}
                                        </div>
                                    `;
                                }
                            }

                            if (mevcutBadge && /^F[+-]?$/.test(alinanHarf)) {
                                sonucHTML += `
                                    <div style="text-align: center; margin-top: 5px;">
                                        ${mevcutBadge.outerHTML}
                                    </div>
                                `;
                            }

                            if (eBadgeHTML !== "") {
                                sonucHTML += eBadgeHTML;
                            }

                            if (sonucHTML !== "") {
                                hedefElementi.innerHTML = sonucHTML;
                            } else {
                                hedefElementi.innerHTML = hedefElementi.dataset.orijinalHtml;
                            }
                        }
                    }
                }
                dersIndex++;
            }
            grupIndex++;
        }
        
        // 3. YENİLİK: Eğer "Sadece Son Dönem" seçiliyse, geçmiş dönemleri orjinal haline çevir (temizle)
        // Böylece tiki kaldırınca hepsi yüklenir, tiki geri koyunca aşağıdakiler anında silinir.
        if (sadeceSonDonem) {
            let temizleIndex = 1; // 1. indexten (geçmiş ilk dönem) itibaren başla
            while (true) {
                let formatliTemizleGrup = temizleIndex < 10 ? '0' + temizleIndex : temizleIndex.toString();
                let donemIlkDersId = `#rptGrup_ctl${formatliTemizleGrup}_rptDers_ctl00_tdYid`;
                if (!document.querySelector(donemIlkDersId)) break; // Daha fazla eski dönem yok
                
                let dersTemizleIndex = 0;
                while (true) {
                    let formatliDers = dersTemizleIndex < 10 ? '0' + dersTemizleIndex : dersTemizleIndex.toString();
                    let hedefId = `#rptGrup_ctl${formatliTemizleGrup}_rptDers_ctl${formatliDers}_tdHbn`;
                    let hedefElementi = document.querySelector(hedefId);
                    
                    if (!hedefElementi) break;
                    
                    if (hedefElementi.dataset.orijinalHtml) {
                        hedefElementi.innerHTML = hedefElementi.dataset.orijinalHtml;
                    }
                    dersTemizleIndex++;
                }
                temizleIndex++;
            }
        }
    });
}

window.addEventListener('load', notlariHesaplaVeYazdir);

// 4. YENİLİK: sonDonemAyari değiştiğinde de sayfayı anında güncelle
chrome.storage.onChanged.addListener((degisiklikler, alan) => {
    if (alan === 'local' && (degisiklikler.detayAyari || degisiklikler.dilAyari || degisiklikler.sonDonemAyari)) {
        notlariHesaplaVeYazdir();
    }
});