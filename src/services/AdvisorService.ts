
export interface BullionBalance {
  platinum: number;
  silver: number;
  gold: number;
}

export interface Recommendation {
  id: string;
  type: 'TRANSFER' | 'VERIFY' | 'ALLOCATION';
  title: string;
  description: string;
  impact: string;
  actionLabel: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED';
  payload?: any;
}

type Listener<T> = (val: T) => void;

class AdvisorService {
  private checking = 109800.52;
  private savings = 850000.00;
  private bullion: BullionBalance = { platinum: 0, silver: 0, gold: 0 };
  private recs: Recommendation[] = [
    {
      id: 'REC-BS-001',
      type: 'TRANSFER',
      title: 'Clear Domestic Wire (Order 793599)',
      description: 'Authorize $11,019.36 domestic Fedwire settlement for BullionStar (Citibank, DE). Clearing this secures the 1oz Gold Bar and 2kg Silver payload.',
      impact: 'DOMESTIC_SETTLEMENT',
      actionLabel: 'Settle Citibank Wire',
      status: 'PENDING',
      payload: { amount: 11019.36, target: 'Citibank DE', type: 'FEDWIRE' }
    },
    {
      id: 'REC-BS-002',
      type: 'TRANSFER',
      title: 'Dispatch SWIFT Push (Order 793610)',
      description: 'Initiate $11,619.44 cross-border transfer to OCBC Singapore. Required to resolve payment reminder flag for the 22K Gold Necklace.',
      impact: 'CROSS_BORDER_SWIFT',
      actionLabel: 'Execute SWIFT Packet',
      status: 'PENDING',
      payload: { amount: 11619.44, target: 'OCBC Singapore', type: 'SWIFT' }
    },
    {
      id: 'REC-001',
      type: 'TRANSFER',
      title: 'Execute Pending Internal ACH Transfer',
      description: 'Your Checking node has $109,800.52. Savings sits at $850,000.00. Execute a $50k sweep to build a capital buffer for future buys.',
      impact: 'LIQUIDITY_POSITIONING',
      actionLabel: 'Initiate Sweep',
      status: 'PENDING',
      payload: { from: 'Savings', to: 'Checking', amount: 50000 }
    },
    {
      id: 'REC-002',
      type: 'VERIFY',
      title: 'Verify Bullion Allocations on OneGold',
      description: 'Fedwire settlements (FWR-AUTO-SETTLE-OK) confirmed. Move 1.11 oz Platinum and 74.12 oz Silver to Settled Vault Balance.',
      impact: 'SETTLEMENT_FINALITY',
      actionLabel: 'Verify & Settle',
      status: 'PENDING',
      payload: { platinum: 1.11111666, silver: 74.12898443 }
    },
    {
      id: 'REC-003',
      type: 'ALLOCATION',
      title: 'Adjust Target Asset Allocation',
      description: 'Portfolio pivot heavily toward silver ($5k) vs platinum ($2k). Trigger U.S. Gold (USG) addition to balance trifecta.',
      impact: 'DIVERSIFICATION_GUARDRAIL',
      actionLabel: 'Activate USG Trigger',
      status: 'PENDING'
    }
  ];

  private checkListeners: Listener<number>[] = [];
  private saveListeners: Listener<number>[] = [];
  private bullListeners: Listener<BullionBalance>[] = [];
  private recListeners: Listener<Recommendation[]>[] = [];

  public subscribeChecking(callback: Listener<number>) {
    this.checkListeners.push(callback);
    callback(this.checking);
    return () => { this.checkListeners = this.checkListeners.filter(l => l !== callback); };
  }

  public subscribeSavings(callback: Listener<number>) {
    this.saveListeners.push(callback);
    callback(this.savings);
    return () => { this.saveListeners = this.saveListeners.filter(l => l !== callback); };
  }

  public subscribeBullion(callback: Listener<BullionBalance>) {
    this.bullListeners.push(callback);
    callback(this.bullion);
    return () => { this.bullListeners = this.bullListeners.filter(l => l !== callback); };
  }

  public subscribeRecommendations(callback: Listener<Recommendation[]>) {
    this.recListeners.push(callback);
    callback(this.recs);
    return () => { this.recListeners = this.recListeners.filter(l => l !== callback); };
  }

  public executeAction(recId: string) {
    this.recs = this.recs.map(r => {
      if (r.id === recId && r.status !== 'COMPLETED') {
        if (r.type === 'TRANSFER') {
          const amt = r.payload?.amount || 50000;
          if (recId === 'REC-001') {
             // Internal Sweep: Savings -> Checking
             this.checking += amt;
             this.savings -= amt;
             this.saveListeners.forEach(l => l(this.savings));
          } else {
             // External Wire: Outflow from Checking
             this.checking -= amt;
             
             // Credit Bullion for specific orders
             if (recId === 'REC-BS-001') {
                this.bullion = { 
                    ...this.bullion, 
                    gold: this.bullion.gold + 1,
                    silver: this.bullion.silver + 64.30, // 2kg in oz is ~64.3
                    platinum: this.bullion.platinum + 1
                };
             }
             if (recId === 'REC-BS-002') {
                this.bullion = { 
                    ...this.bullion, 
                    gold: this.bullion.gold + (67.99 / 31.1035) * 0.916 // convert grams to oz purity
                };
             }
             this.bullListeners.forEach(l => l(this.bullion));
          }
          this.checkListeners.forEach(l => l(this.checking));
        }
        if (r.type === 'VERIFY') {
          this.bullion = { 
            ...this.bullion, 
            platinum: this.bullion.platinum + (r.payload?.platinum || 0), 
            silver: this.bullion.silver + (r.payload?.silver || 0) 
          };
          this.bullListeners.forEach(l => l(this.bullion));
        }
        if (r.id === 'REC-003') {
          this.bullion = {
            ...this.bullion,
            gold: this.bullion.gold + 2.50
          };
          this.bullListeners.forEach(l => l(this.bullion));
        }
        return { ...r, status: 'COMPLETED' as const };
      }
      return r;
    });
    this.recListeners.forEach(l => l(this.recs));
  }
}

export const advisorService = new AdvisorService();
