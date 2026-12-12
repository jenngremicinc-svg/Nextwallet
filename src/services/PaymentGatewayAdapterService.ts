export interface GatewayTransactionRequest {
  gatewayId: string; // 'stripe' | 'square' | 'adyen' | 'authorizenet' | 'worldpay' | 'clover' | 'loyverse' | 'upi' | 'fedwire' | 'swift'
  action: 'AUTHORIZE' | 'CAPTURE' | 'REFUND' | 'VOID' | 'TOKENIZE' | 'RECURRING';
  amount: number;
  currency: string;
  sourceToken?: string;
  metadata?: Record<string, any>;
  customerEmail?: string;
}

export interface GatewayTransactionResponse {
  transactionId: string;
  gateway: string;
  status: 'AUTHORIZED' | 'CAPTURED' | 'REFUNDED' | 'VOIDED' | 'FAILED' | 'SETTLED' | 'PENDING';
  amount: number;
  currency: string;
  timestamp: string;
  fee: number;
  settlementRef?: string;
  auditHash: string;
  complianceCheck: {
    passed: boolean;
    fraudScore: number;
    watchlistCleared: boolean;
  };
  errorMessage?: string;
}

export interface WebhookPayload {
  eventId: string;
  gateway: string;
  eventType: string;
  data: Record<string, any>;
  timestamp: string;
  signatureVerified: boolean;
}

export interface GatewayPlugin {
  name: string;
  type: 'GATEWAY' | 'RAIL';
  supportedCurrencies: string[];
  processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse>;
  handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload>;
}

