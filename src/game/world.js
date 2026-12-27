// Halaman desa di malam hari: candi bentar, pohon kepuh, kamboja, lampu minyak, langit berlapis.
import { THREE, C, cat, polos, bentuk, lidah, bola, rng, kanvas, gabung } from "./art.js"

export const MALAM = [
  {
    atas: "#101d33",
    tengah: "#1c3a55",
    bawah: "#3f6470",
    bulan: 0xf0dba6,
    kabut: 0x23435a,
    cahaya: 0xbcd4e6,
    api: 0xffa64a,
    tepi: 0x5a86a6,
    letak: [-13, 17, -42],
  },
  {
    atas: "#10241f",
    tengah: "#1d463c",
    bawah: "#6d7f4b",
    bulan: 0xe9e2a0,
    kabut: 0x285245,
    cahaya: 0xcfe3b8,
    api: 0xffa64a,
    tepi: 0x6fa07a,
    letak: [14, 19, -42],
  },
  {
    atas: "#23121c",
    tengah: "#542534",
    bawah: "#a3523a",
    bulan: 0xf1c08a,
    kabut: 0x5a2b35,
    cahaya: 0xf0c3a6,
    api: 0xffb45a,
    tepi: 0xa65a5a,
    letak: [-15, 14, -42],
  },
  {
    atas: "#0b0a10",
    tengah: "#221a2c",
    bawah: "#5c2230",
    bulan: 0xc23b22,
    kabut: 0x241a28,
    cahaya: 0xd6a9a0,
    api: 0xff8a3c,
    tepi: 0x8a3038,
    letak: [0, 21, -42],
  },
]
export const FAJAR = {
  atas: "#3b6a86",
  tengah: "#dc9a5a",
  bawah: "#f3d694",
  bulan: 0xfff2cc,
  kabut: 0xd99a62,
  cahaya: 0xffe2b0,
  api: 0xffc070,
  tepi: 0xffc890,
  letak: [9, 9, -42],
}

function langitTekstur(m) {
  return kanvas(1024, 512, (g, w, h) => {
    const a = new THREE.Color(m.atas),
      b = new THREE.Color(m.tengah),
      c = new THREE.Color(m.bawah),
      t = new THREE.Color(),
      r = rng(7)
    g.fillStyle = m.atas
    g.fillRect(0, 0, w, h)
    const pita = 9
    for (let i = 0; i < pita; i++) {
      const f = i / (pita - 1)
      f < 0.6 ? t.lerpColors(a, b, f / 0.6) : t.lerpColors(b, c, (f - 0.6) / 0.4)
      g.fillStyle = "#" + t.getHexString()
      const y = 40 + f * 205
      g.beginPath()
      g.moveTo(0, h)
      for (let x = 0; x <= w; x += 8)
        g.lineTo(
          x,
          y +
            Math.sin((x / w) * Math.PI * 2 * (3 + (i % 3)) + i * 2) * 7 +
            Math.sin((x / w) * Math.PI * 2 * 11 + i) * 2.5,
        )
      g.lineTo(w, h)
      g.fill()
    }
    // bintang: titik kuas kecil bersilang
    g.fillStyle = "#e9d9ae"
    for (let i = 0; i < 170; i++) {
      const x = r() * w,
        y = r() * 175,
        s = 0.7 + r() * 1.5
      g.beginPath()
      g.moveTo(x, y - s * 2)
      g.lineTo(x + s * 0.6, y)
      g.lineTo(x, y + s * 2)
      g.lineTo(x - s * 0.6, y)
      g.fill()
    }
  })
}

