# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# Mahjong Score Tracker

**Versi:** 1.0  
**Status:** Product baseline / siap untuk tahap desain dan development  
**Jenis produk:** Web app responsif (mobile-first)  
**Nama produk:** Mahjong Score Tracker (nama sementara)  
**Bahasa antarmuka awal:** Bahasa Indonesia  
**Tema visual:** Putih dan hijau

---

## 1. Ringkasan Produk

Mahjong Score Tracker adalah aplikasi pencatat skor dan pembayaran untuk permainan Hong Kong Mahjong di meja fisik.

Aplikasi **bukan permainan Mahjong digital** dan tidak menghitung kartu atau winning hand. Pemain cukup mencatat hasil setelah sebuah round selesai. Aplikasi menghitung siapa membayar berapa kepada siapa, memperbarui saldo, mengatur pemain yang bertanding pada round berikutnya, dan menampilkan leaderboard.

### Prinsip utama

> Pemain mencatat apa yang terjadi di meja. Aplikasi mengurus perhitungan poin, pembayaran, saldo, dan riwayatnya.

### Hal yang sengaja tidak dibangun

- Tidak ada input atau pengenalan tiles.
- Tidak ada kalkulasi kombinasi kartu atau winning hand.
- Tidak ada validasi Chow, Pung, Kong, atau kombinasi lainnya.
- Tidak ada gameplay Mahjong digital.
- Tidak ada kamera atau computer vision untuk membaca kartu.
- Tidak ada keharusan memasukkan detail susunan tangan pemenang.

---

## 2. Masalah yang Ingin Diselesaikan

Dalam permainan dengan beberapa pemain, pencatatan manual sering membuat pemain harus:
- Mengingat jumlah Faan dan nilai pembayaran.
- Menghitung pembayaran untuk Discard dan Self Draw.
- Memperbarui saldo setiap pemain setelah setiap round.
- Mengingat siapa yang sudah bermain dan siapa yang sedang menunggu.
- Menghitung total kemenangan atau kekalahan di akhir sesi.

Aplikasi menyederhanakan semua hal tersebut ke satu alur input hasil yang singkat.

---

## 3. Tujuan Produk dan Indikator Keberhasilan

### 3.1 Tujuan

1. Membuat game/session baru dengan cepat.
2. Mendukung grup dengan jumlah pemain lebih dari empat.
3. Menentukan empat pemain aktif untuk setiap round.
4. Mencatat pemenang, jenis kemenangan, Faan, dan informasi poin yang diperlukan.
5. Menghitung pembayaran secara otomatis berdasarkan aturan pembayaran yang dipilih.
6. Memperbarui saldo seluruh pemain secara otomatis.
7. Menampilkan leaderboard dan riwayat round yang mudah dipahami.
8. Memungkinkan koreksi hasil dengan jejak audit.

### 3.2 Indikator keberhasilan

- Pengguna dapat membuat game baru tanpa bantuan.
- Pengguna dapat memasukkan hasil round dalam beberapa langkah singkat.
- Tidak ada saldo yang berubah sebelum hasil round dikonfirmasi.
- Total transaksi dalam satu round selalu seimbang: jumlah kredit dan debit bersih = 0.
- Pengguna dapat mengetahui siapa membayar siapa tanpa menghitung manual.
- Hasil round yang sudah dikonfirmasi tidak berubah diam-diam.

---

## 4. Target Pengguna dan Skenario

### Target pengguna

Kelompok teman atau komunitas yang bermain Hong Kong Mahjong di meja fisik, biasanya empat pemain aktif dalam satu round dan dapat memiliki pemain cadangan yang ikut bergantian.

### Skenario utama

Contoh grup memiliki enam pemain: A, B, C, D, E, dan F.

- Setiap round hanya empat pemain yang aktif.
- Dua pemain lainnya menunggu.
- Setelah round selesai, aplikasi menyarankan susunan pemain berikutnya sesuai kebijakan rotasi.
- Pengguna memilih pemenang.
- Pengguna memilih jenis kemenangan: Discard atau Self Draw.
- Pengguna memasukkan jumlah Faan.
- Aplikasi menampilkan rincian pembayaran.
- Setelah dikonfirmasi, saldo dan leaderboard diperbarui.

**Catatan:** Kebijakan rotasi harus dapat diatur. Jangan mengunci asumsi bahwa pemenang selalu keluar atau selalu bertahan.

---

## 5. Ruang Lingkup Produk

### 5.1 Fitur MVP

1. Create Game.
2. Tambah dan kelola daftar pemain dalam game.
3. Pengaturan starting points per pemain.
4. Pengaturan aturan pembayaran.
5. Pemilihan empat pemain untuk Round 1.
6. Pengaturan dan rekomendasi rotasi pemain untuk round selanjutnya.
7. Input hasil round.
8. Pilihan jenis kemenangan: Discard atau Self Draw.
9. Input jumlah Faan.
10. Kalkulasi pembayaran otomatis.
11. Konfirmasi hasil dan pembaruan saldo.
12. Saldo pemain dan leaderboard.
13. Riwayat round dan rincian transaksi.
14. Koreksi atau pembatalan hasil dengan audit log.
15. Ringkasan akhir game.

### 5.2 Fitur setelah MVP

- Akun pengguna dan sinkronisasi lintas perangkat.
- Undangan anggota melalui tautan.
- Riwayat beberapa game dan statistik antar-sesi.
- Ekspor hasil ke CSV/PDF.
- Template aturan pembayaran yang dapat dibagikan.
- Mode multi-meja.
- Dukungan mata uang dan bahasa tambahan.

