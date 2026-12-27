// Empat lawan, semuanya tokoh rekaan. Digerakkan patah-patah 12 gambar per detik seperti wayang.
import { THREE, C, cat, polos, bentuk, lidah, bola, rng, kainMotif, gabung } from "./art.js"

// Wajah topeng: mata melotot, alis pahat, hidung, mulut bertaring
function wajah(o) {
  const g = new THREE.Group(),
    s = {},
    kulit = o.kulit,
    hitam = polos(0x150b08),
    gigi = cat(0xf4e6c2)
  s.mata = []
  s.nyala = cat(0xf6ead0)
  s.iris = cat(0xb52a18)
  s.nyala.userData.unik = s.iris.userData.unik = true
  for (const d of [-1, 1]) {
    const m = new THREE.Group()
    m.position.set(d * o.mx, o.my, o.mz)
    const kelopak = bentuk(
      new THREE.TorusGeometry(0.17 * o.ms, 0.045 * o.ms, 10, 28),
      o.kelopak || kulit,
      { ink: 0.014 },
    )
    const putih = bentuk(bola(0.165 * o.ms, 1, 0.95, 0.85, 22), s.nyala, { ink: 0 })
    const ir = new THREE.Mesh(bola(0.092 * o.ms, 1, 1, 0.5, 16), s.iris)
    ir.position.z = 0.115 * o.ms
    const pu = new THREE.Mesh(bola(0.05 * o.ms, 1, 1, 0.5, 14), hitam)
    pu.position.z = 0.152 * o.ms
    const kl = new THREE.Mesh(bola(0.017 * o.ms, 1, 1, 0.5, 8), polos(0xffffff))
    kl.position.set(-0.03 * o.ms, 0.035 * o.ms, 0.178 * o.ms)
    const bolaM = new THREE.Group()
    bolaM.add(ir, pu, kl)
    const tutup = bentuk(
      new THREE.SphereGeometry(0.182 * o.ms, 20, 10, 0, 6.3, 0, Math.PI * 0.5),
      o.kelopak || kulit,
      { ink: 0.01 },
    )
    tutup.rotation.x = -0.35
    tutup.visible = false
    tutup.userData.hidup = true
    m.add(kelopak, putih, bolaM, tutup)
    m.rotation.y = d * 0.13
    g.add(m)
    s.mata.push({ m, bolaM, tutup })
    const al = new THREE.Group()
    al.position.set(d * o.mx, o.my + 0.17 * o.ms, o.mz + 0.06)
    al.add(
      bentuk(
        lidah(
          [
            [-d * 0.2 * o.ms, -0.07 * o.ms, 0.05],
            [-d * 0.06 * o.ms, 0.05 * o.ms, 0.09],
            [d * 0.13 * o.ms, 0.1 * o.ms, 0.04],
            [d * 0.29 * o.ms, 0.23 * o.ms, -0.06],
          ],
          [0.05 * o.ms, 0.075 * o.ms, 0.055 * o.ms, 0.008],
          { seg: 14, ring: 8 },
        ),
        o.alis,
        { ink: 0.014 },
      ),
    )
    g.add(al)
    ;(s.alis ??= []).push(al)
    if (o.pipi) {
      const p = bentuk(bola(0.17, 1, 0.82, 0.7), kulit, { ink: 0 })
      p.position.set(d * (o.mx + 0.05), o.my - 0.29, o.mz - 0.05)
      g.add(p)
    }
  }
  if (o.hidung) {
    const h = bentuk(bola(0.115, 1.05, 0.85, 1), kulit, { ink: 0.013 })
    h.position.set(0, o.my - 0.17, o.mz + 0.17)
    g.add(h)
    for (const d of [-1, 1]) {
      const c = bentuk(bola(0.075, 1.05, 0.85, 0.95), kulit, { ink: 0.013 })
      c.position.set(d * 0.115, o.my - 0.2, o.mz + 0.11)
      g.add(c)
      const l = new THREE.Mesh(bola(0.028, 1.1, 0.7, 0.5, 10), hitam)
      l.position.set(d * 0.08, o.my - 0.235, o.mz + 0.195)
      g.add(l)
    }
  }
  // mulut
  const mu = new THREE.Group()
  mu.position.set(0, o.ly, o.lz)
  const L = o.ll
  const dalam = bentuk(bola(1, L, 0.15, 0.09, 24), cat(C.marun), { ink: 0 })
  dalam.userData.hidup = true
  mu.add(dalam)
  const atas = [],
    bawah = []
  for (let i = 0; i <= 8; i++) {
    const u = (i / 8) * 2 - 1
    atas.push([u * L, 0.07 + u * u * 0.11, 0.085 - u * u * 0.12])
    bawah.push([u * L, -0.13 + u * u * 0.31, 0.08 - u * u * 0.115])
  }
  const bibir = o.bibir || cat(C.merah)
  mu.add(
    bentuk(lidah(atas, [0.022, 0.05, 0.058, 0.05, 0.022], { seg: 22, ring: 8 }), bibir, {
      ink: 0.013,
    }),
  )
  const rahang = new THREE.Group()
  rahang.add(
    bentuk(lidah(bawah, [0.022, 0.05, 0.06, 0.05, 0.022], { seg: 22, ring: 8 }), bibir, {
      ink: 0.013,
    }),
  )
  mu.add(rahang)
  for (let i = -3; i <= 3; i++) {
    const u = i / 4.1
    const t = bentuk(new THREE.BoxGeometry(L * 0.2, 0.075, 0.05, 1, 1, 1), gigi, { ink: 0.008 })
    t.position.set(u * L, 0.015 + u * u * 0.09, 0.075 - u * u * 0.09)
    t.rotation.z = u * 0.24
    mu.add(t)
  }
  for (const d of [-1, 1]) {
    mu.add(
      bentuk(
        lidah(
          [
            [d * L * 0.66, 0.08, 0.06],
            [d * L * 0.7, -0.05, 0.13],
            [d * L * 0.76, -0.19 * o.taring, 0.12],
          ],
          [0.045, 0.036, 0.003],
          { seg: 9, ring: 8 },
        ),
        gigi,
        { ink: 0.011 },
      ),
    )
    rahang.add(
      bentuk(
        lidah(
          [
            [d * L * 0.46, -0.1, 0.07],
            [d * L * 0.48, 0.02, 0.12],
            [d * L * 0.43, 0.13 * o.taring, 0.12],
          ],
          [0.036, 0.03, 0.003],
          { seg: 9, ring: 8 },
        ),
        gigi,
        { ink: 0.011 },
      ),
    )
  }
  g.add(mu)
  s.rahang = rahang
  s.dalam = dalam
  g.userData = s
  return g
}

