"use client"

import { DuelHud } from "./components/organisms/duel-hud"
import { FoePicker } from "./components/organisms/foe-picker"
import { NightBanner } from "./components/organisms/night-banner"
import { ScoreBoard } from "./components/organisms/score-board"
import { TitleMenu } from "./components/organisms/title-menu"
import { useGame } from "./hooks/use-game"
import "./game.css"

// Markup di sini hanya kerangka. Isi dan tampil-tidaknya diatur mesin game lewat id,
// jadi jangan beri state React pada elemen-elemen ini.
export function GameScreen() {
  useGame()
  return (
    <main>
      <canvas id="layar" aria-label="Arena duel 3D" />
      <div id="kain" aria-hidden="true" />
      <TitleMenu />
      <DuelHud />
      <NightBanner />
      <FoePicker />
      <ScoreBoard />
      <div id="kursor" aria-hidden="true" hidden />
      <div id="tirai" aria-hidden="true" />
      <div id="ketukSuara" hidden>
        Suara mati. Tekan tombol apa saja sekali untuk menyalakan.
      </div>
      <video id="vid" playsInline muted />
    </main>
  )
}
