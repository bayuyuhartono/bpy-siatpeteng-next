// Pelacakan tangan (MediaPipe Hands), pembacaan jurus, dan tangan 3D pemain.
import { THREE, C, cat, bentuk, bola } from "./art.js"

// Disalin dari node_modules oleh scripts/copy-mediapipe.mjs
const FOLDER = "/mediapipe/"
const BERKAS = [
  "hands_solution_simd_wasm_bin.wasm",
  "hands_solution_packed_assets.data",
  "hand_landmark_lite.tflite",
]
const UKURAN = 12_424_398

// Unduh lebih dulu ke cache browser supaya kemajuannya bisa ditampilkan.
async function unduh(progress) {
  let total = 0
  await Promise.all(
    BERKAS.map(async (n) => {
      const r = await fetch(FOLDER + n)
      if (!r.ok) throw new Error(`Model tangan gagal dimuat: ${n}`)
      const rd = r.body.getReader()
      for (;;) {
        const { done, value } = await rd.read()
        if (done) break
        total += value.length
        progress(Math.min(0.96, total / UKURAN))
      }
    }),
  )
}

const skrip = (src) =>
  new Promise((ok, no) => {
    const s = document.createElement("script")
    s.src = src
    s.onload = ok
    s.onerror = () => no(new Error("Pustaka MediaPipe gagal dimuat"))
    document.head.append(s)
  })

export class Pelacak {
  constructor(video) {
    this.video = video
    this.tangan = []
    this.siap = false
    this.onhasil = null
  }
  async mulai(progress) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30 },
        facingMode: "user",
      },
    })
    this.video.srcObject = this.stream
    await this.video.play()
    if (!this.hands) {
      await unduh(progress)
      if (!window.Hands) await skrip(FOLDER + "hands.js")
      const h = new window.Hands({ locateFile: (f) => FOLDER + f })
      h.setOptions({
        maxNumHands: 2,
        modelComplexity: 0,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })
      h.onResults((r) => this.terima(r))
      await h.send({ image: this.video })
      this.hands = h
    }
    progress(1)
    this.siap = true
    this.putar()
  }
  async putar() {
    let akhir = -1
    while (this.siap) {
      const v = this.video
      if (v.currentTime !== akhir && v.readyState >= 2 && !document.hidden) {
        akhir = v.currentTime
        try {
          await this.hands.send({ image: v })
        } catch (e) {
          console.warn(e)
        }
      }
      await new Promise(requestAnimationFrame)
    }
  }
  terima(r) {
    const asp = (this.video.videoWidth || 4) / (this.video.videoHeight || 3)
    this.tangan = buangKembar(
      (r.multiHandLandmarks || []).map((lm, i) => {
        const w = r.multiHandWorldLandmarks[i]
        // cermin: gerak kanan pemain tampil di kanan layar
        const p2 = lm.map((q) => ({ x: (1 - q.x) * asp, y: q.y }))
        const p3 = w.map((q) => new THREE.Vector3(-q.x, -q.y, q.z))
        return bacaTangan(p2, p3, asp)
      }),
    )
    this.onhasil?.(this.tangan, performance.now() / 1000)
  }
  berhenti() {
    this.siap = false
    this.stream?.getTracks().forEach((t) => t.stop())
  }
}

