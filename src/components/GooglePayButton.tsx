import React, { useEffect, useState, useRef } from 'react';
import { getGooglePayClient, baseGooglePayRequest, getPaymentDataRequest } from '../lib/googlePay';

interface GooglePayButtonProps {
  totalPrice: string;
  onPaymentData: (paymentData: any) => void;
  onPaymentError?: (error: any) => void;
  buttonColor?: 'default' | 'black' | 'white';
  buttonType?: 'buy' | 'plain' | 'donate' | 'checkout';
}

export const GooglePayButton: React.FC<GooglePayButtonProps> = ({
  totalPrice,
  onPaymentData,
  onPaymentError,
  buttonColor = 'default',
  buttonType = 'buy',
}) => {
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    const loadGooglePayScript = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        // @ts-ignore
        if (window.google && window.google.payments && window.google.payments.api) {
          resolve();
          return;
        }

        // Check if script is already added in document
        const existingScript = document.querySelector('script[src="https://pay.google.com/gp/p/js/pay.js"]');
        if (existingScript) {
          existingScript.addEventListener('load', () => resolve());
          existingScript.addEventListener('error', (err) => reject(err));
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://pay.google.com/gp/p/js/pay.js';
        script.async = true;
        script.onload = () => {
          resolve();
        };
        script.onerror = (err) => {
          reject(err);
        };
        document.head.appendChild(script);
      });
    };

    const initializeGooglePay = async () => {
      try {
        setIsLoading(true);
        await loadGooglePayScript();

        if (!active) return;

        const client = getGooglePayClient('TEST');
        const isReadyToPayRequest = {
          apiVersion: baseGooglePayRequest.apiVersion,
          apiVersionMinor: baseGooglePayRequest.apiVersionMinor,
          allowedPaymentMethods: baseGooglePayRequest.allowedPaymentMethods,
        };

        const isReadyToPayRes = await client.isReadyToPay(isReadyToPayRequest);
        
        if (!active) return;

        if (isReadyToPayRes.result) {
          setIsReady(true);
          
          // Render Google Pay button
          if (containerRef.current) {
            containerRef.current.innerHTML = ''; // Clear container
            const button = client.createButton({
              buttonColor,
              buttonType,
              onClick: async () => {
                try {
                  console.log('Google Pay button clicked. Requesting payload for amount:', totalPrice);
                  const paymentDataRequest = getPaymentDataRequest(totalPrice);
                  
                  // Log request to console for debugging as specified in the codelab
                  console.log('Google Pay loadPaymentData Request:', paymentDataRequest);
                  
                  const paymentData = await client.loadPaymentData(paymentDataRequest);
                  
                  // Log response to console for debugging as specified in the codelab
                  console.log('Google Pay loadPaymentData Success Response:', paymentData);
                  
                  onPaymentData(paymentData);
                } catch (err: any) {
                  console.error('Google Pay loadPaymentData Error:', err);
                  if (onPaymentError) {
                    onPaymentError(err);
                  }
                }
              },
            });
            containerRef.current.appendChild(button);
          }
        } else {
          console.warn('Google Pay is not ready for this user.');
          setLoadError('Google Pay is not ready for this user. Ensure a card is configured in Google Wallet.');
        }
      } catch (err: any) {
        console.error('Google Pay initialization failed:', err);
        setLoadError(err.message || 'Failed to load Google Pay.');
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    initializeGooglePay();

    return () => {
      active = false;
    };
  }, [totalPrice, onPaymentData, onPaymentError, buttonColor, buttonType]);

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-950/25 border border-slate-800/40">
      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <svg className="animate-spin h-4 w-4 text-emerald-400" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Initializing Google Pay Client...
        </div>
      )}
      
      {loadError && (
        <p className="text-[10px] text-amber-500 font-mono text-center max-w-md p-2 bg-amber-500/10 border border-amber-500/20 rounded">
          ⚠️ {loadError}
        </p>
      )}

      <div 
        ref={containerRef} 
        id="google-pay-button-container"
        className={`w-full flex justify-center ${!isReady || isLoading ? 'hidden' : 'block'}`}
      />
    </div>
  );
};

export default GooglePayButton;
