# Siat Peteng

Game duel sihir 3D di halaman desa Bali. Empat malam, empat leyak, dimainkan dengan gerakan tangan lewat kamera (MediaPipe Hands + Three.js, di dalam Next.js).

## Menjalankan

Butuh Node.js 20.9 ke atas.

```bash
npm install
npm run dev        # http://localhost:3000
```

Versi untuk acara:

```bash
npm run build
npm run start
```

`npm install` menyalin model tangan ke `public/mediapipe`. Setelah itu game berjalan tanpa internet.

> Browser hanya mengizinkan kamera di `localhost` atau alamat `https`. Membuka lewat `http://192.168.x.x` dari komputer lain tidak akan bisa memakai kamera.

## Mode venue (tanpa klik sama sekali)

Jalankan `npm run start`, lalu buka Chrome dengan perintah ini. Kamera langsung diizinkan, suara langsung nyala, dan layar penuh. Tutup dengan Alt+F4 (Windows) atau Cmd+Q (Mac).

Windows:

```bat
"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --user-data-dir="%TEMP%\siat-peteng" --no-first-run --autoplay-policy=no-user-gesture-required --use-fake-ui-for-media-stream "http://localhost:3000/?kiosk=1"
```

Mac:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --kiosk --user-data-dir=/tmp/siat-peteng --no-first-run --autoplay-policy=no-user-gesture-required --use-fake-ui-for-media-stream "http://localhost:3000/?kiosk=1"
```

`--use-fake-ui-for-media-stream` menyetujui semua permintaan kamera dan mikrofon, jadi pakai jendela ini hanya untuk game.

## Mode permainan

**Mode event** adalah bawaan. Pemain memilih satu dari empat lawan, latihan sebentar, berduel paling lama 90 detik, lalu melihat skor dan papan peringkat. Setelah itu game kembali ke awal untuk pemain berikutnya.

**Mode cerita** (`?cerita=1`): keempat malam dimainkan berurutan, tanpa batas waktu dan skor.

Papan peringkat disimpan di browser itu saja dan mulai kosong lagi setiap ganti hari. Untuk venue, arahkan `--user-data-dir` pada perintah di atas ke folder tetap, misalnya `"$HOME/siat-peteng"` (Mac) atau `"%USERPROFILE%\siat-peteng"` (Windows), supaya papannya tidak hilang saat folder sementara dibersihkan.

Durasi, nyawa lawan, dan rumus skor ada di `ACARA` dalam `src/game/config.js`.

## Jumlah permainan (Google Analytics)

Isi `NEXT_PUBLIC_GA_ID` dengan Measurement ID GA4 (`G-XXXXXXXXXX`), di Vercel lewat Settings > Environment Variables atau di `.env.local`, lalu build ulang. Kalau kosong, Google Analytics tidak dimuat.

Setiap permainan mengirim event `main_duel` saat duel mulai, dengan parameter `lawan` dan `mode`. Angkanya ada di GA4 pada Reports > Engagement > Events. Pengunjung dan event butuh internet.

## Jurus

| Jurus     | Tangan                                  | Mouse dan keyboard |
| --------- | --------------------------------------- | ------------------ |
| Bola Geni | Dorong telapak, atau kepalkan lalu buka | Klik               |
| Tameng    | Kepalkan satu tangan dan tahan          | Tahan Spasi        |
| Angin     | Putar telunjuk                          | E                  |
| Tenaga    | Rapatkan kedua telapak                  | Tahan Q            |

Menu dipilih dengan menahan tangan di atas tombol.

## Struktur

```
src/
├── app/                    # layout, halaman, gaya dasar
├── constants/app.ts
├── screens/game/           # markup dan gaya layar game
│   ├── components/organisms/
│   └── hooks/use-game.ts   # memuat dan membersihkan mesin game
└── game/                   # mesin game, tidak bergantung pada React
    ├── config.js           # tingkat kesulitan, biaya Tenaga, teks, waktu menu
    ├── create-game.js      # aturan duel, alur malam, menu tangan, putaran utama
    ├── scoreboard.js       # skor dan papan peringkat mode event
    ├── hands.js            # MediaPipe, pembaca jurus, tangan 3D
    ├── foes.js             # model dan gerak empat lawan
    ├── world.js            # candi bentar, pohon, langit, lampu
    ├── art.js              # alat bentuk, garis tinta, motif kain
    └── audio.js            # gamelan dan efek suara
```

Mulai dari `src/game/config.js` kalau mau menyetel kesulitan. Kepekaan gerakan ada di kelas `PembacaJurus` di `hands.js`.

Mesin game mengubah elemen halaman langsung lewat `id`, bukan lewat state React, supaya 60 gambar per detik tidak memicu render ulang. Kalau mengganti `id` di `screens/game`, ganti juga di `create-game.js`.

# bpy-siatpeteng-next
