'use client';

import { useCurrency } from '../lib/currencyContext';

const CurrencyInfoCard: React.FC = () => {
  const { currency, setCurrency, getExchangeRate } = useCurrency();

  return (
    <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 rounded-2xl p-6 shadow-xl border border-purple-100">
      <div className="text-center mb-4">
        <div className="text-4xl mb-2">💱</div>
        <h3 className="text-xl font-bold text-gray-800">Currency Converter</h3>
        <p className="text-gray-600 text-sm">Choose your preferred currency</p>
      </div>

      <div className="space-y-3 mb-4">
        <button
          onClick={() => setCurrency('EUR')}
          className={`w-full p-4 rounded-xl transition-all duration-300 flex items-center justify-between ${
            currency === 'EUR'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
              : 'bg-white hover:bg-purple-50 text-gray-700 border border-gray-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🇪🇺</span>
            <div className="text-left">
              <div className="font-semibold">Euro</div>
              <div className="text-sm opacity-75">€ EUR</div>
            </div>
          </div>
          {currency === 'EUR' && (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </button>

        <button
          onClick={() => setCurrency('Dt')}
          className={`w-full p-4 rounded-xl transition-all duration-300 flex items-center justify-between ${
            currency === 'Dt'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
              : 'bg-white hover:bg-purple-50 text-gray-700 border border-gray-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🇹🇳</span>
            <div className="text-left">
              <div className="font-semibold">Dinar</div>
              <div className="text-sm opacity-75">د.ت Dt</div>
            </div>
          </div>
          {currency === 'Dt' && (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>

      <div className="bg-white rounded-xl p-4 border border-purple-200">
        <div className="text-center">
          <div className="text-sm font-semibold text-gray-600 mb-1">💱 Exchange Rate</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            1€ = {getExchangeRate()} د.ت
          </div>
          <div className="text-xs text-gray-500 mt-1">
           
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyInfoCard; 