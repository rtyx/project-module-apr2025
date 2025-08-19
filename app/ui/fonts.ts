import localFont from 'next/font/local';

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
