/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { hostname: 'platform-lookaside.fbsbx.com' },
      { hostname: 'mosaic.scdn.co' },
    ],
  },
}

export default nextConfig
