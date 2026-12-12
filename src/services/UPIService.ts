class UPIService {
  public async initiateTransfer(upiId: string, amount: number, note: string) {
    return {
      success: true,
      transactionId: `UPI-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      upiId,
      amount,
      note,
      timestamp: new Date().toISOString()
    };
  }
}

export const upiService = new UPIService();