class Lawan {
  constructor() {
    this.g = new THREE.Group()
    this.isi = new THREE.Group()
    this.g.add(this.isi)
    this.marah = 0
    this.lemah = 0
    this.tenang = 0
    this.kena = 0
    this.tinggi = 1.6
    this.r = 0.95
  }
  padatkan() {
    const l = []
    this.g.traverse((o) => {
      if (o.isGroup) l.push(o)
    })
    l.forEach((o) => gabung(o, false))
    return this
  }
  muka(t) {
    const s = this.w?.userData
    if (!s) return
    const m = this.marah,
      kedip = !m && !this.lemah && Math.sin(t * 1.3) > 0.985
    s.mata.forEach((e, i) => {
      const pusing = this.lemah > 0 ? 1 : 0
      e.bolaM.rotation.set(
        pusing * Math.sin(t * 7 + i) * 0.45 + 0.05,
        pusing * Math.cos(t * 7 + i) * 0.45 + (1 - pusing) * Math.sin(t * 0.9) * 0.14,
        0,
      )
      e.m.scale.setScalar(1 + m * 0.24)
      e.tutup.visible = this.tenang > 0.4 || kedip || pusing > 0
      e.tutup.rotation.x = this.tenang > 0.4 || kedip ? 0.75 : -0.2
    })
    s.iris.emissive.setRGB(m * 1.6, m * 0.55, 0)
    s.nyala.emissive.setRGB(m * 0.9, m * 0.35, 0)
    s.alis.forEach((a, i) => {
      a.rotation.z = (i ? 1 : -1) * (m * 0.28 - this.lemah * 0.4 - this.tenang * 0.45)
      a.position.y = a.userData.y ??= a.position.y
    })
    s.rahang.position.y = -0.12 * m - 0.05 * this.lemah - Math.max(0, Math.sin(t * 2)) * 0.02
    s.dalam.scale.set(1, 1 + m * 0.9, 1)
    s.dalam.position.y = -0.05 * m
  }
}

