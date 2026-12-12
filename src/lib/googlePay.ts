export const getGooglePayClient = (environment: 'TEST' | 'PRODUCTION' = 'TEST') => {
  // @ts-ignore
  if (typeof window === 'undefined' || !window.google) {
    throw new Error('Google Pay API not loaded');
  }
  // @ts-ignore
  return new window.google.payments.api.PaymentsClient({
    environment,
    merchantInfo: {
      merchantId: '12345678901234567890',
      merchantName: 'Example Merchant'
    }
  });
};

export const baseRequest = {
  apiVersion: 2,
  apiVersionMinor: 0,
};

export const merchantInfo = {
  merchantId: '12345678901234567890',
  merchantName: 'Example Merchant'
};

export const baseGooglePayRequest = {
  ...baseRequest,
  allowedPaymentMethods: [
    {
      type: 'CARD',
      parameters: {
        allowedAuthMethods: [
          "PAN_ONLY", "CRYPTOGRAM_3DS"
        ],
        allowedCardNetworks: [
          "AMEX", "DISCOVER", "INTERAC", "JCB", "MASTERCARD", "VISA"
        ]
      },
      tokenizationSpecification: {
        type: 'PAYMENT_GATEWAY',
        parameters: {
          gateway: 'example',
          gatewayMerchantId: 'exampleGatewayMerchantId'
        }
      }
    }
  ],
  merchantInfo
};

export const getPaymentDataRequest = (totalPrice: string) => {
  return {
    ...baseGooglePayRequest,
    transactionInfo: {
      countryCode: 'US',
      currencyCode: 'USD',
      totalPriceStatus: 'FINAL',
      totalPriceLabel: 'Total',
      totalPrice: totalPrice,
    }
  };
};

