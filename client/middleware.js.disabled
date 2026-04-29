import { NextResponse } from 'next/server';

// Protected paths that require a token
const protectedPaths = [
    '/dashboard',
    '/admin',
    '/agent',
    '/pos',
    '/settings',
    '/returns',
    '/sales',
    '/subscription',
    '/payment'
];

export function middleware(request) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('token')?.value;

    // Check if the current path is protected
    const isProtected = protectedPaths.some(path => pathname.startsWith(path));

    if (isProtected && !token) {
        // Redirect to login if trying to access a protected path without a token
        const url = new URL('/login', request.url);
        // Add redirect parameter to return user to intended page after login if needed
        // url.searchParams.set('redirect', pathname);
        return NextResponse.redirect(url);
    }

    // Allow the request to proceed
    return NextResponse.next();
}

// Configuration to optimize middleware performance by only running on relevant paths
export const config = {
    matcher: [
        '/dashboard/:path*',
        '/admin/:path*',
        '/agent/:path*',
        '/pos/:path*',
        '/settings/:path*',
        '/returns/:path*',
        '/sales/:path*',
        '/subscription/:path*',
        '/payment/:path*',
    ],
};