// Malam 1: api terbang berwajah topeng
export class Geni extends Lawan {
  constructor() {
    super()
    this.nama = "Leyak Geni"
    this.tinggi = 2.15
    this.r = 1.05
    const r = rng(3),
      k = cat(0xdb7a27)
    const kep = bentuk(bola(0.78, 1, 1.02, 0.86, 36), k, { ink: 0.03 })
    this.isi.add(kep)
    this.w = wajah({
      kulit: k,
      kelopak: cat(0xc25d1e),
      alis: cat(C.merah),
      mx: 0.29,
      my: 0.13,
      mz: 0.56,
      ms: 1.12,
      hidung: 1,
      pipi: 1,
      ly: -0.31,
      lz: 0.6,
      ll: 0.41,
      taring: 1.25,
    })
    this.isi.add(this.w)
    // hiasan dahi berukir
    const emas = cat(C.emas),
      hias = new THREE.Group()
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.225,
        h = 0.17 + (4 - Math.abs(i)) * 0.045,
        x = Math.sin(a) * 0.76,
        z = Math.cos(a) * 0.62
      const d = bentuk(
        lidah(
          [
            [x, 0.47, z],
            [x * 1.06, 0.47 + h * 0.55, z * 1.05],
            [x * 1.12, 0.47 + h * 1.25, z * 0.97],
          ],
          [0.07, 0.085, 0.006],
          { seg: 9, ring: 8 },
        ),
        emas,
        { ink: 0.013 },
      )
      hias.add(d)
      const m = bentuk(bola(0.034, 1, 1, 1, 10), cat(i % 2 ? C.merah : 0x2f6a5c), { ink: 0.008 })
      m.position.set(x * 1.09, 0.5, z * 1.13)
      hias.add(m)
    }
    const pita = []
    for (let i = -8; i <= 8; i++) {
      const a = i * 0.15
      pita.push([Math.sin(a) * 0.79, 0.43 - Math.abs(i) * 0.006, Math.cos(a) * 0.665])
    }
    hias.add(bentuk(lidah(pita, [0.04, 0.046, 0.04], { seg: 28, ring: 8 }), emas, { ink: 0.013 }))
    this.isi.add(hias)
    for (const d of [-1, 1]) {
      const e = bentuk(new THREE.TorusGeometry(0.13, 0.05, 10, 24), emas, { ink: 0.013 })
      e.position.set(d * 0.81, -0.12, 0.08)
      e.rotation.y = d * 0.9
      this.isi.add(e)
    }
    // rambut api tiga lapis
    this.api = []
    const lapis = [
      [0xe9a92e, 1.0, 15, 0.12],
      [0xd0511f, 1.42, 17, -0.12],
      [0x8f2417, 1.85, 17, -0.4],
    ]
    lapis.forEach(([w, P, n, z], j) => {
      const m = cat(w, { emissive: w, emissiveIntensity: 0.32 })
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 4.75 + (r() - 0.5) * 0.12,
          L = P * (0.62 + Math.cos(a * 0.62) * 0.42) * (0.86 + r() * 0.3),
          b = (r() < 0.5 ? -1 : 1) * 0.2,
          rr = 0.2 - j * 0.012
        const p = new THREE.Group()
        p.position.set(Math.sin(a) * 0.58, Math.cos(a) * 0.6, z)
        p.rotation.z = -a
        p.add(
          bentuk(
            lidah(
              [
                [0, -0.12, 0],
                [b * 0.6, L * 0.3, -0.05],
                [-b * 0.9, L * 0.62, -0.14],
                [b * 1.1, L, -0.26],
              ],
              [rr * 0.8, rr, rr * 0.62, 0.006],
              { seg: 13, ring: 8, flat: 0.62 },
            ),
            m,
            { ink: 0.024 },
          ),
        )
        this.isi.add(p)
        this.api.push({ p, a, o: r() * 6 })
      }
    })
    // lidah menjulur berujung api
    this.lidah = new THREE.Group()
    this.lidah.position.set(0, -0.36, 0.64)
    this.lidah.add(
      bentuk(
        lidah(
          [
            [0, 0, -0.04],
            [0, -0.07, 0.17],
            [0.03, -0.38, 0.2],
            [-0.06, -0.72, 0.12],
            [0.06, -0.98, 0.2],
          ],
          [0.1, 0.115, 0.105, 0.08, 0.008],
          { seg: 18, ring: 10, flat: 0.45, up: [0, 0, 1] },
        ),
        cat(0xb52a1c),
        { ink: 0.017 },
      ),
    )
    this.isi.add(this.lidah)
  }
  gerak(t) {
    this.muka(t)
    const q = 1 - this.tenang
    this.g.position.y = this.tinggi + Math.sin(t * 1.7) * 0.14 * q - this.lemah * 0.55
    this.isi.rotation.set(
      this.lemah * 0.28 + this.marah * -0.2,
      Math.sin(t * 0.8) * 0.16,
      this.lemah * Math.sin(t * 5) * 0.13,
    )
    this.isi.scale.setScalar(1 + this.marah * 0.16)
    this.api.forEach(({ p, a, o }) => {
      p.rotation.z = -a + Math.sin(t * 6 + o) * 0.15
      p.scale.set(
        1,
        (1 + Math.sin(t * 8 + o * 2) * 0.13) *
          (1 + this.marah * 0.4 - this.lemah * 0.42 - this.tenang * 0.75),
        1,
      )
    })
    this.lidah.rotation.set(this.marah * -0.5, 0, Math.sin(t * 3) * 0.16)
  }
}

const kaki = (pts, rr, m, ink = 0.02) => bentuk(lidah(pts, rr, { seg: 14, ring: 10 }), m, { ink })