### 5.3 Di luar ruang lingkup

- Mahjong digital.
- Tile recognition.
- Winning hand evaluator.
- Pencatatan susunan kartu.
- Validasi pola atau kombinasi tangan.
- Sistem turn-by-turn untuk permainan kartu.
- Chat atau voice room.

---

## 6. Terminologi

| Istilah | Definisi |
|---|---|
| Game | Satu sesi permainan yang dibuat pengguna. |
| Player | Orang yang terdaftar dalam game. |
| Round | Satu putaran permainan dengan empat pemain aktif. |
| Active players | Empat pemain yang sedang bermain pada round tersebut. |
| Waiting players | Pemain terdaftar yang tidak bermain pada round tersebut. |
| Winner | Pemain yang dinyatakan menang pada round. |
| Discard win | Kemenangan yang berasal dari discard pemain lain. |
| Self Draw | Kemenangan yang diperoleh dari mengambil tile sendiri. |
| Faan | Jumlah Faan yang dimasukkan pengguna setelah hasil diketahui. |
| Payment table | Tabel yang mengubah jumlah Faan menjadi nilai pembayaran. |
| Ledger | Catatan transaksi poin yang menjadi sumber kebenaran saldo. |
| Rotation policy | Aturan atau preferensi pemilihan pemain untuk round berikutnya. |

---

## 7. Alur Pengguna Utama

### 7.1 Membuat game

1. Pengguna menekan **Create Game**.
2. Mengisi nama game (opsional).
3. Memasukkan nama pemain atau memilih pemain yang sudah tersimpan.
4. Memilih jumlah pemain; minimal empat.
5. Menentukan starting points per pemain.
6. Memilih payment ruleset.
7. Memilih aturan rotasi.
8. Memilih empat pemain untuk Round 1.
9. Meninjau ringkasan lalu menekan **Start Game**.

### 7.2 Mencatat hasil round

1. Pada halaman game aktif, pengguna menekan **Input Result**.
2. Aplikasi menampilkan empat pemain yang aktif pada round tersebut.
3. Pengguna memilih Winner dari empat pemain aktif.
4. Pengguna memilih jenis kemenangan:
   - Discard
   - Self Draw
5. Jika Discard, pengguna memilih pemain yang melakukan discard.
6. Pengguna memasukkan jumlah Faan.
7. Aplikasi menghitung pembayaran berdasarkan payment ruleset dan jenis kemenangan.
8. Aplikasi menampilkan rincian siapa membayar berapa kepada siapa.
9. Pengguna meninjau dan menekan **Confirm Result**.
10. Aplikasi menyimpan round, membuat transaksi ledger, memperbarui saldo, dan menampilkan hasil.
11. Aplikasi menyarankan empat pemain untuk round berikutnya sesuai rotation policy.
12. Pengguna dapat menerima saran atau mengubah susunan pemain sebelum memulai round selanjutnya.

### 7.3 Menyelesaikan game

1. Pengguna menekan **End Game**.
2. Aplikasi menampilkan saldo akhir seluruh pemain.
3. Aplikasi menampilkan ranking berdasarkan net points.
4. Pengguna dapat membuka riwayat setiap round.
5. Game disimpan sebagai completed game.

---

## 8. Aturan Bisnis dan Perhitungan

Bagian ini sangat penting. Payment engine harus terpisah dari UI dan menggunakan konfigurasi ruleset. Jangan menanamkan angka pembayaran secara permanen di kode frontend.

### 8.1 Input hasil

Input wajib:
- Winner.
- Win type: Discard atau Self Draw.
- Total Faan.

Input kondisional:
- Discarder, wajib jika win type = Discard.
- Nilai poin manual hanya jika ruleset yang dipilih mengaktifkan mode manual atau terdapat pengecualian yang memang disetujui pengguna.

**Prinsip UX:** Pengguna cukup memasukkan Faan. Nilai pembayaran seharusnya diambil dari payment table yang telah dipilih. Jangan meminta pengguna memasukkan total poin setiap kali jika angka tersebut sudah dapat dihitung dari ruleset. Sediakan opsi override jika memang dibutuhkan dan catat sebagai penyesuaian.

### 8.2 Payment ruleset

Satu game menggunakan snapshot ruleset yang dipilih ketika game dibuat.

Ruleset minimal menyimpan:
- Nama ruleset.
- Minimum Faan.
- Maksimum Faan.
- Tabel nilai pembayaran untuk setiap jumlah Faan.
- Metode pembayaran untuk Self Draw.
- Metode pembayaran untuk Discard.
- Pengaturan apakah discarder membayar penuh atau pembayaran dibagi sesuai konfigurasi.
- Aturan pengecualian atau bonus jika diaktifkan.
- Mata uang atau unit poin.

Aplikasi menyediakan preset Hong Kong Mahjong sebagai titik awal dan Custom Ruleset untuk pengaturan grup. Nilai preset perlu dapat diedit; jangan menganggap semua meja memakai tabel pembayaran yang sama.

### 8.3 Self Draw

Ketika winner memilih Self Draw:
- Semua tiga pemain lain pada round tersebut menjadi pihak pembayar.
- Payment engine menentukan nilai masing-masing pembayaran berdasarkan konfigurasi Self Draw.
- Aplikasi menampilkan tiga transaksi terpisah.
- Total kredit winner harus sama dengan total debit dari tiga pemain.

Contoh ilustratif: jika setiap lawan membayar 96 poin, winner menerima 288 poin bersih dari round tersebut.

### 8.4 Discard

