# DepoFlow — Stok Takip Sistemi

DepoFlow, küçük işletmelerin ürün envanterini ve stok hareketlerini takip edebilmesi için hazırlanmış, Türkçe arayüzlü bir web uygulamasıdır.

## Çalıştırma

1. `StokTakipSistemi` klasörünü bilgisayarına çıkar.
2. Klasör içindeki `index.html` dosyasına çift tıkla.
3. Uygulama varsayılan tarayıcında açılır. Kurulum, sunucu veya ek program gerekmez.

> Uygulama internet bağlantısı olmadan da çalışır. Google Fonts bağlantısı yalnızca yazı tipini güzelleştirir; bağlantı yoksa sistem yazı tipleri kullanılır.

## Özellikler

- Genel bakış ekranında ürün sayısı, toplam stok adedi, stok değeri ve kritik stok özeti.
- Ürün ekleme, düzenleme ve silme.
- Ürün kodu, kategori, stok miktarı, minimum stok seviyesi, birim alış fiyatı ve tedarikçi bilgisi.
- Stok girişi ve çıkışı kaydı; stoktan fazla çıkış yapılmasını önleyen kontrol.
- Kritik stok ve stokta yok durumlarının otomatik gösterimi.
- Ürün ve stok hareketlerinde arama ve filtreleme.
- Ürün listesi ve hareket geçmişini CSV formatında dışa aktarma.
- Verilerin `localStorage` üzerinden aynı tarayıcıda saklanması.
- Masaüstü ve mobil ekranlara uyumlu tasarım.

## Teknolojiler

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Browser Local Storage API

## Veri saklama notu

Bu sürümde veriler uygulamanın açıldığı tarayıcı ve cihazda saklanır. Tarayıcı verileri temizlenirse kayıtlar silinebilir. Kalıcı ve çok kullanıcılı kullanım için sonraki sürümde sunucu tarafı API ve SQL veritabanı eklenebilir.

## GitHub'a yükleme

Klasörün tamamını GitHub'da yeni bir repository oluşturarak yükleyebilirsin. Repository adı önerisi: `depoflow-stok-takip-sistemi`.