// Malam 2: kera lincah
export class Bojog extends Lawan {
  constructor() {
    super()
    this.nama = "Leyak Bojog"
    this.tinggi = 0
    this.r = 0.95
    this.loncat = 0
    const bulu = cat(0x7c7266),
      tua = cat(0x4c443d),
      muka = cat(0xd99f78),
      g = this.isi
    this.badan = new THREE.Group()
    this.badan.position.y = 0.95
    g.add(this.badan)
    const b = bentuk(bola(0.55, 0.92, 1.12, 0.82, 28), bulu, { ink: 0.026 })
    this.badan.add(b)
    const pr = bentuk(bola(0.44, 0.84, 1.08, 0.6, 24), cat(0xc9b08a), { ink: 0 })
    pr.position.set(0, -0.03, 0.22)
    this.badan.add(pr)
    const kain = bentuk(
      new THREE.CylinderGeometry(0.47, 0.6, 0.42, 26, 1, true),
      cat(0xffffff, {
        map: kainMotif("#8f2417", "#e9b03c", "#f0dfb8", [6, 1]),
        side: THREE.DoubleSide,
      }),
      { ink: 0.02 },
    )
    kain.position.y = -0.46
    kain.scale.z = 0.88
    this.badan.add(kain)
    const sb = bentuk(new THREE.TorusGeometry(0.48, 0.05, 8, 28), cat(C.emas), { ink: 0.013 })
    sb.rotation.x = Math.PI / 2
    sb.position.y = -0.25
    sb.scale.y = 0.88
    this.badan.add(sb)
    this.kepala = new THREE.Group()
    this.kepala.position.set(0, 0.92, 0.14)
    this.badan.add(this.kepala)
    this.kepala.add(bentuk(bola(0.52, 1.04, 0.98, 0.9, 30), bulu, { ink: 0.026 }))
    for (const d of [-1, 1]) {
      const m = bentuk(bola(0.29, 0.92, 1.08, 0.55, 22), muka, { ink: 0 })
      m.position.set(d * 0.18, 0.08, 0.33)
      this.kepala.add(m)
      const e = bentuk(bola(0.21, 0.9, 1.1, 0.42, 20), bulu, { ink: 0.02 })
      e.position.set(d * 0.58, 0.07, -0.02)
      e.rotation.y = d * 0.45
      this.kepala.add(e)
      const ed = bentuk(bola(0.135, 0.9, 1.1, 0.42, 16), muka, { ink: 0 })
      ed.position.set(d * 0.6, 0.06, 0.06)
      ed.rotation.y = d * 0.45
      this.kepala.add(ed)
      const j = kaki(
        [
          [d * 0.4, -0.16, 0.12],
          [d * 0.6, -0.3, 0.1],
          [d * 0.72, -0.24, 0.02],
        ],
        [0.12, 0.08, 0.004],
        bulu,
      )
      this.kepala.add(j)
      const j2 = kaki(
        [
          [d * 0.34, -0.28, 0.12],
          [d * 0.48, -0.46, 0.12],
          [d * 0.6, -0.47, 0.04],
        ],
        [0.12, 0.08, 0.004],
        bulu,
      )
      this.kepala.add(j2)
    }
    const mo = bentuk(bola(0.34, 1.08, 0.7, 0.62, 24), muka, { ink: 0.016 })
    mo.position.set(0, -0.2, 0.36)
    this.kepala.add(mo)
    this.w = wajah({
      kulit: muka,
      alis: tua,
      mx: 0.185,
      my: 0.13,
      mz: 0.44,
      ms: 0.86,
      ly: -0.22,
      lz: 0.53,
      ll: 0.29,
      taring: 1.35,
      bibir: cat(0x8c4a35),
    })
    this.kepala.add(this.w)
    for (const d of [-1, 1]) {
      const l = new THREE.Mesh(bola(0.026, 0.8, 1.2, 0.5, 8), polos(0x2a120c))
      l.position.set(d * 0.05, -0.04, 0.575)
      this.kepala.add(l)
    }
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.2
      this.kepala.add(
        kaki(
          [
            [Math.sin(a) * 0.28, 0.42, -0.02],
            [Math.sin(a) * 0.42, 0.66, 0],
            [Math.sin(a) * 0.4 + 0.07, 0.86 - Math.abs(i - 3) * 0.05, -0.1],
          ],
          [0.1, 0.075, 0.004],
          i % 2 ? bulu : tua,
          0.016,
        ),
      )
    }
    this.lengan = [-1, 1].map((d) => {
      const a = new THREE.Group()
      a.position.set(d * 0.46, 0.34, 0.04)
      a.add(
        kaki(
          [
            [0, 0, 0],
            [d * 0.3, -0.24, 0.08],
            [d * 0.35, -0.62, 0.22],
            [d * 0.28, -0.92, 0.36],
          ],
          [0.17, 0.155, 0.12, 0.1],
          bulu,
        ),
      )
      const h = bentuk(bola(0.15, 0.9, 0.8, 1, 18), tua, { ink: 0.018 })
      h.position.set(d * 0.28, -0.97, 0.4)
      a.add(h)
      for (let i = 0; i < 4; i++)
        a.add(
          kaki(
            [
              [d * 0.28 + (i - 1.5) * 0.065, -0.98, 0.5],
              [d * 0.28 + (i - 1.5) * 0.085, -1.03, 0.61],
              [d * 0.28 + (i - 1.5) * 0.085, -1.12, 0.63],
            ],
            [0.038, 0.034, 0.02],
            tua,
            0.011,
          ),
        )
      this.badan.add(a)
      return a
    })
    this.kaki = [-1, 1].map((d) => {
      const a = new THREE.Group()
      a.position.set(d * 0.3, -0.42, 0.05)
      a.add(
        kaki(
          [
            [0, 0, 0],
            [d * 0.26, -0.02, 0.3],
            [d * 0.2, -0.38, 0.12],
            [d * 0.18, -0.47, 0.2],
          ],
          [0.22, 0.2, 0.12, 0.11],
          bulu,
        ),
      )
      const f = bentuk(bola(0.16, 0.85, 0.46, 1.5, 18), tua, { ink: 0.018 })
      f.position.set(d * 0.2, -0.48, 0.32)
      a.add(f)
      this.badan.add(a)
      return a
    })
    this.ekor = new THREE.Group()
    this.ekor.position.set(0, -0.32, -0.36)
    this.ekor.add(
      kaki(
        [
          [0, 0, 0],
          [0.35, -0.05, -0.35],
          [0.95, 0.3, -0.42],
          [1.05, 0.95, -0.35],
          [0.7, 1.25, -0.3],
          [0.5, 1.02, -0.3],
          [0.72, 0.9, -0.3],
        ],
        [0.09, 0.085, 0.075, 0.07, 0.065, 0.055, 0.03],
        bulu,
      ),
    )
    this.badan.add(this.ekor)
  }
  gerak(t) {
    this.muka(t)
    const u = this.loncat,
      m = this.marah,
      l = this.lemah
    this.g.position.y = Math.sin(u * Math.PI) * 1.9 * (u > 0 ? 1 : 0)
    this.isi.scale.set(
      1 + m * 0.07,
      1 - m * 0.13 + (u > 0 ? 0.08 : 0) + Math.sin(t * 5) * 0.018,
      1 + m * 0.07,
    )
    this.badan.rotation.set(l * -1.15, 0, l ? 0.12 : Math.sin(t * 2.5) * 0.05)
    this.badan.position.y = 0.95 - l * 0.45
    this.kepala.rotation.set(
      m * 0.12,
      Math.sin(t * 1.9) * 0.2 * (1 - m),
      Math.sin(t * 2.3) * 0.1 + l * 0.3,
    )
    const lempar = this.lempar || 0
    this.lengan[1].rotation.set(
      -m * 2.5 + lempar * 1.6 - (u > 0 ? 1.7 : 0) - l * 1.2,
      0,
      l * 0.9 + m * 0.2,
    )
    this.lengan[0].rotation.set(-(u > 0 ? 1.9 : 0) - l * 1.1 + Math.sin(t * 3) * 0.1, 0, -l * 0.9)
    this.kaki.forEach((k, i) => {
      k.rotation.x = (u > 0 ? 0.6 : 0) + l * -0.7 + (l ? Math.sin(t * 9 + i * 3) * 0.18 : 0)
    })
    this.ekor.rotation.z = Math.sin(t * 2.7) * 0.24
  }
}

