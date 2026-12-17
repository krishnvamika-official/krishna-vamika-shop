import { CartProvider } from '@/context/CartContext';
import Footer from '@/components/Footer';
import CartActionWrapper from '@/components/CartActionWrapper';
import NextAuthProvider from '@/components/NextAuthProvider';
import BrandIntro from '@/components/BrandIntro';
import './globals.css';

export const metadata = {
  title: 'Krishna Vamika | Connecting Lives, Naturally',
  description: 'Thoughtful natural-living products and meaningful everyday experiences, beginning with handcrafted candles.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen bg-background text-foreground">
        <NextAuthProvider>
          <CartProvider>
            <BrandIntro>
              <CartActionWrapper>
                <main className="flex-grow">
                  {children}
                </main>
              </CartActionWrapper>
              <Footer />
            </BrandIntro>
          </CartProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
