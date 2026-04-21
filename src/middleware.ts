export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/inventory/:path*',
    '/logistics/:path*',
    '/fleet/:path*',
    '/drivers/:path*',
    '/reports/:path*',
    '/users/:path*',
  ],
}