Ketika winner memilih Discard:
- Pengguna wajib memilih discarder dari tiga pemain selain winner.
- Payment engine menentukan pembayaran discarder dan dua pemain lainnya sesuai konfigurasi Discard.
- Aplikasi menampilkan rincian setiap pihak pembayar.
- Total kredit winner harus sama dengan total debit para pembayar.

**Penting:** Jangan mengasumsikan discarder selalu membayar seluruh nilai atau bahwa dua pemain lain selalu membayar bagian tertentu. Semua skema tersebut harus ditentukan oleh ruleset yang dipakai grup.

### 8.5 Perhitungan saldo

Untuk setiap transaksi:
- Penerima mendapatkan kredit.
- Pembayar mendapatkan debit.
- Saldo pemain = starting points + seluruh transaksi kredit - seluruh transaksi debit + penyesuaian yang tercatat.

Rumus:
`current_balance = starting_points + sum(credits) - sum(debits) + sum(adjustments)`

Dalam satu round normal:
`sum(all player net changes) = 0`

Tidak boleh ada perubahan saldo sebelum pengguna menekan Confirm Result.

### 8.6 Validasi

- Winner harus salah satu dari empat pemain aktif.
- Discarder harus salah satu dari tiga pemain aktif selain winner.
- Faan harus berupa bilangan bulat yang diizinkan ruleset.
- Nilai pembayaran harus ditemukan di payment table atau mengikuti fallback yang secara eksplisit ditentukan ruleset.
- Round tidak dapat dikonfirmasi jika kalkulasi gagal.
- Round yang telah dikonfirmasi tidak boleh diedit secara langsung tanpa membuat audit event dan reversal/adjustment.
- Pemain yang tidak ikut round tidak boleh menerima debit atau kredit dari round tersebut.
- Pembayaran tidak boleh menghasilkan transaksi yang tidak seimbang.

### 8.7 Manual adjustment

Admin game dapat membuat penyesuaian saldo:
- Pilih pemain.
- Masukkan nilai positif atau negatif.
- Masukkan alasan.
- Tampilkan pada ledger sebagai adjustment, bukan transaksi kemenangan.
- Simpan identitas pembuat dan waktu perubahan.

---

## 9. Sistem Rotasi Pemain

### 9.1 Prinsip

- Setiap round memiliki tepat empat pemain aktif.
- Pemain lain masuk waiting list.
- Susunan pemain round berikutnya dibuat setelah round sebelumnya selesai.
- Pengguna dapat melihat siapa yang akan bermain sebelum round dimulai.
- Pemain yang tidak ikut round tidak terkena transaksi round tersebut.

### 9.2 Rotation policy yang didukung

MVP menyediakan:

1. **Manual**  
   Pengguna memilih empat pemain untuk setiap round.

2. **Sequential rotation**  
   Sistem menyarankan empat pemain berikutnya berdasarkan urutan daftar pemain dan rotasi yang telah berjalan.

3. **Winner out (opsional/preset)**  
   Pemenang keluar dari round berikutnya dan digantikan pemain waiting. Jika terdapat beberapa kemungkinan pengganti, sistem menggunakan urutan antrean atau meminta konfirmasi pengguna.

Kebijakan yang aktif harus terlihat jelas pada halaman game. Sistem tidak boleh diam-diam mengganti pemain.

### 9.3 Aturan aman

- Pemilihan otomatis adalah rekomendasi yang dapat ditinjau.
- Pengguna dapat mengubah empat pemain aktif sebelum round dimulai.
- Setelah round dimulai, susunan pemain dikunci.
- Perubahan setelah round selesai hanya melalui proses koreksi yang tercatat.
- Sistem menyimpan riwayat rotasi.

---

## 10. Struktur Informasi dan Navigasi

### Navigasi utama

Untuk MVP mobile-first:

- **Home** — game aktif dan game sebelumnya.
- **Players** — daftar pemain tersimpan (opsional untuk MVP awal).
- **Rules** — preset dan custom payment rules.
- **Settings** — preferensi dasar.

Di dalam game:

- **Game** — ringkasan dan pemain aktif.
- **Leaderboard** — saldo dan ranking.
- **History** — daftar round dan transaksi.
- **Settings** — pengaturan game dan rotasi.

---

# 11. UI/UX Design Direction

## 11.1 Prinsip desain

1. **Minimalis:** tidak ada dashboard yang penuh grafik atau informasi yang tidak dibutuhkan.
2. **Cepat:** input hasil round harus menjadi aksi utama.
3. **Terbaca:** saldo, winner, dan pembayaran harus mudah dipindai dari layar ponsel.
4. **Transparan:** sebelum konfirmasi, pengguna melihat siapa membayar berapa kepada siapa.
5. **Konsisten:** hijau untuk aksi utama dan nilai positif; merah hanya untuk debit/kerugian atau tindakan berisiko.
6. **Mobile-first:** nyaman digunakan sambil bermain di meja.
7. **Minim salah input:** gunakan pilihan pemain yang jelas, validasi langsung, dan layar konfirmasi.

## 11.2 Palet warna

| Token | Hex | Penggunaan |
|---|---|---|
| Primary Green | `#16834A` | Tombol utama, status aktif, highlight utama |
| Dark Green | `#11643A` | Heading aksen, hover/pressed |
| Soft Green | `#EAF6EE` | Background chip, panel sukses, selected state |
| Pale Green | `#F4FAF6` | Surface lembut |
| White | `#FFFFFF` | Background utama dan cards |
| Page Background | `#F7F9F7` | Latar halaman |
| Text Primary | `#17231B` | Teks utama |
| Text Secondary | `#6B776E` | Label dan metadata |
| Border | `#E3EAE5` | Garis dan pemisah |
| Debit Red | `#C74747` | Nilai pembayaran keluar |
| Credit Green | `#16834A` | Nilai pembayaran masuk |
| Warning Amber | `#A86A12` | Peringatan dan status perlu perhatian |

