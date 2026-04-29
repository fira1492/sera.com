/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'export',
    reactStrictMode: true,
    images: {
        unoptimized: true
    },
    env: {
        // Read from .env.local or use production as default
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://sera-inventory.com/api',
    },
}

module.exports = nextConfig
