'use client';

import React from 'react';
import { Address } from '../lib/types';
import { CURRENCY_SYMBOL } from '../lib/contants';

interface AddressCardProps {
  address?: Address;
  adresse?: string;
  ville?: string;
  codePostal?: string;
  pays?: string;
}

const AddressCard: React.FC<AddressCardProps> = ({
  address,
  adresse,
  ville,
  codePostal,
  pays,
}) => {
  const hasAddress = adresse || (address && address.street && address.street.trim() !== '');

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
          <span className="text-green-600 font-semibold">📍</span>
        </div>
        <h3 className="text-lg font-bold text-gray-800">Address</h3>
      </div>
      
      <div className="space-y-3">
        {hasAddress ? (
          <>
            <div>
              <p className="text-sm text-gray-500">Street</p>
              <p className="font-medium text-gray-800">
                {adresse || address?.street || 'Not provided'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm text-gray-500">Ville</p>
                <p className="font-medium text-gray-800">{ville || address?.city || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Code postal</p>
                <p className="font-medium text-gray-800">{codePostal || address?.zipCode || 'Not provided'}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Pays</p>
              <p className="font-medium text-gray-800">{pays || address?.country || 'Not provided'}</p>
            </div>
          </>
        ) : (
          <p className="text-gray-500 italic">No address provided</p>
        )}
      </div>
    </div>
  );
};

export default AddressCard; 