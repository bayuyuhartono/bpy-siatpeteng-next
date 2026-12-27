// Gamelan sintetis: bilah logam berpasangan yang sedikit sumbang (ombak), pola saling mengisi, dan gong.
const NADA = [277, 294, 330, 415, 440, 554, 588, 660, 830, 880] // laras mendekati selisir
const POLOS = [0, null, 1, null, 3, null, 1, null, 0, null, 3, null, 4, null, 3, null]
const SANGSIH = [null, 2, null, 4, null, 2, null, 4, null, 2, null, 4, null, 5, null, 2]
const POKOK = [0, 3, 1, 4, 3, 1, 4, 0]

export class Gamelan {
  constructor() {
    this.nyala = false
    this.tempo = 1
    this.i = 0
  }
  mulai() {
    if (this.ac) {
      this.ac.resume()
      return
    }
    const A = window.AudioContext || window.webkitAudioContext
    if (!A) return
    this.ac = new A()
    this.out = this.ac.createGain()
    this.out.gain.value = 0.5
    const k = this.ac.createDynamicsCompressor()
    this.out.connect(k)
    k.connect(this.ac.destination)
    // ruang terbuka: gema pendek
    const n = this.ac.sampleRate * 1.6,
      b = this.ac.createBuffer(2, n, this.ac.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c)
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2
    }
    const cv = this.ac.createConvolver()
    cv.buffer = b
    const gw = this.ac.createGain()
    gw.gain.value = 0.22
    this.out.connect(cv)
    cv.connect(gw)
    gw.connect(k)
    this.musik = this.ac.createGain()
    this.musik.gain.value = 0.55
    this.musik.connect(this.out)
    this.nyala = true
    this.next = this.ac.currentTime + 0.1
    this.timer = setInterval(() => this.jadwal(), 60)
  }
  get jalan() {
    return this.nyala && this.ac.state === "running"
  }
  tutup() {
    clearInterval(this.timer)
    this.nyala = false
    this.ac?.close()
    this.ac = null
  }
  bisu(v) {
    if (this.out) this.out.gain.value = v ? 0 : 0.5
  }
  jadwal() {
    const a = this.ac
    if (a.state !== "running") return
    if (this.next < a.currentTime - 0.5) this.next = a.currentTime + 0.05
    while (this.next < a.currentTime + 0.18) {
      const i = this.i,
        t = this.next,
        k = i % 16
      if (this.ramai) {
        const p = POLOS[k],
          s = SANGSIH[k],
          o = Math.floor(i / 64) % 2
        if (p !== null) this.bilah(NADA[p + 4 + o], t, 0.075, 0.35, -0.45)
        if (s !== null) this.bilah(NADA[s + 4], t, 0.065, 0.35, 0.45)
      }
      if (i % 8 === 0) this.bilah(NADA[POKOK[(i / 8) % 8]] / 2, t, 0.17, 1.9, 0)
      if (i % 64 === 0) this.gong(t, 0.5)
      else if (i % 32 === 0) this.gong(t, 0.2, 98)
      if (this.ramai && i % 4 === 2) this.kendang(t, i % 16 === 14 ? 150 : 95, 0.14)
      this.i++
      this.next += (this.ramai ? 0.135 : 0.24) / this.tempo
    }
  }
  bilah(f, t, v, d, pan, ke = this.musik) {
    const a = this.ac,
      p = a.createStereoPanner()
    p.pan.value = pan
    p.connect(ke)
    for (const [r, g, q] of [
      [1, 1, 1],
      [1.013, 0.8, 1],
      [2.74, 0.32, 0.4],
      [5.4, 0.13, 0.16],
    ]) {
      const o = a.createOscillator(),
        e = a.createGain()
      o.frequency.value = f * r
      e.gain.setValueAtTime(0, t)
      e.gain.linearRampToValueAtTime(v * g, t + 0.003)
      e.gain.exponentialRampToValueAtTime(0.0001, t + d * q + 0.04)
      o.connect(e)
      e.connect(p)
      o.start(t)
      o.stop(t + d * q + 0.08)
    }
  }
  gong(t = this.ac.currentTime, v = 0.6, f = 58) {
    const a = this.ac
    for (const [r, g, d] of [
      [1, 1, 5],
      [1.022, 0.8, 5],
      [2.01, 0.35, 2.6],
      [2.93, 0.16, 1.3],
    ]) {
      const o = a.createOscillator(),
        e = a.createGain()
      o.frequency.value = f * r
      e.gain.setValueAtTime(0, t)
      e.gain.linearRampToValueAtTime(v * g * 0.5, t + 0.03)
      e.gain.exponentialRampToValueAtTime(0.0001, t + d)
      o.connect(e)
      e.connect(this.out)
      o.start(t)
      o.stop(t + d + 0.1)
    }
  }
  kendang(t, f, v) {
    const a = this.ac,
      o = a.createOscillator(),
      e = a.createGain()
    o.frequency.setValueAtTime(f * 1.9, t)
    o.frequency.exponentialRampToValueAtTime(f, t + 0.05)
    e.gain.setValueAtTime(v, t)
    e.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    o.connect(e)
    e.connect(this.musik)
    o.start(t)
    o.stop(t + 0.25)
  }
  desis(d, f0, f1, v, q = 1.2) {
    if (!this.jalan) return
    const a = this.ac,
      t = a.currentTime,
      n = Math.floor(a.sampleRate * d),
      b = a.createBuffer(1, n, a.sampleRate),
      x = b.getChannelData(0)
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1
    const s = a.createBufferSource()
    s.buffer = b
    const l = a.createBiquadFilter()
    l.type = "bandpass"
    l.Q.value = q
    l.frequency.setValueAtTime(f0, t)
    l.frequency.exponentialRampToValueAtTime(f1, t + d)
    const e = a.createGain()
    e.gain.setValueAtTime(0.001, t)
    e.gain.linearRampToValueAtTime(v, t + d * 0.2)
    e.gain.exponentialRampToValueAtTime(0.001, t + d)
    s.connect(l)
    l.connect(e)
    e.connect(this.out)
    s.start()
  }
  /** Nada pengisian Tenaga: naik mengikuti isinya (u: 0 sampai 1) */
  naik(u) {
    if (!this.jalan) return
    const t = this.ac.currentTime,
      f = NADA[Math.min(NADA.length - 1, Math.floor(u * NADA.length))]
    this.bilah(f, t, 0.1 + u * 0.08, 0.6, Math.sin(u * 20) * 0.5, this.out)
    this.kendang(t, 60 + u * 90, 0.2 + u * 0.3)
    this.desis(0.22, 200 + u * 700, 500 + u * 2200, 0.12 + u * 0.2, 3)
  }
  bunyi(n) {
    if (!this.jalan) return
    const t = this.ac.currentTime,
      o = this.out
    if (n === "geni") {
      this.desis(0.5, 500, 1900, 0.5)
      this.kendang(t, 120, 0.4)
    } else if (n === "kena") {
      this.desis(0.3, 1300, 160, 0.7)
      this.bilah(330, t, 0.2, 0.5, 0, o)
      this.kendang(t, 80, 0.7)
    } else if (n === "tangkis") {
      this.bilah(880, t, 0.26, 1.4, 0, o)
      this.bilah(1108, t + 0.05, 0.2, 1.4, 0, o)
      this.kendang(t, 140, 0.6)
    } else if (n === "luka") {
      this.gong(t, 0.7, 73)
      this.desis(0.45, 420, 90, 0.8)
    } else if (n === "angin") {
      this.desis(1.7, 90, 420, 1.5, 0.8)
      this.desis(1.5, 380, 2100, 0.8, 4)
      this.desis(1.1, 1400, 500, 0.3, 7)
      for (let i = 0; i < 9; i++) this.kendang(t + i * 0.055, 85 + i * 9, 0.16 + i * 0.03)
    } else if (n === "banting") {
      this.gong(t, 0.95, 52)
      this.kendang(t, 48, 1)
      this.kendang(t + 0.03, 70, 0.8)
      this.desis(0.6, 700, 70, 1.3, 0.7)
    } else if (n === "penuh") {
      this.gong(t, 0.9, 65)
      this.kendang(t, 55, 1)
      this.desis(0.9, 2600, 120, 0.9, 0.8)
      ;[4, 6, 7, 9].forEach((k, i) => this.bilah(NADA[k], t + i * 0.055, 0.2, 1.7, 0, o))
    } else if (n === "ancang") {
      this.bilah(415, t, 0.15, 0.4, 0, o)
      this.bilah(440, t + 0.12, 0.15, 0.5, 0, o)
    } else if (n === "ganti") {
      this.desis(0.8, 200, 900, 0.6, 2)
      this.gong(t, 0.4, 87)
    } else if (n === "habis") this.kendang(t, 60, 0.3)
    else if (n === "menang") {
      ;[0, 1, 3, 4, 5, 7].forEach((k, i) => this.bilah(NADA[k + 2], t + i * 0.13, 0.2, 1.8, 0, o))
      this.gong(t + 0.9, 0.8)
    } else if (n === "kalah") {
      ;[5, 4, 3, 1, 0].forEach((k, i) => this.bilah(NADA[k], t + i * 0.24, 0.2, 1.6, 0, o))
      this.gong(t + 1.3, 0.8, 49)
    }
  }
}
