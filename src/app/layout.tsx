import type { Metadata, Viewport } from "next"
import Script from "next/script"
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

// Google Analytics hanya dipasang kalau ID-nya diisi (G-XXXXXXXXXX)
const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <Script id="ga">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}')`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
