'use client';

import { createTheme, virtualColor } from '@mantine/core';
import { kunsthausDin } from '@/app/ui/fonts';

export const theme = createTheme({
  colors: {
    primary: virtualColor({
      name: 'primary',
      dark: 'gray',
      light: 'dark',
    }),
  },
  primaryColor: 'primary',
  headings: {
    fontFamily: kunsthausDin.style.fontFamily,
  },
});
