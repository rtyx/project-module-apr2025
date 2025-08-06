import { Providers } from './providers';
import { kunsthausDin } from '@/app/ui/fonts';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={kunsthausDin.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
