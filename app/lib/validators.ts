import type { ErrorResponse } from '@/app/types/api-responses';
import { NextResponse } from 'next/server';

export function validateLanguage(lang: string): NextResponse | null {
  if (lang !== 'de' && lang !== 'en') {
    const errorResponse: ErrorResponse = {
      error: 'Invalid language parameter',
      message: 'Language must be "de" or "en"',
    };
    return NextResponse.json(errorResponse, { status: 400 });
  }
  return null;
}
