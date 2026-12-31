/** Tamamı uydurma örnek veri. Gerçek müşteri, sipariş, ürün ya da şirket bilgisi içermez. */
(function (kok, v) { if (typeof module === 'object' && module.exports) module.exports = v; else kok.ORNEK = v; })(typeof self !== 'undefined' ? self : this, (function () {
  let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const bugun = '2030-03-15', geri = (n) => new Date(Date.parse(bugun) - n * 864e5).toISOString().slice(0, 10);
  const urunler = [['Seramik kupa', 180, 70], ['Masa lambası', 640, 310], ['Defter seti', 95, 52], ['Bez çanta', 140, 48], ['Termos', 420, 215], ['Duvar saati', 360, 395]];
  const siparisler = Array.from({ length: 24 }, (_, i) => {
    const u = urunler[Math.floor(r() * urunler.length)], satis = u[1];
    return { no: 'ORN-' + (1001 + i), tarih: geri(Math.floor(i / 3)), urun: u[0], satis, maliyet: i % 11 === 5 ? null : u[2], komisyon: Math.round(satis * .18 * 100) / 100, kargo: 38, hizmet: 6, stopaj: Math.round(satis * .01 * 100) / 100 };
  });
  const musteriSiparisleri = [];
  for (let m = 1; m <= 60; m++) {
    const n = 1 + Math.floor(Math.pow(r(), 2.4) * 10), son = Math.floor(Math.pow(r(), 1.6) * 480);
    for (let k = 0; k < n; k++) musteriSiparisleri.push({ musteri: 'Müşteri ' + String(m).padStart(2, '0'), tarih: geri(son + k * (15 + Math.floor(r() * 45))), tutar: Math.round(120 + r() * 900), iptal: r() < .06 });
  }
  const indirimler = [
    { ad: 'Seramik kupa', fiyat: 144, eskiFiyat: 180, gecmis: [{ gun: geri(90), fiyat: 180 }, { gun: geri(4), fiyat: 144 }] },
    { ad: 'Termos', fiyat: 336, eskiFiyat: 480, gecmis: [{ gun: geri(90), fiyat: 420 }, { gun: geri(6), fiyat: 480 }, { gun: geri(3), fiyat: 336 }] },
    { ad: 'Masa lambası', fiyat: 512, eskiFiyat: 640, gecmis: [{ gun: geri(60), fiyat: 640 }, { gun: geri(20), fiyat: 512 }] },
    { ad: 'Bez çanta', fiyat: 112, eskiFiyat: 140, gecmis: [{ gun: geri(5), fiyat: 140 }, { gun: geri(2), fiyat: 112 }] }
  ];
  const surec = [['Seramik kupa, mavi', 0, 1], ['Seramik kupa, yeşil', 1, 2], ['Masa lambası, siyah', 1, 6], ['Defter seti, çizgili', 2, 4], ['Bez çanta, baskılı', 2, 0], ['Termos, 750 ml', 3, 3], ['Duvar saati, ahşap', 3, 8], ['Defter seti, kareli', 4, 0]].map((x, i) => ({ kod: 'DMO-' + (201 + i), ad: x[0], asama: x[1], asamaTarihi: geri(x[2]) }));
  return { bugun, siparisler, musteriSiparisleri, indirimler, surec };
})());
