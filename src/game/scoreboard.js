// Skor dan papan peringkat harian mode event, disimpan di browser perangkat ini saja.
import { ACARA } from "./config.js"

const KUNCI = "siat.papan"
let cadangan = null // dipakai kalau penyimpanan browser tidak tersedia

const hariIni = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** @returns {{ tgl: string, daftar: { no: number, skor: number, lawan: number, menang: boolean }[] }} */
export function bacaPapan() {
  let p = cadangan
  try {
    p = JSON.parse(localStorage.getItem(KUNCI)) ?? cadangan
  } catch {
    /* pakai cadangan */
  }
  return p?.tgl === hariIni() && Array.isArray(p.daftar) ? p : { tgl: hariIni(), daftar: [] }
}

/** Mencatat satu permainan. Daftar selalu urut dari skor tertinggi; skor sama, yang lebih dulu menang. */
export function catatSkor(isi) {
  const p = bacaPapan(),
    baru = { no: p.daftar.length + 1, ...isi }
  p.daftar.push(baru)
  p.daftar.sort((a, b) => b.skor - a.skor || a.no - b.no)
  cadangan = p
  try {
    localStorage.setItem(KUNCI, JSON.stringify(p))
  } catch {
    /* tetap ada di cadangan */
  }
  return { papan: p, baru, peringkat: p.daftar.indexOf(baru) + 1 }
}

export function hitungSkor({ menang, nyawa, sisa, luka, lawan }) {
  const s = ACARA.skor,
    dasar = menang
      ? s.menang + nyawa * s.perNyawa + Math.floor(sisa) * s.perDetik
      : s.luka * Math.min(1, Math.max(0, luka))
  return Math.round(dasar * ACARA.kali[lawan])
}