**Arah visual:** putih dominan, aksen hijau segar, banyak ruang kosong, border tipis, sudut card membulat secukupnya, bayangan sangat halus atau tanpa bayangan.

Hindari gradient mencolok, warna neon, ilustrasi dekoratif berlebihan, dan tabel yang terlalu padat.

## 11.3 Tipografi

Rekomendasi:
- Font: Inter atau Geist Sans.
- Heading: semibold.
- Body: regular.
- Angka saldo: semibold/bold dengan tabular numerals.
- Gunakan ukuran minimum 14px untuk teks penting pada mobile.

## 11.4 Komponen UI

- Primary button: hijau solid, teks putih.
- Secondary button: putih, border hijau/abu-abu.
- Destructive action: teks/tombol merah dengan konfirmasi.
- Player chip: nama pemain, status active/waiting.
- Balance card: saldo besar, label kecil.
- Payment row: nama pembayar, panah, nama penerima, jumlah.
- Faan selector/input: angka besar dan mudah diedit.
- Win type segmented control: Discard / Self Draw.
- Round status badge: In progress / Completed.
- Bottom navigation untuk layar kecil.
- Sticky bottom action untuk aksi utama saat bermain.

---

# 12. Rancangan Layar (Screen-by-Screen UX)

Wireframe berikut adalah acuan struktur dan hierarki, bukan pixel-perfect final.

## Screen 1 — Home

**Tujuan:** pengguna dapat melanjutkan game aktif atau membuat game baru.

```text
┌────────────────────────────────┐
│ Mahjong Score          Profile │
│                                │
│ Good evening                   │
│ Ready for a game?              │
│                                │
│ ┌────────────────────────────┐ │
│ │  +  CREATE NEW GAME        │ │
│ └────────────────────────────┘ │
│                                │
│ ACTIVE GAME                    │
│ ┌────────────────────────────┐ │
│ │ Friday Mahjong             │ │
│ │ 6 players · Round 4        │ │
│ │ [Continue Game]            │ │
│ └────────────────────────────┘ │
│                                │
│ RECENT GAMES                   │
│ Friday Mahjong      Completed │
│ Weekend Table       Completed │
│                                │
│ Home       Players      Rules  │
└────────────────────────────────┘
```

Elemen:
- Tombol Create New Game paling menonjol.
- Game aktif ditampilkan paling atas.
- Recent games menampilkan nama, tanggal, jumlah pemain, dan status.
- Jika belum ada game, tampilkan empty state dengan CTA Create Game.

## Screen 2 — Create Game: Players

**Tujuan:** mengatur identitas game dan peserta.

```text
┌────────────────────────────────┐
│ ← New Game              1 of 3 │
│                                │
│ Create your game               │
│                                │
│ Game name                      │
│ [ Friday Mahjong            ]  │
│                                │
│ Players (minimum 4)            │
│ [ + Add player               ] │
│                                │
│ ● Andi                         │
│ ● Budi                         │
│ ● Citra                        │
│ ● Dimas                        │
│ ● Eka                          │
│ ● Fajar                        │
│                                │
│ 6 players added                │
│                                │
│ [ Continue                  ]  │
└────────────────────────────────┘
```

Perilaku:
- Minimal empat pemain.
- Nama pemain wajib unik di dalam game agar tidak membingungkan.
- Dapat menambahkan pemain baru atau memilih dari daftar pemain tersimpan.
- Dapat menghapus pemain sebelum game dimulai.
- Jika kurang dari empat pemain, tombol Continue nonaktif dan alasan ditampilkan.

## Screen 3 — Create Game: Starting Points & Rules

**Tujuan:** mengatur modal poin dan skema pembayaran.

```text
┌────────────────────────────────┐
│ ← New Game              2 of 3 │
│                                │
│ Game setup                     │
│                                │
│ Starting points                │
│ [ 1000                       ] │
│ Per player                     │
│                                │
│ Payment rules                  │
│ (•) Hong Kong preset           │
│ ( ) Custom rules               │
│                                │
│ Selected rules                 │
│ Min Faan: 3                    │
│ Max Faan: 13                   │
│ Payment table: View details    │
│                                │
│ Rotation policy                │
│ [ Manual                    ▾ ]│
│                                │
│ [ Continue                  ]  │
└────────────────────────────────┘
```

Perilaku:
- Starting points berlaku sama untuk setiap pemain pada MVP.
- Preset ruleset dapat dilihat sebelum dipilih.
- Custom rules membuka editor payment table.
- Rotation policy: Manual, Sequential, Winner out (jika diaktifkan).
- Tampilkan ringkasan jika custom rules tidak lengkap.

## Screen 4 — Create Game: Round 1 Setup

**Tujuan:** memilih empat pemain pertama.

```text
┌────────────────────────────────┐
│ ← New Game              3 of 3 │
│                                │
│ Choose first 4 players         │
│ Select who plays Round 1       │
│                                │
│ [✓] Andi                       │
│ [✓] Budi                       │
│ [✓] Citra                      │
│ [✓] Dimas                      │
│ [ ] Eka       Waiting          │
│ [ ] Fajar     Waiting          │
│                                │
│ 4 of 4 selected                 │
│                                │
│ Starting points: 1,000 each    │
│ Rules: Hong Kong preset        │
│ Rotation: Manual               │
│                                │
│ [ Start Game                ]  │
└────────────────────────────────┘
```

