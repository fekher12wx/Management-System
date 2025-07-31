// AdyenDropin.tsx
import React, { useEffect, useRef, useState } from 'react';
import AdyenCheckout from '@adyen/adyen-web';
import "@adyen/adyen-web/dist/adyen.css";
import { CURRENCY_SYMBOL } from '../lib/contants';

// Type workaround for AdyenCheckout constructor
type AdyenCheckoutConstructor = new (config: any) => any;

interface AdyenDropinProps {
  session: any;
  clientKey: string;
  paymentMethodsConfiguration?: any;
  onSuccess?: () => void;
  onError?: () => void;
}

export const PaymentContainer = () => {
  return (
      <div id="payment-page">
          <div className="container">
              {/* AdyenDropin must be used with the correct props */}
          </div>
      </div>
  );
}

const AdyenDropin: React.FC<AdyenDropinProps> = ({ 
  session, 
  clientKey, 
  paymentMethodsConfiguration,
  onSuccess,
  onError
}) => {
  const dropinRef = useRef<HTMLDivElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!session || !clientKey) {
      setLocalError('Missing Adyen session or client key.');
      return;
    }

    let dropinInstance: any;

    function handleOnPaymentCompleted(result: any, component: any) {
      console.log('Payment completed:', result);
      const { resultCode, merchantReference } = result;
      
      switch (resultCode) {
        case "Authorised":
          onSuccess?.();
          break;
        case "Pending":
        case "Received":
          onSuccess?.();
          break;
        case "Cancelled":
        case "Refused":
          onError?.();
          break;
        default:
          console.error('Unknown payment result:', result);
          onError?.();
          break;
      }
    }

    function handleOnPaymentFailed(result: any, component: any) {
      console.error('Payment failed:', result);
      onError?.();
    }

    const configuration = {
      session,
      clientKey,
      environment: 'test' as 'test',
      locale: 'en_US',
      countryCode: 'TN',
      showPayButton: true,
      paymentMethodsConfiguration: paymentMethodsConfiguration || {
        card: {
          hasHolderName: true,
          holderNameRequired: true,
          styles: {
            base: {
              color: '#000',
              fontSize: '16px',
              fontSmoothing: 'antialiased',
              fontFamily: 'Helvetica',
            },
            error: {
              color: '#B00020',
            },
            placeholder: {
              color: '#999999',
            },
          },
        },
      },
      onPaymentCompleted: handleOnPaymentCompleted,
      onPaymentFailed: handleOnPaymentFailed,
      onError: (error: any, component: any) => {
        console.error("Payment error:", error);
        setLocalError(`Payment error: ${error.message || 'Unknown error occurred'}`);
        onError?.();
      }
    };

    const initCheckout = async () => {
      try {
        const checkout = await AdyenCheckout(configuration);
        if (dropinRef.current) {
          dropinInstance = checkout.create('dropin').mount(dropinRef.current);
        }
      } catch (error: any) {
        console.error("Adyen Drop-in initialization error:", error);
        setLocalError("Error occurred. Look at console for details: " + (error?.message || error));
        onError?.();
      }
    };

    initCheckout();

    return () => {
      if (dropinInstance && dropinInstance.unmount) {
        dropinInstance.unmount();
      }
    };
  }, [session, clientKey, paymentMethodsConfiguration, onSuccess, onError]);

  if (localError) {
    return <div style={{ color: 'red' }}>{localError}</div>;
  }

  return <div 
    id='dropin'
    ref={dropinRef} style={{ minHeight: 400, color: 'red' }} />;
};

export default AdyenDropin;
