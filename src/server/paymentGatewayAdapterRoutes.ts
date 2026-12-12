import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { paymentGatewayAdapter, GatewayTransactionRequest } from '../services/PaymentGatewayAdapterService';

export function registerPaymentGatewayAdapterRoutes(app: Express, db: Firestore | null) {
  // Get available gateways and rails
  app.get('/api/v1/gateway-adapter/gateways', async (req: Request, res: Response) => {
    try {
      const gateways = paymentGatewayAdapter.getAllPlugins();
      res.json({ success: true, gateways });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to fetch gateways' });
    }
  });

  // Execute transaction through gateway adapter
  app.post('/api/v1/gateway-adapter/transact', async (req: Request, res: Response) => {
    try {
      const txReq: GatewayTransactionRequest = req.body;
      if (!txReq.gatewayId || !txReq.action || typeof txReq.amount !== 'number') {
        return res.status(400).json({ success: false, error: 'Missing required parameters: gatewayId, action, amount' });
      }

      const result = await paymentGatewayAdapter.executeTransaction(txReq);

      // If db is connected, record transaction in Firestore audit collection
      if (db) {
        try {
          await db.collection('gateway_adapter_transactions').add({
            ...result,
            createdAt: new Date().toISOString()
          });
        } catch (dbErr) {
          console.error('Failed to log gateway transaction to Firestore:', dbErr);
        }
      }

      res.json({ success: true, transaction: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message || 'Transaction execution failed' });
    }
  });

  // Handle gateway webhooks
  app.post('/api/v1/gateway-adapter/webhook/:gatewayId', async (req: Request, res: Response) => {
    try {
      const { gatewayId } = req.params;
      const signature = req.headers['x-gateway-signature'] as string || 'mock_sig';
      const plugin = paymentGatewayAdapter.getPlugin(gatewayId);
      if (!plugin) {
        return res.status(404).json({ success: false, error: `Gateway ${gatewayId} not found` });
      }

      const webhookPayload = await plugin.handleWebhook(req.body, signature);
      res.json({ success: true, received: true, eventId: webhookPayload.eventId });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Webhook processing error' });
    }
  });
}
