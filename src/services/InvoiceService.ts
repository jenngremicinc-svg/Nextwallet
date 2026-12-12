
import { collection, addDoc, onSnapshot, query, where, updateDoc, doc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Invoice {
  id: string;
  orderId: string;
  vendor: string;
  description: string;
  amount: number;
  currency: string;
  status: 'DETECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  detectedAt: string;
  metadata?: any;
}

class InvoiceService {
  private collectionName = 'outstanding_invoices';

  constructor() {
    // No seeding of mock data
  }

  public subscribeInvoices(callback: (invoices: Invoice[]) => void) {
    const q = query(collection(db, this.collectionName), where('status', '==', 'DETECTED'));
    return onSnapshot(q, (snap) => {
      const invoices = snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice));
      callback(invoices);
    });
  }

  public async updateInvoiceStatus(id: string, status: Invoice['status']) {
    const docRef = doc(db, this.collectionName, id);
    await updateDoc(docRef, { status });
  }
}

export const invoiceService = new InvoiceService();
