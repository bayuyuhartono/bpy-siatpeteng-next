import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import "@fontsource/alegreya-sc/700.css"
import "@fontsource/alegreya-sc/900.css"
import "@fontsource/alegreya-sans/500.css"
import "@fontsource/alegreya-sans/700.css"
import "@fontsource/alegreya-sans/800.css"
import { APP_DESCRIPTION, APP_NAME } from "@/constants/app"
import "./globals.css"

export const metadata: Metadata = { title: APP_NAME, description: APP_DESCRIPTION }
export const viewport: Viewport = { width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
