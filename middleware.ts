import { NextRequest, NextResponse } from 'next/server';
import { defaultLocale, locales } from './app/i18n/settings';

/**
 * Next.js middleware for internationalization (i18n) routing
 *
 * Automatically redirects requests without a locale prefix to the default locale.
 * For example, `/artworks` becomes `/en/artworks` if English is the default locale.
 *
 * @param request - The incoming Next.js request object
 * @returns NextResponse redirect if locale prefix is missing, otherwise undefined (continue)
 *
 * @example
 * // URL: /artworks -> Redirects to: /en/artworks
 * // URL: /de/artworks -> No redirect (already has locale)
 * // URL: /api/data -> No redirect (API routes excluded)
 */
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if the pathname has a locale
  const pathnameHasLocale = locales.some(
    locale => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return;

  // Redirect to default locale if no locale is present
  const newUrl = new URL(`/${defaultLocale}${pathname}`, request.url);
  return NextResponse.redirect(newUrl);
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!_next|api|.*\\..*).*)',
  ],
};
