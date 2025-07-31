'use client';

import React from 'react';
import { User } from '../lib/types';

interface ProfileInfoCardsProps {
  user: User;
  ordersCount: number;
  onShowOrders: () => void;
}

const ProfileInfoCards: React.FC<ProfileInfoCardsProps> = ({
  user,
  ordersCount,
  onShowOrders,
}) => {
  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Address Card */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-600 font-semibold">📍</span>
          </div>
          <h3 className="text-lg font-bold text-gray-800">Address</h3>
        </div>
        
        <div className="space-y-3">
          {(user.adresse || user.address) ? (
            <>
              <div>
                <p className="text-sm text-gray-500">Street</p>
                <p className="font-medium text-gray-800">
                  {user.adresse || user.address?.street || 'Not provided'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-sm text-gray-500">Ville</p>
                  <p className="font-medium text-gray-800">{user.ville || user.address?.city || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Code postal</p>
                  <p className="font-medium text-gray-800">{user.codePostal || user.address?.zipCode || 'Not provided'}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Pays</p>
                <p className="font-medium text-gray-800">{user.pays || user.address?.country || 'Not provided'}</p>
              </div>
            </>
          ) : (
            <p className="text-gray-500 italic">No address provided</p>
          )}
        </div>
      </div>

      {/* Stats Card */}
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
              {user.role}
            </span>
          </div>
        </div>
      </div>

      {/* Orders Card */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-purple-600 font-semibold">🛍️</span>
          </div>
          <h3 className="text-lg font-bold text-gray-800">Commandes</h3>
        </div>
        
        <div className="text-center">
          <button
            onClick={onShowOrders}
            className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white font-semibold py-3 px-6 rounded-xl shadow hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 transition-all duration-300 hover:shadow-lg"
          >
            Voir mes commandes
          </button>
          {ordersCount > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              {ordersCount} commande{ordersCount > 1 ? 's' : ''} au total
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileInfoCards; 