// Malam 3: babi hutan berkulit tebal
export class Celeng extends Lawan {
  constructor() {
    super()
    this.nama = "Leyak Celeng"
    this.tinggi = 0
    this.r = 1.25
    this.lari = 0
    const kulit = cat(0x5b3d31),
      tua = cat(0x2e1f1b),
      muda = cat(0x9c6a55),
      gigi = cat(0xf0dfb8),
      g = this.isi,
      r = rng(8)
    this.badan = new THREE.Group()
    this.badan.position.y = 1.08
    g.add(this.badan)
    this.badan.add(
      bentuk(
        lidah(
          [
            [0, 0.05, 0.62],
            [0, 0.2, 0.2],
            [0, 0.12, -0.5],
            [0, 0, -1.25],
            [0, -0.05, -1.65],
          ],
          [0.62, 0.86, 0.82, 0.68, 0.2],
          { seg: 22, ring: 20 },
        ),
        kulit,
        { ink: 0.03 },
      ),
    )
    // sisik pelindung berukir di punggung
    const emas = cat(C.emas),
      plat = cat(C.merah)
    for (let j = 0; j < 4; j++)
      for (const d of [-1, 1]) {
        const p = bentuk(bola(0.36, 0.9, 1, 0.3, 18), j % 2 ? emas : plat, { ink: 0.018 })
        const a = d * 0.98
        p.position.set(Math.sin(a) * 0.8, 0.16 + Math.cos(a) * 0.8 - j * 0.03, 0.08 - j * 0.36)
        p.rotation.set(0, d * 1.2, 0)
        this.badan.add(p)
      }
    this.kepala = new THREE.Group()
    this.kepala.position.set(0, 0.02, 0.85)
    this.badan.add(this.kepala)
    this.kepala.add(bentuk(bola(0.66, 1, 0.98, 0.86, 32), kulit, { ink: 0.028 }))
    for (const d of [-1, 1]) {
      const p = bentuk(bola(0.3, 1, 0.95, 0.8, 22), kulit, { ink: 0.016 })
      p.position.set(d * 0.4, -0.24, 0.32)
      this.kepala.add(p)
      this.kepala.add(
        kaki(
          [
            [d * 0.4, 0.4, 0],
            [d * 0.62, 0.72, 0.05],
            [d * 0.92, 0.86, 0.1],
          ],
          [0.21, 0.2, 0.01],
          kulit,
        ),
      )
      this.kepala.add(
        bentuk(
          lidah(
            [
              [d * 0.45, 0.46, 0.12],
              [d * 0.62, 0.68, 0.17],
              [d * 0.82, 0.8, 0.17],
            ],
            [0.1, 0.1, 0.006],
            { seg: 9, ring: 8 },
          ),
          muda,
          { ink: 0 },
        ),
      )
      this.kepala.add(
        kaki(
          [
            [d * 0.34, -0.38, 0.72],
            [d * 0.6, -0.42, 0.86],
            [d * 0.8, -0.12, 0.86],
            [d * 0.72, 0.24, 0.78],
          ],
          [0.115, 0.115, 0.08, 0.005],
          gigi,
        ),
      )
      this.kepala.add(
        bentuk(new THREE.TorusGeometry(0.115, 0.03, 8, 20), emas, { ink: 0.009 })
          .translateX(d * 0.52)
          .translateY(-0.4)
          .translateZ(0.83)
          .rotateY(d * 1.1),
      )
    }
    const mo = bentuk(
      lidah(
        [
          [0, -0.12, 0.3],
          [0, -0.14, 0.66],
          [0, -0.1, 0.96],
        ],
        [0.46, 0.36, 0.33],
        { seg: 14, ring: 20 },
      ),
      kulit,
      { ink: 0.022 },
    )
    this.kepala.add(mo)
    const hd = bentuk(new THREE.CylinderGeometry(0.35, 0.38, 0.13, 26), muda, { ink: 0.02 })
    hd.rotation.x = Math.PI / 2 - 0.1
    hd.position.set(0, -0.1, 1.0)
    hd.scale.z = 0.82
    this.kepala.add(hd)
    for (const d of [-1, 1]) {
      const l = new THREE.Mesh(bola(0.085, 0.75, 1.15, 0.5, 14), polos(0x24100c))
      l.position.set(d * 0.13, -0.09, 1.07)
      this.kepala.add(l)
    }
    this.w = wajah({
      kulit,
      alis: tua,
      mx: 0.3,
      my: 0.2,
      mz: 0.5,
      ms: 0.98,
      ly: -0.43,
      lz: 0.76,
      ll: 0.29,
      taring: 0.8,
      bibir: tua,
    })
    this.kepala.add(this.w)
    this.suri = []
    for (let i = 0; i < 13; i++)
      for (const d of [-0.5, 0.5]) {
        const z = 0.75 - i * 0.17,
          y = 0.86 + Math.sin((i / 12) * 3) * 0.13 - i * 0.014,
          L = 0.42 + r() * 0.24,
          p = new THREE.Group()
        p.position.set(d * 0.18, y - 0.06, z)
        p.add(
          kaki(
            [
              [0, 0, 0],
              [d * 0.12, L * 0.6, -0.06],
              [d * 0.16, L, -0.24],
            ],
            [0.1, 0.075, 0.004],
            i % 2 ? tua : cat(C.marun),
            0.016,
          ),
        )
        this.badan.add(p)
        this.suri.push(p)
      }
    this.kaki = [
      [-0.42, 0.45],
      [0.42, 0.45],
      [-0.42, -1.05],
      [0.42, -1.05],
    ].map(([x, z]) => {
      const k = new THREE.Group()
      k.position.set(x, -0.3, z)
      k.add(
        kaki(
          [
            [0, 0.1, 0],
            [0, -0.3, 0.05],
            [0, -0.62, 0],
          ],
          [0.3, 0.2, 0.15],
          kulit,
        ),
      )
      for (const d of [-1, 1]) {
        const f = bentuk(bola(0.115, 0.75, 0.8, 1.15, 14), tua, { ink: 0.014 })
        f.position.set(d * 0.075, -0.69, 0.05)
        k.add(f)
      }
      this.badan.add(k)
      return k
    })
    this.ekor = kaki(
      [
        [0, 0, -1.75],
        [0.1, 0.25, -1.95],
        [-0.1, 0.4, -2],
        [0.05, 0.5, -2.1],
      ],
      [0.05, 0.045, 0.04, 0.01],
      kulit,
    )
    this.badan.add(this.ekor)
    this.isi.position.z = -0.3
  }
  gerak(t) {
    this.muka(t)
    const m = this.marah,
      l = this.lemah,
      k = this.lari
    this.badan.position.y =
      1.08 - l * 0.34 + (k ? Math.abs(Math.sin(t * 16)) * 0.16 : Math.sin(t * 2) * 0.02)
    this.badan.rotation.set(m * 0.12 - l * 0.08, 0, l * 0.16 + (l ? Math.sin(t * 4) * 0.04 : 0))
    this.kepala.rotation.set(
      m * 0.34 + k * 0.2 + (l ? 0.3 : 0),
      Math.sin(t * 1.2) * 0.13 * (1 - m),
      l * Math.sin(t * 5) * 0.2,
    )
    this.kaki.forEach((q, i) => {
      q.rotation.x = k
        ? Math.sin(t * 20 + (i % 3 ? 2.6 : 0)) * 0.85
        : i === 0 && m
          ? Math.max(0, Math.sin(t * 11)) * 0.9 - 0.3
          : l
            ? i % 2
              ? -0.7
              : 0.7
            : 0
    })
    this.suri.forEach((s, i) => {
      s.scale.y = 1 + m * 0.45 + Math.sin(t * 6 + i) * 0.05
    })
  }
}