function awan(r, L) {
  // Awan bergelung ala lukisan: tepi berlekuk dan ulir di dalam
  const g = new THREE.Group(),
    s = new THREE.Shape(),
    n = 5 + Math.floor(r() * 3)
  s.moveTo(-L / 2, 0)
  let x = -L / 2
  for (let i = 0; i < n; i++) {
    const w = L / n,
      h = (0.55 + Math.sin(((i + 0.5) / n) * Math.PI) * 1.25) * (0.8 + r() * 0.4) * L * 0.13
    s.bezierCurveTo(x - w * 0.35, h * 1.35, x + w * 1.3, h * 1.55, x + w, h * 0.45)
    x += w
  }
  s.bezierCurveTo(L / 2 + 0.7, -0.1, L / 2, -L * 0.07, L / 4, -L * 0.05)
  s.lineTo(-L / 3, -L * 0.05)
  s.bezierCurveTo(-L / 2, -L * 0.06, -L / 2 - 0.6, -0.1, -L / 2, 0)
  const badan = bentuk(
    new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false, curveSegments: 10 }),
    polos(0xffffff, { fog: false }),
    { ink: 0.05, cast: false },
  )
  g.add(badan)
  g.userData.badan = badan
  const garis = polos(0xffffff, { fog: false })
  g.userData.garis = garis
  for (let i = 0; i < n - 1; i++) {
    const cx = -L / 2 + ((i + 0.8) * L) / n,
      R = L * 0.045 * (0.8 + r() * 0.5),
      pts = []
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * 7.6 + 2.6,
        q = R * (1 - k / 14)
      pts.push([cx + Math.cos(a) * q, L * 0.045 + Math.sin(a) * q, 0.3])
    }
    g.add(new THREE.Mesh(lidah(pts, [0.02, 0.05, 0.035, 0.01], { seg: 26, ring: 5 }), garis))
  }
  return g
}

function gabungAwan(a) {
  const b = a.userData.badan.material,
    g = a.userData.garis
  b.userData.unik = g.userData.unik = true
  a.userData.badan = { material: b }
  const p = a.position.clone()
  gabung(a)
  a.position.copy(p)
}

function tanahTekstur() {
  return kanvas(1024, 1024, (g, w) => {
    const r = rng(21)
    g.fillStyle = "#6b4a30"
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 420; i++) {
      g.strokeStyle = ["#5a3c27", "#7b5839", "#4c3222", "#84603e"][Math.floor(r() * 4)]
      g.lineWidth = 2 + r() * 5
      g.lineCap = "round"
      const x = r() * w,
        y = r() * w,
        l = 20 + r() * 80
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 24, x + l, y + (r() - 0.5) * 10)
      g.stroke()
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = r() < 0.5 ? "#3a2519" : "#93704a"
      g.beginPath()
      g.ellipse(r() * w, r() * w, 1.5 + r() * 4, 1 + r() * 2.5, r() * 3, 0, 7)
      g.fill()
    }
  })
}

function bataTekstur() {
  return kanvas(
    512,
    512,
    (g, w) => {
      const r = rng(4)
      g.fillStyle = "#7d2d1e"
      g.fillRect(0, 0, w, w)
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 8; x++) {
          g.fillStyle = ["#b34a2f", "#a8432b", "#bd5636", "#9c3d28", "#b34a2f"][Math.floor(r() * 5)]
          g.beginPath()
          g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28, 3)
          g.fill()
        }
    },
    [1, 1],
  )
}

function kotak(w, h, d, tex) {
  const g = new THREE.BoxGeometry(w, h, d),
    uv = g.attributes.uv,
    n = g.attributes.normal
  if (tex)
    for (let i = 0; i < uv.count; i++) {
      const lebar = Math.abs(n.getX(i)) > 0.5 ? d : w,
        t = Math.abs(n.getY(i)) > 0.5 ? d : h
      uv.setXY(i, (uv.getX(i) * lebar) / 1.7, (uv.getY(i) * t) / 1.7)
    }
  return g
}

