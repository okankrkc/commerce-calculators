const test = require('node:test'), assert = require('node:assert/strict');
const H = require('../src/hesap.js'), V = require('../src/ornek-veri.js');
const s = (o) => Object.assign({ satis: 100, maliyet: 40, komisyon: 18, kargo: 20, hizmet: 5, stopaj: 1 }, o);

test('net kâr bütün giderleri düşer', () => { const k = H.siparisKari(s()); assert.equal(k.net, 16); assert.equal(k.marj, 16); assert.equal(k.durum, 'kar'); });
test('başabaş fiyatta net kâr sıfırdır', () => {
  const b = H.siparisKari(s()).basabas; assert.ok(Math.abs(b - b * .19 - 65) < .02);
});
test('maliyeti olmayan sipariş kâra katılmaz', () => {
  assert.equal(H.siparisKari(s({ maliyet: null })).durum, 'eksik');
  assert.deepEqual(H.karOzeti([s(), s({ maliyet: null })]), { siparis: 2, net: 16, satis: 100, zarar: 0, eksik: 1, marj: 16 });
});
test('zarar nedeni ayrılır', () => {
  assert.equal(H.siparisKari(s({ maliyet: 110 })).neden, 'Ürün maliyeti satıştan yüksek');
  assert.equal(H.siparisKari(s({ maliyet: 60 })).neden, 'Kârı kargo götürüyor');
  assert.equal(H.siparisKari(s({ maliyet: 90 })).neden, 'Fiyat giderleri karşılamıyor');
});
test('RFM iptalleri saymaz', () => {
  const l = H.rfm([{ musteri: 'a', tarih: '2030-03-10', tutar: 100 }, { musteri: 'a', tarih: '2030-03-14', tutar: 900, iptal: true }], '2030-03-15');
  assert.equal(l[0].siparis, 1); assert.equal(l[0].ciro, 100); assert.equal(l[0].gecen, 5); assert.equal(l[0].segment, 'Yeni');
});
test('her RFM puanı tanımlı bir segmente düşer', () => { for (let r = 1; r < 6; r++) for (let f = 1; f < 6; f++) for (let m = 1; m < 6; m++) assert.ok(H.SEGMENTLER.includes(H.segment(r, f, m))); });
test('indirim kontrolü', () => {
  const [uygun, sisirilmis, uzun, kisa] = V.indirimler.map((u) => H.indirimKontrol(u));
  assert.equal(uygun.durum, 'uygun'); assert.equal(uygun.gercekIndirim, 20);
  assert.equal(sisirilmis.durum, 'aykırı'); assert.equal(sisirilmis.enDusuk, 420); assert.equal(sisirilmis.gercekIndirim, 20);
  assert.equal(uzun.durum, 'uygun'); assert.equal(kisa.durum, 'ölçülemedi');
});
test('bekleme düzeyleri ve tamamlanan ürün', () => {
  const b = (n, a) => H.bekleme({ asama: a || 1, asamaTarihi: H.gunEkle('2030-03-15', -n) }, '2030-03-15').duzey;
  assert.deepEqual([b(1), b(2), b(4), b(6), b(9, 4)], [0, 1, 2, 3, 0]);
});
