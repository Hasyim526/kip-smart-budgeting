# KIP-Smart Budgeting App

Prototype website untuk membantu mahasiswa penerima KIP-Kuliah mengelola dana semester.

## Menjalankan di VS Code
1. Ekstrak folder ini.
2. Buka folder `kip-smart-budgeting` di VS Code.
3. Buka `index.html` dengan ekstensi Live Server (disarankan), atau klik dua kali file `index.html`.
4. Isi nama, dana semester, dan periode semester saat halaman pertama kali dibuka.

## Deploy ke GitHub Pages
1. Buat repository baru di GitHub, misalnya `kip-smart-budgeting`.
2. Upload `index.html`, `style.css`, dan `script.js` ke root repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses selesai. GitHub akan memberikan alamat website di bagian Pages.

## Catatan
- Data disimpan di LocalStorage browser/perangkat yang digunakan. Data tidak otomatis tersinkron antar perangkat atau antar pengguna.
- Ini adalah prototype frontend, belum memiliki database, autentikasi sungguhan, atau integrasi resmi dengan sistem KIP-Kuliah/kampus.
- Jangan gunakan data pribadi/sensitif atau menganggap prototype ini sebagai sistem resmi pencairan bantuan.
