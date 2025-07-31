'use client';

import React from 'react';
import { CURRENCY_SYMBOL } from '../lib/contants';

interface StatsCardProps {
  role: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ role }) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
          <span className="text-yellow-600 font-semibold">📊</span>
        </div>
        <h3 className="text-lg font-bold text-gray-800">Statistiques</h3>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Statut</span>
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            Actif
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Role</span>
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium capitalize">
            {role}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatsCard; 