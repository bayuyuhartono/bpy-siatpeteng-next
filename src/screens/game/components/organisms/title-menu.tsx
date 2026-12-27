export function TitleMenu() {
  return (
    <section className="lapis" id="judul">
      <h1>Siat Peteng</h1>
      <p>Tangkis, tunggu lengah, lalu balas dengan tanganmu sendiri.</p>
      <div className="tombol">
        <button className="b utama" id="btnKamera">
          Main pakai tangan
        </button>
        <button className="b" id="btnMouse">
          Main pakai mouse
        </button>
      </div>
      <div className="tombol" id="pilihMalam" hidden />
      <div id="muat" hidden>
        <i />
      </div>
      <div id="pesan" role="status">
        Gambar kamera diproses di perangkatmu dan tidak direkam.
      </div>
    </section>
  )
}
