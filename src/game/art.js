// Alat pahat: bentuk dasar, bahan datar bergaya Kamasan, dan garis tinta.
import * as THREE from "three"
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js"

export const C = {
  tinta: 0x120c0a,
  tulang: 0xf0dfb8,
  kain: 0xe2c68c,
  oker: 0xd9982f,
  emas: 0xe9b03c,
  bata: 0xb0432a,
  merah: 0x9c2a1c,
  marun: 0x4a130f,
  nila: 0x25425e,
  nilaTua: 0x16283c,
  paras: 0x8d8574,
  tanah: 0x5a3a26,
  daun: 0x3c5a3c,
  daunTua: 0x223a30,
  kulit: 0xb9794c,
}

const ramp = new THREE.DataTexture(new Uint8Array([92, 92, 178, 255, 255]), 5, 1, THREE.RedFormat)
ramp.minFilter = ramp.magFilter = THREE.NearestFilter
ramp.needsUpdate = true

export function cat(color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra })
}
export const polos = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra })

// Garis tinta: kulit luar terbalik, tebalnya sedikit bergelombang seperti goresan tangan.
export const inkMats = []
export function tintaMat(w) {
  const m = new THREE.MeshBasicMaterial({ color: C.tinta, side: THREE.BackSide, fog: false })
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = { value: w }
    s.vertexShader =
      "uniform float uW;\nattribute vec3 aN;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
      vec4 mvPosition = vec4(transformed, 1.0);
      vec3 nn = aN;
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        nn = mat3(instanceMatrix) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      nn = normalize(normalMatrix * nn);
      float wob = 0.78 + 0.34 * sin(position.x * 5.1 + position.y * 7.3 + position.z * 4.7);
      mvPosition.xyz += nn * uW * wob * clamp(-mvPosition.z * 0.13, 0.32, 2.4);
      gl_Position = projectionMatrix * mvPosition;`,
      )
  }
  m.customProgramCacheKey = () => "tinta"
  return m
}
const mats = {}
const tm = (w) => (mats[w] ??= tintaMat(w))

function haluskan(g) {
  if (g.attributes.aN) return
  const s = new THREE.BufferGeometry()
  s.setAttribute("position", g.attributes.position.clone())
  if (g.index) s.setIndex(g.index.clone())
  const m = mergeVertices(s, 1e-4)
  m.computeVertexNormals()
  // petakan balik normal halus ke titik asal
  const map = new Map(),
    p = m.attributes.position,
    n = m.attributes.normal
  const key = (a, i) =>
    `${Math.round(a.getX(i) * 4000)},${Math.round(a.getY(i) * 4000)},${Math.round(a.getZ(i) * 4000)}`
  for (let i = 0; i < p.count; i++) map.set(key(p, i), i)
  const q = g.attributes.position,
    out = new Float32Array(q.count * 3)
  for (let i = 0; i < q.count; i++) {
    const j = map.get(key(q, i)) ?? 0
    out[i * 3] = n.getX(j)
    out[i * 3 + 1] = n.getY(j)
    out[i * 3 + 2] = n.getZ(j)
  }
  g.setAttribute("aN", new THREE.BufferAttribute(out, 3))
}

export function bentuk(geo, mat, { ink = 0.03, cast = true, receive = false } = {}) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = cast
  m.receiveShadow = receive
  if (ink) {
    haluskan(geo)
    const o = new THREE.Mesh(geo, tm(ink))
    o.userData.ink = true
    m.add(o)
  }
  return m
}

// Tabung yang menebal dan menipis di sepanjang lengkung: api, rambut, taring, dahan, ekor.
export function lidah(pts, radii, { seg = 14, ring = 8, flat = 1, up = null } = {}) {
  const v = pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)))
  const curve = new THREE.CatmullRomCurve3(v, false, "centripetal")
  const fr = curve.computeFrenetFrames(seg, false)
  const pos = [],
    idx = [],
    uv = []
  const P = new THREE.Vector3(),
    N = new THREE.Vector3(),
    B = new THREE.Vector3()
  const upv = up ? new THREE.Vector3(...up) : null
  for (let i = 0; i <= seg; i++) {
    const t = i / seg
    curve.getPointAt(t, P)
    if (upv) {
      B.crossVectors(fr.tangents[i], upv).normalize()
      N.crossVectors(B, fr.tangents[i]).normalize()
    } else {
      N.copy(fr.normals[i])
      B.copy(fr.binormals[i])
    }
    const f = t * (radii.length - 1),
      k = Math.min(radii.length - 2, Math.floor(f)),
      u = f - k
    const s = u * u * (3 - 2 * u)
    const r = Math.max(0.0015, radii[k] * (1 - s) + radii[k + 1] * s)
    for (let j = 0; j < ring; j++) {
      const a = (j / ring) * Math.PI * 2,
        c = Math.cos(a) * r * flat,
        d = Math.sin(a) * r
      pos.push(P.x + N.x * c + B.x * d, P.y + N.y * c + B.y * d, P.z + N.z * c + B.z * d)
      uv.push(j / ring, t)
    }
  }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j,
        b = i * ring + ((j + 1) % ring),
        c = a + ring,
        d = b + ring
      idx.push(a, b, c, b, d, c)
    }
  const a0 = pos.length / 3
  const p0 = curve.getPointAt(0),
    p1 = curve.getPointAt(1)
  pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z)
  uv.push(0, 0, 0, 1)
  for (let j = 0; j < ring; j++) {
    idx.push(a0, (j + 1) % ring, j)
    idx.push(a0 + 1, seg * ring + j, seg * ring + ((j + 1) % ring))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  // pastikan muka menghadap keluar
  g.computeVertexNormals()
  const mid = Math.floor(seg / 2) * ring,
    pm = curve.getPointAt(Math.floor(seg / 2) / seg)
  const o = new THREE.Vector3(pos[mid * 3], pos[mid * 3 + 1], pos[mid * 3 + 2]).sub(pm)
  const n = new THREE.Vector3().fromBufferAttribute(g.attributes.normal, mid)
  if (o.dot(n) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]
    g.setIndex(idx)
    g.computeVertexNormals()
  }
  return g
}

export function bola(r, sx = 1, sy = 1, sz = 1, d = 24) {
  const g = new THREE.SphereGeometry(r, d, Math.round(d * 0.7))
  g.scale(sx, sy, sz)
  return g
}

export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function kanvas(w, h, draw, repeat) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  draw(c.getContext("2d"), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}

// Kain bermotif belah ketupat dan bunga, dilukis di kanvas.
export function kainMotif(dasar, motif, aksen, repeat) {
  return kanvas(
    256,
    256,
    (g, w) => {
      g.fillStyle = dasar
      g.fillRect(0, 0, w, w)
      g.lineWidth = 7
      g.strokeStyle = motif
      g.beginPath()
      g.moveTo(128, 4)
      g.lineTo(252, 128)
      g.lineTo(128, 252)
      g.lineTo(4, 128)
      g.closePath()
      g.stroke()
      for (const [x, y] of [
        [128, 128],
        [0, 0],
        [256, 0],
        [0, 256],
        [256, 256],
      ]) {
        for (let i = 0; i < 8; i++) {
          g.save()
          g.translate(x, y)
          g.rotate((i * Math.PI) / 4)
          g.fillStyle = i % 2 ? aksen : motif
          g.beginPath()
          g.ellipse(0, -30, 10, 22, 0, 0, 7)
          g.fill()
          g.restore()
        }
        g.fillStyle = dasar
        g.beginPath()
        g.arc(x, y, 9, 0, 7)
        g.fill()
      }
    },
    repeat,
  )
}

// Menyatukan bentuk diam yang bahannya sama, supaya kartu grafis tidak kewalahan.
// semua=true: seluruh isi grup. semua=false: hanya anak langsung, jadi bagian yang bergerak tetap terpisah.
export function gabung(akar, semua = true) {
  akar.updateMatrixWorld(true)
  const inv = akar.matrixWorld.clone().invert(),
    kel = new Map(),
    buang = []
  const ambil = (o) => {
    if (!o.isMesh || o.userData.hidup) return
    const m = o.material,
      k =
        (o.userData.ink || m.userData.unik
          ? m.uuid
          : [
              m.type,
              m.color.getHex(),
              m.map?.uuid,
              m.side,
              m.emissive?.getHex(),
              m.emissiveIntensity,
              m.fog,
            ].join()) +
        o.castShadow +
        o.receiveShadow
    if (!kel.has(k)) kel.set(k, { m, o, l: [] })
    kel.get(k).l.push([o.geometry, new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)])
  }
  if (semua) akar.traverse(ambil)
  else
    for (const c of [...akar.children])
      if (c.isMesh && !c.userData.hidup) {
        ambil(c)
        c.children.forEach(ambil)
        buang.push(c)
      }
  if (semua) akar.clear()
  else buang.forEach((c) => akar.remove(c))
  for (const { m, o, l } of kel.values()) {
    const nm = o.userData.ink ? ["aN"] : m.map ? ["normal", "uv"] : ["normal"],
      v = { position: [] },
      idx = []
    nm.forEach((n) => {
      v[n] = []
    })
    let off = 0
    const a = new THREE.Vector3(),
      n3 = new THREE.Matrix3()
    for (const [g, mx] of l) {
      const P = g.attributes.position,
        balik = mx.determinant() < 0
      n3.getNormalMatrix(mx)
      for (let i = 0; i < P.count; i++) {
        a.fromBufferAttribute(P, i).applyMatrix4(mx)
        v.position.push(a.x, a.y, a.z)
        for (const n of nm) {
          const A = g.attributes[n]
          if (n === "uv") v.uv.push(A.getX(i), A.getY(i))
          else {
            a.fromBufferAttribute(A, i).applyMatrix3(n3).normalize()
            v[n].push(a.x, a.y, a.z)
          }
        }
      }
      const c = g.index ? g.index.count : P.count,
        q = (i) => (g.index ? g.index.getX(i) : i) + off
      for (let i = 0; i < c; i += 3)
        balik ? idx.push(q(i), q(i + 2), q(i + 1)) : idx.push(q(i), q(i + 1), q(i + 2))
      off += P.count
    }
    const g = new THREE.BufferGeometry()
    for (const n in v) g.setAttribute(n, new THREE.Float32BufferAttribute(v[n], n === "uv" ? 2 : 3))
    g.setIndex(idx)
    const h = new THREE.Mesh(g, m)
    h.castShadow = o.castShadow
    h.receiveShadow = o.receiveShadow
    h.userData = { ...o.userData }
    akar.add(h)
  }
}

export { THREE }
