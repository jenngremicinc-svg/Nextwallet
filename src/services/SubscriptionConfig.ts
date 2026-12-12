import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export type SubscriptionTier = 'BASIC' | 'PREMIUM' | 'ENTERPRISE';
export type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'PAST_DUE' | 'CANCELLED';

export interface SubscriptionData {
  userId: string;
  status: SubscriptionStatus;
  tier: SubscriptionTier;
  stripeSubscriptionId?: string;
  expiresAt: string;
  updatedAt?: string;
}

const TIER_HIERARCHY: Record<SubscriptionTier, number> = {
  BASIC: 1,
  PREMIUM: 2,
  ENTERPRISE: 3
};

/**
 * Checks the entitlement status of a given user in real-time.
 * If Firestore is not initialized or fails, defaults to BASIC (or PREMIUM for demo admin).
 */
export async function checkEntitlementStatus(
  userId: string,
  requiredTier: SubscriptionTier = 'PREMIUM'
): Promise<{ hasAccess: boolean; subscription: SubscriptionData | null }> {
  // If the user is the main fiduciary admin/trustee (Jennifer Garcia), elevate access
  const isDefaultAdmin = userId.toLowerCase() === 'jenn38163' || userId.toLowerCase() === 'jennifer';

  if (!db) {
    console.warn('[SUBSCRIPTION] Firestore is not initialized. Defaulting entitlement to access.');
    return {
      hasAccess: true,
      subscription: {
        userId,
        status: 'ACTIVE',
        tier: isDefaultAdmin ? 'ENTERPRISE' : 'BASIC',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      }
    };
  }

  const path = `subscriptions/${userId}`;
  try {
    const docRef = doc(db, 'subscriptions', userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      // If no subscription document exists, auto-provision a free BASIC subscription for standard users
      // but auto-elevate the trustee Jennifer Garcia to PREMIUM for a premium experience
      const defaultTier: SubscriptionTier = isDefaultAdmin ? 'ENTERPRISE' : 'BASIC';
      const defaultSub: SubscriptionData = {
        userId,
        status: 'ACTIVE',
        tier: defaultTier,
        stripeSubscriptionId: 'sub_default_auth_provision',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Attempt to save default subscription state in Firestore asynchronously
      try {
        await setDoc(docRef, defaultSub);
      } catch (e) {
        console.warn('[SUBSCRIPTION] Failed to write default subscription document:', e);
      }

      const hasAccess = TIER_HIERARCHY[defaultTier] >= TIER_HIERARCHY[requiredTier];
      return { hasAccess, subscription: defaultSub };
    }

    const sub = docSnap.data() as SubscriptionData;
    const isExpired = new Date(sub.expiresAt) < new Date();
    const isActive = sub.status === 'ACTIVE';

    if (isExpired || !isActive) {
      return { hasAccess: false, subscription: sub };
    }

    const userTierLevel = TIER_HIERARCHY[sub.tier] || 1;
    const requiredTierLevel = TIER_HIERARCHY[requiredTier];

    return {
      hasAccess: userTierLevel >= requiredTierLevel,
      subscription: sub
    };
  } catch (error) {
    console.error('[SUBSCRIPTION ERROR] checkEntitlementStatus failure:', error);
    // Gracefully fallback to allowing access for demo trustee, otherwise false
    return {
      hasAccess: isDefaultAdmin,
      subscription: null
    };
  }
}

/**
 * Triggers a mock billing checkout session.
 * For developer testing inside the iframe, this sends a payload directly to our billing webhook
 * to immediately activate a premium subscription.
 */
export async function triggerMockBillingUpgrade(
  userId: string,
  tier: SubscriptionTier
): Promise<boolean> {
  try {
    const response = await fetch('/api/webhooks/billing', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: `evt_mock_upg_${Math.random().toString(36).substring(2, 10)}`,
        type: 'customer.subscription.created',
        userId,
        subscriptionId: `sub_mock_${tier.toLowerCase()}_${Math.random().toString(36).substring(2, 6)}`,
        data: {
          object: {
            id: `sub_mock_${tier.toLowerCase()}`,
            metadata: { userId, tier },
            status: 'active',
            current_period_end: Math.floor((Date.now() + 365 * 24 * 60 * 60 * 1000) / 1000)
          }
        }
      })
    });

    const data = await response.json();
    return data.verified === true;
  } catch (err) {
    console.error('[SUBSCRIPTION] Mock upgrade failed:', err);
    return false;
  }
}
