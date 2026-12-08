# Multi-Wallet Balance Dashboard

Dashboard untuk memantau saldo beberapa wallet kripto (EVM & Solana) dalam satu tempat. Aplikasi ini **hanya baca (read-only)**: tidak pernah meminta private key atau seed phrase, tidak menyimpan dana, dan tidak mengeksekusi transaksi apa pun.

## Tampilan

![Dashboard dengan wallet demo](screenshot-demo.png)

## Stack

### Frontend

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

### Data & Jaringan

![CoinGecko](https://img.shields.io/badge/CoinGecko-8DC63F?style=for-the-badge&logo=coingecko&logoColor=white) ![Solana](https://img.shields.io/badge/Solana-9945FF?style=for-the-badge&logo=solana&logoColor=white) ![Ethereum](https://img.shields.io/badge/Ethereum-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)

### Hosting

![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)

## Fitur

- Tambah wallet publik dengan label sendiri; daftar wallet tersimpan di browser (localStorage).
- Jaringan yang didukung:
  - EVM: Ethereum, BNB Chain, Polygon, Arbitrum, Base, Optimism — saldo native + daftar koin (50 koin teratas per jaringan yang ada harganya di CoinGecko)
  - Solana: saldo SOL + daftar token SPL (50 koin teratas yang ada harganya di CoinGecko)
- Total nilai portofolio dengan pilihan mata uang **USD / IDR**.
- Alokasi aset (per simbol), estimasi perubahan 24 jam (berdasarkan harga CoinGecko).
- Sembunyikan/tampilkan saldo, tombol muat ulang, hapus wallet dengan konfirmasi.
- Export portfolio ke CSV: tombol Export CSV mengunduh semua wallet, aset, jumlah, nilai USD, dan perubahan 24 jam dalam satu file `portfolio-YYYY-MM-DD.csv`.
- Validasi alamat: format EVM (`0x...`) dan Solana (base58) dicek, alamat duplikat ditolak, dan apa pun yang berbentuk private key atau seed phrase **ditolak** dengan pesan yang jelas.

## Cara membuka

Buka `index.html` langsung di browser, atau jalankan server statis apa pun dari folder ini, contoh:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Cara memakai

1. Isi label wallet (misal: "Wallet Binance"), pilih jaringan, lalu tempel **alamat publik** wallet kamu.
2. Klik **Tambah Wallet**. Saldo akan dimuat otomatis. Untuk melihat contoh daftar koin, klik **Coba Wallet Demo** — wallet demo Ethereum akan ditambahkan sekali tap.
3. Gunakan tombol **USD / IDR** untuk mengganti mata uang tampilan, **Sembunyikan Saldo** untuk menyembunyikan angka saat berbagi layar, dan **Muat Ulang** untuk memperbarui saldo.
4. Klik **Salin** untuk menyalin alamat, atau **Hapus** untuk menghapus wallet dari dashboard (dengan konfirmasi).

## Sumber data

- Saldo EVM: RPC publik tiap jaringan — `eth_getBalance` untuk native, dan satu panggilan Multicall3 (`balanceOf` + `decimals`) untuk mengecek 50 koin teratas per jaringan; hanya koin yang saldonya > 0 dan ada harganya di CoinGecko yang ditampilkan, diurutkan dari nilainya yang terbesar.
- Saldo Solana: RPC publik `api.mainnet-beta.solana.com` dengan cadangan `solana-rpc.publicnode.com` (`getBalance` dan `getTokenAccountsByOwner`); semua akun token SPL dibaca, lalu hanya yang ada di daftar 50 koin teratas CoinGecko yang ditampilkan.
- Harga USD/IDR dan perubahan 24 jam: CoinGecko API publik (tanpa kunci). Jika harga gagal dimuat, aplikasi memakai harga terakhir yang tersimpan dan menampilkan peringatan.

## Catatan keamanan

- Masukkan **hanya alamat publik**. Alamat EVM diawali `0x`, alamat Solana berupa 32–44 karakter base58.
- Jangan pernah memasukkan private key (64 karakter heksadesimal) atau seed phrase (12/24 kata) ke aplikasi apa pun, termasuk aplikasi ini — aplikasi ini akan menolaknya.
- RPC publik dan API gratis bisa lambat atau gagal sesekali; jika satu wallet gagal dimuat, wallet lain tetap ditampilkan dan kamu bisa menekan **Muat Ulang**.
- Daftar koin yang dilacak adalah 50 koin teratas per jaringan berdasarkan kapitalisasi pasar CoinGecko (diverifikasi 2026-12-07), plus WETH/stETH/WBNB/WMATIC. Koin di luar daftar itu tidak ditampilkan, meskipun ada saldonya. Tiap baris koin menampilkan perubahan harga 24 jam. Kartu wallet menampilkan jumlah koin yang terdaftar.

## Contributors

Thanks to all contributors ❤

[![Contributors](https://contrib.rocks/image?repo=minaverse/multi-wallet-balance-dashboard)](https://github.com/minaverse/multi-wallet-balance-dashboard/graphs/contributors)