// Ukiran sudut: daun bergelung yang mencuat dari tiap undakan
function ukir(mat, s) {
  const g = new THREE.Group()
  const a = lidah(
    [
      [0, 0, 0],
      [0.16 * s, 0.05 * s, 0],
      [0.3 * s, 0.2 * s, 0],
      [0.27 * s, 0.42 * s, 0],
      [0.14 * s, 0.43 * s, 0],
      [0.15 * s, 0.31 * s, 0],
    ],
    [0.11 * s, 0.12 * s, 0.1 * s, 0.07 * s, 0.05 * s, 0.02 * s],
    { seg: 16, ring: 7 },
  )
  const b = lidah(
    [
      [0, 0.02 * s, 0],
      [0.06 * s, 0.22 * s, 0],
      [0.02 * s, 0.46 * s, 0],
      [0.09 * s, 0.62 * s, 0],
    ],
    [0.09 * s, 0.09 * s, 0.05 * s, 0.01],
    { seg: 12, ring: 7 },
  )
  g.add(bentuk(a, mat, { ink: 0.018 }), bentuk(b, mat, { ink: 0.018 }))
  return g
}

function separuhCandi(bata, paras) {
  // Sisi dalam (x=0) rata sempurna, sisi luar berundak: ciri candi bentar
  const g = new THREE.Group()
  let y = 0
  const undak = [
    [2.9, 0.5, 2.3, 1],
    [2.55, 1.5, 1.95, 0],
    [2.75, 0.24, 2.15, 1],
    [2.1, 1.25, 1.65, 0],
    [2.32, 0.22, 1.85, 1],
    [1.66, 1.0, 1.36, 0],
    [1.88, 0.2, 1.55, 1],
    [1.24, 0.82, 1.08, 0],
    [1.44, 0.18, 1.26, 1],
    [0.86, 0.68, 0.82, 0],
    [1.02, 0.16, 0.98, 1],
    [0.5, 0.56, 0.56, 0],
    [0.64, 0.13, 0.7, 1],
  ]
  for (const [w, h, d, p] of undak) {
    const m = bentuk(kotak(w, h, d, !p), p ? paras : bata, { ink: 0.035, receive: true })
    m.position.set(w / 2, y + h / 2, 0)
    g.add(m)
    if (!p && h > 0.6) {
      // panel paras dan bunga di muka bata
      const f = bentuk(kotak(w * 0.42, h * 0.6, 0.1), paras, { ink: 0.018 })
      f.position.set(w * 0.46, y + h / 2, d / 2 + 0.03)
      g.add(f)
      for (let i = 0; i < 6; i++) {
        const k = bentuk(bola(h * 0.085, 0.62, 1.25, 0.5, 10), bata, { ink: 0.012 })
        const a = (i / 6) * Math.PI * 2
        k.position.set(
          w * 0.46 - Math.sin(a) * h * 0.12,
          y + h / 2 + Math.cos(a) * h * 0.12,
          d / 2 + 0.1,
        )
        k.rotation.z = a
        g.add(k)
      }
    }
    if (p && y > 0.4)
      for (const z of [d / 2 - 0.1, -d / 2 + 0.1]) {
        const u = ukir(paras, 0.5 + w * 0.26)
        u.position.set(w - 0.12, y + h * 0.6, z)
        g.add(u)
      }
    y += h
  }
  const puncak = bentuk(
    lidah(
      [
        [0.3, y - 0.05, 0],
        [0.3, y + 0.3, 0],
        [0.22, y + 0.7, 0],
        [0.06, y + 1.25, 0],
      ],
      [0.24, 0.3, 0.15, 0.01],
      { seg: 12, ring: 8 },
    ),
    paras,
    { ink: 0.03 },
  )
  g.add(puncak)
  return g
}

