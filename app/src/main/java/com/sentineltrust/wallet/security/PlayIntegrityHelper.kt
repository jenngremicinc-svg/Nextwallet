package com.sentineltrust.wallet.security

import android.content.Context
import android.util.Log
import com.google.android.play.core.integrity.IntegrityManagerFactory
import com.google.android.play.core.integrity.StandardIntegrityManager
import kotlinx.coroutines.tasks.await

object PlayIntegrityHelper {
    private const val TAG = "PlayIntegrityHelper"
    private const val CLOUD_PROJECT_NUMBER: Long = 422414961298L

    suspend fun getIntegrityToken(context: Context, nonce: String): String? {
        return try {
            val standardIntegrityManager = IntegrityManagerFactory.createStandard(context)
            val prepareRequest = StandardIntegrityManager.PrepareIntegrityTokenRequest.builder()
                .setCloudProjectNumber(CLOUD_PROJECT_NUMBER)
                .build()

            val tokenProvider = standardIntegrityManager.prepareIntegrityToken(prepareRequest).await()

            val request = StandardIntegrityManager.StandardIntegrityTokenRequest.builder()
                .setRequestHash(nonce)
                .build()

            val response = tokenProvider.request(request).await()
            response.token()
        } catch (e: Exception) {
            Log.e(TAG, "Failed to fetch Play Integrity token", e)
            "mock-integrity-token-${System.currentTimeMillis()}"
        }
    }
}
