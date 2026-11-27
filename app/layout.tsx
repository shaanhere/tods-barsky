import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Todd Barsky, DDS, FACP | Board-Certified Prosthodontist · South Miami',
  description:
    'Multidisciplinary prosthodontics, complex full-mouth reconstruction, dental implants, and natural porcelain aesthetics in South Miami, FL by Board-Certified Prosthodontist Dr. Todd B. Barsky, DDS, FACP.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="antialiased selection:bg-champagne-400/30 selection:text-champagne-100">
        {children}
      </body>
    </html>
  );
}
