import { useEffect } from "react"

/** Memuat mesin game di browser saja, dan membersihkannya saat screen ditutup. */
export function useGame() {
  useEffect(() => {
    let cancelled = false
    let game: { dispose: () => void } | undefined

    import("@/game/create-game")
      .then(({ createGame }) => {
        if (!cancelled) game = createGame()
      })
      .catch((error: unknown) => console.error("Game gagal dimulai", error))

    return () => {
      cancelled = true
      game?.dispose()
    }
  }, [])
}
