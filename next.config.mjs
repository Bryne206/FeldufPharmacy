/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  experimental: {
    // Prescription uploads (max 5 MB) travel through a server action.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;