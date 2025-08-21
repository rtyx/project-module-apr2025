'use client';

import { kunsthausDin } from '@/app/ui/fonts';
import { createTheme, virtualColor } from '@mantine/core';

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