// Malam 4: guru tua berambut panjang yang berganti wujud
export class Guru extends Lawan {
  constructor() {
    super()
    this.nama = "Guru Pengiwa"
    this.tinggi = 0
    this.r = 0.95
    const kulit = cat(0x8e9a78),
      rambut = cat(0xd9d0bb),
      rambut2 = cat(0xa79f90),
      emas = cat(C.emas),
      g = this.isi,
      r = rng(5)
    const prof = [
      [0.001, 0],
      [0.82, 0],
      [0.74, 0.16],
      [0.56, 0.75],
      [0.44, 1.2],
      [0.47, 1.5],
      [0.4, 1.78],
      [0.16, 1.92],
      [0.001, 1.94],
    ].map((p) => new THREE.Vector2(...p))
    this.badan = new THREE.Group()
    g.add(this.badan)
    this.badan.add(
      bentuk(
        new THREE.LatheGeometry(prof, 30),
        cat(0xffffff, { map: kainMotif("#1f2f45", "#d9982f", "#b0432a", [7, 3]) }),
        { ink: 0.028 },
      ),
    )
    const sl = bentuk(new THREE.TorusGeometry(0.47, 0.085, 10, 30), cat(C.merah), { ink: 0.016 })
    sl.rotation.x = Math.PI / 2
    sl.position.y = 1.2
    this.badan.add(sl)
    this.badan.add(
      bentuk(
        lidah(
          [
            [0.1, 1.2, 0.5],
            [0.14, 0.85, 0.6],
            [0.06, 0.45, 0.72],
            [0.14, 0.2, 0.76],
          ],
          [0.1, 0.12, 0.14, 0.12],
          { seg: 12, ring: 8, flat: 0.35, up: [0, 0, 1] },
        ),
        cat(C.merah),
        { ink: 0.014 },
      ),
    )
    for (let i = 0; i < 15; i++) {
      const a = (i / 14 - 0.5) * 2.9,
        b = bentuk(bola(0.058, 1, 1, 1, 10), i % 3 ? emas : cat(C.merah), { ink: 0.01 })
      b.position.set(Math.sin(a) * 0.4, 1.76 - Math.cos(a) * 0.34, 0.12 + Math.cos(a) * 0.33)
      this.badan.add(b)
    }
    this.kepala = new THREE.Group()
    this.kepala.position.set(0, 2.2, 0.12)
    this.badan.add(this.kepala)
    this.kepala.add(bentuk(bola(0.42, 0.95, 1.16, 0.9, 30), kulit, { ink: 0.024 }))
    this.w = wajah({
      kulit,
      kelopak: cat(0x66724f),
      alis: rambut,
      mx: 0.165,
      my: 0.08,
      mz: 0.29,
      ms: 0.76,
      hidung: 0,
      ly: -0.25,
      lz: 0.31,
      ll: 0.21,
      taring: 1.05,
    })
    this.kepala.add(this.w)
    this.kepala.add(
      kaki(
        [
          [0, 0.12, 0.35],
          [0, -0.02, 0.47],
          [0, -0.1, 0.45],
        ],
        [0.035, 0.065, 0.06],
        kulit,
        0.011,
      ),
    )
    for (let i = -1; i <= 1; i++)
      this.kepala.add(
        bentuk(
          lidah(
            [
              [-0.17, 0.27 + i * 0.045, 0.33],
              [0, 0.3 + i * 0.045, 0.385],
              [0.17, 0.27 + i * 0.045, 0.33],
            ],
            [0.004, 0.013, 0.004],
            { seg: 9, ring: 5 },
          ),
          cat(0x59654a),
          { ink: 0 },
        ),
      )
    this.helai = []
    for (let i = 0; i < 26; i++) {
      const a = (i / 25 - 0.5) * 4.7 + Math.PI,
        x = Math.sin(a),
        z = Math.cos(a),
        L = 1.45 + r() * 0.75,
        w = (r() - 0.5) * 0.2,
        h = new THREE.Group()
      h.position.set(x * 0.2, 0.36, z * 0.16)
      h.add(
        bentuk(
          lidah(
            [
              [0, 0, 0],
              [x * 0.3, 0.02, z * 0.28],
              [x * 0.42 + w, -0.6, z * 0.36],
              [x * 0.48 - w, -L * 0.72, z * 0.42],
              [x * 0.62 + w, -L, z * 0.5],
            ],
            [0.1, 0.13, 0.115, 0.085, 0.005],
            { seg: 17, ring: 7 },
          ),
          i % 3 ? rambut : rambut2,
          { ink: 0.015 },
        ),
      )
      this.kepala.add(h)
      this.helai.push([h, r() * 6])
    }
    const sg = bentuk(bola(0.2, 1, 0.8, 1, 18), rambut, { ink: 0.018 })
    sg.position.y = 0.55
    this.kepala.add(sg)
    const tk = kaki(
      [
        [-0.36, 0.5, 0.05],
        [0, 0.57, 0.1],
        [0.36, 0.64, 0.05],
      ],
      [0.02, 0.032, 0.05],
      emas,
      0.012,
    )
    this.kepala.add(tk)
    this.lengan = [-1, 1].map((d) => {
      const a = new THREE.Group()
      a.position.set(d * 0.38, 1.66, 0.08)
      a.add(
        kaki(
          [
            [0, 0, 0],
            [d * 0.3, -0.22, 0.12],
            [d * 0.36, -0.42, 0.42],
          ],
          [0.17, 0.19, 0.24],
          cat(0x2c4560),
        ),
        kaki(
          [
            [d * 0.36, -0.42, 0.4],
            [d * 0.33, -0.4, 0.62],
            [d * 0.3, -0.3, 0.8],
          ],
          [0.085, 0.07, 0.065],
          kulit,
          0.015,
        ),
      )
      for (let i = 0; i < 5; i++) {
        const s = (i - 2) * 0.055
        a.add(
          kaki(
            [
              [d * 0.3 + s * 0.6, -0.3, 0.8],
              [d * 0.3 + s * 1.7, -0.2, 0.92],
              [d * 0.3 + s * 2.2, -0.2, 1.05],
            ],
            [0.036, 0.03, 0.025],
            kulit,
            0.01,
          ),
          kaki(
            [
              [d * 0.3 + s * 2.2, -0.2, 1.04],
              [d * 0.3 + s * 2.5, -0.23, 1.17],
              [d * 0.3 + s * 2.4, -0.33, 1.27],
            ],
            [0.022, 0.018, 0.002],
            cat(0xe9b03c),
            0.008,
          ),
        )
      }
      this.badan.add(a)
      return a
    })
  }
  gerak(t) {
    this.muka(t)
    const m = this.marah,
      l = this.lemah
    this.g.position.y = 0.22 + Math.sin(t * 1.5) * 0.09 - l * 0.22
    this.badan.rotation.set(
      l * 0.26 - m * 0.08,
      Math.sin(t * 0.7) * 0.1,
      Math.sin(t * 1.1) * 0.03 + l * Math.sin(t * 4) * 0.08,
    )
    this.kepala.rotation.set(l * 0.35 - m * 0.12, Math.sin(t * 0.9) * 0.15, 0)
    this.lengan.forEach((a, i) => {
      a.rotation.x = -m * 1.05 + Math.sin(t * 1.6 + i * 2) * 0.09 + l * 0.6
      a.rotation.z = (i ? 1 : -1) * m * 0.32
    })
    this.helai.forEach(([h, o]) => {
      h.rotation.z = Math.sin(t * 2.2 + o) * 0.055 * (1 + m * 3)
      h.rotation.x = Math.sin(t * 1.8 + o) * 0.04
    })
  }
}
