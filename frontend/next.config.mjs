/** @type {import('next').NextConfig} */
const nextConfig = {
  // Sortie standalone pour Docker production
  output: "standalone",

  // Images distantes autorisées
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/media/**",
      },
      {
        protocol: "http",
        hostname: "backend",
        port: "8000",
        pathname: "/media/**",
      },
      {
        protocol: "https",
        hostname: "api.pabps.cg",
        pathname: "/media/**",
      },
      // MinIO / S3
      {
        protocol: "http",
        hostname: "minio",
        port: "9000",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Headers de sécurité
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  // Redirections canoniques
  async redirects() {
    return [
      {
        source: "/index",
        destination: "/",
        permanent: true,
      },
    ];
  },

  // Réécriture API pour le développement (proxy vers backend)
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://backend:8000";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiUrl}/api/v1/:path*`,
      },
    ];
  },

  experimental: {
    // Optimisation du bundle
    optimizePackageImports: ["lucide-react", "@radix-ui/react-accordion"],
  },

  // Compression
  compress: true,

  // Variables exposées côté client
  env: {
    NEXT_PUBLIC_SITE_NAME: "Port Autonome de Brazzaville et Ports Secondaires",
    NEXT_PUBLIC_SITE_SHORT_NAME: "PABPS",
  },
};

export default nextConfig;
