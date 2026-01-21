/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    output: 'export',
    images: {
        unoptimized: true
    },
    env: {
        // FORCE Production URL
        NEXT_PUBLIC_API_URL: 'https://sera-inventory.com/api/',
    },
    trailingSlash: true,
}

module.exports = nextConfig
