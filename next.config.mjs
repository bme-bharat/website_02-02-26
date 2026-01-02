/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
    // ✅ Force trailing slash (SEO consistency)
  trailingSlash: true,
  images: {
    domains: ['d106w2wab326cr.cloudfront.net'],
  },
  
  // ✅ Force www → non-www (301 redirect)
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.bmebharat.com",
          },
        ],
        destination: "https://bmebharat.com/:path*",
        permanent: true, // 301
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/apple-app-site-association",
        headers: [
          { key: "Content-Type", value: "application/json" }
        ],
      },
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json" }
        ],
      }
    ];
  },
};


export default nextConfig;
