# Multi-Wallet Balance Dashboard

Dashboard untuk memantau saldo beberapa wallet kripto (EVM & Solana) dalam satu tempat. Aplikasi ini **hanya baca (read-only)**: tidak pernah meminta private key atau seed phrase, tidak menyimpan dana, dan tidak mengeksekusi transaksi apa pun.

## Fitur

- Tambah wallet publik dengan label sendiri; daftar wallet tersimpan di browser (localStorage).
- Jaringan yang didukung:
  - EVM: Ethereum, BNB Chain, Polygon, Arbitrum, Base, Optimism (saldo native + USDT/USDC)
  - Solana: saldo SOL + USDC/USDT (SPL)
- Total nilai portofolio dengan pilihan mata uang **USD / IDR**.
- Alokasi aset (per simbol), estimasi perubahan 24 jam (berdasarkan harga CoinGecko).
- Sembunyikan/tampilkan saldo, tombol muat ulang, hapus wallet dengan konfirmasi.
- Validasi alamat: format EVM (`0x...`) dan Solana (base58) dicek, alamat duplikat ditolak, dan apa pun yang berbentuk private key atau seed phrase **ditolak** dengan pesan yang jelas.

## Cara membuka

Buka `index.html` langsung di browser, atau jalankan server statis apa pun dari folder ini, contoh:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Cara memakai

1. Isi label wallet (misal: "Wallet Binance"), pilih jaringan, lalu tempel **alamat publik** wallet kamu.
2. Klik **Tambah Wallet**. Saldo akan dimuat otomatis.
3. Gunakan tombol **USD / IDR** untuk mengganti mata uang tampilan, **Sembunyikan Saldo** untuk menyembunyikan angka saat berbagi layar, dan **Muat Ulang** untuk memperbarui saldo.
4. Klik **Salin** untuk menyalin alamat, atau **Hapus** untuk menghapus wallet dari dashboard (dengan konfirmasi).

## Sumber data

- Saldo EVM: RPC publik tiap jaringan (`eth_getBalance` dan `eth_call` untuk `balanceOf` USDT/USDC).
- Saldo Solana: RPC publik `api.mainnet-beta.solana.com` (`getBalance` dan `getTokenAccountsByOwner`).
- Harga USD/IDR dan perubahan 24 jam: CoinGecko API publik (tanpa kunci). Jika harga gagal dimuat, aplikasi memakai harga terakhir yang tersimpan dan menampilkan peringatan.

## Catatan keamanan

- Masukkan **hanya alamat publik**. Alamat EVM diawali `0x`, alamat Solana berupa 32–44 karakter base58.
- Jangan pernah memasukkan private key (64 karakter heksadesimal) atau seed phrase (12/24 kata) ke aplikasi apa pun, termasuk aplikasi ini — aplikasi ini akan menolaknya.
- RPC publik dan API gratis bisa lambat atau gagal sesekali; jika satu wallet gagal dimuat, wallet lain tetap ditampilkan dan kamu bisa menekan **Muat Ulang**.
- Token yang dipantau adalah USDT/USDC dengan kontrak yang umum dipakai di tiap jaringan; token lain belum ditampilkan.
