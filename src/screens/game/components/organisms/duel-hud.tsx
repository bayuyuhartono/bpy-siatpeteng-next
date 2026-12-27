const SPELLS = [
  { id: "geni", label: "Bola Geni" },
  { id: "tameng", label: "Tameng" },
  { id: "angin", label: "Angin" },
  { id: "tenaga", label: "Tenaga" },
] as const

export function DuelHud() {
  return (
    <section className="lapis" id="hud" hidden>
      <div id="luka" />
      <div className="atas">
        <div>
          <div className="nm">Balian</div>
          <div id="nyawa" role="img" />
          <div className="bar" id="tenagaBar" role="img" aria-label="Tenaga">
            <i />
          </div>
        </div>
        <div className="kanan">
          <div className="nm" id="namaLawan" />
          <div className="bar" id="darah" role="img" aria-label="Nyawa lawan">
            <i />
          </div>
          <div id="tanda" role="status" />
        </div>
      </div>
      <div id="waktu" role="timer" hidden />
      <div id="ajar" hidden>
        <b />
        <div />
        <button>Lewati latihan</button>
      </div>
      <div id="hilang" hidden>
        Tanganmu belum kelihatan kamera
      </div>
      <div id="kartu">
        {SPELLS.map(({ id, label }) => (
          <button key={id} data-j={id}>
            {label}
            <span />
          </button>
        ))}
      </div>
      <canvas id="intip" width={368} height={276} aria-label="Gambar kamera" />
      <button id="bisu">Suara: nyala</button>
    </section>
  )
}