export function bacaTangan(p2, p3, asp) {
  const d2 = (a, b) => Math.hypot(p2[a].x - p2[b].x, p2[a].y - p2[b].y)
  const lurus = [8, 12, 16, 20].map((t) => p3[t].distanceTo(p3[0]) / p3[t - 3].distanceTo(p3[0]))
  const buka = lurus.map((v) => v > 1.45)
  const n = buka.filter(Boolean).length
  let pose = "lain"
  if (n >= 4 || (n === 3 && !buka[3])) pose = "buka"
  else if (n === 0 || (n === 1 && !buka[0] && lurus[0] < 1.3)) pose = "kepal"
  else if (buka[0] && n <= 2 && !buka[2]) pose = "tunjuk"
  const cx = (p2[0].x + p2[5].x + p2[17].x) / 3,
    cy = (p2[0].y + p2[5].y + p2[17].y) / 3
  // lebar dan panjang telapak: yang terbesar tahan terhadap tangan miring
  const besar = Math.max(d2(0, 9), d2(5, 17) * 1.35, d2(0, 5))
  const lebar = d2(5, 17) / (d2(0, 9) || 1) // kecil kalau telapak miring, seperti saat dirapatkan
  return {
    p2,
    p3,
    pose,
    nBuka: n,
    lebar,
    besar,
    x: cx / asp,
    y: cy,
    ujung: { x: p2[8].x, y: p2[8].y },
    cx,
    cy,
  }
}

// Satu tangan yang sama kadang terdeteksi dua kali; yang menumpuk dan sama-sama menghadap kamera dibuang satu.
function buangKembar(ts) {
  if (ts.length < 2) return ts
  const [a, b] = ts,
    s = Math.max(a.besar, b.besar)
  return Math.hypot(a.cx - b.cx, a.cy - b.cy) < s * 0.4 && Math.min(a.lebar, b.lebar) > 0.5
    ? [a]
    : ts
}