Perilaku:
- Tepat empat pemain harus dipilih.
- Pemain yang tidak dipilih ditandai Waiting.
- Ringkasan setup ditampilkan sebelum game dimulai.

## Screen 5 — Active Game Dashboard

**Tujuan:** menjadi pusat kontrol saat permainan berlangsung.

```text
┌────────────────────────────────┐
│ Friday Mahjong          • Live │
│ Round 4                        │
│                                │
│ ┌────────────────────────────┐ │
│ │ CURRENT ROUND              │ │
│ │ Andi · Budi · Citra · Dimas│ │
│ │                            │ │
│ │ [ + INPUT ROUND RESULT ]   │ │
│ └────────────────────────────┘ │
│                                │
│ NEXT ROUND                     │
│ Eka · Fajar · Andi · Budi      │
│ [Edit players]                 │
│                                │
│ LEADERBOARD                    │
│ 1  Andi                +288    │
│ 2  Citra                +96    │
│ 3  Budi                 -96    │
│ 4  Dimas               -288    │
│                                │
│ [Leaderboard] [History]        │
│                                │
│ Game       Leaderboard  History│
└────────────────────────────────┘
```

Perilaku:
- Tombol Input Round Result menjadi CTA utama.
- Empat pemain aktif terlihat jelas.
- Pemain yang menunggu dapat dilihat pada detail round atau daftar peserta.
- Next Round hanya berupa susunan sementara sampai pengguna memulai round.
- Saldo pada leaderboard menunjukkan net result terhadap starting points, atau current balance sesuai label yang dipilih. Jangan mencampur dua definisi tersebut.

## Screen 6 — Input Round Result

**Tujuan:** memasukkan data hasil secepat mungkin.

```text
┌────────────────────────────────┐
│ ← Round 4 Result               │
│                                │
│ Who won?                       │
│ [ Andi                       ▾]│
│                                │
│ Win type                       │
│ [ DISCARD ] [ SELF DRAW ]      │
│                                │
│ Discarder                      │
│ [ Budi                        ▾]│
│ (Only shown for Discard)       │
│                                │
│ Total Faan                     │
│ [  9                          ]│
│                                │
│ Payment preview                │
│ Based on selected rules        │
│ [ Calculate payment ]          │
│                                │
│                                │
│ [ Review payment             ] │
└────────────────────────────────┘
```

Perilaku:
- Winner hanya dapat dipilih dari empat pemain aktif.
- Win type wajib dipilih.
- Discarder hanya muncul untuk Discard.
- Discarder tidak boleh sama dengan Winner.
- Total Faan harus berada dalam rentang ruleset.
- Tombol Review Payment menjalankan kalkulasi dan membuka layar preview.
- Jika ruleset memiliki pengecualian, tampilkan input tambahan hanya ketika kondisi tersebut relevan.

## Screen 7 — Payment Preview & Confirmation

**Tujuan:** pengguna memverifikasi pembagian sebelum saldo berubah.

```text
┌────────────────────────────────┐
│ ← Review Result                │
│                                │
│ ROUND 4                        │
│ Andi won · 9 Faan · Discard    │
│ Discarder: Budi                │
│                                │
│ PAYMENT BREAKDOWN              │
│                                │
│ Budi       ───────→ Andi       │
│             -192       +192    │
│                                │
│ Citra      ───────→ Andi       │
│              -96        +96    │
│                                │
│ Dimas      ───────→ Andi       │
│              -96        +96    │
│                                │
│ Winner receives: +384          │
│                                │
│ [ Confirm Result ]             │
│ [ Back to edit ]               │
└────────────────────────────────┘
```

Catatan:
- Angka di atas hanya ilustrasi layout, bukan ketentuan pembayaran default.
- Payment preview harus menunjukkan seluruh pihak pembayar dan penerima.
- Jika ada pembayaran langsung antarpemain selain winner, tampilkan sesuai hasil payment engine.
- Tampilkan total debit dan kredit agar mudah diperiksa.
- Setelah Confirm Result, tampilkan hasil tersimpan dan perubahan saldo.
- Minta konfirmasi tambahan hanya untuk tindakan yang berisiko, bukan untuk setiap navigasi biasa.

## Screen 8 — Round Result

```text
┌────────────────────────────────┐
│ ✓ Result saved                 │
│                                │
│ Andi won                       │
│ 9 Faan · Discard               │
│                                │
│ Andi                  +384     │
│ Budi                  -192     │
│ Citra                  -96     │
│ Dimas                  -96     │
│                                │
│ Balances updated               │
│                                │
│ NEXT ROUND                     │
│ Eka · Fajar · Andi · Budi      │
│ [Change players]               │
│                                │
│ [ Start Next Round ]           │
│ [ View Leaderboard ]           │
└────────────────────────────────┘
```

Perilaku:
- Hasil tersimpan tidak boleh dibuat dua kali karena double tap.
- Tampilkan transaksi yang sudah dicatat.
- Susunan pemain berikutnya dapat ditinjau sebelum round dimulai.

## Screen 9 — Leaderboard

