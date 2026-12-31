/**
 * E-ticaret hesapları: sipariş kârı, müşteri segmenti, indirim kontrolü, süreç bekleme süresi.
 * Bağımlılığı yoktur; tarayıcıda (window.Hesap) ve Node'da (require) çalışır.
 */
(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Hesap = kur();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const GUN = 86400000;
  const gunMs = (g) => Date.parse(g + 'T00:00:00Z');
  const gunFarki = (a, b) => Math.round((gunMs(b) - gunMs(a)) / GUN);
  const gunEkle = (g, n) => new Date(gunMs(g) + n * GUN).toISOString().slice(0, 10);
  const yuvarla = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

  /**
   * Sipariş net kârı. Bütün tutarlar KDV hariç girilir.
   * Maliyeti bilinmeyen sipariş 0 maliyetli sayılmaz; "eksik" olarak ayrılır.
   */
  function siparisKari(s) {
    if (s.maliyet === null || s.maliyet === undefined) return { durum: 'eksik', net: null, marj: null, basabas: null, neden: 'Ürün maliyeti girilmemiş' };
    const net = yuvarla(s.satis - s.maliyet - s.komisyon - s.kargo - s.hizmet - s.stopaj);
    const marj = s.satis ? yuvarla(net / s.satis * 100) : null;
    // Komisyon ve stopaj satışla orantılı; maliyet, kargo ve hizmet bedeli sabit.
    const kalanPay = s.satis ? 1 - (s.komisyon + s.stopaj) / s.satis : 0;
    const basabas = kalanPay > 0 ? yuvarla((s.maliyet + s.kargo + s.hizmet) / kalanPay) : null;
    let neden = '';
    if (net < 0) neden = s.maliyet >= s.satis ? 'Ürün maliyeti satıştan yüksek' : net + s.kargo >= 0 ? 'Kârı kargo götürüyor' : 'Fiyat giderleri karşılamıyor';
    return { durum: net < 0 ? 'zarar' : 'kar', net, marj, basabas, neden };
  }

  function karOzeti(siparisler) {
    const o = { siparis: siparisler.length, net: 0, satis: 0, zarar: 0, eksik: 0 };
    siparisler.forEach((s) => {
      const k = siparisKari(s);
      if (k.durum === 'eksik') { o.eksik++; return; }
      o.net += k.net; o.satis += s.satis; if (k.durum === 'zarar') o.zarar++;
    });
    o.net = yuvarla(o.net); o.marj = o.satis ? yuvarla(o.net / o.satis * 100) : null;
    return o;
  }

  const SEGMENTLER = ['Şampiyon', 'Sadık', 'Potansiyel', 'Yeni', 'Riskte', 'Uykuda', 'Kayıp'];
  const RFM_AYAR = { yakinlik: [30, 90, 180, 365], siklik: [1, 2, 4, 7] };

  /** siparisler: [{musteri, tarih:'YYYY-AA-GG', tutar, iptal}] → müşteri başına R-F-M puanı ve segment */
  function rfm(siparisler, bugun, ayar) {
    const a = Object.assign({}, RFM_AYAR, ayar), m = new Map();
    siparisler.forEach((s) => {
      if (s.iptal) return;
      const x = m.get(s.musteri) || { musteri: s.musteri, siparis: 0, ciro: 0, son: s.tarih };
      x.siparis++; x.ciro += s.tutar; if (s.tarih > x.son) x.son = s.tarih;
      m.set(s.musteri, x);
    });
    const l = [...m.values()], c = l.map((x) => x.ciro).sort((p, q) => p - q);
    const dilim = [.2, .4, .6, .8].map((p) => c[Math.min(c.length - 1, Math.floor(c.length * p))]);
    return l.map((x) => {
      const gecen = gunFarki(x.son, bugun);
      const R = 5 - a.yakinlik.filter((e) => gecen > e).length;
      const F = 1 + a.siklik.filter((e) => x.siparis > e).length;
      const M = 1 + dilim.filter((e) => x.ciro >= e).length;
      return Object.assign(x, { ciro: yuvarla(x.ciro), gecen, R, F, M, segment: segment(R, F, M) });
    }).sort((p, q) => q.ciro - p.ciro);
  }

  function segment(R, F, M) {
    if (R >= 4 && F >= 3 && M >= 3) return 'Şampiyon';
    if (R >= 3 && F >= 2 && M >= 3) return 'Sadık';
    if (R >= 4 && F === 1) return 'Yeni';
    if (R >= 3) return 'Potansiyel';
    if (F >= 3) return 'Riskte';
    if (R === 1 && F === 1) return 'Kayıp';
    return 'Uykuda';
  }

  /**
   * Üstü çizili fiyat, indirimden önceki dönemin en düşük fiyatını aşıyor mu?
   * gecmis: fiyatın değiştiği günler [{gun, fiyat}]. Geçmiş yetmiyorsa "ölçülemedi" döner.
   */
  function indirimKontrol(u, gunSayisi) {
    const n = gunSayisi || 10, g = u.gecmis.slice().sort((a, b) => a.gun < b.gun ? -1 : 1);
    let i = g.length - 1, basla = null;
    for (; i >= 0 && Math.abs(g[i].fiyat - u.fiyat) < .01; i--) basla = g[i].gun;
    const pencere = basla && gunEkle(basla, -n);
    if (i < 0 || !basla || g[0].gun > pencere) return { durum: 'ölçülemedi', basla, enDusuk: null, gercekIndirim: null };
    const gecerli = g.filter((x, j) => x.gun < basla && (!g[j + 1] || g[j + 1].gun > pencere));
    const enDusuk = Math.min(...gecerli.map((x) => x.fiyat));
    return { durum: enDusuk < u.eskiFiyat - .01 ? 'aykırı' : 'uygun', basla, enDusuk, gercekIndirim: Math.max(0, yuvarla((1 - u.fiyat / enDusuk) * 100)) };
  }

  const ASAMALAR = ['Ürün girişi', 'Fotoğraf çekimi', 'Görsel hazırlama', 'Online açılış', 'Tamamlandı'];
  /** Bekleme düzeyi: 0 normal, 1 sarı, 2 turuncu, 3 kırmızı */
  function bekleme(urun, bugun, esik) {
    if (urun.asama >= ASAMALAR.length - 1) return { gun: 0, duzey: 0 };
    const gun = gunFarki(urun.asamaTarihi, bugun);
    return { gun, duzey: (esik || [1, 3, 5]).filter((e) => gun > e).length };
  }

  return { siparisKari, karOzeti, rfm, segment, SEGMENTLER, indirimKontrol, bekleme, ASAMALAR, gunFarki, gunEkle };
});
