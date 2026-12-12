
export const webAuthn = {
  isSupported: () => !!window.PublicKeyCredential,

  // Simple registration for demonstration (requires backend interaction for production)
  register: async (userId: string, username: string) => {
    const challenge = new Uint8Array(32); // In production, fetch from server
    crypto.getRandomValues(challenge);

    const publicKey = {
      challenge,
      rp: { name: 'Centurion Vault', id: window.location.hostname },
      user: {
        id: new TextEncoder().encode(userId),
        name: username,
        displayName: username,
      },
      pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
      },
      timeout: 60000,
    };

    return await navigator.credentials.create({ publicKey } as any);
  },

  // Authentication
  authenticate: async () => {
    const challenge = new Uint8Array(32); // In production, fetch from server
    crypto.getRandomValues(challenge);

    const publicKey = {
      challenge,
      allowCredentials: [], // In production, provide allowed credentials
      userVerification: 'required',
      timeout: 60000,
    };

    return await navigator.credentials.get({ publicKey } as any);
  },
};
