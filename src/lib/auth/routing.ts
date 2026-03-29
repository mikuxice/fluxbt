const AUTH_PAGES = new Set(['/login', '/register']);

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.has(pathname);
}

const STATIC_FILE_EXTENSIONS = new Set([
  '.svg', '.ico', '.png', '.jpg', '.jpeg', '.gif', '.webp',
  '.js', '.css', '.map', '.woff', '.woff2', '.ttf', '.eot',
]);

function hasStaticFileExtension(pathname: string): boolean {
  const lastDot = pathname.lastIndexOf('.');
  if (lastDot === -1) return false;
  return STATIC_FILE_EXTENSIONS.has(pathname.slice(lastDot).toLowerCase());
}

export function isPublicPath(pathname: string): boolean {
  return (
    isAuthPage(pathname) ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/logo') ||
    hasStaticFileExtension(pathname)
  );
}