function pohonKepuh(r) {
  const g = new THREE.Group(),
    kayu = cat(0x4d3a30),
    daun = [cat(0x2c4a3c), cat(0x3a5c42), cat(0x213b34)]
  g.add(
    bentuk(
      lidah(
        [
          [0, 0, 0],
          [0.1, 2, 0],
          [-0.15, 4.4, 0.1],
          [0.1, 6.8, 0],
        ],
        [1.05, 0.72, 0.56, 0.42],
        { seg: 18, ring: 12 },
      ),
      kayu,
      { ink: 0.05 },
    ),
  )
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3,
      R = 1.9 + r() * 0.9
    g.add(
      bentuk(
        lidah(
          [
            [Math.cos(a) * 0.35, 2.4, Math.sin(a) * 0.35],
            [Math.cos(a) * 0.75, 1.1, Math.sin(a) * 0.75],
            [Math.cos(a) * 1.3, 0.35, Math.sin(a) * 1.3],
            [Math.cos(a) * R, -0.1, Math.sin(a) * R],
          ],
          [0.14, 0.32, 0.26, 0.05],
          { seg: 12, ring: 7 },
        ),
        kayu,
        { ink: 0.04 },
      ),
    )
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2,
      R = 2.2 + r() * 1.6,
      h = 7.2 + r() * 2.1,
      y0 = 5 + r() * 1.5
    g.add(
      bentuk(
        lidah(
          [
            [0, y0, 0],
            [Math.cos(a) * R * 0.5, y0 + 0.9, Math.sin(a) * R * 0.5],
            [Math.cos(a) * R, h, Math.sin(a) * R],
          ],
          [0.36, 0.22, 0.12],
          { seg: 10, ring: 7 },
        ),
        kayu,
        { ink: 0.035 },
      ),
    )
    for (let k = 0; k < 3; k++) {
      const geo = new THREE.IcosahedronGeometry(1, 3),
        p = geo.attributes.position,
        v = new THREE.Vector3(),
        f = 4 + r() * 3,
        o = r() * 9
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j)
        const s =
          1 +
          0.13 * Math.sin(v.x * f + o) * Math.cos(v.z * f + o) +
          0.1 * Math.abs(Math.sin(Math.atan2(v.z, v.x) * 5 + o))
        p.setXYZ(j, v.x * s, v.y * s * 0.62, v.z * s)
      }
      geo.computeVertexNormals()
      const m = bentuk(geo, daun[k], { ink: 0.055 }),
        S = 1.15 + r() * 0.75
      m.scale.setScalar(S)
      m.position.set(
        Math.cos(a) * R + (r() - 0.5) * 2,
        h + (k - 1) * 0.75 + r() * 0.4,
        Math.sin(a) * R + (r() - 0.5) * 2,
      )
      g.add(m)
    }
    if (i % 2 === 0)
      for (let k = 0; k < 2; k++) {
        const x = Math.cos(a) * R * (0.6 + k * 0.3),
          z = Math.sin(a) * R * (0.6 + k * 0.3),
          b = 1.4 + r() * 2.6
        g.add(
          bentuk(
            lidah(
              [
                [x, h - 0.6, z],
                [x + 0.12, (h + b) / 2, z],
                [x - 0.06, b, z + 0.08],
              ],
              [0.045, 0.035, 0.012],
              { seg: 9, ring: 5 },
            ),
            kayu,
            { ink: 0.015 },
          ),
        )
      }
  }
  return g
}

export function kembangKamboja(ink = 0.006) {
  const g = new THREE.Group(),
    putih = cat(0xf6ead0),
    kuning = cat(0xe9a92e)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2,
      p = bentuk(bola(0.05, 0.62, 1.15, 0.22, 10), putih, { ink })
    p.position.set(-Math.sin(a) * 0.05, Math.cos(a) * 0.05, 0)
    p.rotation.z = a + 0.25
    p.rotation.y = 0.3
    g.add(p)
  }
  const c = bentuk(bola(0.024, 1, 1, 0.6, 10), kuning, { ink: 0 })
  c.position.z = 0.014
  g.add(c)
  return g
}

