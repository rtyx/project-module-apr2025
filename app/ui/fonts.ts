/**
 * @fileoverview Font configuration for the application
 *
 * Defines custom font loading using Next.js localFont for the KunsthausDIN family.
 * Includes multiple weights and styles for comprehensive typography support.
 *
 * @module ui/fonts
 */

import localFont from 'next/font/local';

/**
 * KunsthausDIN custom font family with multiple weights and styles.
 *
 * Includes:
 * - Bold (700) - regular and italic
 * - Light (200) - regular and italic
 * - Medium (400) - regular and italic
 * - Regular (500) - regular and italic
 *
 * @example
 * ```tsx
 * <div className={kunsthausDin.className}>
 *   Text using KunsthausDIN font
 * </div>
 * ```
 */
export const kunsthausDin = localFont({
  src: [
    {
      path: './fonts/KunsthausDIN_OT-Bold.otf',
      weight: 'bold',
    },
    {
      path: './fonts/KunsthausDIN_OT-BoldItalic.otf',
      weight: 'bold',
      style: 'italic',
    },
    {
      path: './fonts/KunsthausDIN_OT-Light.otf',
      weight: '200',
    },
    {
      path: './fonts/KunsthausDIN_OT-LightItalic.otf',
      weight: '200',
      style: 'italic',
    },
    {
      path: './fonts/KunsthausDIN_OT-Medium.otf',
      weight: '400',
    },
    {
      path: './fonts/KunsthausDIN_OT-MediumItalic.otf',
      weight: '400',
      style: 'italic',
    },
    {
      path: './fonts/KunsthausDIN_OT-Regular.otf',
      weight: '500',
    },
    {
      path: './fonts/KunsthausDIN_OT-RegularItalic.otf',
      weight: '500',
      style: 'italic',
    },
  ],
});
