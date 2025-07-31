'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Currency = 'EUR' | 'Dt';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  convertPrice: (price: number) => number;
  getCurrencySymbol: () => string;
  getExchangeRate: () => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Exchange rate: 1 EUR = 3.4 Dt (Tunisian Dinar)
const EXCHANGE_RATE = 3.3;

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<Currency>('EUR');

  const convertPrice = (price: number): number => {
    if (currency === 'EUR') {
      return price;
    } else {
      return price * EXCHANGE_RATE;
    }
  };

  const getCurrencySymbol = (): string => {
    return currency === 'EUR' ? '€' : 'د.ت';
  };

  const getExchangeRate = (): number => {
    return EXCHANGE_RATE;
  };

  return (
    <CurrencyContext.Provider value={{
      currency,
      setCurrency,
      convertPrice,
      getCurrencySymbol,
      getExchangeRate
    }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}; 