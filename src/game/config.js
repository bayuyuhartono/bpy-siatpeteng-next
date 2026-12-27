// Semua angka dan teks yang enak disetel tanpa menyentuh mesin gamenya.

/** Lama tangan ditahan di atas tombol menu (detik) */
export const TAHAN_TOMBOL = 1.15
/** Tanpa tangan selama ini, game kembali ke layar awal (detik) */
export const PERGI_SETELAH = 20
export const NYAWA = 5

/** Biaya dan pemulihan Tenaga (0 sampai 100) */
export const TENAGA = {
  bola: 11,
  bolaBesar: 45,
  ambangBesar: 92,
  angin: 25,
  tamengPerDetik: 9,
  pulihPerDetik: 7,
  isiPerDetik: 46,
  bonusTangkis: 14,
}

/** Tiap malam: hp, lama ancang-ancang, jeda antar serangan, lama lengah, pengali luka saat berjaga, pengali bola kecil */
export const LAWAN = [
  {
    hp: 180,
    ancang: 1.55,
    diam: [1.1, 1.9],
    lemah: 3.0,
    jaga: 0.4,
    kecil: 1,
    petunjuk: "Matanya menyala sebelum menyerang. Tangkis, lalu balas selagi lengah.",
  },
  {
    hp: 190,
    ancang: 1.1,
    diam: [2.0, 2.9],
    lemah: 1.7,
    jaga: 0.75,
    kecil: 1,
    petunjuk: "Dia tidak bisa diam. Jatuhkan pakai Angin, baru serang.",
  },
  {
    hp: 190,
    ancang: 1.6,
    diam: [1.2, 2.0],
    lemah: 3.5,
    jaga: 0.12,
    kecil: 0.4,
    petunjuk:
      "Kulitnya tebal. Tangkis serudukannya, lalu hantam dengan Bola Geni saat Tenaga penuh.",
  },
  {
    hp: 340,
    ancang: 1.25,
    diam: [1.0, 1.7],
    lemah: 2.6,
    jaga: 0.4,
    kecil: 1,
    petunjuk: "Dia bisa jadi ketiganya, dan suka menipu. Jangan menangkis terlalu cepat.",
  },
]
export const NAMA = ["Leyak Geni", "Leyak Bojog", "Leyak Celeng", "Guru Pengiwa"]

export const AJAR = [
  [
    "Bola Geni",
    "Arahkan bidikan ke lawan, lalu dorong telapak. Bisa juga kepalkan, lalu buka.",
    "Klik ke arah lawan.",
  ],
  [
    "Tameng",
    "Kepalkan satu tangan dan tahan. Tangan lain tetap bisa menembak.",
    "Tahan tombol Spasi.",
  ],
  [
    "Angin",
    "Tunjuk ke atas, lalu putar telunjuk. Lawan akan terangkat dan terbanting.",
    "Tekan tombol E.",
  ],
  ["Tenaga", "Rapatkan kedua telapak dan tahan sampai penuh.", "Tahan tombol Q sampai penuh."],
]

export const KARTU_SENTUH = {
  geni: "Ketuk lawan",
  tameng: "Tahan",
  angin: "Ketuk",
  tenaga: "Tahan",
}
export const AJAR_SENTUH = [
  "Ketuk lawannya.",
  "Tahan kartu Tameng.",
  "Ketuk kartu Angin.",
  "Tahan kartu Tenaga sampai penuh.",
]
export const KARTU = {
  geni: ["Dorong, atau buka kepalan", "Klik"],
  tameng: ["Kepalkan tangan", "Tahan Spasi"],
  angin: ["Putar telunjuk", "Tombol E"],
  tenaga: ["Rapatkan telapak", "Tahan Q"],
}

/** Mode event (bawaan): satu duel per pemain, lawan dipilih sendiri. Urutan: Geni, Bojog, Celeng, Guru */
export const ACARA = {
  /** Lama duel (detik) */
  durasi: 90,
  /** Latihan dihentikan sendiri setelah sekian detik supaya antrean jalan */
  latihanMaks: 45,
  /** Tidak memilih selama ini: otomatis lawan pertama */
  waktuPilih: 15,
  /** Layar hasil kembali ke awal setelah sekian detik */
  waktuHasil: 15,
  hp: [180, 190, 190, 240],
  tingkat: ["Mudah", "Sedang", "Sulit", "Sangat sulit"],
  ciri: [
    "Serangannya mudah dibaca",
    "Lincah, jatuhkan pakai Angin",
    "Kulit tebal, butuh Tenaga penuh",
    "Berubah wujud dan suka menipu",
  ],
  /** Pengali skor */
  kali: [1, 1.3, 1.7, 2.2],
  /** Menang: menang + nyawa tersisa + detik tersisa. Selain itu: sebagian dari "luka" sesuai luka lawan */
  skor: { menang: 1000, perNyawa: 100, perDetik: 10, luka: 600 },
}