```text
┌────────────────────────────────┐
│ Leaderboard                    │
│ Friday Mahjong                 │
│                                │
│ 1  Andi               1,384    │
│    +384 net                     │
│                                │
│ 2  Citra              1,096    │
│    +96 net                      │
│                                │
│ 3  Budi                 808    │
│    -192 net                     │
│                                │
│ 4  Dimas                904    │
│    -96 net                      │
│                                │
│ 5  Eka                1,000    │
│    0 net                        │
│                                │
│ 6  Fajar              1,000    │
│    0 net                        │
│                                │
│ Starting points: 1,000         │
└────────────────────────────────┘
```

Perilaku:
- Default ranking berdasarkan net points tertinggi.
- Tampilkan current balance dan net points secara terpisah.
- Pemain yang belum ikut round tetap muncul dengan saldo awal.
- Pemain yang menunggu tidak berubah saldonya.

## Screen 10 — Round History

```text
┌────────────────────────────────┐
│ History                        │
│ Friday Mahjong                 │
│                                │
│ Round 4   Andi   9 Faan        │
│ Discard · View details         │
│                                │
│ Round 3   Citra  5 Faan        │
│ Self Draw · View details       │
│                                │
│ Round 2   Budi   7 Faan        │
│ Discard · View details         │
│                                │
│ Round 1   Andi   4 Faan        │
│ Self Draw · View details       │
└────────────────────────────────┘
```

Detail round menampilkan:
- Empat pemain aktif.
- Winner.
- Win type.
- Discarder jika ada.
- Faan.
- Payment breakdown.
- Perubahan saldo setiap pemain.
- Waktu pencatatan.
- Informasi koreksi jika pernah dilakukan.

## Screen 11 — Custom Payment Rules

**Tujuan:** mengatur nilai pembayaran tanpa mengubah kode aplikasi.

```text
┌────────────────────────────────┐
│ Custom Payment Rules           │
│                                │
│ Ruleset name                   │
│ [ My Table Rules             ] │
│                                │
│ Faan range                     │
│ Minimum [3] Maximum [13]       │
│                                │
│ PAYMENT TABLE                  │
│ Faan       Payment value       │
│ 3          [ 8              ]  │
│ 4          [ 16             ]  │
│ 5          [ 24             ]  │
│ 6          [ 32             ]  │
│ ...                            │
│ 13         [ 384            ]  │
│                                │
│ SELF DRAW METHOD               │
│ [ Configure                  ] │
│                                │
│ DISCARD METHOD                 │
│ [ Configure                  ] │
│                                │
│ [ Save Ruleset ]               │
└────────────────────────────────┘
```

Perilaku:
- Pengguna dapat mengubah nilai per Faan.
- Konfigurasi Self Draw dan Discard dipisah.
- Editor harus menjelaskan siapa membayar kepada siapa.
- Beri preview contoh transaksi sebelum menyimpan.
- Ruleset yang sudah dipakai game tidak boleh mengubah hasil historis. Game menyimpan snapshot ruleset.
- Perubahan ruleset hanya berlaku untuk game baru atau game yang secara eksplisit mengizinkan pergantian ruleset di antara round; perubahan harus tercatat.

---

## 13. Data Model dan Arsitektur

### 13.1 Rekomendasi arsitektur

Untuk MVP, gunakan **modular monolith**. Tidak perlu memisahkan backend menjadi microservices.

Stack rekomendasi:
- Frontend: Next.js + TypeScript.
- UI: Tailwind CSS + komponen UI yang konsisten.
- Backend/data: Supabase.
- Database: PostgreSQL.
- Authentication: Supabase Auth jika akun diperlukan.
- Hosting: Vercel atau platform setara.

Payment engine dibuat sebagai modul domain independen, bukan logika yang tersebar di komponen UI.

### 13.2 Modul aplikasi

1. Game Management
2. Player Management
3. Round Management
4. Rotation Engine
5. Ruleset Management
6. Payment Engine
7. Ledger & Balance
8. Leaderboard
9. History & Audit

### 13.3 Entitas database

#### `games`
- `id`
- `name`
- `status` (`setup`, `active`, `completed`, `cancelled`)
- `starting_points`
- `ruleset_snapshot`
- `rotation_policy`
- `created_at`
- `started_at`
- `ended_at`
- `created_by`

#### `players`
- `id`
- `display_name`
- `created_by`
- `created_at`

#### `game_players`
- `id`
- `game_id`
- `player_id`
- `starting_points`
- `joined_at`
- `status`

#### `rounds`
- `id`
- `game_id`
- `round_number`
- `status` (`setup`, `in_progress`, `completed`, `voided`)
- `winner_game_player_id`
- `win_type` (`discard`, `self_draw`)
- `discarder_game_player_id` (nullable)
- `faan`
- `payment_calculation_snapshot`
- `created_at`
- `confirmed_at`

#### `round_players`
- `id`
- `round_id`
- `game_player_id`
- `seat_order`
- `participation_status`

Constraint: satu round harus memiliki tepat empat pemain aktif sebelum dapat dimulai.

#### `payment_transactions`
- `id`
- `game_id`
- `round_id` (nullable untuk adjustment)
- `from_game_player_id`
- `to_game_player_id`
- `amount`
- `transaction_type` (`round_payment`, `adjustment`, `reversal`)
- `description`
- `created_at`
- `created_by`
- `reverses_transaction_id` (nullable)

#### `rotation_events`
- `id`
- `game_id`
- `from_round_id`
- `to_round_id`
- `rotation_policy`
- `players_in`
- `players_out`
- `final_active_players`
- `created_at`

#### `rulesets`
- `id`
- `name`
- `ruleset_type` (`preset`, `custom`)
- `min_faan`
- `max_faan`
- `payment_table`
- `self_draw_config`
- `discard_config`
- `created_by`
- `created_at`
- `updated_at`

