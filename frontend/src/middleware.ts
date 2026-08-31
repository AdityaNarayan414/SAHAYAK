import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = request.cookies.get('session')?.value;

  // Simple edge-compatible JWT decode
  let role = null;
  if (session && session.split('.').length === 3) {
    try {
      const payloadBase64 = session.split('.')[1];
      const decoded = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));
      role = decoded.role;
    } catch (e) {
      console.error("Failed to parse JWT", e);
    }
  }

  // Protect Admin Routes
  if (path.startsWith('/admin') && path !== '/admin/login') {
    if (!session || role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Protect Student Routes
  if (path.startsWith('/student')) {
    if (!session || role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Protect Staff Routes
  if (path.startsWith('/staff')) {
    if (!session || role !== 'STAFF') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
