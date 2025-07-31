'use client';

import { CartProvider } from '../lib/cartContext';
import { CurrencyProvider } from '../lib/currencyContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <CurrencyProvider>
        {children}
      </CurrencyProvider>
    </CartProvider>
  );
}