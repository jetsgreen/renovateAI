import React, { useEffect, useState } from 'react';
import { auth } from '../firebase/config';
import { subscribeToUserProfile, createCheckoutSession } from '../services/firebaseService';
import { UserProfile } from '../types';
import { Button } from '../components/Button';
import { CreditCard, DollarSign, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export const Billing: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = subscribeToUserProfile(auth.currentUser.uid, (profile) => {
      setUserProfile(profile);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Parse query params for success/cancel
    const params = new URLSearchParams(location.search);
    if (params.get('success') === 'true') {
      setShowSuccess(true);
      // Clean up URL
      navigate('/billing', { replace: true });
    }
  }, [location, navigate]);

  const handlePurchase = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setError('');
    try {
      const url = await createCheckoutSession(auth.currentUser.uid);
      window.location.assign(url);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to initialize payment.');
      setLoading(false);
    }
  };

  const balance = (userProfile?.balanceCents || 0) / 100;

  return (
    <div className="min-h-screen pt-8 px-4 pb-20 bg-neutral-50 dark:bg-black transition-colors">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white mb-2">Billing & Credits</h1>
        <p className="text-neutral-500 dark:text-neutral-400 mb-8">Manage your account balance to generate renovations.</p>

        {showSuccess && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 text-green-700 dark:text-green-400 animate-in fade-in slide-in-from-top-4">
            <CheckCircle size={24} />
            <div>
              <p className="font-bold">Payment Successful!</p>
              <p className="text-sm">Your credits have been added to your balance.</p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Balance Card */}
          <div className="bg-white dark:bg-neutral-900 p-8 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4 text-neutral-500 dark:text-neutral-400">
                <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                  <DollarSign size={24} className="text-black dark:text-white" />
                </div>
                <span className="font-medium">Current Balance</span>
              </div>
              <div className="text-5xl font-bold text-black dark:text-white mb-2">
                ${balance.toFixed(2)}
              </div>
              <p className="text-sm text-neutral-500">
                {balance > 0 ? 'You have credits available for generation.' : 'Top up to start renovating.'}
              </p>
            </div>
          </div>

          {/* Purchase Card */}
          <div className="bg-white dark:bg-neutral-900 p-8 rounded-2xl shadow-sm border border-neutral-200 dark:border-neutral-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={120} className="text-black dark:text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-black dark:text-white mb-4">Add Credits</h2>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-bold text-black dark:text-white">$20.00</span>
              <span className="text-neutral-500">USD</span>
            </div>
            
            <ul className="space-y-3 mb-8 text-neutral-600 dark:text-neutral-300 text-sm">
               <li className="flex gap-2"><CheckCircle size={16} className="text-green-500" /> High-quality AI generations</li>
               <li className="flex gap-2"><CheckCircle size={16} className="text-green-500" /> Commercial usage rights</li>
               <li className="flex gap-2"><CheckCircle size={16} className="text-green-500" /> Secure payment via Stripe</li>
            </ul>

            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <Button onClick={handlePurchase} isLoading={loading} className="w-full">
              <CreditCard className="mr-2 h-4 w-4" /> Pay with Card
            </Button>
            <p className="text-xs text-center text-neutral-400 mt-4">
              Secured by Stripe. Non-refundable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};