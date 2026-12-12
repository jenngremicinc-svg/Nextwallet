package com.sentineltrust.wallet.wallet

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log

object WalletPassManager {
    private const val TAG = "WalletPassManager"

    fun openGoogleWalletSaveUrl(context: Context, saveUrl: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(saveUrl)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to open Google Wallet save URL", e)
        }
    }

    fun initiatePushProvisioning(context: Context, cardId: String, holderName: String) {
        Log.i(TAG, "Initiating push provisioning for cardId=$cardId, holder=$holderName")
    }
}