// Mengubah urutan pose menjadi jurus. Tiap tangan punya jejak sendiri, jadi keduanya bisa menembak bergantian,
// atau satu menangkis selagi yang lain menembak.
export class PembacaJurus {
  constructor() {
    this.jejak = []
    this.putaran = []
    this.jedaAngin = 0
    this.anginU = 0
    this.kunciIsi = null
    this.dekatan = [] // jarak kedua tangan belakangan ini, untuk mengenali gerakan merapat
    this.aksi = []
    this.tameng = false
    this.tenaga = false
    this.tLalu = 0
  }
  tembak(j, h, t) {
    const r = j.riw[0] || { hx: h.x, hy: h.y } // bidikan diambil dari awal dorongan, sebelum tangan bergeser
    this.aksi.push({ jurus: "geni", x: r.hx, y: r.hy, kini: h.x })
    j.jeda = t + 0.32
    j.riw = []
    j.lamaKepal = 0
  }
  cariJejak(ts, t) {
    this.jejak = this.jejak.filter((j) => t - j.t < 0.6)
    const sisa = new Set(this.jejak),
      pas = ts.map(() => null),
      calon = []
    ts.forEach((h, i) =>
      this.jejak.forEach((j) => {
        const d = Math.hypot(j.x - h.cx, j.y - h.cy)
        if (d < h.besar * 1.6) calon.push([d, i, j])
      }),
    )
    calon
      .sort((a, b) => a[0] - b[0])
      .forEach(([, i, j]) => {
        if (!pas[i] && sisa.has(j)) {
          pas[i] = j
          sisa.delete(j)
        }
      })
    return ts.map((h, i) => {
      let j = pas[i]
      if (!j) this.jejak.push((j = { riw: [], jeda: 0, kepalN: 0, tKepal: -9, lamaKepal: 0 }))
      j.x = h.cx
      j.y = h.cy
      j.t = t
      return j
    })
  }
  // Tenaga: dua telapak merapat. Menjelang menempel, MediaPipe sering kehilangan satu tangan (atau keduanya) dan salah
  // membaca pose. Jadi gerakan merapatnya ikut dikenali, dan kuncian baru lepas kalau tandanya bertahan sebentar.
  bacaRapat(ts, js, t, dt) {
    const kepal = js.some((j) => j.kepalN >= 2)
    this.dekatan = this.dekatan.filter((d) => t - d.t < 0.8)
    let kini = null
    if (ts.length === 2) {
      const [a, b] = ts,
        s = (a.besar + b.besar) / 2
      kini = {
        t,
        s,
        x: (a.cx + b.cx) / 2,
        y: (a.cy + b.cy) / 2,
        r: Math.hypot(a.cx - b.cx, a.cy - b.cy) / s,
      }
      this.dekatan.push(kini)
    }
    const k = this.kunciIsi
    if (!k) {
      if (kepal) return false
      if (kini) {
        const miring = Math.min(ts[0].lebar, ts[1].lebar) < 0.68
        if ((kini.r < 1.2 && miring) || kini.r < 0.7) this.kunciIsi = { ...kini, lepas: 0 }
      } else {
        // satu tangan hilang tepat setelah keduanya saling mendekat: berarti tertutup tangan satunya
        const d = this.dekatan.at(-1),
          jauh = Math.max(0, ...this.dekatan.map((q) => q.r)),
          h = ts[0],
          // komputer lambat: perkirakan jarak sekarang dari laju merapatnya
          e = this.dekatan.at(-2),
          laju = e ? Math.max(0, (e.r - d.r) / (d.t - e.t || 1)) : 0,
          duga = d ? d.r - laju * Math.min(t - d.t, 0.2) : 9
        if (
          d &&
          d.r < 2.6 &&
          t - d.t < 0.45 &&
          duga < (h ? 1.9 : 1.5) &&
          jauh - d.r > 0.25 &&
          (!h || (h.lebar < 0.72 && Math.hypot(h.cx - d.x, h.cy - d.y) < d.s * 1.1))
        )
          this.kunciIsi = { ...d, t, lepas: 0 }
      }
      return !!this.kunciIsi
    }
    let lepas = false
    if (kini) {
      lepas = kini.r > 1.5
      if (!lepas) Object.assign(k, kini)
    } else if (ts.length) {
      const h = ts[0]
      // satu telapak menghadap kamera atau menunjuk: sudah siap memakai jurus lain
      lepas = h.lebar > 0.7 || (h.pose === "tunjuk" && h.lebar > 0.5)
      if (Math.hypot(h.cx - k.x, h.cy - k.y) < k.s * 1.3) k.t = t
    }
    // satu bacaan keliru tidak cukup untuk membatalkan
    k.lepas = lepas || kepal ? k.lepas + Math.min(dt, 0.11) : Math.max(0, k.lepas - dt * 2)
    if (k.lepas > 0.16 || t - k.t > 0.8) {
      this.kunciIsi = null
      this.dekatan = []
    }
    return !!this.kunciIsi
  }
  baca(ts, t) {
    const dt = Math.min(0.4, t - this.tLalu),
      lambat = dt > 0.12
    this.tLalu = t // komputer lambat: cukup dua bacaan
    const js = this.cariJejak(ts, t)
    // Tameng: salah satu tangan mengepal, minimal dua bacaan berturut-turut
    ts.forEach((h, i) => {
      js[i].kepalN =
        h.pose === "kepal" ? Math.min(3, js[i].kepalN + 1) : Math.max(0, js[i].kepalN - 1)
    })
    this.jejak.forEach((j) => {
      if (j.t !== t) j.kepalN = Math.max(0, j.kepalN - 1)
    })
    this.tenaga = this.bacaRapat(ts, js, t, dt)
    // Bola Geni, dibaca per tangan
    ts.forEach((h, i) => {
      const j = js[i]
      j.riw = j.riw.filter((r) => t - r.t < (lambat ? 0.95 : 0.55))
      if (this.tenaga) j.riw = []
      else if (h.pose === "buka" || (h.pose === "lain" && h.nBuka >= 2)) {
        // cara 1: telapak maju ke kamera. Jari boleh terlihat pendek atau sempat tidak terbaca sebentar.
        const l = j.riw.at(-1),
          s = l && !lambat ? l.s * 0.35 + h.besar * 0.65 : h.besar
        j.riw.push({ t, s, hx: h.x, hy: h.y })
        // abaikan getaran: pembandingnya bacaan awal, dan dua bacaan terakhir harus sama-sama membesar
        const urut = j.riw.map((r) => r.s).sort((a, b) => a - b),
          min = urut[Math.floor((urut.length - 1) * 0.25)],
          kini = lambat || !l ? s : Math.min(s, l.s)
        if (j.riw.length >= (lambat ? 2 : 4) && kini / min > (lambat ? 1.15 : 1.12) && t > j.jeda)
          this.tembak(j, h, t)
        // cara 2: buka kepalan
        else if (
          h.pose === "buka" &&
          j.lamaKepal > 0.12 &&
          t - j.tKepal < (lambat ? 0.8 : 0.45) &&
          t > j.jeda
        ) {
          j.kepalN = 0
          this.tembak(j, h, t)
        }
      }
      if (h.pose === "kepal") {
        j.tKepal = t
        j.lamaKepal += dt
      } else if (t - j.tKepal > 0.45) j.lamaKepal = 0
    })
    this.tameng = !this.tenaga && this.jejak.some((j) => j.kepalN >= 2)
    // Angin: telunjuk melingkar
    const tj = !this.tenaga && ts.find((h) => h.pose === "tunjuk")
    this.anginU = Math.max(0, this.anginU - dt * 3)
    if (tj) {
      this.putaran.push({ x: tj.ujung.x, y: tj.ujung.y, t, s: tj.besar })
      this.putaran = this.putaran.filter((q) => t - q.t < 1.7)
      const q = this.putaran
      if (q.length > 5 && t > this.jedaAngin) {
        const mx = q.reduce((a, b) => a + b.x, 0) / q.length,
          my = q.reduce((a, b) => a + b.y, 0) / q.length
        let sudut = 0,
          r = 0
        for (let i = 1; i < q.length; i++) {
          let d =
            Math.atan2(q[i].y - my, q[i].x - mx) - Math.atan2(q[i - 1].y - my, q[i - 1].x - mx)
          if (d > Math.PI) d -= 2 * Math.PI
          if (d < -Math.PI) d += 2 * Math.PI
          sudut += d
          r += Math.hypot(q[i].x - mx, q[i].y - my)
        }
        // harus melingkar, bukan garis bolak-balik: bandingkan sebaran sisi pendek dan panjangnya
        let xx = 0,
          yy = 0,
          xy = 0
        for (const k of q) {
          const u = k.x - mx,
            v = k.y - my
          xx += u * u
          yy += v * v
          xy += u * v
        }
        const tg = (xx + yy) / 2,
          sl = Math.hypot((xx - yy) / 2, xy),
          bulat = Math.sqrt(Math.max(0, tg - sl) / (tg + sl || 1))
        const cukup = r / q.length > tj.besar * 0.11 && bulat > 0.42
        if (cukup) this.anginU = Math.max(this.anginU, Math.min(1, Math.abs(sudut) / 4.9))
        if (Math.abs(sudut) > 4.9 && cukup) {
          this.aksi.push({ jurus: "angin", x: tj.x, y: tj.y })
          this.jedaAngin = t + 1.6
          this.putaran = []
        }
      }
    } else if (this.putaran.length && t - this.putaran.at(-1).t > 0.3) this.putaran = []
  }
}