function kamboja(r) {
  const g = new THREE.Group(),
    kayu = cat(0x8a7a68),
    daun = cat(C.daun)
  const cabang = (p, a, t, L, w, d) => {
    const q = [
      p[0] + Math.cos(a) * Math.sin(t) * L,
      p[1] + Math.cos(t) * L,
      p[2] + Math.sin(a) * Math.sin(t) * L,
    ]
    g.add(
      bentuk(
        lidah(
          [
            p,
            [
              (p[0] + q[0]) / 2 + Math.cos(a) * 0.1 * L,
              (p[1] + q[1]) / 2 - 0.05 * L,
              (p[2] + q[2]) / 2,
            ],
            q,
          ],
          [w, w * 0.8, w * 0.72],
          { seg: 8, ring: 8 },
        ),
        kayu,
        { ink: 0.02 },
      ),
    )
    if (d === 0) {
      for (let i = 0; i < 6; i++) {
        const b = (i / 6) * 6.28 + r(),
          l = bentuk(bola(0.2, 0.36, 1.2, 0.12, 10), daun, { ink: 0.012 })
        l.position.set(q[0] + Math.cos(b) * 0.19, q[1] + 0.06, q[2] + Math.sin(b) * 0.19)
        l.rotation.set(Math.sin(b) * 1.25, 0, -Math.cos(b) * 1.25)
        g.add(l)
      }
      for (let i = 0; i < 3; i++) {
        const k = kembangKamboja(0.012)
        k.scale.setScalar(1.9)
        k.position.set(
          q[0] + (r() - 0.5) * 0.26,
          q[1] + 0.17 + r() * 0.12,
          q[2] + 0.12 + r() * 0.12,
        )
        k.rotation.set(-0.5 + r() * 0.5, (r() - 0.5) * 1.2, r() * 6)
        g.add(k)
      }
      return
    }
    const n = 2 + (r() > 0.45 ? 1 : 0),
      o = r() * 6
    for (let i = 0; i < n; i++)
      cabang(q, o + (i / n) * 6.28, 0.45 + r() * 0.35, L * 0.76, w * 0.76, d - 1)
  }
  cabang([0, 0, 0], 0.6, 0.2, 1.25, 0.2, 3)
  return g
}

export function apiLampu(s = 1) {
  const g = new THREE.Group()
  const a = new THREE.Mesh(
    lidah(
      [
        [0, 0, 0],
        [0.02 * s, 0.09 * s, 0],
        [-0.015 * s, 0.2 * s, 0],
        [0.02 * s, 0.33 * s, 0],
      ],
      [0.035 * s, 0.075 * s, 0.045 * s, 0.002],
      { seg: 12, ring: 9 },
    ),
    polos(0xf08a24, { fog: false }),
  )
  const b = new THREE.Mesh(
    lidah(
      [
        [0, 0.02 * s, 0.025 * s],
        [0.01 * s, 0.08 * s, 0.045 * s],
        [0, 0.18 * s, 0.02 * s],
      ],
      [0.02 * s, 0.042 * s, 0.002],
      { seg: 10, ring: 8 },
    ),
    polos(0xffe79a, { fog: false }),
  )
  g.add(a, b)
  return g
}

function tiangLampu(paras) {
  const g = new THREE.Group()
  let y = 0
  for (const [w, h] of [
    [0.78, 0.2],
    [0.58, 0.16],
    [0.36, 0.72],
    [0.52, 0.12],
    [0.66, 0.12],
  ]) {
    const m = bentuk(kotak(w, h, w), paras, { ink: 0.022, receive: true })
    m.position.y = y + h / 2
    g.add(m)
    y += h
  }
  const mk = bentuk(
    new THREE.LatheGeometry(
      [
        [0, 0],
        [0.14, 0.01],
        [0.25, 0.09],
        [0.28, 0.17],
        [0.24, 0.16],
        [0, 0.1],
      ].map((p) => new THREE.Vector2(...p)),
      20,
    ),
    cat(0x8a5a2b, { side: THREE.DoubleSide }),
    { ink: 0.018 },
  )
  mk.position.y = y
  g.add(mk)
  const f = apiLampu(1.35)
  f.position.y = y + 0.12
  g.add(f)
  g.userData.api = f
  g.userData.y = y + 0.4
  return g
}

