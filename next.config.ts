import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Berkas model besar dan tidak berubah: simpan lama di cache browser.
  async headers() {
    return [
      {
        source: "/mediapipe/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ]
  },
}

export default nextConfig
