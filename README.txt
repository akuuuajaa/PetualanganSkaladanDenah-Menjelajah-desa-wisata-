PETUALANGAN SKALA DAN DENAH — REVISI

Cara menjalankan:
1. Ekstrak seluruh isi ZIP ke satu folder.
2. Buka index.html menggunakan Chrome, Edge, atau browser modern.
3. Alur permainan: Halaman Awal -> Petunjuk Permainan -> Pilih Avatar/Pemain -> Papan Permainan.

File utama dipisah:
- index.html : struktur halaman
- style.css  : seluruh tampilan dan responsivitas
- script.js  : logika permainan, pion, kartu, dan audio
- assets/    : ilustrasi, avatar, papan, dan kartu

Catatan:
- Kartu khusus hanya terbuka otomatis ketika pion berhenti di petak khusus.
- Tombol keterangan kartu bersifat informasi, bukan tombol pembuka kartu.
- Dadu, pion, dan tombol memiliki efek suara.
- Layout dibuat menyesuaikan layar desktop, tablet, dan ponsel tanpa scroll halaman.

Revisi interaksi papan:
- Koordinat pion mengikuti titik tengah petak pada gambar papan asli.
- Tangga: 3 ke 29, 10 ke 24, dan 21 ke 42.
- Ular: 33 ke 31, 39 ke 5, dan 44 ke 17.
- Kartu tugas/isian menyediakan kolom ketik dan tombol kirim.
- Kartu kuis memakai tombol pilihan A/B/C/D pada posisi pilihan di gambar.
- Tombol kembali ke papan terkunci sampai jawaban dikirim/benar; percobaan menutup lebih awal menampilkan notifikasi.
- Jika petak kartu sekaligus awal ular/tangga, kartu diselesaikan dahulu, lalu pion bergerak mengikuti ular/tangga.