#### `audit_events`
- `id`
- `game_id`
- `round_id` (nullable)
- `actor_id`
- `action`
- `before_data`
- `after_data`
- `reason`
- `created_at`

### 13.4 Ledger sebagai sumber kebenaran

Saldo jangan disimpan hanya sebagai angka yang diedit langsung. Sumber kebenaran adalah:
- Starting points.
- Payment transactions.
- Adjustment/reversal transactions.

Current balance dihitung dari ledger atau dipercepat dengan cached balance yang dapat direkonsiliasi dari ledger.

### 13.5 Integritas transaksi

Saat hasil round dikonfirmasi, operasi berikut harus berjalan dalam satu database transaction:
1. Validasi round dan pemain.
2. Simpan hasil round.
3. Buat semua payment transactions.
4. Validasi total debit = total kredit.
5. Tandai round completed.
6. Simpan audit event.

Jika salah satu langkah gagal, seluruh operasi dibatalkan. Gunakan idempotency key atau proteksi status agar double tap tidak membuat pembayaran ganda.

---

## 14. Payment Engine — Kontrak Logika

Payment engine menerima input terstruktur dan menghasilkan daftar transaksi. Modul ini tidak mengetahui UI.

### Input

```ts
type WinType = "discard" | "self_draw";

type CalculatePaymentInput = {
  activePlayerIds: [string, string, string, string];
  winnerId: string;
  winType: WinType;
  discarderId?: string;
  faan: number;
  ruleset: {
    minFaan: number;
    maxFaan: number;
    paymentTable: Record<number, number>;
    selfDrawConfig: unknown;
    discardConfig: unknown;
  };
};
```

### Output

```ts
type PaymentLine = {
  fromPlayerId: string;
  toPlayerId: string;
  amount: number;
};

type CalculatePaymentOutput = {
  lines: PaymentLine[];
  winnerTotal: number;
  totalDebits: number;
  totalCredits: number;
  balanced: boolean;
};
```

### Syarat

- Fungsi kalkulasi deterministik.
- Tidak melakukan database write.
- Tidak mengubah saldo.
- Menolak input yang tidak valid.
- Menghasilkan transaksi eksplisit, bukan hanya total bersih.
- `totalDebits` harus sama dengan `totalCredits`.
- Konfigurasi payment rules harus tervalidasi sebelum digunakan.

**Catatan implementasi:** `selfDrawConfig` dan `discardConfig` harus dibuat sebagai schema bertipe yang eksplisit sebelum development; jangan membiarkannya sebagai `unknown` di implementasi final. Contoh di atas hanya menunjukkan kontrak awal.

---

## 15. Non-Functional Requirements

### Performance
- Halaman game aktif terasa responsif pada koneksi mobile normal.
- Perubahan hasil round dan saldo tampil setelah server mengonfirmasi penyimpanan.
- Kalkulasi lokal untuk preview harus instan; hasil final tetap divalidasi server-side.

### Reliability
- Tidak boleh ada transaksi ganda akibat double tap atau retry.
- Operasi konfirmasi round bersifat atomic.
- Saldo dapat direkonstruksi dari ledger.
- Riwayat transaksi tidak hilang saat game ditutup.

### Security
- Setiap game memiliki pemilik atau pengelola yang berwenang.
- Pengguna hanya dapat membaca atau mengubah game sesuai hak akses.
- Gunakan Supabase Row Level Security jika Supabase digunakan.
- Validasi pembayaran dilakukan di server/database layer, bukan hanya browser.
- Jangan mempercayai nilai saldo yang dikirim dari client.

### Usability
- Mobile-first.
- Tombol utama mudah dijangkau.
- Input pemain menggunakan nama yang jelas.
- Pembayaran ditampilkan sebagai transaksi yang mudah dipahami.
- Kontras teks memenuhi aksesibilitas yang wajar.

### Maintainability
- Payment engine dan rotation engine independen dari UI.
- Ruleset data-driven.
- Tambahkan ruleset baru tanpa mengubah komponen input hasil.
- Simpan snapshot aturan untuk menjaga konsistensi riwayat.

---

## 16. Acceptance Criteria MVP

### Game creation
- [ ] Pengguna dapat membuat game dengan minimal empat pemain.
- [ ] Pengguna dapat menambahkan lebih dari empat pemain.
- [ ] Pengguna dapat menetapkan starting points.
- [ ] Pengguna dapat memilih preset atau custom ruleset.
- [ ] Pengguna dapat memilih rotation policy.
- [ ] Pengguna memilih tepat empat pemain untuk Round 1.

### Round management
- [ ] Round memiliki tepat empat pemain aktif.
- [ ] Pemain waiting tidak terkena transaksi.
- [ ] Pengguna dapat melihat dan mengubah susunan pemain round berikutnya sebelum round dimulai.
- [ ] Sistem menyimpan riwayat rotasi.

### Result entry
- [ ] Pengguna dapat memilih winner dari pemain aktif.
- [ ] Pengguna dapat memilih Discard atau Self Draw.
- [ ] Discarder wajib dipilih untuk Discard.
- [ ] Discarder tidak dapat sama dengan winner.
- [ ] Pengguna dapat memasukkan Faan.
- [ ] Faan divalidasi terhadap ruleset.

### Payment
- [ ] Aplikasi menghitung pembayaran berdasarkan ruleset.
- [ ] Aplikasi menampilkan setiap pihak pembayar dan penerima.
- [ ] Total kredit sama dengan total debit.
- [ ] Saldo hanya berubah setelah konfirmasi.
- [ ] Hasil round tidak dapat tersimpan dua kali.

