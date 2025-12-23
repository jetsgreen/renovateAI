import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { subscribeToUserProfile, processSuccessfulPayment } from '../services/firebaseService';
import { UserProfile } from '../types';

export const Success: React.FC = () => {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Parsing logic
    const hash = window.location.hash;
    const parts = hash.split('?');
    const queryString = parts.length > 1 ? parts[1] : '';
    const urlParams = new URLSearchParams(queryString);
    const sid = urlParams.get('session_id');
    setSessionId(sid);

    if (!sid) {
      console.warn("[Success] No session_id in URL:", hash);
      setIsProcessing(false);
      setError("Payment reference missing. Please check your workspace.");
      return;
    }

    const fulfill = async (uid: string) => {
      if (hasProcessed.current) return;
      hasProcessed.current = true;
      
      console.log(`[Success] Fulfilling for ${uid}`);
      setIsProcessing(true);
      setError(null);

      try {
        await processSuccessfulPayment(uid, sid);
        console.log("[Success] Credits applied.");
      } catch (err: any) {
        console.error("[Success] Update error:", err);
        setError("Account update failed. Please try the button below.");
        hasProcessed.current = false; 
      } finally {
        setIsProcessing(false);
      }
    };

    // Auth monitor
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user && user.emailVerified) {
        fulfill(user.uid);
        subscribeToUserProfile(user.uid, (profile) => {
          setUserProfile(profile);
        });
      } else if (!user) {
        // Not logged in? Redirect to signin
        navigate('/signin');
      }
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  const balance = userProfile?.balanceCents !== undefined 
    ? (userProfile.balanceCents / 100).toFixed(2) 
    : "Checking...";

  const handleRetry = () => {
    if (auth.currentUser && sessionId) {
      hasProcessed.current = false;
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center shadow-2xl">
        
        <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${error ? 'bg-red-900/30 text-red-500' : 'bg-green-900/30 text-green-500'}`}>
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             {error ? (
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
             ) : (
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
             )}
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">
          {error ? "Processing Issue" : isProcessing ? "Verifying..." : "Payment Successful"}
        </h1>

        <p className="text-neutral-400 mb-8 text-sm">
          {error ? error : isProcessing ? "Connecting to payment provider..." : "Your credits have been added. You can now start remodeling."}
        </p>

        <div className="bg-neutral-800 rounded-xl p-6 mb-8 border border-neutral-700">
          <div className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
            Account Balance
          </div>
          <div className="text-4xl font-bold text-white flex items-center justify-center gap-2">
            ${balance}
            {isProcessing && <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {error ? (
            <button 
              onClick={handleRetry}
              className="w-full bg-white text-black py-3 rounded-lg font-bold hover:bg-neutral-200 transition-colors"
            >
              Retry Verification
            </button>
          ) : (
            <button 
              onClick={() => navigate('/workspace')}
              disabled={isProcessing}
              className="w-full bg-white text-black py-3 rounded-lg font-bold hover:bg-neutral-200 disabled:opacity-50 transition-colors"
            >
              Go to Workspace
            </button>
          )}
          
          <button 
            onClick={() => navigate('/billing')}
            className="w-full border border-neutral-700 text-neutral-400 py-3 rounded-lg font-bold hover:bg-neutral-800 transition-colors"
          >
            Billing History
          </button>
        </div>
        
        {sessionId && (
          <div className="mt-6 text-[10px] text-neutral-600 font-mono break-all px-4">
            ID: {sessionId}
          </div>
        )}
      </div>
    </div>
  );
};