export class Dunia {
  constructor(scene) {
    const r = rng(11)
    this.scene = scene
    scene.fog = new THREE.Fog(0x23435a, 13, 46)
    this.kubah = new THREE.Mesh(
      new THREE.SphereGeometry(60, 48, 24),
      polos(0xffffff, { side: THREE.BackSide, fog: false, depthWrite: false }),
    )
    this.kubah.rotation.y = -Math.PI / 2
    scene.add(this.kubah)
    this.bulan = new THREE.Group()
    this.bulanMat = polos(0xffffff, { fog: false })
    const piring = bentuk(new THREE.CylinderGeometry(4.4, 4.4, 0.3, 64), this.bulanMat, {
      ink: 0.05,
      cast: false,
    })
    piring.rotation.x = Math.PI / 2
    this.bulan.add(piring)
    this.garisBulan = polos(0xb98a3e, { fog: false })
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.05, 6, 80), this.garisBulan)
    cincin.position.z = 0.2
    this.bulan.add(cincin)
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 6.283,
        t = new THREE.Mesh(bola(0.1, 0.7, 1.4, 0.4, 8), this.garisBulan)
      t.position.set(Math.sin(a) * 4.12, Math.cos(a) * 4.12, 0.18)
      t.rotation.z = -a
      this.bulan.add(t)
    }
    scene.add(this.bulan)
    this.awan = []
    for (const [x, y, z, L] of [
      [-24, 15, -36, 11],
      [-9, 21, -38, 9],
      [8, 13.5, -37, 10],
      [25, 18, -35, 12],
      [-31, 8, -34, 13],
      [31, 9, -33, 12],
      [2, 27, -36, 8],
    ]) {
      const a = awan(r, L)
      a.position.set(x, y, z)
      a.userData.x = x
      a.lookAt(0, 3, 6)
      gabungAwan(a)
      this.awan.push(a)
      scene.add(a)
    }

    const bata = cat(0xffffff, { map: bataTekstur() }),
      paras = cat(C.paras)
    bata.map.wrapS = bata.map.wrapT = THREE.RepeatWrapping
    const tanah = new THREE.Mesh(
      new THREE.CircleGeometry(44, 64),
      cat(0xb3a4a0, { map: tanahTekstur() }),
    )
    tanah.material.map.wrapS = tanah.material.map.wrapT = THREE.RepeatWrapping
    tanah.material.map.repeat.set(6, 6)
    tanah.rotation.x = -Math.PI / 2
    tanah.receiveShadow = true
    scene.add(tanah)
    const diam = new THREE.Group()
    const candi = new THREE.Group()
    const ka = separuhCandi(bata, paras)
    ka.position.x = 1.55
    candi.add(ka)
    const ki = ka.clone()
    ki.scale.x = -1
    ki.position.x = -1.55
    candi.add(ki)
    candi.scale.setScalar(1.12)
    candi.position.z = -9.5
    diam.add(candi)
    // tangga dan tembok
    for (let i = 0; i < 3; i++) {
      const t = bentuk(kotak(4.6 - i * 0.5, 0.17, 0.62), paras, { ink: 0.03, receive: true })
      t.position.set(0, 0.085 + i * 0.17, -7.25 - i * 0.55)
      diam.add(t)
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = s * (6.6 + i * 4.1),
          z = -9.6 + i * i * 0.85,
          ry = -s * i * 0.36,
          w = new THREE.Group()
        const a = bentuk(kotak(3.9, 1.75, 0.7, true), bata, { ink: 0.035, receive: true })
        a.position.y = 0.88
        const b = bentuk(kotak(4.15, 0.2, 0.95), paras, { ink: 0.03, receive: true })
        b.position.y = 1.85
        const c = bentuk(kotak(4.15, 0.26, 0.95), paras, { ink: 0.03 })
        c.position.y = 0.13
        w.add(a, b, c)
        const p = bentuk(kotak(0.85, 2.35, 0.95, true), bata, { ink: 0.035 })
        p.position.set(s * 2.05, 1.18, 0)
        const q = bentuk(kotak(1.12, 0.2, 1.2), paras, { ink: 0.03 })
        q.position.set(s * 2.05, 2.42, 0)
        w.add(p, q)
        const k = bentuk(
          lidah(
            [
              [0, 0, 0],
              [0, 0.3, 0],
              [0, 0.62, 0],
              [0, 0.95, 0],
            ],
            [0.34, 0.36, 0.18, 0.01],
            { seg: 10, ring: 8 },
          ),
          paras,
          { ink: 0.025 },
        )
        k.position.set(s * 2.05, 2.5, 0)
        w.add(k)
        w.position.set(x, 0, z)
        w.rotation.y = ry
        diam.add(w)
      }
    const kepuh = pohonKepuh(r)
    kepuh.position.set(-10.5, 0, -13.5)
    kepuh.scale.setScalar(1.22)
    diam.add(kepuh)
    const kb = kamboja(r)
    kb.position.set(7.1, 0, -5.4)
    kb.scale.setScalar(1.12)
    diam.add(kb)
    const kb2 = kamboja(r)
    kb2.position.set(12.5, 0, -14)
    kb2.scale.setScalar(1.7)
    diam.add(kb2)
    // batu pijakan, rumput, bunga jatuh
    for (let i = 0; i < 9; i++) {
      const b = bentuk(
        new THREE.CylinderGeometry(0.5 + r() * 0.24, 0.62 + r() * 0.2, 0.12, 9),
        paras,
        { ink: 0.022, receive: true },
      )
      b.position.set((r() - 0.5) * 0.8, 0.04, 3 - i * 1.1)
      b.rotation.y = r() * 6
      b.scale.z = 0.72
      diam.add(b)
    }
    const rumput = [cat(C.daun), cat(0x54703f)]
    for (let i = 0; i < 46; i++) {
      const s = r() < 0.5 ? -1 : 1,
        x = s * (3.6 + r() * 7),
        z = 1.5 - r() * 10,
        g = new THREE.Group()
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.3 + (r() - 0.5) * 0.2,
          h = 0.28 + r() * 0.34
        g.add(
          bentuk(
            lidah(
              [
                [0, 0, 0],
                [Math.sin(a) * h * 0.4, h * 0.6, 0],
                [Math.sin(a) * h * 1.1, h, 0.04],
              ],
              [0.028, 0.034, 0.002],
              { seg: 6, ring: 5, flat: 0.5 },
            ),
            rumput[k % 2],
            { ink: 0.01, cast: false },
          ),
        )
      }
      g.position.set(x, 0, z)
      diam.add(g)
    }
    for (let i = 0; i < 26; i++) {
      const k = kembangKamboja(0.008)
      k.scale.setScalar(1.3)
      k.position.set(7.1 + (r() - 0.7) * 7, 0.03, -4.6 + (r() - 0.4) * 5)
      k.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.3, 0, r() * 6)
      diam.add(k)
    }
    // lampu
    this.lampu = []
    this.apiDepan = []
    const depan = new THREE.Group()
    for (const [x, z] of [
      [-3.7, -5.3],
      [3.7, -5.3],
      [-4.9, -0.8],
      [4.9, -0.8],
    ]) {
      const t = tiangLampu(paras)
      t.position.set(x, 0, z)
      const f = t.userData.api
      t.remove(f)
      f.position.add(t.position)
      scene.add(f)
      ;(Math.abs(x) > 4 ? depan : diam).add(t)
      this.lampu.push(f)
      if (Math.abs(x) > 4) this.apiDepan.push(f)
    }
    gabung(diam)
    gabung(depan)
    scene.add(diam, depan)
    this.depan = depan
    this.pl = [-1, 1].map((s) => {
      const l = new THREE.PointLight(0xffa64a, 26, 13, 1.7)
      l.position.set(s * 3.5, 1.95, -4.7)
      scene.add(l)
      return l
    })
    this.hemi = new THREE.HemisphereLight(0x9fc0d8, 0x4a2c1c, 1.15)
    scene.add(this.hemi)
    this.dir = new THREE.DirectionalLight(0xffffff, 2.1)
    this.dir.position.set(-7, 13, 5)
    this.dir.target.position.set(0, 0, -5)
    scene.add(this.dir, this.dir.target)
    this.dir.castShadow = true
    this.dir.shadow.mapSize.set(1536, 1536)
    const c = this.dir.shadow.camera
    c.left = -11
    c.right = 11
    c.top = 12
    c.bottom = -9
    c.far = 40
    this.dir.shadow.bias = -0.0012
    this.dir.shadow.normalBias = 0.05
    this.tepi = new THREE.DirectionalLight(0x5a86a6, 1.5)
    this.tepi.position.set(4, 5, -14)
    scene.add(this.tepi)
    // kunang-kunang: percik kecil di udara
    const n = 46,
      p = new Float32Array(n * 3)
    this.kk = []
    for (let i = 0; i < n; i++)
      this.kk.push([(r() - 0.5) * 18, 0.4 + r() * 4, -1 - r() * 9, r() * 9])
    const kg = new THREE.BufferGeometry()
    kg.setAttribute("position", new THREE.BufferAttribute(p, 3))
    this.kunang = new THREE.Points(
      kg,
      new THREE.PointsMaterial({
        color: 0xffd070,
        size: 0.06,
        fog: false,
        map: kanvas(32, 32, (g) => {
          g.fillStyle = "#fff"
          g.beginPath()
          g.arc(16, 16, 14, 0, 7)
          g.fill()
        }),
        alphaTest: 0.5,
      }),
    )
    scene.add(this.kunang)
    this.tekstur = new Map()
    this.atur(0)
  }
  atur(i) {
    const m = i === "fajar" ? FAJAR : MALAM[i]
    if (!this.tekstur.has(m)) this.tekstur.set(m, langitTekstur(m))
    this.kubah.material.map = this.tekstur.get(m)
    this.kubah.material.needsUpdate = true
    this.scene.fog.color.set(m.kabut)
    this.bulanMat.color.set(m.bulan)
    this.garisBulan.color.set(m.bulan).multiplyScalar(0.55)
    this.bulan.position.set(...m.letak)
    this.bulan.lookAt(0, 3, 6)
    const b = new THREE.Color(m.tengah),
      g = new THREE.Color(m.bawah)
    this.awan.forEach((a, k) => {
      a.userData.badan.material.color.copy(b).lerp(g, 0.25 + (k % 3) * 0.2)
      a.userData.garis.color.copy(g).lerp(new THREE.Color(m.bulan), 0.45)
    })
    this.dir.color.set(m.cahaya)
    this.tepi.color.set(m.tepi)
    this.hemi.color.set(m.cahaya).lerp(new THREE.Color(m.tepi), 0.45)
    this.hemi.intensity = i === "fajar" ? 1.9 : i === 3 ? 0.85 : 0.98
    this.dir.intensity = i === "fajar" ? 2.8 : 1.9
  }
  tampilDepan(v) {
    this.depan.visible = v
    this.apiDepan.forEach((f) => {
      f.visible = v
    })
  }
  gerak(t, t12) {
    this.awan.forEach((a, i) => {
      a.position.x = a.userData.x + Math.sin(t12 * 0.05 + i * 2) * 1.6
    })
    this.lampu.forEach((l, i) => {
      const f = l
      f.scale.set(1 + Math.sin(t12 * 11 + i) * 0.1, 1 + Math.sin(t12 * 9 + i * 2) * 0.16, 1)
      const a = this.angin || 0
      f.rotation.z =
        Math.sin(t12 * 5 + i * 3) * 0.12 +
        a * (f.position.x < 0 ? -1 : 1) * (1.05 + Math.sin(t12 * 23 + i) * 0.2)
      f.scale.y *= 1 - a * 0.35
    })
    this.pl.forEach((l, i) => {
      l.intensity =
        (25 + Math.sin(t12 * 10 + i * 3) * 3.5) *
        (1 - (this.angin || 0) * (0.5 + Math.sin(t12 * 31) * 0.2))
    })
    const p = this.kunang.geometry.attributes.position
    this.kk.forEach(([x, y, z, o], i) =>
      p.setXYZ(
        i,
        x + Math.sin(t * 0.4 + o) * 0.8,
        y + Math.sin(t * 0.7 + o * 2) * 0.4,
        z + Math.cos(t * 0.3 + o) * 0.6,
      ),
    )
    p.needsUpdate = true
  }
}
