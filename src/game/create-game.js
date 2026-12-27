import { THREE, C, cat, polos, bentuk, lidah, bola, kainMotif } from "./art.js"
import { Dunia } from "./world.js"
import { Geni, Bojog, Celeng, Guru } from "./foes.js"
import { Pelacak, PembacaJurus, Tangan3D, poseTangan, LIPAT, TULANG } from "./hands.js"
import { Gamelan } from "./audio.js"

import { bacaPapan, catatSkor, hitungSkor } from "./scoreboard.js"

import {
  ACARA,
  AJAR,
  AJAR_SENTUH,
  KARTU,
  KARTU_SENTUH,
  LAWAN,
  NAMA,
  NYAWA,
  PERGI_SETELAH,
  TAHAN_TOMBOL,
  TENAGA,
} from "./config.js"

const KUNCI_MALAM = "siat.malam"

/**
 * Menjalankan game di atas markup dari screens/game. Mesin ini mengubah DOM langsung (bukan lewat state React)
 * supaya 60 gambar per detik tidak memicu render ulang.
 * @returns {{ dispose: () => void }}
 */
export function createGame() {
  const berhenti = new AbortController()
  const EVENT = !new URLSearchParams(location.search).has("cerita") // bawaan: mode event; ?cerita=1: empat malam berurutan
  const on = (el, nama, f) => el.addEventListener(nama, f, { signal: berhenti.signal })
  const $ = (s) => document.querySelector(s)
  const tenangGerak = matchMedia("(prefers-reduced-motion: reduce)")
  const acak = (a, b) => a + Math.random() * (b - a)
  const jepit = (v, a, b) => Math.min(b, Math.max(a, v))

  // ---------- panggung ----------
  const kanvasEl = $("#layar")
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: kanvasEl,
      antialias: true,
      powerPreference: "high-performance",
    })
  } catch (e) {
    $("#pesan").textContent =
      "Browser ini tidak bisa menampilkan 3D. Coba nyalakan akselerasi hardware."
    throw e
  }
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(52, 1, 0.05, 120)
  const KAM = new THREE.Vector3(0, 2.0, 5.2),
    LIHAT = new THREE.Vector3(0, 1.95, -4)
  cam.position.copy(KAM)
  scene.add(cam)
  const dunia = new Dunia(scene)
  let mutu = 1,
    rata = 16,
    tMutu = 0 // mutu gambar turun sendiri kalau perangkat kewalahan
  function jagaMutu(ms) {
    if (ms > 400) return
    rata = rata * 0.97 + ms * 0.03
    tMutu += ms
    if (tMutu > 3500 && rata > 27 && mutu > 0.5) {
      mutu = Math.max(0.5, mutu - 0.17)
      tMutu = 0
      if (mutu < 0.7) renderer.shadowMap.autoUpdate = false
      ukuran()
    }
  }
  function ukuran() {
    const w = innerWidth,
      h = innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6) * mutu)
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = w / h < 1 ? 70 : 52
    cam.updateProjectionMatrix()
  }
  on(window, "resize", ukuran)
  ukuran()
  {
    // serat kain di atas gambar
    const c = document.createElement("canvas")
    c.width = c.height = 220
    const g = c.getContext("2d"),
      d = g.createImageData(220, 220)
    for (let y = 0; y < 220; y++)
      for (let x = 0; x < 220; x++) {
        const v =
            226 + (x % 3 === 0 ? -16 : 0) + (y % 3 === 0 ? -14 : 0) + (Math.random() - 0.5) * 34,
          i = (y * 220 + x) * 4
        d.data[i] = v + 6
        d.data[i + 1] = v
        d.data[i + 2] = v - 12
        d.data[i + 3] = 255
      }
    g.putImageData(d, 0, 0)
    $("#kain").style.backgroundImage = `url(${c.toDataURL()})`
    $("#tirai").style.backgroundImage =
      `url(${kainMotif("#7c2016", "#a8432b", "#d9982f").image.toDataURL()})`
    $("#tirai").style.backgroundSize = "120px"
  }
  const suara = new Gamelan()

  // ---------- serpih: percikan dan kelopak ----------
  const N = 340,
    serpih = [],
    sMesh = new THREE.InstancedMesh(
      bola(0.08, 0.55, 1.2, 0.3, 8),
      cat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.12 }),
      N,
    )
  sMesh.frustumCulled = false
  sMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(sMesh)
  for (let i = 0; i < N; i++) {
    serpih.push({
      h: 0,
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      r: new THREE.Euler(),
      s: 1,
      u: 1,
      g: 0,
    })
    sMesh.setColorAt(i, new THREE.Color(1, 1, 1))
  }
  let sI = 0
  const warna = new THREE.Color()
  function semburkan(p, n, warnas, { v = 3, s = 1, u = 0.7, g = 5, naik = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const q = serpih[sI]
      q.h = q.u = u * acak(0.6, 1.3)
      q.p.copy(p)
      q.v
        .set(acak(-1, 1), acak(-1, 1), acak(-1, 1))
        .normalize()
        .multiplyScalar(v * acak(0.4, 1))
      q.v.y += naik
      q.r.set(acak(0, 6), acak(0, 6), acak(0, 6))
      q.s = s * acak(0.6, 1.4)
      q.g = g
      sMesh.setColorAt(sI, warna.set(warnas[i % warnas.length]))
      sI = (sI + 1) % N
    }
    sMesh.instanceColor.needsUpdate = true
  }
  const mtx = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    sc = new THREE.Vector3()
  function gerakSerpih(dt) {
    serpih.forEach((q, i) => {
      if (q.h > 0) {
        q.h -= dt
        q.v.y -= q.g * dt
        q.p.addScaledVector(q.v, dt)
        q.r.x += dt * 4
        q.r.y += dt * 3
      }
      sc.setScalar(q.h > 0 ? q.s * Math.min(1, (q.h / q.u) * 2) : 0)
      sMesh.setMatrixAt(i, mtx.compose(q.p, qt.setFromEuler(q.r), sc))
    })
    sMesh.instanceMatrix.needsUpdate = true
  }

  // ---------- benda jurus ----------
  function buatApi(besar, w = [0xffe08a, 0xe58a26, 0xa8301c]) {
    const g = new THREE.Group(),
      ek = []
    g.add(bentuk(bola(0.21, 1, 1, 1, 20), polos(w[0]), { ink: 0.022, cast: false }))
    for (let j = 1; j < 3; j++)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283 + j * 0.5,
          R = 0.1 + j * 0.05,
          L = 0.45 + j * 0.3,
          p = new THREE.Group()
        p.add(
          bentuk(
            lidah(
              [
                [Math.cos(a) * R, Math.sin(a) * R, -0.02],
                [Math.cos(a + 0.5) * R * 1.7, Math.sin(a + 0.5) * R * 1.7, L * 0.45],
                [Math.cos(a + 1.2) * R * 0.8, Math.sin(a + 1.2) * R * 0.8, L],
              ],
              [0.09, 0.1, 0.004],
              { seg: 9, ring: 7 },
            ),
            polos(w[j]),
            { ink: 0.018, cast: false },
          ),
        )
        g.add(p)
        ek.push(p)
      }
    const l = new THREE.PointLight(w[1], 14, 7, 1.6)
    g.add(l)
    g.scale.setScalar(besar)
    g.userData.ek = ek
    return g
  }
  function buatKelapa() {
    const g = new THREE.Group()
    g.add(bentuk(bola(0.27, 1, 1.12, 1, 22), cat(0x6e4a2c), { ink: 0.026 }))
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283
      g.add(
        bentuk(
          lidah(
            [
              [Math.cos(a) * 0.1, 0.29, Math.sin(a) * 0.1],
              [Math.cos(a) * 0.29, 0.02, Math.sin(a) * 0.29],
              [Math.cos(a) * 0.08, -0.29, Math.sin(a) * 0.08],
            ],
            [0.012, 0.022, 0.012],
            { seg: 9, ring: 5 },
          ),
          cat(0x9a6c40),
          { ink: 0 },
        ),
      )
    }
    return g
  }
  const tameng = new THREE.Group()
  {
    const e = cat(C.emas, { emissive: C.emas, emissiveIntensity: 0.35 }),
      m = cat(C.merah, { emissive: C.merah, emissiveIntensity: 0.35 }),
      k = cat(C.tulang, { emissive: C.tulang, emissiveIntensity: 0.25 })
    for (const [r, w, mt] of [
      [0.5, 0.02, e],
      [0.37, 0.012, k],
    ])
      tameng.add(bentuk(new THREE.TorusGeometry(r, w, 8, 64), mt, { ink: 0.014, cast: false }))
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        p = new THREE.Group()
      p.rotation.z = a
      p.add(
        bentuk(
          lidah(
            [
              [0, 0.39, 0],
              [0, 0.47, 0.03],
              [0, 0.6, 0.01],
              [0, i % 2 ? 0.66 : 0.72, -0.03],
            ],
            [0.018, 0.05, 0.036, 0.002],
            { seg: 10, ring: 8, flat: 0.4, up: [0, 0, 1] },
          ),
          i % 2 ? m : e,
          { ink: 0.013, cast: false },
        ),
      )
      const t = bentuk(bola(0.02, 1, 1, 1, 8), i % 2 ? e : m, { ink: 0.008, cast: false })
      t.position.set(0, 0.435, 0.02)
      p.add(t)
      tameng.add(p)
    }
    tameng.position.set(0, -0.02, -1.25)
    tameng.visible = false
    cam.add(tameng)
  }
  // Puting beliung: pita-pita bergelung bersusun, makin ke atas makin lebar
  const pusaran = new THREE.Group(),
    pita = [],
    WARNA_ANGIN = [0xeef0dc, 0xa9cbc2, 0x5f97a0],
    WARNA_API = [0xffe08a, 0xf08a24, 0xb0321c]
  {
    const bahan = WARNA_ANGIN.map((w) => polos(w, { fog: false }))
    pusaran.userData.bahan = bahan
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        y = 0.12 + u * 3.7,
        R = 0.42 + u ** 1.25 * 1.35,
        lv = new THREE.Group()
      lv.position.y = y
      for (let k = 0; k < 2; k++) {
        const pts = [],
          o = k * Math.PI + i * 0.9,
          panjang = 3.7 + (i % 3) * 0.5
        for (let j = 0; j <= 14; j++) {
          const a = o + (j / 14) * panjang
          pts.push([
            Math.cos(a) * R * (1 + j * 0.006),
            j * 0.022 * (1 + u),
            Math.sin(a) * R * (1 + j * 0.006),
          ])
        }
        // ujung bergelung keluar
        const a = o + panjang,
          g = 0.2 + u * 0.16
        for (let j = 1; j <= 7; j++) {
          const q = a + j * 0.06,
            r2 = R * 1.08 + Math.sin(j * 0.75) * g
          pts.push([
            Math.cos(q) * r2,
            0.31 * (1 + u) + (1 - Math.cos(j * 0.75)) * g,
            Math.sin(q) * r2,
          ])
        }
        const tb = 0.075 + u * 0.075
        lv.add(
          bentuk(
            lidah(pts, [0.006, tb * 0.8, tb, tb, tb * 0.7, 0.02], { seg: 46, ring: 7 }),
            bahan[(i + k) % 3],
            { ink: 0.03, cast: false },
          ),
        )
      }
      pusaran.add(lv)
      pita.push({ lv, v: 15 - u * 5.5, u })
    }
    pusaran.visible = false
    scene.add(pusaran)
  }
  // goresan angin di tepi layar
  const gores = new THREE.Group()
  {
    for (let i = 0; i < 11; i++) {
      const pts = [],
        o = (i / 11) * 6.283,
        R = 0.62 + (i % 3) * 0.13,
        p = 0.7 + (i % 4) * 0.22
      for (let j = 0; j <= 12; j++) {
        const a = o + (j / 12) * p
        pts.push([Math.cos(a) * R * 1.35, Math.sin(a) * R * 0.85, 0])
      }
      gores.add(
        new THREE.Mesh(
          lidah(pts, [0.001, 0.008, 0.012, 0.001], { seg: 24, ring: 5 }),
          polos(WARNA_ANGIN[i % 3], { fog: false }),
        ),
      )
    }
    gores.position.z = -1.35
    gores.visible = false
    cam.add(gores)
  }
  // kelopak yang mengumpul di ujung telunjuk selama jari diputar
  const putarJari = new THREE.Group()
  {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        m = bentuk(
          lidah(
            [
              [Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0],
              [Math.cos(a + 0.35) * 0.047, Math.sin(a + 0.35) * 0.047, 0],
              [Math.cos(a + 0.75) * 0.05, Math.sin(a + 0.75) * 0.05, 0],
            ],
            [0.002, 0.0075, 0.001],
            { seg: 8, ring: 6 },
          ),
          polos(WARNA_ANGIN[i % 3], { fog: false }),
          { ink: 0.006, cast: false },
        )
      putarJari.add(m)
    }
    cam.add(putarJari)
    putarJari.visible = false
  }
  // Tenaga: padma mekar di belakang tangan, api berputar masuk ke intinya, lalu meledak saat penuh
  const isi = {
    g: new THREE.Group(),
    kelopak: [],
    pita: [],
    garis: [],
    cincin: [],
    ada: 0,
    putar: 0,
    nada: 0,
    ledak: 9,
    penuh: false,
  }
  {
    const nyalaTambah = { transparent: true, depthWrite: false, fog: false }
    // sinar: pita segitiga yang memancar, bertepi tegas seperti potongan kertas
    const titik = []
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        l = i % 2 ? 0.07 : 0.11,
        R = i % 2 ? 0.62 : 0.82
      titik.push(0, 0, 0)
      titik.push(Math.cos(a - l) * R, Math.sin(a - l) * R, 0)
      titik.push(Math.cos(a + l) * R, Math.sin(a + l) * R, 0)
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute("position", new THREE.Float32BufferAttribute(titik, 3))
    isi.sinar = new THREE.Mesh(sg, polos(0xf2a02e, { ...nyalaTambah, side: THREE.DoubleSide }))
    isi.sinar.position.z = -0.12
    isi.g.add(isi.sinar)
    // pendar bertingkat
    isi.pendar = [0.36, 0.27, 0.19].map((r, i) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(r, 48),
        polos([0xb0321c, 0xe58a26, 0xffe08a][i], nyalaTambah),
      )
      m.position.z = -0.1 + i * 0.01
      m.renderOrder = i + 1
      isi.g.add(m)
      return m
    })
    // padma: dua lapis kelopak
    for (let i = 0; i < 16; i++) {
      const luar = i % 2,
        k = luar ? 1 : 0.76,
        p = new THREE.Group(),
        m = bentuk(
          lidah(
            [
              [0, 0.1 * k, 0],
              [0, 0.2 * k, 0.02],
              [0, 0.31 * k, 0.01],
              [0, 0.4 * k, -0.02],
            ],
            [0.014, 0.052 * k, 0.04 * k, 0.002],
            { seg: 12, ring: 8, flat: 0.35, up: [0, 0, 1] },
          ),
          polos(luar ? C.bata : C.emas, { fog: false }),
          { ink: 0.013, cast: false },
        )
      p.rotation.z = (i / 16) * 6.283
      p.position.z = luar ? -0.06 : -0.02
      p.add(m)
      isi.g.add(p)
      isi.kelopak.push({ p, m, urut: Math.abs(((i + 8) % 16) - 8) / 8, luar })
    }
    // lidah api yang melilit tangan
    for (let i = 0; i < 6; i++) {
      const pts = [],
        R = 0.2 + (i % 3) * 0.045
      for (let j = 0; j <= 10; j++) {
        const a = (j / 10) * 2.1
        pts.push([Math.cos(a) * R * (1 - j * 0.03), Math.sin(a) * R * (1 - j * 0.03), 0])
      }
      const m = bentuk(
          lidah(pts, [0.001, 0.007, 0.015, 0.004], { seg: 22, ring: 6 }),
          polos(WARNA_API[i % 3], { fog: false }),
          { ink: 0.009, cast: false },
        ),
        p = new THREE.Group()
      p.rotation.set(i % 2 ? 0.95 : -0.95, (i % 3) * 0.5 - 0.5, 0)
      p.position.z = 0.12
      p.add(m)
      isi.g.add(p)
      isi.pita.push({ m, arah: i % 2 ? 1 : -1, o: (i / 6) * 6.283 })
    }
    // garis cahaya yang tersedot dari tepi layar
    const gg = lidah(
      [
        [0, 0, 0],
        [0, 0.12, 0],
        [0, 0.3, 0],
      ],
      [0.001, 0.007, 0.001],
      { seg: 6, ring: 5 },
    )
    for (let i = 0; i < 22; i++) {
      const p = new THREE.Group(),
        m = new THREE.Mesh(gg, polos(WARNA_API[i % 2], { fog: false }))
      p.rotation.z = i * 2.4
      p.add(m)
      isi.g.add(p)
      isi.garis.push({ m, o: (i * 0.618) % 1 })
    }
    // gelombang kejut saat penuh
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.016 - i * 0.004, 6, 72),
        polos([0xfff0b8, 0xf2a02e, 0xb0321c][i], nyalaTambah),
      )
      m.position.z = 0.02
      m.renderOrder = 5
      isi.g.add(m)
      isi.cincin.push(m)
    }
    isi.g.position.set(0, -0.25, -1.02) // rendah, supaya mata lawan (tanda serangan) tetap terlihat
    isi.g.visible = false
    cam.add(isi.g)
  }
  const bidik = new THREE.Group()
  {
    const m = polos(C.tulang, { depthTest: false, fog: false }),
      t = polos(C.tinta, { depthTest: false, fog: false })
    for (const [mt, w, o] of [
      [t, 0.04, 10],
      [m, 0.02, 11],
    ]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.24, w, 6, 40), mt)
      r.renderOrder = o
      bidik.add(r)
      for (let i = 0; i < 4; i++) {
        const g = new THREE.Mesh(new THREE.BoxGeometry(w * 1.6, 0.14 + w, 0.01), mt)
        const a = (i * Math.PI) / 2
        g.position.set(Math.sin(a) * 0.33, Math.cos(a) * 0.33, 0)
        g.rotation.z = -a
        g.renderOrder = o
        bidik.add(g)
      }
    }
    scene.add(bidik)
  }
  const bidik2 = bidik.clone(),
    PUTIH = new THREE.Color(C.tulang),
    KENA = new THREE.Color(0xffc53d),
    CAHAYA = new THREE.Color(0xfff0b8)
  scene.add(bidik2)
  bidik.userData.m = bidik.children.find((o) => o.renderOrder === 11).material
  bidik2.userData.m = bidik.userData.m.clone()
  bidik2.traverse((o) => {
    if (o.renderOrder === 11) o.material = bidik2.userData.m
  })

  // ---------- masukan: kamera atau mouse ----------
  const kanan = new Tangan3D(),
    kiri = new Tangan3D(),
    contoh = new Tangan3D()
  cam.add(kanan.g, kiri.g, contoh.g)
  contoh.g.visible = false
  for (const t of [kanan, kiri, contoh])
    t.g.traverse((o) => {
      o.castShadow = false
    })
  const slot = [
    { t: kiri, x: -0.2, y: -0.25, ada: 0, dorong: 0 },
    { t: kanan, x: 0.2, y: -0.25, ada: 0, dorong: 0 },
  ]
  const masuk = {
    mode: null,
    mx: 0.62,
    my: 0.5,
    aksi: [],
    tameng: false,
    tenaga: false,
    bx: 0.5,
    by: 0.5,
    hilang: 0,
    tekan: {},
  }
  const pelacak = new Pelacak($("#vid")),
    pembaca = new PembacaJurus()
  pelacak.onhasil = (ts, t) => {
    pembaca.baca(ts, t)
    masuk.tangan = ts
    gambarIntip(ts)
  }

  const ig = $("#intip").getContext("2d")
  function gambarIntip(ts) {
    const v = $("#vid"),
      W = 368,
      H = 276,
      vw = v.videoWidth || 4,
      vh = v.videoHeight || 3,
      k = Math.max(W / vw, H / vh),
      dw = vw * k,
      dh = vh * k,
      ox = (W - dw) / 2,
      oy = (H - dh) / 2
    ig.save()
    ig.translate(W, 0)
    ig.scale(-1, 1)
    ig.drawImage(v, ox, oy, dw, dh)
    ig.restore()
    ig.fillStyle = "rgba(40,22,14,.38)"
    ig.fillRect(0, 0, W, H)
    for (const h of ts) {
      const P = h.p2.map((p) => [ox + p.x * dh, oy + p.y * dh])
      ig.lineWidth = 5
      ig.strokeStyle = h.pose === "lain" ? "#e2c68c" : "#e9b03c"
      ig.lineCap = "round"
      ig.beginPath()
      for (const [a, b] of TULANG) {
        ig.moveTo(...P[a])
        ig.lineTo(...P[b])
      }
      ig.stroke()
      ig.fillStyle = "#a5301f"
      for (const [x, y] of P) {
        ig.beginPath()
        ig.arc(x, y, 5, 0, 7)
        ig.fill()
      }
    }
  }
  on(window, "pointermove", (e) => {
    masuk.mx = e.clientX / innerWidth
    masuk.my = e.clientY / innerHeight
  })
  on(kanvasEl, "pointerdown", (e) => {
    masuk.mx = e.clientX / innerWidth
    masuk.my = e.clientY / innerHeight
    if (masuk.mode === "mouse") masuk.aksi.push({ jurus: "geni", x: masuk.mx, y: masuk.my })
  })
  const TOMBOL = { Space: "tameng", KeyQ: "tenaga", KeyE: "angin", KeyF: "geni" }
  const jalankan = (j, v) => {
    if (j === "tameng" || j === "tenaga") masuk.tekan[j] = v
    else if (v)
      masuk.aksi.push({
        jurus: j,
        x: masuk.dariKartu ? 0.5 : masuk.mx,
        y: masuk.dariKartu ? 0.5 : masuk.my,
        pas: masuk.dariKartu,
      })
  }
  on(window, "keydown", (e) => {
    const j = TOMBOL[e.code]
    if (j && main.fase === "duel") {
      e.preventDefault()
      if (!e.repeat) jalankan(j, true)
    }
  })
  on(window, "keyup", (e) => {
    const j = TOMBOL[e.code]
    if (j) jalankan(j, false)
  })
  on(window, "blur", () => {
    masuk.tekan = {}
  })
  for (const b of document.querySelectorAll("#kartu button")) {
    const j = b.dataset.j
    b.tabIndex = -1
    on(b, "pointerdown", (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      masuk.dariKartu = true
      jalankan(j, true)
      masuk.dariKartu = false
    })
    for (const n of ["pointerup", "pointercancel"]) on(b, n, () => jalankan(j, false))
  }

  const pusatP = new THREE.Vector3(0, 0.07, 0),
    putY = new THREE.Matrix4()
  let animKlik = 0,
    animAngin = 0
  function sasaranTangan(s, p3, x, y, z, dt, ada) {
    const k = 1 - Math.exp(-dt * 24)
    s.x += (x - s.x) * k
    s.y += (y - s.y) * k
    s.z = (s.z ?? z) + (z - (s.z ?? z)) * k
    s.t.dekati(p3, k)
    s.t.g.position.set(s.x, s.y, s.z)
    s.t.g.visible = ada
  }
  function geser(p, ry = 0, rz = 0) {
    const m = putY.makeRotationFromEuler(new THREE.Euler(0, ry, rz))
    return p.map((v) => v.sub(pusatP).applyMatrix4(m))
  }
  // letak tangan di kamera menjadi letak bidikan di layar
  const arahX = (x) => 0.5 + (x - 0.5) * 0.8,
    arahY = (y) => 0.5 + (y - 0.6) * 0.8
  function gerakTangan(dt, t) {
    const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 0.62,
      hw = Math.min(hh * cam.aspect, 0.62)
    if (masuk.mode === "kamera") {
      const ts = masuk.tangan || []
      masuk.tameng = pembaca.tameng
      masuk.tenaga = pembaca.tenaga
      while (pembaca.aksi.length) masuk.aksi.push(pembaca.aksi.shift())
      masuk.hilang = ts.length ? 0 : masuk.hilang + dt
      const pakai = [null, null]
      const gn = main.fase === "duel" ? 0.95 : 1.4 // di menu, gerakan kecil sudah cukup menjangkau semua tombol
      const tuju = ts.map((h) => ({
        h,
        x: jepit((h.x - 0.5) * 2 * gn, -1, 1) * hw * 0.98,
        y: -jepit((h.y - 0.55) * 2 * gn, -1, 1) * hh * 0.98 - (main.fase === "duel" ? 0.105 : 0),
      }))
      if (tuju.length === 2) {
        tuju.sort((a, b) => a.x - b.x)
        pakai[0] = tuju[0]
        pakai[1] = tuju[1]
      } else if (tuju.length === 1) {
        const a = tuju[0],
          d = slot.map((s) => (s.ada > 0 ? 0 : 0.25) + Math.hypot(s.x - a.x, s.y - a.y))
        pakai[d[0] < d[1] ? 0 : 1] = a
      }
      slot.forEach((s, i) => {
        const u = pakai[i]
        if (u) {
          if (s.ada <= 0) {
            s.x = u.x
            s.y = u.y
          }
          s.ada = 0.25
          s.rata = (s.rata || u.h.besar) * 0.96 + u.h.besar * 0.04
          s.p3 = u.h.p3
          s.h = u.h
          s.bx = arahX(u.h.x)
          s.by = arahY(u.h.y)
          s.tx = u.x
          s.ty = u.y
          s.tz = -0.62 - jepit((u.h.besar / s.rata - 1) * 0.55, -0.08, 0.28)
        } else s.ada -= dt
        if (masuk.tenaga && main.fase === "duel") {
          // saat menempel, bacaan kamera meloncat-loncat: tampilkan kedua telapak yang merapat dengan tenang
          const sisi = i ? 1 : -1
          s.ada = 0.25
          s.p3 = geser(poseTangan(LIPAT.rapat, sisi, 0.2), -1.2 * sisi, 0.12 * sisi)
          s.tx = 0.03 * sisi
          s.ty = -0.19
          s.tz = -0.55
        }
        if (s.ada > 0 && s.p3) sasaranTangan(s, s.p3, s.tx, s.ty, s.tz, dt, true)
        else s.t.g.visible = false
      })
    } else {
      masuk.tameng = !!masuk.tekan.tameng
      masuk.tenaga = !!masuk.tekan.tenaga && !masuk.tameng
      masuk.bx = masuk.mx
      masuk.by = masuk.my
      masuk.hilang = 0
      animKlik = Math.max(0, animKlik - dt * 3.4)
      animAngin = Math.max(0, animAngin - dt * 1.5)
      const duel = main.fase === "duel"
      let a, b
      const goy = Math.sin(t * 1.8) * 0.006
      if (masuk.tameng) {
        a = [geser(poseTangan(LIPAT.kepal, -1), 0.25, 0.22), -0.13, -0.13, -0.66]
        b = [geser(poseTangan(LIPAT.kepal, 1), -0.25, -0.22), 0.13, -0.13, -0.66]
      } else if (masuk.tenaga) {
        a = [geser(poseTangan(LIPAT.rapat, -1, 0.2), 1.2, -0.12), -0.03, -0.19, -0.55]
        b = [geser(poseTangan(LIPAT.rapat, 1, 0.2), -1.2, 0.12), 0.03, -0.19, -0.55]
      } else {
        const x = (masuk.mx - 0.5) * hw * 0.8 + 0.13,
          y = -(masuk.my - 0.5) * hh * 0.7 - 0.13,
          d = Math.sin(animKlik * Math.PI)
        b = animAngin
          ? [
              geser(poseTangan(LIPAT.tunjuk, 1), 0, -0.1),
              x + Math.cos(animAngin * 13) * 0.055,
              y + 0.06 + Math.sin(animAngin * 13) * 0.055,
              -0.62,
            ]
          : [
              geser(poseTangan(animKlik ? LIPAT.buka : LIPAT.santai, 1), -0.22, -0.16 * (1 - d)),
              x,
              y + goy,
              -0.6 - d * 0.34,
            ]
        a = [geser(poseTangan(LIPAT.santai, -1), 0.3, 0.3), -0.27, -0.25 - goy, -0.62]
      }
      ;[a, b].forEach((q, i) =>
        sasaranTangan(slot[i], q[0], q[1] * Math.min(1, hw / 0.4), q[2], q[3], dt, duel),
      )
    }
  }
  // contoh gerakan saat latihan
  function gerakContoh(j, t) {
    contoh.g.visible = !!j && masuk.mode === "kamera"
    if (!contoh.g.visible) return
    const u = (t % 1.8) / 1.8,
      d = u < 0.35 ? 0 : u < 0.55 ? (u - 0.35) / 0.2 : u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2
    let L = LIPAT.buka,
      x = 0,
      y = 0,
      z = 0,
      ry = 0
    if (j === "geni") z = -d * 0.3
    if (j === "tameng") L = u < 0.3 ? LIPAT.santai : LIPAT.kepal
    if (j === "angin") {
      L = LIPAT.tunjuk
      x = Math.cos(t * 5) * 0.045
      y = Math.sin(t * 5) * 0.045
    }
    if (j === "tenaga") {
      ry = -1.2
      x = 0.05 - d * 0.05
    }
    contoh.dekati(geser(poseTangan(L, 1), ry), 0.35)
    const hw = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 0.8 * cam.aspect
    contoh.g.position.set(Math.min(0.42, hw - 0.12) + x, 0.02 + y, -0.8 + z)
  }

  // ---------- aturan duel ----------
  const TITIK = [2.15, 1.35, 1.25, 1.6],
    RUMAH = -3.4
  const model = [new Geni(), new Bojog(), new Celeng(), new Guru()].map((m) => m.padatkan())
  model.forEach((m) => {
    m.g.visible = false
    m.g.position.z = RUMAH
    scene.add(m.g)
  })

  let simpan = 0
  try {
    if (!EVENT) simpan = jepit(+localStorage.getItem(KUNCI_MALAM) || 0, 0, 3)
  } catch {
    /* tidak apa-apa */
  }
  const main = {
    fase: "judul",
    malam: 0,
    nyawa: NYAWA,
    tenaga: 100,
    hp: 1,
    wujud: 0,
    st: "diam",
    ts: 0,
    dur: 1.5,
    proyektil: [],
    lajur: 0,
    x: 0,
    x0: 0,
    loncat: 0,
    goyang: 0,
    waktu: 0,
    langkah: 0,
    latihan: null,
    lambat: 1,
    siklus: 0,
    pilihan: 0, // mode event: lawan yang dipilih
    sisa: ACARA.durasi,
    tLatih: 0,
  }
  const lawan = () => model[main.wujud],
    ATURAN = EVENT ? LAWAN.map((l, i) => ({ ...l, hp: ACARA.hp[i] })) : LAWAN,
    aturan = () => ATURAN[main.malam]
  const pusatLawan = (o = new THREE.Vector3()) =>
    o.set(
      lawan().g.position.x,
      TITIK[main.wujud] +
        (main.loncat ? Math.sin(main.loncat * Math.PI) * 1.9 : 0) -
        (main.st === "lemah" && main.wujud === 0 ? 0.5 : 0) +
        (main.angkat || 0),
      lawan().g.position.z + 0.3,
    )

  function wujudkan(i, asap) {
    if (asap) {
      semburkan(pusatLawan(), 46, [0x2a2030, 0x4a3a4c, 0x7a5a5c, 0xe9b03c], {
        v: 3.6,
        s: 3,
        u: 0.85,
        g: -1,
      })
      suara.bunyi("ganti")
    }
    model.forEach((m, k) => {
      m.g.visible = k === i
      Object.assign(m, { marah: 0, lemah: 0, tenang: 0, lari: 0, loncat: 0, lempar: 0 })
      m.g.scale.setScalar(1)
      m.isi.visible = true
    })
    main.wujud = i
    main.x = main.x0 = main.lajur = 0
    main.loncat = 0
    lawan().g.position.set(0, 0, RUMAH)
    model.forEach((m) => {
      m.isi.position.y = 0
    })
  }
  function status(st, dur) {
    main.st = st
    main.ts = 0
    main.dur = dur
  }
  const tanda = (s, awas) => {
    const e = $("#tanda")
    if (e.textContent !== s) {
      e.textContent = s
      e.classList.toggle("awas", !!awas)
    }
  }

  const bidikV = new THREE.Vector3(),
    arah = new THREE.Vector3(),
    tmp = new THREE.Vector3()
  function titikBidik(x, y, o) {
    arah
      .set(x * 2 - 1, 1 - y * 2, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize()
    const k = (lawan().g.position.z + 0.3 - cam.position.z) / arah.z
    return o.copy(cam.position).addScaledVector(arah, k)
  }
  // Bidikan harus menuju lawan, tapi dibantu: selisih tinggi tangan hampir tidak dihitung
  const terkunci = (k, c = pusatLawan()) =>
    Math.hypot(k.x - c.x, (k.y - c.y) * (masuk.mode === "kamera" ? 0.4 : 1)) <
    lawan().r + (masuk.mode === "kamera" ? 0.85 : 0.6)
  function serangGeni(a) {
    if (main.latihan === null && main.fase !== "duel") return
    if (masuk.tenaga || (masuk.tameng && masuk.mode !== "kamera")) return // pakai kamera: satu tangan boleh menangkis selagi yang lain menembak
    const besar = main.tenaga >= TENAGA.ambangBesar,
      biaya = besar ? TENAGA.bolaBesar : TENAGA.bola
    if (main.tenaga < biaya) {
      suara.bunyi("habis")
      main.kurang = 1.6
      return
    }
    main.tenaga -= biaya
    animKlik = 1
    nyalakan("geni")
    suara.bunyi("geni")
    const kam = masuk.mode === "kamera",
      beda = (q) => (q.ada > 0 && q.h ? Math.abs(q.h.x - a.kini) : 9),
      s = kam ? (beda(slot[0]) < beda(slot[1]) ? slot[0] : slot[1]) : slot[1]
    const g = buatApi(besar ? 1.75 : 1)
    g.position.set(s.x, s.y + 0.04, -1.1).applyMatrix4(cam.matrixWorld)
    const ke = titikBidik(kam ? arahX(a.x) : a.x, kam ? arahY(a.y) : a.y, new THREE.Vector3()),
      c = pusatLawan()
    if (a.pas || terkunci(ke, c)) ke.lerp(c, a.pas ? 1 : 0.85)
    scene.add(g)
    main.proyektil.push({ g, dari: g.position.clone(), ke, u: 0, d: 0.42, milik: 1, besar })
  }
  function serangAngin() {
    if (main.tenaga < TENAGA.angin) {
      suara.bunyi("habis")
      main.kurang = 0.5
      return
    }
    main.tenaga -= TENAGA.angin
    animAngin = 1
    nyalakan("angin")
    suara.bunyi("angin")
    main.angin = 0.001
    main.anginKena = main.dibanting = main.anginApi = false
    main.goyang = Math.max(main.goyang, 0.45)
    pusaran.userData.bahan.forEach((m, i) => m.color.set(WARNA_ANGIN[i]))
    pusaran.position.set(0, 0, 2.2)
    pusaran.visible = gores.visible = true
  }
  // Angin menghantam: lawan terangkat, berputar, lalu dibanting
  const TERBANG = 0.95
  function anginMenghantam() {
    const L = lawan(),
      st = main.st,
      w = main.wujud
    main.anginKena = true
    main.goyang = 0.8
    L.kena = 1
    semburkan(pusatLawan(), 30, [0xeef0dc, 0xa9cbc2, 0x93704a], { v: 5.5, s: 1.5, u: 0.8, naik: 2 })
    if (main.latihan !== null) return
    main.hp = Math.max(1, main.hp - 8)
    if (st === "lemah") {
      main.dur += TERBANG
      return
    }
    main.loncat = 0
    L.lari = 0
    main.zAngin = L.g.position.z
    lemahkan(TERBANG + (w === 1 ? (main.malam === 1 ? 3.7 : 2.8) : w === 2 ? 1.5 : 2.1))
  }
  function hentikanAngin() {
    main.angin = 0
    main.angkat = 0
    main.zAngin = null
    pusaran.visible = gores.visible = false
    dunia.angin = 0
    const i = lawan().isi
    i.position.y = 0
    main.putarL = 0
  }
  function gerakAngin(dt, t, t12) {
    const L = lawan(),
      a = (main.angin += dt),
      DATANG = 0.5,
      u = jepit(a / DATANG, 0, 1),
      v = jepit((a - DATANG) / TERBANG, 0, 1),
      habis = jepit((a - DATANG - TERBANG) / 0.35, 0, 1)
    const zL = L.g.position.z
    if (!main.anginKena) {
      pusaran.position.z = 2.2 + (RUMAH - 2.2) * u * u
      pusaran.position.x = main.x * u + Math.sin(a * 11) * 0.35 * (1 - u)
    } else {
      pusaran.position.z = zL
      pusaran.position.x = L.g.position.x
    }
    const besar = (0.42 + u * 0.68) * (1 + Math.sin(t12 * 40) * 0.035) * (1 + habis * 0.7)
    pusaran.scale.set(besar, besar * (1 - habis * 0.75), besar)
    pita.forEach(({ lv, v: k, u: q }) => {
      lv.rotation.y = -t * k
      lv.position.x = Math.sin(t * 7 + q * 3.4) * 0.26 * q
      lv.position.z = Math.cos(t * 6 + q * 3) * 0.18 * q
    })
    const g = jepit(a / 0.75, 0, 1)
    gores.visible = g < 1
    gores.scale.setScalar(0.75 + g * 0.9)
    gores.rotation.z = -a * 4.2
    gores.children.forEach((m, i) => {
      m.visible = g < 0.72 + (i % 4) * 0.08
    })
    dunia.angin = Math.sin(Math.min(1, a / (DATANG + TERBANG)) * Math.PI) ** 0.5 * (1 - habis)
    // debu, daun, dan kamboja terseret
    if (!habis && Math.random() < dt * 75) {
      const s = Math.random() * 6.28,
        h = Math.random() * 3.2,
        r = (0.6 + h * 0.4) * besar
      semburkan(
        tmp.set(
          pusaran.position.x + Math.cos(s) * r,
          h * besar,
          pusaran.position.z + Math.sin(s) * r,
        ),
        2,
        main.anginApi ? [0xffe08a, 0xe58a26, 0xb0321c] : [0xf6ead0, 0x54703f, 0x93704a, 0x3c5a3c],
        { v: 0.6, s: 1.1, u: 0.55, g: -1.5 },
      )
      for (let k = 1; k <= 2; k++)
        serpih[(sI + N - k) % N].v.add(arah.set(Math.sin(s) * 5, 1, -Math.cos(s) * 5))
    }
    if (Math.random() < dt * 26) {
      semburkan(tmp.set(6 + Math.random() * 2.5, 3.4 + Math.random(), -5), 1, [0xf6ead0], {
        v: 0.5,
        s: 1.3,
        u: 1.1,
        g: 1,
      })
      serpih[(sI + N - 1) % N].v.x -= 6
    }
    if (!main.anginKena && (u >= 1 || pusaran.position.z < zL + 0.5)) {
      if (u < 1) main.angin = DATANG
      anginMenghantam()
    }
    if (main.anginKena) {
      const berat = main.wujud === 2 ? 0.55 : 1
      main.angkat =
        v < 0.72
          ? Math.sin(((v / 0.72) * Math.PI) / 2) * 1.25 * berat
          : Math.max(0, 1 - ((v - 0.72) / 0.28) ** 2) * 1.25 * berat
      L.isi.position.y = main.angkat
      main.putarL = v < 1 ? (1 - (1 - v) ** 1.6) * Math.PI * 2 * (main.wujud === 2 ? 2 : 3) : 0
      if (main.zAngin != null)
        L.g.position.z = THREE.MathUtils.lerp(main.zAngin, RUMAH, Math.min(1, v * 1.4))
      main.goyang = Math.max(main.goyang, v < 1 ? 0.22 : 0)
      if (v >= 1 && !main.dibanting) {
        main.dibanting = true
        main.goyang = 1.25
        main.lambat = 0.08
        suara.bunyi("banting")
        L.kena = 1
        for (let i = 0; i < 26; i++) {
          const s = (i / 26) * 6.283
          semburkan(
            tmp.set(L.g.position.x + Math.cos(s) * 0.7, 0.15, L.g.position.z + Math.sin(s) * 0.7),
            1,
            [[0x93704a, 0x6b4a30, 0xb59468][i % 3]],
            { v: 0.3, s: 2.1, u: 0.6, g: 3, naik: 1.4 },
          )
          serpih[(sI + N - 1) % N].v.add(arah.set(Math.cos(s) * 5, 0, Math.sin(s) * 5))
        }
        if (main.latihan === 2) lanjutLatihan()
      }
    }
    if (habis >= 1) hentikanAngin()
  }
  function lukaiLawan(d, lemah, p) {
    // api yang masuk ke pusaran ikut berputar dan melukai lebih dalam
    if (main.angin && main.anginKena && !main.dibanting) {
      d *= 1.6
      if (!main.anginApi) {
        main.anginApi = true
        pusaran.userData.bahan.forEach((m, i) => m.color.set(WARNA_API[i]))
        suara.bunyi("geni")
      }
    }
    if (main.latihan !== null) {
      semburkan(p, 14, [0xffe08a, 0xe58a26])
      return
    }
    main.hp = Math.max(0, main.hp - d)
    lawan().kena = 1
    semburkan(
      p,
      lemah ? 26 : 9,
      lemah ? [0xffe08a, 0xe58a26, 0xa8301c, 0xf0dfb8] : [0x8d8574, 0x5b3d31],
      { v: lemah ? 5 : 3, s: lemah ? 1.6 : 0.9 },
    )
    suara.bunyi(lemah ? "kena" : "habis")
    if (lemah) {
      main.goyang = Math.max(main.goyang, 0.35)
      main.lambat = 0.12
    }
    if (main.hp <= 0) kalahkan()
  }
  function kenaPemain() {
    if (main.latihan !== null) return
    main.nyawa--
    main.goyang = 1
    suara.bunyi("luka")
    $("#luka").animate?.([{ opacity: 0.9 }, { opacity: 0 }], { duration: 480, easing: "steps(6)" })
    hudNyawa()
    semburkan(tmp.set(0, 1.8, 3.9), 22, [0xa8301c, 0xe58a26], { v: 3 })
    if (main.nyawa <= 0) akhiri("kalah")
  }
  function tangkis(p) {
    main.tenaga = Math.min(100, main.tenaga + TENAGA.bonusTangkis)
    main.goyang = Math.max(main.goyang, 0.3)
    suara.bunyi("tangkis")
    main.kilat = 1
    semburkan(p, 26, [0xe9b03c, 0xf0dfb8, 0xffffff], { v: 4.5, s: 0.9, u: 0.5 })
    main.tertangkis = true
  }
  function lemahkan(d) {
    status("lemah", d)
    lawan().marah = 0
    lawan().lari = 0
  }

  function gerakLawan(dt, t12) {
    const L = lawan(),
      a = aturan(),
      w = main.wujud
    main.ts += dt
    const u = Math.min(1, main.ts / main.dur),
      s = main.st
    if (main.latihan === null) {
      if (s === "diam") {
        L.marah = Math.max(0, L.marah - dt * 5)
        L.lemah = Math.max(0, L.lemah - dt * 4)
        L.lempar = 0
        if (w === 1 || (w === 3 && main.malam === 3)) {
          // pindah lajur
          if (main.loncat > 0) {
            main.loncat += dt / (w === 1 ? 0.5 : 0.8)
            main.x = THREE.MathUtils.lerp(main.x0, main.lajur, Math.min(1, main.loncat))
            if (main.loncat >= 1) {
              main.loncat = 0
              main.x = main.lajur
              if (w === 1)
                semburkan(tmp.set(main.x, 0.1, RUMAH), 6, [0x6b4a30, 0x93704a], { v: 1.6, u: 0.4 })
            }
          } else if (Math.random() < dt * (w === 1 ? 2.6 : 0.9) && u < 0.85) {
            main.x0 = main.x
            let k
            do k = [-2.3, 0, 2.3][Math.floor(Math.random() * 3)]
            while (k === main.x)
            main.lajur = k * (cam.aspect < 1 ? 0.45 : 1)
            main.loncat = 0.001
          }
        }
        tanda("")
        if (u >= 1 && !main.loncat) {
          status("ancang", a.ancang * (main.malam === 3 && w === 2 ? 1.2 : 1) * acak(0.95, 1.15))
          main.tipu = main.malam === 3 && Math.random() < 0.42
          suara.bunyi("ancang")
        }
      } else if (s === "ancang") {
        let m = u
        if (main.tipu) m = u < 0.38 ? u / 0.38 : u < 0.62 ? 0 : (u - 0.62) / 0.38 // tipuan: redup dulu, baru sungguhan
        if (main.tipu && u >= 0.62 && !main.bunyi2) {
          main.bunyi2 = true
          suara.bunyi("ancang")
        }
        L.marah = Math.min(1, m * 1.5)
        tanda(main.malam === 0 ? "Awas, Tameng!" : "Awas!", true)
        if (u >= 1) {
          main.bunyi2 = false
          main.tertangkis = false
          if (w === 2) {
            status("seruduk", 0.8)
            L.lari = 1
            suara.desis(0.8, 90, 300, 0.7)
          } else {
            const g =
              w === 1
                ? buatKelapa()
                : buatApi(1.35, w === 3 ? [0xeafcf0, 0x5fb09a, 0x1f5a5c] : undefined)
            g.position.copy(pusatLawan()).z += 0.7
            if (w === 1) {
              L.lempar = 1
              g.position.y += 0.9
            }
            scene.add(g)
            main.proyektil.push({
              g,
              dari: g.position.clone(),
              ke: new THREE.Vector3(0, 1.85, 4.0),
              u: 0,
              d: main.malam === 0 ? 0.95 : 0.78,
              milik: 0,
              lengkung: w === 1 ? 0.9 : 0.15,
            })
            suara.desis(0.7, 700, 200, 0.5)
            status("tunggu", 3)
          }
        }
      } else if (s === "tunggu") {
        L.marah = Math.max(0, L.marah - dt * 3)
        tanda("Awas!", true)
      } else if (s === "seruduk") {
        L.g.position.z = THREE.MathUtils.lerp(RUMAH, 2.3, u * u)
        tanda("Awas!", true)
        if (u >= 1) {
          L.lari = 0
          if (masuk.tameng && main.tenaga > 0) {
            tangkis(tmp.set(0, 1.7, 3.3))
            status("pental", 0.45)
          } else {
            kenaPemain()
            if (main.fase === "duel") status("mundur", 0.9)
          }
        }
      } else if (s === "pental" || s === "mundur") {
        L.g.position.z = THREE.MathUtils.lerp(2.3, RUMAH, s === "pental" ? 1 - (1 - u) ** 2 : u)
        if (s === "pental") L.g.position.y = Math.sin(u * Math.PI) * 1.3
        if (u >= 1) {
          L.g.position.y = 0
          s === "pental" ? lemahkan(a.lemah) : status("diam", acak(...a.diam))
        }
      } else if (s === "lemah") {
        L.lemah = Math.min(1, L.lemah + dt * 7)
        if (main.loncat) {
          main.loncat = 0
        }
        tanda(main.angin && !main.dibanting ? "Tembak ke pusaran!" : "Lengah, serang!")
        if (u >= 1) {
          main.siklus++
          if (main.malam === 3) {
            const urut = [0, 1, 3, 2, 1, 0, 3, 2]
            wujudkan(urut[(main.siklus - 1) % urut.length], true)
          }
          status("diam", acak(...a.diam))
        }
      }
    }
    if (s === "lemah" && !main.angin && L.g.position.z !== RUMAH) L.g.position.z = RUMAH
    if (s !== "takluk") L.g.position.x = Math.round(main.x * 14) / 14
    L.loncat = main.loncat
    L.kena = Math.max(0, L.kena - dt * 5)
    if (main.lt12 !== t12) {
      L.gerak(t12, 1 / 12)
      L.isi.position.x = L.kena ? Math.sin(t12 * 90) * 0.13 * L.kena : 0
      main.lt12 = t12
    }
    L.g.rotation.y = -Math.atan2(L.g.position.x, 9) * 1.2 + (main.putarL || 0)
  }

  function gerakProyektil(dt) {
    for (const p of main.proyektil) {
      p.u += dt / p.d
      const u = Math.min(1, p.u)
      p.g.position.lerpVectors(p.dari, p.ke, p.milik ? u : u * u * 0.35 + u * 0.65)
      if (p.lengkung) p.g.position.y += Math.sin(u * Math.PI) * p.lengkung
      const ek = p.g.userData.ek
      if (ek) {
        p.g.lookAt(p.milik ? p.dari : tmp.copy(p.dari))
        p.g.rotateZ(p.u * 9)
      } else p.g.rotation.x += dt * 13
      if (Math.random() < dt * 30 && ek)
        semburkan(p.g.position, 1, [0xe58a26, 0xffe08a], { v: 0.6, s: 0.8, u: 0.4, g: -1 })
      if (!p.milik && main.angin && !p.mati && pusaran.position.z < p.g.position.z + 0.8) {
        p.mati = true
        semburkan(p.g.position, 24, [0xd8e6d8, 0x8fb7b4], { v: 4 })
        lemahkan(aturan().lemah)
        continue
      }
      if (p.u < 1) continue
      p.mati = true
      if (p.milik) {
        const c = pusatLawan()
        if (main.st !== "takluk" && p.ke.distanceTo(c) < lawan().r + 0.45) {
          const lm = main.st === "lemah",
            a = aturan(),
            k = main.malam === 3 && main.wujud === 2 ? LAWAN[2] : a
          lukaiLawan((p.besar ? 27 : 10 * (lm ? k.kecil : 1)) * (lm ? 1 : k.jaga), lm, p.g.position)
          if (main.latihan === 0) lanjutLatihan()
        } else {
          semburkan(p.g.position, 8, [0xe58a26, 0x8f2417], { v: 2 })
          main.meleset = 1.2
        }
      } else if (masuk.tameng && main.tenaga > 0) {
        tangkis(p.g.position)
        lemahkan(aturan().lemah)
      } else {
        kenaPemain()
        if (main.fase === "duel") status("diam", acak(...aturan().diam))
      }
    }
    main.proyektil = main.proyektil.filter((p) => {
      if (p.mati) buang(p.g)
      return !p.mati
    })
  }
  function buang(g) {
    scene.remove(g)
    g.traverse((o) => {
      o.geometry?.dispose()
      if (o.isMesh && !o.userData.ink) o.material.dispose()
    })
  }

  function gerakIsi(dt, t, aktif) {
    const u = main.tenaga / 100,
      tenang = tenangGerak.matches
    if (aktif) {
      if (!isi.aktif) {
        isi.penuh = main.tenaga >= 99 // sudah penuh sejak awal: tidak perlu meledak
        isi.nada = Math.floor(u * 10)
        if (!isi.penuh) suara.desis(0.8, 120, 900, 0.5, 2)
      }
      if (Math.floor(u * 10) > isi.nada) {
        isi.nada = Math.floor(u * 10)
        if (u < 0.99) suara.naik(u)
      }
      if (!isi.penuh && main.tenaga >= 99) {
        isi.penuh = true
        isi.ledak = 0
        suara.bunyi("penuh")
        main.goyang = Math.max(main.goyang, 0.9)
        main.lambat = 0.2
        isi.g.getWorldPosition(tmp)
        semburkan(tmp, 60, [0xffd030, 0xffa21a, 0xff6a10, 0xd8300c], {
          v: 2.6,
          s: 0.5,
          u: 0.8,
          g: 0.8,
        })
      }
      if (!isi.penuh) main.goyang = Math.max(main.goyang, u * u * 0.16)
      // bara tersedot berpilin ke telapak
      if (Math.random() < dt * (25 + u * 55)) {
        const a = acak(0, 6.28),
          R = acak(0.5, 0.75)
        tmp.set(Math.cos(a) * R, -0.25 + Math.sin(a) * R, -1.05).applyMatrix4(cam.matrixWorld)
        semburkan(tmp, 1, [[0xffa21a, 0xffd030, 0xff6a10][Math.floor(acak(0, 3))]], {
          v: 0.05,
          s: 0.26,
          u: 0.42,
          g: 0,
        })
        serpih[(sI + N - 1) % N].v.set(
          (-Math.cos(a) - Math.sin(a) * 0.7) * R * 2.1,
          (-Math.sin(a) + Math.cos(a) * 0.7) * R * 2.1,
          0,
        )
      }
    }
    isi.aktif = aktif
    isi.ada = jepit(isi.ada + (aktif ? dt * 5 : -dt * 4.5), 0, 1)
    isi.ledak += dt
    isi.g.visible = isi.ada > 0
    if (!isi.g.visible) return
    const e = isi.ada * isi.ada * (3 - 2 * isi.ada),
      kilat = Math.max(0, 1 - isi.ledak / 0.45),
      denyut = Math.sin(t * (6 + u * 12)) * (tenang ? 0.01 : 0.045)
    isi.putar += dt * (tenang ? 0.6 : 1.5 + u * u * 9)
    isi.g.scale.setScalar(e * (cam.aspect < 1 ? 0.62 : 1))
    isi.sinar.rotation.z = -isi.putar * 0.16
    isi.sinar.scale.setScalar(0.35 + u * 0.6 + denyut + kilat * 0.6)
    isi.sinar.material.opacity = 0.12 + u * 0.38
    isi.pendar.forEach((m, i) => {
      m.scale.setScalar(0.25 + u * 0.5 + denyut * (i + 1) * 0.6 + kilat * (tenang ? 0.2 : 0.9))
      m.material.opacity = 0.2 + u * 0.3 + i * 0.1
    })
    isi.kelopak.forEach(({ p, m, urut, luar }, i) => {
      // mekar satu per satu dari atas, dengan sedikit lentingan
      const v = jepit((u - urut * 0.6) / 0.3, 0, 1),
        k = 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2
      m.visible = v > 0.02
      m.scale.setScalar(Math.max(0.01, k) * 0.66 * (1 + kilat * 0.35 + denyut * 0.5))
      p.rotation.z = (i / 16) * 6.283 + (luar ? 1 : -1) * isi.putar * 0.045
      m.material.color.set(luar ? C.bata : C.emas)
      if (isi.penuh) m.material.color.lerp(CAHAYA, 0.25 + kilat * 0.6)
    })
    isi.pita.forEach(({ m, arah: a, o }) => {
      m.rotation.z = o + isi.putar * a
      m.scale.set(0.6 + u * 0.35, (0.6 + u * 0.35) * a, 1)
    })
    isi.garis.forEach(({ m, o }) => {
      const v = (t * (1.1 + u * 1.3) + o) % 1
      m.visible = aktif && !isi.penuh && !tenang
      m.position.y = 0.95 - v * v * 0.75
      m.scale.set(1, 1.1 - v * 0.8, 1)
    })
    isi.cincin.forEach((m, i) => {
      const v = (isi.ledak - i * 0.09) / 0.6
      m.visible = v > 0 && v < 1
      m.scale.setScalar(0.4 + (1 - (1 - jepit(v, 0, 1)) ** 3) * 4)
      m.material.opacity = 1 - jepit(v, 0, 1) ** 2
    })
  }
  function gerakJurus(dt, t, t12) {
    const duel = main.fase === "duel"
    if (!duel) masuk.aksi.length = 0
    while (masuk.aksi.length) {
      const a = masuk.aksi.shift()
      if (a.jurus === "geni") serangGeni(a)
      else if (!main.angin) serangAngin()
    }
    const tm = duel && masuk.tameng && main.tenaga > 0
    main.bukaT = jepit((main.bukaT || 0) + (tm ? dt * 9 : -dt * 7), 0, 1)
    tameng.visible = main.bukaT > 0
    main.kilat = Math.max(0, (main.kilat || 0) - dt * 4)
    tameng.scale.setScalar(main.bukaT * (1 + main.kilat * 0.25) * (cam.aspect < 1 ? 0.62 : 1))
    tameng.rotation.z = t12 * 0.7
    if (tm) {
      main.tenaga = Math.max(0, main.tenaga - dt * TENAGA.tamengPerDetik)
      if (main.latihan === 1 && (main.tahan = (main.tahan || 0) + dt) > 0.8) lanjutLatihan()
    } else if (duel && masuk.tenaga) {
      main.tenaga = Math.min(100, main.tenaga + dt * TENAGA.isiPerDetik)
      if (main.latihan === 3 && main.tenaga >= 99) lanjutLatihan()
    } else if (duel) main.tenaga = Math.min(100, main.tenaga + dt * TENAGA.pulihPerDetik)
    if (main.angin) {
      gerakAngin(dt, t, t12)
    }
    {
      const u = masuk.mode === "kamera" && duel && !main.angin ? pembaca.anginU : 0,
        q = slot.find((k) => k.ada > 0 && k.h?.pose === "tunjuk")
      putarJari.visible = u > 0.08 && !!q
      if (putarJari.visible) {
        putarJari.position.copy(q.t.g.position).add(q.t.p[8])
        putarJari.position.z += 0.02
        putarJari.rotation.z = -t * 9
        putarJari.scale.setScalar(0.8 + u * 0.75)
        putarJari.children.forEach((m, i) => {
          m.visible = i < u * 12
        })
      }
    }
    ;[bidik, bidik2].forEach((b, i) => {
      const kam = masuk.mode === "kamera",
        q = slot[i],
        v =
          duel &&
          !masuk.tenaga &&
          (kam ? q.ada > 0 && q.h && q.h.pose !== "kepal" : i === 0 && !masuk.tameng)
      if (v) {
        titikBidik(kam ? q.bx : masuk.bx, kam ? q.by : masuk.by, bidikV)
        if (b.visible) b.position.lerp(bidikV, 1 - Math.exp(-dt * 20))
        else b.position.copy(bidikV)
        b.lookAt(cam.position)
        const k = terkunci(b.position)
        b.scale.setScalar(k ? 0.95 : 1.25)
        b.userData.m.color.copy(k ? KENA : PUTIH)
        b.rotateZ(k ? Math.PI / 4 : 0)
      }
      b.visible = !!v
    })
  }

  // ---------- latihan ----------
  const SENTUH = matchMedia("(pointer: coarse)").matches
  if (SENTUH) $("#btnMouse").textContent = "Main pakai sentuhan"
  function tampilAjar() {
    const i = main.latihan,
      e = $("#ajar")
    e.hidden = i === null
    if (i === null) return
    e.children[0].textContent = AJAR[i][0]
    e.children[1].textContent =
      masuk.mode === "kamera" ? AJAR[i][1] : SENTUH ? AJAR_SENTUH[i] : AJAR[i][2]
    main.tahan = 0
    main.tenaga = i === 3 ? 30 : 100
  }
  function lanjutLatihan() {
    suara.bunyi("tangkis")
    main.latihan++
    if (main.latihan > 3) selesaiLatihan()
    else tampilAjar()
  }
  function selesaiLatihan() {
    main.latihan = null
    main.fase = "pindah" // duel sungguhan baru mulai setelah tirai: jangan ada luka atau waktu yang terhitung
    tampilAjar()
    gerakContoh(null)
    pembuka(EVENT ? main.pilihan : 0)
  }
  $("#ajar button").onclick = selesaiLatihan

  // ---------- alur babak ----------
  const tunda = (d) => new Promise((r) => setTimeout(r, d))
  let jatah = 0
  async function tirai(f) {
    const e = $("#tirai")
    e.classList.add("tutup")
    await tunda(470)
    f()
    await tunda(130)
    e.classList.remove("tutup")
  }
  function bersih() {
    main.proyektil.forEach((p) => buang(p.g))
    main.proyektil = []
    hentikanAngin()
  }
  function babak(m, h, p, tombol, lanjut, detik, awal) {
    const e = $("#babak"),
      b = e.querySelector("button"),
      id = ++jatah
    $("#keAwal").hidden = !(awal && masuk.mode === "kamera")
    e.hidden = false
    $("#hud").hidden = true
    e.children[0].textContent = m
    e.children[1].textContent = h
    e.children[2].textContent = p
    let n = detik
    const tulis = () => {
      b.textContent = detik ? `${tombol} (${n})` : tombol
    }
    tulis()
    const go = () => {
      if (id !== jatah) return
      jatah++
      clearInterval(iv)
      lanjut()
    }
    b.onclick = go
    const iv = detik
      ? setInterval(() => {
          if (id !== jatah) return clearInterval(iv)
          if (document.hidden || (masuk.mode === "kamera" && masuk.hilang > 1.5)) return
          n--
          n <= 0 ? go() : tulis()
        }, 1000)
      : 0
  }
  function pembuka(i) {
    tirai(() => {
      main.fase = "pembuka"
      main.malam = i
      bersih()
      main.siklus = 0
      main.nyawa = NYAWA
      main.tenaga = 100
      main.hp = ATURAN[i].hp
      main.sisa = ACARA.durasi
      dunia.atur(i)
      wujudkan(i)
      status("diam", 1.6)
      suara.ramai = false
      suara.tempo = 1
      suara.jalan && suara.gong()
      babak(
        EVENT
          ? `Lawan ${ACARA.tingkat[i].toLowerCase()}, ${ACARA.durasi} detik`
          : `Malam ${i + 1} dari 4`,
        NAMA[i],
        LAWAN[i].petunjuk,
        "Mulai duel",
        () => {
          $("#babak").hidden = true
          $("#hud").hidden = false
          $("#waktu").hidden = !EVENT
          $("#namaLawan").textContent = NAMA[i]
          hudNyawa()
          main.fase = "duel"
          hitungMain()
          status("diam", 1.6)
          suara.ramai = true
        },
        6,
      )
    })
  }
  function kalahkan() {
    if (main.st === "takluk") return
    hentikanAngin()
    status("takluk", 3)
    main.fase = "takluk"
    suara.ramai = false
    suara.bunyi("menang")
    tanda("")
    main.proyektil.forEach((p) => {
      p.mati = true
    })
    lawan().marah = 0
    if (EVENT) return
    try {
      localStorage.setItem(KUNCI_MALAM, main.malam < 3 ? Math.max(simpan, main.malam + 1) : 0)
    } catch {
      /* tidak apa-apa */
    }
  }
  function akhiri() {
    if (EVENT) {
      suara.bunyi("kalah")
      tampilHasil("kalah")
      return
    }
    hentikanAngin()
    main.fase = "kalah"
    suara.ramai = false
    suara.bunyi("kalah")
    lawan().marah = 0
    babak(
      `Malam ${main.malam + 1} dari 4`,
      "Lampumu padam",
      main.hp < aturan().hp * 0.35
        ? `Tinggal sedikit lagi. ${NAMA[main.malam]} sudah kewalahan.`
        : aturan().petunjuk,
      "Ulangi malam ini",
      () => pembuka(main.malam),
      12,
      true,
    )
  }
  function gerakTakluk(dt, t12) {
    const L = lawan()
    main.ts += dt
    L.lemah = Math.max(0, L.lemah - dt * 2)
    L.tenang = Math.min(1, main.ts / 1.1)
    // dinetralkan, bukan dimusnahkan: tubuhnya luruh jadi kelopak kamboja
    if (main.ts > 1.1) {
      const u = jepit((main.ts - 1.1) / 1.5, 0, 1)
      L.g.scale.setScalar(Math.max(0.001, 1 - u * u))
      if (u < 1 && Math.random() < dt * 60)
        semburkan(pusatLawan(), 3, [0xf6ead0, 0xffffff, 0xf3d694], {
          v: 1.6,
          s: 1.5,
          u: 2.2,
          g: -0.5,
        })
      if (u >= 1) L.g.visible = false
    }
    if (main.lt12 !== t12) {
      L.gerak(t12, 1 / 12)
      main.lt12 = t12
    }
    if (main.ts > 3.3 && EVENT) tampilHasil("menang")
    else if (main.ts > 3.3) {
      if (main.malam < 3) {
        main.fase = "antara"
        simpan = Math.max(simpan, main.malam + 1)
        babak(
          `Malam ${main.malam + 1} selesai`,
          `${NAMA[main.malam]} luruh`,
          `Tersisa ${3 - main.malam} malam lagi.`,
          "Malam berikutnya",
          () => pembuka(main.malam + 1),
          4,
        )
      } else {
        main.fase = "antara"
        tirai(() => {
          dunia.atur("fajar")
          main.fase = "tamat"
          babak(
            "Keempat malam selesai",
            "Fajar datang",
            "Yang gelap kembali seimbang dengan yang terang, dan desa bisa tidur lagi.",
            masuk.mode === "kamera" ? "Selesai" : "Main lagi",
            () => {
              simpan = 0
              keJudul()
            },
            masuk.mode === "kamera" ? 15 : 0,
          )
        })
      }
    }
  }

  // ---------- mode event: pilih lawan, satu duel, hasil ----------
  let fotoLawan = []
  // potret tiap lawan untuk kartunya, diambil dari model 3D-nya langsung
  function potret() {
    const k = new THREE.PerspectiveCamera(40, 4 / 3, 0.05, 120)
    gerakSerpih(0)
    bidik.visible = bidik2.visible = false
    dunia.tampilDepan(false)
    renderer.setPixelRatio(1)
    renderer.setSize(480, 360, false)
    fotoLawan = NAMA.map((_, i) => {
      dunia.atur(i)
      wujudkan(i)
      lawan().gerak(0.5, 1 / 12)
      k.position.set(0.7, TITIK[i] + 0.15, RUMAH + 4.6)
      k.lookAt(0, TITIK[i], RUMAH)
      renderer.render(scene, k)
      return kanvasEl.toDataURL("image/jpeg", 0.85)
    })
    ukuran()
  }
  /** Hitung mundur yang batal sendiri kalau pemain sudah pindah layar */
  function hitungMundur(detik, tulis, habis) {
    const id = ++jatah
    let n = detik
    tulis(n)
    const iv = setInterval(() => {
      if (id !== jatah) return clearInterval(iv)
      if (document.hidden) return
      n--
      if (n > 0) return tulis(n)
      clearInterval(iv)
      habis()
    }, 1000)
  }
  function bukaPilih() {
    if (main.fase === "pindah") return
    main.fase = "pindah"
    tirai(() => {
      main.fase = "pilih"
      $("#judul").hidden = true
      const e = $("#pilihLawan")
      e.hidden = false
      const pilih = (i) => {
        if (main.fase !== "pilih") return
        jatah++
        main.pilihan = i
        main.fase = "pindah"
        mulaiMain(0)
      }
      e.querySelector(".daftar").replaceChildren(
        ...NAMA.map((nama, i) => {
          const b = document.createElement("button"),
            isian = [
              ["b", nama],
              ["em", `${ACARA.tingkat[i]}, skor ×${ACARA.kali[i].toLocaleString("id-ID")}`],
              ["span", ACARA.ciri[i]],
            ],
            g = document.createElement("img")
          b.className = "b kartuLawan"
          b.dataset.tingkat = i
          g.src = fotoLawan[i]
          g.alt = ""
          b.append(
            g,
            ...isian.map(([t, s]) => {
              const x = document.createElement(t)
              x.textContent = s
              return x
            }),
          )
          b.onclick = () => pilih(i)
          return b
        }),
      )
      incar.jeda = 0.8
      hitungMundur(
        ACARA.waktuPilih,
        (n) => {
          e.lastElementChild.textContent =
            (masuk.mode === "kamera" ? "Tahan tanganmu di atas kartu. " : "") +
            `Otomatis ${NAMA[0]} dalam ${n}`
        },
        () => pilih(0),
      )
    })
  }
  function tampilHasil(akhir) {
    if (main.fase === "hasil") return
    const i = main.malam,
      menang = akhir === "menang",
      luka = 1 - main.hp / aturan().hp,
      skor = hitungSkor({ menang, nyawa: main.nyawa, sisa: main.sisa, luka, lawan: i }),
      { papan, baru, peringkat } = catatSkor({ skor, lawan: i, menang })
    main.fase = "hasil"
    suara.ramai = false
    suara.tempo = 1
    lawan().marah = 0
    tanda("")
    const id = ++jatah
    tirai(() => {
      if (id !== jatah) return
      bersih()
      if (!menang) wujudkan(i)
      $("#hud").hidden = true
      const e = $("#hasil"),
        [m, h, angka, p, b] = e.querySelector(".skor").children
      e.hidden = false
      m.textContent = `Pemain ${baru.no}, peringkat ${peringkat} hari ini`
      h.textContent = menang
        ? `${NAMA[i]} luruh!`
        : akhir === "waktu"
          ? "Waktu habis"
          : "Lampumu padam"
      p.textContent = menang
        ? `Sisa ${main.nyawa} lampu dan ${Math.floor(main.sisa)} detik, skor ×${ACARA.kali[i].toLocaleString("id-ID")}`
        : `${NAMA[i]} terluka ${Math.round(luka * 100)}%, skor ×${ACARA.kali[i].toLocaleString("id-ID")}`
      // lima teratas, ditambah baris pemain ini kalau ada di bawahnya
      const baris = papan.daftar.slice(0, 5).map((d, k) => [d, k + 1])
      if (peringkat > 5) baris.push([baru, peringkat])
      e.querySelector("ol").replaceChildren(
        ...baris.map(([d, k]) => {
          const li = document.createElement("li")
          li.classList.toggle("ini", d === baru)
          for (const s of [k, `Pemain ${d.no}`, NAMA[d.lawan], d.skor.toLocaleString("id-ID")]) {
            const x = document.createElement("span")
            x.textContent = s
            li.append(x)
          }
          return li
        }),
      )
      const mulai = performance.now()
      const naik = () => {
        const u = tenangGerak.matches ? 1 : jepit((performance.now() - mulai) / 1100, 0, 1)
        angka.textContent = Math.round(skor * (1 - (1 - u) ** 3)).toLocaleString("id-ID")
        if (u < 1 && !e.hidden) requestAnimationFrame(naik)
      }
      naik()
      if (peringkat === 1) suara.bunyi("penuh")
      incar.jeda = 2.5 // tangan yang masih terangkat jangan langsung menutup layar ini
      b.onclick = keJudul
      hitungMundur(ACARA.waktuHasil, (n) => (b.textContent = `Selesai (${n})`), keJudul)
    })
  }
  function gerakAcara(dt, jeda) {
    if (main.fase !== "duel") return
    if (main.latihan !== null) {
      main.tLatih += dt
      if (main.tLatih > ACARA.latihanMaks) selesaiLatihan()
      return
    }
    const e = $("#waktu"),
      lama = Math.ceil(main.sisa)
    if (!jeda) main.sisa = Math.max(0, main.sisa - dt)
    const n = Math.ceil(main.sisa)
    e.textContent = n
    e.classList.toggle("mepet", n <= 10)
    if (n !== lama && n <= 10 && n > 0) suara.bunyi("habis")
    if (main.sisa <= 0) {
      suara.jalan && suara.gong()
      tampilHasil("waktu")
    }
  }

  // ---------- HUD ----------
  const LAMPU =
    '<svg viewBox="0 0 48 56"><path class="a" d="M24 2C36 16 37 30 24 34C11 30 12 16 24 2Z" fill="#f2a02e" stroke="#120c0a" stroke-width="4"/><path class="a" d="M24 14C30 22 30 29 24 31C18 29 18 22 24 14Z" fill="#fff0b8"/><path d="M3 34H45Q41 53 24 53T3 34Z" fill="#9a5f30" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/></svg>'
  $("#nyawa").innerHTML = LAMPU.repeat(NYAWA)
  function hudNyawa() {
    ;[...$("#nyawa").children].forEach((e, i) => e.classList.toggle("padam", i >= main.nyawa))
    $("#nyawa").setAttribute("aria-label", `Nyawa ${main.nyawa} dari ${NYAWA}`)
  }
  const kartu = Object.fromEntries(
      [...document.querySelectorAll("#kartu button")].map((b) => [b.dataset.j, b]),
    ),
    nyala = {}
  function nyalakan(j) {
    nyala[j] = 0.35
  }
  function hud(dt) {
    $("#tenagaBar i").style.transform = `scaleX(${main.tenaga / 100})`
    $("#tenagaBar").classList.toggle("penuh", main.tenaga >= TENAGA.ambangBesar)
    $("#tenagaBar").classList.toggle("mengisi", !!isi.aktif)
    $("#darah i").style.transform = `scaleX(${main.latihan === null ? main.hp / aturan().hp : 1})`
    main.kurang = Math.max(0, (main.kurang || 0) - dt)
    for (const j in kartu) {
      nyala[j] = Math.max(0, (nyala[j] || 0) - dt)
      kartu[j].classList.toggle(
        "nyala",
        nyala[j] > 0 || (j === "tameng" && masuk.tameng) || (j === "tenaga" && masuk.tenaga),
      )
    }
    main.meleset = Math.max(0, (main.meleset || 0) - dt)
    if (main.meleset && main.st !== "ancang" && main.fase === "duel")
      tanda("Meleset, arahkan ke lawan")
    else if (main.latihan !== null) tanda("")
    if (main.kurang > 0 && main.fase === "duel") tanda("Tenaga habis, isi dulu!", true)
    kartu.geni.classList.toggle("kurang", main.tenaga < TENAGA.bola)
    kartu.angin.classList.toggle("kurang", main.tenaga < TENAGA.angin)
    $("#hilang").hidden = !(masuk.mode === "kamera" && masuk.hilang > 1.2)
    $("#hilang").textContent =
      masuk.hilang > 10
        ? `Kembali ke awal dalam ${Math.max(1, Math.ceil(PERGI_SETELAH - masuk.hilang))}`
        : "Angkat tanganmu ke arah kamera"
  }
  // Satu permainan dihitung sekali, saat duel pertamanya mulai. Gagal pun tidak boleh mengganggu game.
  function hitungMain() {
    if (main.terhitung) return
    main.terhitung = true
    // Tidak ada gtag (ID belum diisi atau diblokir): lewati saja
    window.gtag?.("event", "main_duel", {
      lawan: NAMA[main.malam],
      mode: EVENT ? "event" : "cerita",
    })
  }
  function siapkanHud() {
    main.terhitung = false
    for (const j in kartu)
      kartu[j].children[0].textContent =
        masuk.mode === "kamera" ? KARTU[j][0] : SENTUH ? KARTU_SENTUH[j] : KARTU[j][1]
    $("#intip").hidden = masuk.mode !== "kamera"
    $("#waktu").hidden = true
  }
  $("#bisu").onclick = (e) => {
    main.bisu = !main.bisu
    suara.bisu(main.bisu)
    e.target.textContent = main.bisu ? "Suara: mati" : "Suara: nyala"
    e.target.blur()
  }

  function mulaiMain(i) {
    siapkanHud()
    suara.mulai()
    if (i > 0) {
      $("#judul").hidden = true
      pembuka(i)
      return
    }
    tirai(() => {
      $("#judul").hidden = $("#pilihLawan").hidden = true
      $("#hud").hidden = false
      main.tLatih = 0
      main.sisa = ACARA.durasi
      main.fase = "duel"
      main.malam = 0
      main.latihan = 0
      main.nyawa = NYAWA
      wujudkan(0)
      hudNyawa()
      $("#namaLawan").textContent = "Latihan"
      tanda("")
      tampilAjar()
    })
  }
  const tombolBaru = (daftar) =>
    daftar.map(([s, f, utama]) => {
      const b = document.createElement("button")
      b.className = "b" + (utama ? " utama" : "")
      b.textContent = s
      b.onclick = f
      return b
    })
  function siapPilih(kembali) {
    const e = $("#pilihMalam"),
      awal = $("#btnKamera").parentElement,
      tangan = masuk.mode === "kamera"
    document.body.classList.toggle("tangan", tangan)
    if (!tangan && kembali) {
      awal.hidden = false
      e.hidden = true
      return
    }
    if (EVENT) {
      if (!tangan) return bukaPilih()
      e.replaceChildren(...tombolBaru([["Mulai", bukaPilih, true]]))
      e.hidden = false
      awal.hidden = true
      $("#pesan").textContent = "Angkat satu tangan, lalu tahan di atas tombol."
      return
    }
    if (!tangan && !simpan) {
      mulaiMain(0)
      return
    }
    const lanjut = simpan ? [[`Lanjut malam ${simpan + 1}`, () => mulaiMain(simpan), !tangan]] : []
    e.replaceChildren(
      ...tombolBaru(
        tangan
          ? [
              ["Mulai", () => mulaiMain(0), true],
              [
                "Langsung duel",
                () => {
                  $("#judul").hidden = true
                  siapkanHud()
                  pembuka(0)
                },
              ],
              ...lanjut,
            ]
          : [...lanjut, ["Dari awal", () => mulaiMain(0)]],
      ),
    )
    e.hidden = false
    awal.hidden = true
    $("#pesan").textContent = tangan ? "Angkat satu tangan, lalu tahan di atas tombol." : ""
  }
  function teksJudul() {
    const [juara] = bacaPapan().daftar
    $("#judul p").textContent =
      `Satu duel, ${ACARA.durasi} detik, lawan pilihanmu.` +
      (juara ? ` Skor tertinggi hari ini ${juara.skor.toLocaleString("id-ID")}.` : "")
  }
  // Kembali ke layar judul, siap untuk pemain berikutnya
  function keJudul() {
    jatah++
    main.fase = "pindah"
    suara.ramai = false
    suara.tempo = 1
    tirai(() => {
      bersih()
      main.latihan = null
      tampilAjar()
      gerakContoh(null)
      main.fase = "judul"
      main.malam = 0
      dunia.atur(0)
      wujudkan(0)
      status("diam", 1.6)
      $("#babak").hidden = true
      $("#hud").hidden = $("#pilihLawan").hidden = $("#hasil").hidden = true
      $("#judul").hidden = false
      if (EVENT) teksJudul()
      siapPilih(true)
    })
  }
  $("#keAwal").onclick = keJudul

  // ---------- menu tanpa mouse: tahan tangan di atas tombol ----------
  const kursorV = new THREE.Vector3(),
    incar = { el: null, u: 0, jeda: 0, x: 0, y: 0 }
  function gerakMenu(dt) {
    const k = $("#kursor"),
      menu = masuk.mode === "kamera",
      s = slot
        .filter((q) => q.ada > 0 && q.p3)
        .sort((a, b) => b.t.g.position.y - a.t.g.position.y)[0] // tangan yang paling terangkat
    incar.jeda = Math.max(0, incar.jeda - dt)
    let kena = null
    if (menu && s) {
      kursorV.copy(s.t.g.position)
      if (main.fase === "duel") kursorV.y += 0.105
      kursorV.applyMatrix4(cam.projectionMatrix)
      incar.x = (kursorV.x * 0.5 + 0.5) * innerWidth
      incar.y = (0.5 - kursorV.y * 0.5) * innerHeight
      if (!incar.jeda && !$("#tirai").classList.contains("tutup"))
        for (const b of document.querySelectorAll(".lapis .b, #ajar button")) {
          const r = b.getBoundingClientRect(),
            p = main.fase === "duel" ? 0 : 14
          if (
            r.width &&
            !b.disabled &&
            incar.x > r.left - p &&
            incar.x < r.right + p &&
            incar.y > r.top - p &&
            incar.y < r.bottom + p
          ) {
            kena = b
            break
          }
        }
    }
    if (kena !== incar.el) {
      incar.el?.classList.remove("incar")
      kena?.classList.add("incar")
      incar.el = kena
      incar.u = 0
      if (kena) suara.bunyi("habis")
    }
    if (kena) {
      incar.u += dt / TAHAN_TOMBOL
      if (incar.u >= 1) {
        kena.classList.remove("incar")
        incar.el = null
        incar.u = 0
        incar.jeda = 1
        suara.bunyi("tangkis")
        kena.click()
      }
    }
    k.hidden =
      !(menu && s && (main.fase !== "duel" || kena)) ||
      main.fase === "takluk" ||
      main.fase === "pindah"
    k.style.transform = `translate(${incar.x}px,${incar.y}px)`
    k.style.setProperty("--u", incar.u)
    // pemain pergi: kembali ke judul dan hapus kemajuannya
    if (menu && masuk.hilang > PERGI_SETELAH && !["judul", "pindah"].includes(main.fase)) {
      simpan = 0
      try {
        if (!EVENT) localStorage.removeItem(KUNCI_MALAM)
      } catch {
        /* tidak apa-apa */
      }
      keJudul()
    }
    $("#ketukSuara").hidden = !(menu && main.fase === "judul" && suara.ac && !suara.jalan)
  }
  for (const n of ["pointerdown", "keydown"])
    on(window, n, () => {
      if (suara.ac && !suara.jalan) suara.ac.resume()
    })
  $("#btnMouse").onclick = () => {
    suara.mulai()
    masuk.mode = "mouse"
    siapPilih()
  }
  $("#btnKamera").onclick = async () => {
    const b = $("#btnKamera")
    if (b.disabled) return
    const m = $("#muat"),
      i = m.firstElementChild,
      p = $("#pesan")
    b.disabled = true
    suara.mulai()
    p.textContent = "Menyalakan kamera…"
    try {
      if (!window.isSecureContext) throw Object.assign(new Error(), { name: "SecurityError" })
      if (!navigator.mediaDevices?.getUserMedia)
        throw Object.assign(new Error(), { name: "NotFoundError" })
      await pelacak.mulai((v) => {
        m.hidden = false
        i.style.width = v * 100 + "%"
        p.textContent = v < 0.97 ? "Memuat pembaca gerakan tangan…" : "Menyiapkan…"
      })
      masuk.mode = "kamera"
      m.hidden = true
      p.textContent = ""
      siapPilih()
    } catch (e) {
      m.hidden = true
      pelacak.berhenti()
      console.warn(e)
      p.textContent =
        e.name === "NotAllowedError"
          ? "Kamera belum diizinkan. Kalau barusan kamu mengizinkan, klik lagi. Kalau tetap tidak bisa, main pakai mouse."
          : e.name === "SecurityError"
            ? "Kamera hanya jalan di localhost atau alamat https."
            : e.name === "NotFoundError"
              ? "Kamera tidak ditemukan di sini. Kamu tetap bisa main pakai mouse."
              : e.name === "NotReadableError"
                ? "Kamera sedang dipakai aplikasi lain. Tutup dulu, lalu coba lagi."
                : "Pembaca gerakan tangan gagal dimuat. Muat ulang halaman, atau main pakai mouse."
    }
    b.disabled = false
  }
  // Izin kamera sudah ada: langsung nyala tanpa klik
  navigator.permissions
    ?.query({ name: "camera" })
    .then((r) => {
      if (r.state === "granted" && !masuk.mode) $("#btnKamera").click()
    })
    .catch(() => {})
  // Mode kios (?kiosk=1): kamera dinyalakan tanpa klik sama sekali
  if (new URLSearchParams(location.search).has("kiosk")) $("#btnKamera").click()
  else $("#btnKamera").focus({ preventScroll: true })
  on(window, "pagehide", () => pelacak.berhenti())

  // ---------- putaran utama ----------
  if (EVENT) {
    potret()
    teksJudul()
  }
  dunia.atur(0)
  wujudkan(0)
  let lalu = performance.now(),
    T = 0
  const lihat = LIHAT.clone(),
    ke = new THREE.Vector3()
  function langkah(dtA) {
    main.lambat = Math.min(1, main.lambat + dtA * 5)
    const dt = dtA * main.lambat
    T += dt
    const t12 = Math.floor(T * 12) / 12
    const f = main.fase,
      jeda = f === "duel" && masuk.mode === "kamera" && masuk.hilang > 1.2
    gerakTangan(dtA, T)
    gerakContoh(
      f === "duel" && main.latihan !== null
        ? ["geni", "tameng", "angin", "tenaga"][main.latihan]
        : null,
      T,
    )
    if (f === "duel" && !jeda) {
      gerakJurus(dt, T, t12)
      gerakProyektil(dt)
      if (main.fase === "duel") gerakLawan(dt, t12)
      suara.tempo =
        1 +
        (1 - main.nyawa / NYAWA) * 0.4 +
        (main.latihan === null ? (1 - main.hp / aturan().hp) * 0.15 : 0)
    } else {
      if (f !== "duel") {
        masuk.aksi.length = 0
        bidik.visible = bidik2.visible = false
        main.bukaT = 0
        tameng.visible = false
        for (const s of slot) if (masuk.mode !== "kamera") s.t.g.visible = false
      }
      if (f === "takluk") {
        gerakProyektil(0)
        gerakTakluk(dt, t12)
      } else if (main.lt12 !== t12 && lawan().g.visible) {
        lawan().gerak(t12, 1 / 12)
        main.lt12 = t12
      }
    }
    if (EVENT) gerakAcara(dtA, jeda)
    gerakIsi(
      dtA,
      T,
      main.fase === "duel" && !jeda && masuk.tenaga && !(masuk.tameng && main.tenaga > 0),
    )
    gerakMenu(dtA)
    gerakSerpih(dt)
    dunia.gerak(T, t12)
    if (f === "duel" || f === "takluk") hud(dtA)
    // kamera: judul melihat dari samping, duel lurus ke depan
    dunia.tampilDepan(f === "duel" || f === "takluk")
    const lebar = cam.aspect > 1
    main.goyang = Math.max(0, main.goyang - dtA * 2.6)
    const g = tenangGerak.matches ? 0 : main.goyang * 0.12
    if (["judul", "pilih", "pembuka", "antara", "kalah", "hasil", "tamat"].includes(f)) {
      ke.set(lebar ? -1.9 : 0, 1.5, 3.1)
      tmp.set(lebar ? -1.75 : 0, lebar ? 2.15 : 1.2, -4)
      if (f === "pembuka" && main.wujud === 2) ke.z = 3.7
      if (f === "tamat") {
        ke.set(-1.2, 2.3, 5)
        tmp.set(-0.6, 3.6, -8)
      }
    } else {
      ke.copy(KAM)
      tmp.copy(LIHAT)
    }
    const k = 1 - Math.exp(-dtA * 3.2)
    cam.position.lerp(ke, k)
    lihat.lerp(tmp, k)
    cam.position.x += Math.sin(T * 91) * g
    cam.position.y += Math.sin(T * 77) * g
    cam.lookAt(lihat)
    cam.updateMatrixWorld()
  }
  cam.position.set(innerWidth > innerHeight ? -1.9 : 0, 1.5, 3.1)
  lihat.set(innerWidth > innerHeight ? -1.75 : 0, innerWidth > innerHeight ? 2.15 : 1.2, -4)
  renderer.setAnimationLoop(() => {
    const n = performance.now(),
      dt = Math.min(0.05, (n - lalu) / 1000)
    if (!siat.henti) jagaMutu(n - lalu)
    lalu = n
    if (!siat.henti) {
      langkah(dt)
      renderer.render(scene, cam)
    }
  })
  const siat = {
    poseTangan,
    LIPAT,
    main,
    masuk,
    model,
    langkah,
    pembuka,
    wujudkan,
    status,
    lemahkan,
    kalahkan,
    dunia,
    cam,
    scene,
    renderer,
    pembaca,
    pelacak,
    henti: false,
    gambar: () => renderer.render(scene, cam),
  }
  if (process.env.NODE_ENV !== "production") window.siat = siat // untuk mengutak-atik dari konsol

  return {
    dispose() {
      berhenti.abort()
      jatah++
      renderer.setAnimationLoop(null)
      pelacak.berhenti()
      suara.tutup()
      renderer.dispose()
      if (window.siat === siat) delete window.siat
    },
  }
}
