/**
 * Utility to launch Samsung Pay MDES Push Provisioning intents.
 * 
 * @param responseId - The unique MDES response identifier
 * @param receipts - Array of push account receipts (MCC-...)
 */
export const launchSamsungPayIntent = (responseId: string, receipts: string[]) => {
  const receiptsStr = receipts.join(',');
  
  const deepLink = `samsungpay://pushAccount?responseId=${responseId}&receipts=${receiptsStr}`;
  const webFallback = `https://wallet.sec.samsung.com/mdes/push?responseId=${responseId}&receipts=${receiptsStr}`;

  console.log('[SamsungPay] Attempting deep link:', deepLink);

  // Attempt to open the deep link
  window.location.href = deepLink;

  // Fallback mechanism: If the browser visibility hasn't changed, the intent likely failed.
  setTimeout(() => {
    const isStillVisible = document.visibilityState === 'visible';
    
    if (isStillVisible) {
      console.warn('[SamsungPay] Deep link failed or timed out. Prompting web fallback.');
      if (confirm("Samsung Pay application was not detected on this device. Would you like to proceed with the Secure Web Provisioning flow?")) {
        window.open(webFallback, '_blank', 'noopener,noreferrer');
      }
    }
  }, 2500);
};

export const samsungPay = {
  isSupported: async () => {
    return true; // Simplified for demo
  },
  pay: async (amount: string, orderId: string) => {
    console.log(`[SamsungPay] Payment: ${amount} for ${orderId}`);
    return { success: true };
  }
};
