/** @type {import('next').NextConfig} */
const nextConfig = {
  // pack-play ships TypeScript sources rather than a build, so there is no
  // publish/version loop while iterating on the engine.
  transpilePackages: ["@webdevmario/pack-play"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        port: "",
        pathname: "/PokeAPI/sprites/master/**",
      },
    ],
  },
  reactStrictMode: true,
};

module.exports = nextConfig;