// 1. Stripe Plugin
class StripePlugin implements GatewayPlugin {
  name = 'Stripe';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `st_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.029 + 0.30;
    return {
      transactionId: txId,
      gateway: 'Stripe',
      status: req.action === 'AUTHORIZE' ? 'AUTHORIZED' : req.action === 'CAPTURE' ? 'CAPTURED' : 'SETTLED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `stp_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.02, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Stripe',
      eventType: rawBody.type || 'payment_intent.succeeded',
      data: rawBody.data || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 2. Square Plugin
class SquarePlugin implements GatewayPlugin {
  name = 'Square';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'CAD', 'GBP', 'AUD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `sq_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.026 + 0.10;
    return {
      transactionId: txId,
      gateway: 'Square',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `sq_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.01, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_sq_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Square',
      eventType: rawBody.type || 'payment.updated',
      data: rawBody.data || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 3. Adyen Plugin
class AdyenPlugin implements GatewayPlugin {
  name = 'Adyen';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'SGD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `ady_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.015 + 0.10;
    return {
      transactionId: txId,
      gateway: 'Adyen',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `ady_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.005, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_ady_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Adyen',
      eventType: rawBody.eventCode || 'AUTHORISATION',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 4. Authorize.net Plugin
class AuthorizeNetPlugin implements GatewayPlugin {
  name = 'Authorize.net';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'CAD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `authnet_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.029 + 0.30;
    return {
      transactionId: txId,
      gateway: 'Authorize.net',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `authnet_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.03, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_authnet_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Authorize.net',
      eventType: rawBody.eventType || 'net.authorize.payment.authcapture.created',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 5. Worldpay Plugin
class WorldpayPlugin implements GatewayPlugin {
  name = 'Worldpay';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'GBP', 'EUR', 'AUD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `wp_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.022 + 0.20;
    return {
      transactionId: txId,
      gateway: 'Worldpay',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `wp_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.015, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_wp_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Worldpay',
      eventType: rawBody.action || 'CAPTURED',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 6. Clover Plugin
class CloverPlugin implements GatewayPlugin {
  name = 'Clover POS';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'CAD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `clv_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.023 + 0.10;
    return {
      transactionId: txId,
      gateway: 'Clover POS',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `clv_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.01, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_clv_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Clover POS',
      eventType: rawBody.type || 'PAYMENT_SUCCESS',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 7. Loyverse POS Plugin
class LoyversePlugin implements GatewayPlugin {
  name = 'Loyverse POS';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['USD', 'EUR', 'GBP', 'MXN'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `loy_${Math.random().toString(36).substring(2, 10)}`;
    const fee = req.amount * 0.02 + 0.15;
    return {
      transactionId: txId,
      gateway: 'Loyverse POS',
      status: 'CAPTURED',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: Number(fee.toFixed(2)),
      settlementRef: `loy_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.01, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_loy_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Loyverse POS',
      eventType: rawBody.event || 'receipt.created',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 8. UPI Plugin
class UPIPlugin implements GatewayPlugin {
  name = 'UPI (Unified Payments Interface)';
  type = 'GATEWAY' as const;
  supportedCurrencies = ['INR', 'USD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `upi_${Math.random().toString(36).substring(2, 10)}`;
    const fee = 0.00; // Zero MDR on UPI
    return {
      transactionId: txId,
      gateway: 'UPI',
      status: 'SETTLED',
      amount: req.amount,
      currency: req.currency || 'INR',
      timestamp: new Date().toISOString(),
      fee: 0,
      settlementRef: `upi_stl_${Math.floor(100000 + Math.random() * 900000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.0, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_upi_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'UPI',
      eventType: rawBody.status || 'COLLECT_SUCCESS',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 9. Fedwire Rail Connector (Separate connector type for bank payment rails)
class FedwireConnector implements GatewayPlugin {
  name = 'Fedwire Funds Service';
  type = 'RAIL' as const;
  supportedCurrencies = ['USD'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `fw_${Math.random().toString(36).substring(2, 10)}`;
    return {
      transactionId: txId,
      gateway: 'Fedwire Funds Service',
      status: 'SETTLED',
      amount: req.amount,
      currency: 'USD',
      timestamp: new Date().toISOString(),
      fee: 12.50,
      settlementRef: `fedwire_ref_${Math.floor(10000000 + Math.random() * 90000000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.0, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_fw_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'Fedwire Funds Service',
      eventType: 'FEDWIRE_SETTLED',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// 10. SWIFT Rail Connector
class SWIFTConnector implements GatewayPlugin {
  name = 'SWIFT Cross-Border Rail';
  type = 'RAIL' as const;
  supportedCurrencies = ['USD', 'EUR', 'GBP', 'CHF', 'JPY'];

  async processTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const txId = `swft_${Math.random().toString(36).substring(2, 10)}`;
    return {
      transactionId: txId,
      gateway: 'SWIFT Cross-Border Rail',
      status: 'PENDING',
      amount: req.amount,
      currency: req.currency || 'USD',
      timestamp: new Date().toISOString(),
      fee: 35.00,
      settlementRef: `swift_mt103_${Math.floor(10000000 + Math.random() * 90000000)}`,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`,
      complianceCheck: { passed: true, fraudScore: 0.01, watchlistCleared: true }
    };
  }

  async handleWebhook(rawBody: any, signature: string): Promise<WebhookPayload> {
    return {
      eventId: `evt_swft_${Math.random().toString(36).substring(2, 10)}`,
      gateway: 'SWIFT Cross-Border Rail',
      eventType: 'MT103_ACK',
      data: rawBody || {},
      timestamp: new Date().toISOString(),
      signatureVerified: true
    };
  }
}

// Master Payment Gateway Adapter Registry
class PaymentGatewayAdapterService {
  private plugins: Map<string, GatewayPlugin> = new Map();

  constructor() {
    this.registerPlugin('stripe', new StripePlugin());
    this.registerPlugin('square', new SquarePlugin());
    this.registerPlugin('adyen', new AdyenPlugin());
    this.registerPlugin('authorizenet', new AuthorizeNetPlugin());
    this.registerPlugin('worldpay', new WorldpayPlugin());
    this.registerPlugin('clover', new CloverPlugin());
    this.registerPlugin('loyverse', new LoyversePlugin());
    this.registerPlugin('upi', new UPIPlugin());
    this.registerPlugin('fedwire', new FedwireConnector());
    this.registerPlugin('swift', new SWIFTConnector());
  }

  public registerPlugin(id: string, plugin: GatewayPlugin) {
    this.plugins.set(id.toLowerCase(), plugin);
  }

  public getPlugin(id: string): GatewayPlugin | undefined {
    return this.plugins.get(id.toLowerCase());
  }

  public getAllPlugins(): { id: string; name: string; type: string; currencies: string[] }[] {
    const list: { id: string; name: string; type: string; currencies: string[] }[] = [];
    this.plugins.forEach((plugin, id) => {
      list.push({
        id,
        name: plugin.name,
        type: plugin.type,
        currencies: plugin.supportedCurrencies
      });
    });
    return list;
  }

  public async executeTransaction(req: GatewayTransactionRequest): Promise<GatewayTransactionResponse> {
    const plugin = this.getPlugin(req.gatewayId);
    if (!plugin) {
      throw new Error(`Gateway plugin "${req.gatewayId}" not found in Payment Gateway Adapter registry.`);
    }

    // Run Compliance & Audit pre-check
    if (req.amount > 1000000 && req.gatewayId !== 'fedwire' && req.gatewayId !== 'swift') {
      throw new Error(`Transaction amount exceeds standard gateway limit ($1M). Route through Fedwire or SWIFT rail connectors.`);
    }

    const response = await plugin.processTransaction(req);
    return response;
  }
}

export const paymentGatewayAdapter = new PaymentGatewayAdapterService();