// Titik tangan buatan untuk mode mouse, layar judul, dan latihan.
const PANGKAL = [
  [0, 0],
  [-0.024, 0.026],
  [-0.026, 0.086],
  [-0.004, 0.092],
  [0.017, 0.086],
  [0.036, 0.074],
]
const RUAS = [
  [0.034, 0.03, 0.026],
  [0.042, 0.026, 0.022],
  [0.046, 0.03, 0.023],
  [0.042, 0.028, 0.022],
  [0.034, 0.021, 0.02],
]
const KEMBANG = [-0.75, -0.2, -0.03, 0.13, 0.32]
export function poseTangan(lipat, sisi = 1, kembang = 1) {
  const p = [new THREE.Vector3(0, 0, 0)]
  for (let f = 0; f < 5; f++) {
    const [bx, by] = PANGKAL[f + 1]
    let x = bx,
      y = by,
      z = 0
    p.push(new THREE.Vector3(x * sisi, y, z))
    const a = KEMBANG[f] * (f ? kembang : 1),
      k = lipat[f]
    let b = 0
    for (let j = 0; j < 3; j++) {
      b += k * (f === 0 ? 0.75 : j === 0 ? 1.35 : 1.6)
      const L = RUAS[f][j],
        m = Math.cos(b) * L
      if (f === 0) {
        x += Math.sin(a + k * 0.9) * m * 0.9
        y += Math.cos(a) * L * 0.85
        z -= Math.sin(b) * L
      } else {
        x += Math.sin(a) * m
        y += Math.cos(a) * m
        z -= Math.sin(b) * L
      }
      p.push(new THREE.Vector3(x * sisi, y, z))
    }
  }
  return p
}
export const LIPAT = {
  buka: [0.05, 0.03, 0.02, 0.03, 0.05],
  santai: [0.25, 0.28, 0.32, 0.38, 0.42],
  kepal: [0.9, 1, 1, 1, 1],
  tunjuk: [0.85, 0.03, 1, 1, 1],
  rapat: [0, 0, 0, 0, 0],
}

