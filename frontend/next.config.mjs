/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // The Tools page is hidden for now (2026-12-01): it is off the menus, and its
  // address goes to the dashboard. Remove this and restore the menu entries to bring it back.
  async redirects() {
    return [{ source: '/tools', destination: '/dashboard', permanent: false }];
  },
};

export default nextConfig;
