/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['d106w2wab326cr.cloudfront.net'],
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
