import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { XCircle, RefreshCw, LayoutDashboard, HelpCircle, Wallet } from 'lucide-react';
import { Button } from '../components/Button';
import { auth } from '../firebase/config';
import { subscribeToUserProfile } from '../services/firebaseService';
import { UserProfile } from '../types';

export const Failure: React.FC = () => {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    // If no user, redirect to signin
    if (!auth.currentUser) {
        navigate('/signin');
        return;
    }

    // Re-fetch profile to ensure UI is in sync (even though balance shouldn't change on failure)
    const unsubscribe = subscribeToUserProfile(auth.currentUser.uid, (profile) => {
      setUserProfile(profile);
    });

    return () => unsubscribe();
  }, [navigate]);

  const balance = (userProfile?.balanceCents || 0) / 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black p-4 transition-colors duration-300">
      <div className="max-w-md w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-2xl text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-red-500/10 blur-[50px] rounded-full pointer-events-none"></div>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 border-4 border-white dark:border-neutral-900"
        >
          <XCircle size={40} className="text-red-600 dark:text-red-500" />
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-black dark:text-white mb-2"
        >
          Payment Failed
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-neutral-500 dark:text-neutral-400 mb-6"
        >
          We couldn't process your payment. You have not been charged. Please check your payment details and try again.
        </motion.p>

        {/* Current Balance Display (Reassurance) */}
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-neutral-50 dark:bg-neutral-800 rounded-xl p-4 mb-8 border border-neutral-100 dark:border-neutral-700"
        >
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                <Wallet size={16} />
                <span>Your balance remains:</span>
                <span className="font-bold text-black dark:text-white">${balance.toFixed(2)}</span>
            </div>
        </motion.div>

        <div className="flex flex-col gap-3">
            <Button onClick={() => navigate('/billing')} className="w-full h-12 text-lg">
                Try Again <RefreshCw className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" onClick={() => navigate('/workspace')} className="w-full">
                Return to Workspace <LayoutDashboard className="ml-2 w-4 h-4" />
            </Button>
            
            <a href="mailto:support@renovateai.com" className="mt-4 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 flex items-center justify-center gap-1 transition-colors">
              <HelpCircle size={12} /> Need help? Contact Support
            </a>
        </div>
      </div>
    </div>
  );
};