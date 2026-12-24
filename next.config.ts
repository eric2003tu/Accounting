import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The OTP route used to be misspelled; keep old links working.
      { source: "/verrify-otp", destination: "/verify-otp", permanent: true },
    ];
  },
};

export default nextConfig;