### Leaderboard & history
- [ ] Saldo seluruh pemain dapat dilihat.
- [ ] Net points ditampilkan terpisah dari current balance.
- [ ] Riwayat round dapat dibuka.
- [ ] Detail transaksi per round dapat dilihat.
- [ ] Game dapat ditutup dan ringkasan akhirnya tetap tersedia.

### Corrections
- [ ] Koreksi menghasilkan audit event.
- [ ] Pembatalan round membalik transaksi secara aman.
- [ ] Saldo setelah koreksi sesuai ledger.

---

## 17. Test Scenarios

1. Game dengan empat pemain: semua pemain aktif pada Round 1.
2. Game dengan enam pemain: empat aktif dan dua waiting.
3. Pemain waiting tidak berubah saldo setelah round selesai.
4. Self Draw: tiga pemain lain membayar sesuai ruleset.
5. Discard: discarder dan pemain lain membayar sesuai konfigurasi.
6. Winner tidak dapat dipilih dari pemain waiting.
7. Discarder tidak dapat sama dengan winner.
8. Faan di bawah minimum ditolak.
9. Faan di atas maksimum ditolak.
10. Payment table yang tidak memiliki nilai untuk Faan tertentu ditolak atau menggunakan fallback yang eksplisit.
11. Total debit dan kredit tidak seimbang: konfirmasi ditolak.
12. Double tap Confirm Result: hanya satu set transaksi tersimpan.
13. Pengguna mengubah susunan pemain berikutnya: riwayat rotasi mencatat perubahan.
14. Round dibatalkan: transaksi reversal dibuat dan saldo pulih.
15. Ruleset diedit setelah game selesai: hasil game lama tidak berubah.
16. Starting points berbeda antar pemain (jika kelak diaktifkan): saldo dihitung dengan benar.
17. Dua perangkat membuka game yang sama: perubahan saldo dan status round tetap konsisten.

---

## 18. Prioritas Pengembangan

### Phase 1 — Foundation
- Setup project Next.js + TypeScript.
- Setup Supabase/PostgreSQL.
- Schema games, players, game_players.
- Create Game flow.
- Starting points dan pemilihan empat pemain.

### Phase 2 — Rules & Payment Engine
- Ruleset preset.
- Custom payment table.
- Konfigurasi Discard dan Self Draw.
- Unit tests payment engine.
- Payment preview.

### Phase 3 — Round & Ledger
- Input result.
- Confirm result.
- Atomic payment transaction.
- Balance calculation.
- Round history.

### Phase 4 — Rotation & Leaderboard
- Manual rotation.
- Sequential rotation.
- Winner out jika dibutuhkan.
- Leaderboard dan next round setup.

### Phase 5 — Hardening
- Audit log.
- Reversal dan adjustment.
- Error handling.
- RLS/security.
- Responsive QA.
- End-game summary.

---

## 19. Keputusan Produk yang Sudah Dikunci

- Produk adalah score/payment tracker untuk Mahjong fisik.
- Tidak ada input tiles atau kalkulasi winning hand.
- Pengguna memasukkan Faan secara manual.
- Pengguna memilih Winner.
- Pengguna memilih Discard atau Self Draw.
- Discarder dipilih jika jenis kemenangan Discard.
- Aplikasi menghitung siapa membayar berapa kepada siapa.
- Starting points dapat diatur saat membuat game.
- Satu round berisi empat pemain aktif.
- Jumlah pemain dalam game dapat lebih dari empat.
- Sistem mengatur atau menyarankan rotasi round berikutnya.
- Pengguna dapat meninjau atau mengubah susunan pemain berikutnya.
- Saldo, leaderboard, dan riwayat diperbarui otomatis setelah hasil dikonfirmasi.
- Tema UI putih dan hijau.

## 20. Hal yang Harus Dikonfirmasi Sebelum Payment Engine Final

Agar angka pembayaran akurat dengan cara bermain grup, beberapa detail ruleset perlu disepakati. Struktur produk tidak perlu menunggu keputusan ini karena semuanya dibuat configurable.

1. Tabel pembayaran Faan yang benar-benar digunakan grup.
2. Skema Discard: apakah discarder membayar penuh, atau ada pembagian dengan dua pemain lain.
3. Skema Self Draw: apakah ketiga pemain membayar jumlah yang sama.
4. Apakah ada kondisi khusus/bonus yang memengaruhi pembayaran.
5. Kebijakan rotasi yang menjadi default grup: Manual, Sequential, atau Winner out.

Sampai aturan tersebut dikunci, gunakan preset yang dapat diedit dan beri label bahwa nilai pembayaran adalah konfigurasi grup, bukan aturan universal.

---

## 21. Definition of Done

MVP dianggap selesai jika pengguna dapat:
1. Membuat game dengan empat orang atau lebih.
2. Mengatur starting points dan ruleset.
3. Memilih empat pemain untuk round pertama.
4. Menyelesaikan round dengan memilih winner, jenis kemenangan, discarder bila perlu, dan Faan.
5. Melihat rincian pembayaran sebelum konfirmasi.
6. Mengonfirmasi hasil dan melihat saldo otomatis berubah.
7. Menentukan pemain untuk round berikutnya dengan bantuan rotasi.
8. Melihat leaderboard dan riwayat.
9. Mengakhiri game dan melihat saldo akhir.

**Ukuran keberhasilan paling sederhana:** satu orang dapat mengoperasikan aplikasi dari ponsel di meja Mahjong tanpa perlu menghitung pembayaran secara manual.