// Tangan 3D: ruas-ruas berujung bulat bergaris tinta.
const RANTAI = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [0, 9, 10, 11, 12],
  [0, 13, 14, 15, 16],
  [0, 17, 18, 19, 20],
]
const TEBAL = [0.0135, 0.0118, 0.0122, 0.0114, 0.0098]
export class Tangan3D {
  constructor() {
    this.g = new THREE.Group()
    this.ruas = []
    const kulit = cat(C.kulit),
      kuku = cat(0xe3b48c),
      emas = cat(C.emas)
    const kap = new THREE.CapsuleGeometry(1, 1, 5, 12)
    this.kap = kap
    const buat = (a, b, r, rr = r) => {
      const m = bentuk(new THREE.CylinderGeometry(rr, r, 1, 14, 1), kulit, { ink: 0 })
      this.ruas.push({ m, a, b })
      this.g.add(m)
      return m
    }
    this.sendi = []
    const bulat = (i, r) => {
      const m = bentuk(bola(r, 1, 1, 1, 16), kulit, { ink: 0.011 })
      this.sendi.push({ m, i })
      this.g.add(m)
    }
    const inkRuas = (a, b, r, rr) => {
      const m = bentuk(new THREE.CylinderGeometry(rr, r, 1, 14, 1), kulit, { ink: 0.011 })
      this.ruas.push({ m, a, b })
      this.g.add(m)
    }
    RANTAI.forEach((c, f) => {
      const r = TEBAL[f]
      if (f === 0) inkRuas(1, 2, r * 1.35, r * 1.15)
      for (let j = f === 0 ? 2 : 1; j < 4; j++)
        inkRuas(c[j], c[j + 1], r * (1.12 - (j - 1) * 0.1), r * (1.02 - (j - 1) * 0.1))
      for (let j = f === 0 ? 2 : 1; j < 5; j++) bulat(c[j], r * (1.12 - (j - 1) * 0.1))
    })
    // telapak: satu badan yang dibentuk ulang tiap bingkai
    this.telapak = new THREE.Mesh(new THREE.BufferGeometry(), kulit)
    this.telapakTinta = bentuk(bola(1, 1, 1, 1, 20), kulit, { ink: 0.011 })
    this.tumit = bentuk(bola(1, 1, 1, 1, 20), kulit, { ink: 0.011 })
    this.g.add(this.telapakTinta, this.tumit)
    for (const [a, b, r] of [
      [0, 5, 0.0165],
      [0, 9, 0.0175],
      [0, 13, 0.0165],
      [0, 17, 0.0155],
      [0, 2, 0.0155],
    ]) {
      inkRuas(a, b, r * 1.12, r * 0.86)
    }
    for (const [a, b, r] of [
      [5, 9, 0.0115],
      [9, 13, 0.0115],
      [13, 17, 0.0105],
    ])
      buat(a, b, r)
    this.kuku = [4, 8, 12, 16, 20].map((i) => {
      const m = bentuk(bola(0.0075, 0.85, 1.25, 0.4, 12), kuku, { ink: 0 })
      this.g.add(m)
      return { m, i }
    })
    this.lengan = bentuk(new THREE.CylinderGeometry(0.026, 0.036, 0.2, 18), kulit, { ink: 0.011 })
    this.lengan.geometry.translate(0, -0.1, 0)
    this.lengan.children[0].geometry = this.lengan.geometry
    this.gelang = new THREE.Group()
    for (const [y, r, m] of [
      [-0.036, 0.0052, emas],
      [-0.05, 0.0066, cat(C.merah)],
      [-0.064, 0.0052, emas],
    ]) {
      const t = bentuk(new THREE.TorusGeometry(0.0305, r, 10, 28), m, { ink: 0.008 })
      t.rotation.x = Math.PI / 2
      t.position.y = y
      this.gelang.add(t)
    }
    this.lengan.add(this.gelang)
    this.g.add(this.lengan)
    this.p = poseTangan(LIPAT.santai)
    this.pasang()
  }
  // Mendekati titik sasaran dengan halus
  dekati(p3, k) {
    for (let i = 0; i < 21; i++) this.p[i].lerp(p3[i], k)
    this.pasang()
  }
  pasang() {
    const p = this.p,
      u = new THREE.Vector3(0, 1, 0),
      d = new THREE.Vector3(),
      q = new THREE.Quaternion()
    for (const s of this.ruas) {
      d.subVectors(p[s.b], p[s.a])
      const L = d.length() || 1e-4
      s.m.position.addVectors(p[s.a], p[s.b]).multiplyScalar(0.5)
      s.m.quaternion.setFromUnitVectors(u, d.divideScalar(L))
      s.m.scale.set(1, L, 1)
    }
    for (const s of this.sendi) s.m.position.copy(p[s.i])
    const X = new THREE.Vector3().subVectors(p[17], p[5]).normalize()
    const Y = new THREE.Vector3().addVectors(p[5], p[17]).multiplyScalar(0.5).sub(p[0]).normalize()
    const Z = new THREE.Vector3().crossVectors(X, Y).normalize()
    X.crossVectors(Y, Z)
    q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z))
    const c = new THREE.Vector3()
      .addVectors(p[5], p[17])
      .multiplyScalar(0.28)
      .addScaledVector(p[0], 0.44)
    this.telapakTinta.position.copy(c)
    this.telapakTinta.quaternion.copy(q)
    this.telapakTinta.scale.set(0.035, 0.044, 0.0165)
    this.tumit.position.copy(p[0]).addScaledVector(Y, 0.012)
    this.tumit.quaternion.copy(q)
    this.tumit.scale.set(0.029, 0.024, 0.0195)
    this.lengan.position.copy(p[0]).addScaledVector(Y, 0.008)
    const turun = new THREE.Vector3()
      .copy(Y)
      .lerp(new THREE.Vector3(0, 1, -0.35), 0.45)
      .normalize()
    this.lengan.quaternion.setFromUnitVectors(u, turun)
    // kuku di punggung jari: sisi yang menjauh dari telapak (menghadap pemain)
    const depan = Z.z > 0 ? Z : Z.clone().negate()
    for (const k of this.kuku) {
      d.subVectors(p[k.i], p[k.i - 1]).normalize()
      const n = depan.clone().addScaledVector(d, -depan.dot(d)).normalize(),
        s = new THREE.Vector3().crossVectors(d, n)
      k.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(s, d, n))
      k.m.position.copy(p[k.i]).addScaledVector(n, 0.0085).addScaledVector(d, 0.001)
      k.m.visible = d.y > -0.2
    }
  }
}
export const TULANG = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
]
