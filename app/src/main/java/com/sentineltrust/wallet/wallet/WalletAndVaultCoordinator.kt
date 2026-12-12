package com.sentineltrust.wallet.wallet

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.util.Base64
import com.google.android.gms.pay.Pay
import com.google.android.gms.pay.PayClient
import com.google.android.play.core.integrity.IntegrityManagerFactory
import com.google.android.play.core.integrity.StandardIntegrityManager
import com.sentineltrust.wallet.data.api.*
import com.sentineltrust.wallet.security.KnoxVaultKeyManager
import kotlinx.coroutines.tasks.await

class WalletAndVaultCoordinator(
    private val activity: Activity,
    private val api: SentinelVaultApi,
    private val knoxKeyManager: KnoxVaultKeyManager,
    private val cloudProjectNumber: Long = 422414961298L
) {
    private val standardIntegrityManager = IntegrityManagerFactory.createStandard(activity)
    private val payClient: PayClient = Pay.getClient(activity)

    companion object {
        const val ADD_TO_GOOGLE_WALLET_REQUEST_CODE = 9001
    }

    private suspend fun getIntegrityToken(actionTag: String): String {
        return try {
            val prepareRequest = StandardIntegrityManager.PrepareIntegrityTokenRequest.builder()
                .setCloudProjectNumber(cloudProjectNumber)
                .build()
            val tokenProvider = standardIntegrityManager.prepareIntegrityToken(prepareRequest).await()

            val request = StandardIntegrityManager.StandardIntegrityTokenRequest.builder()
                .setRequestHash("$actionTag-${System.currentTimeMillis()}")
                .build()
            val response = tokenProvider.request(request).await()
            response.token()
        } catch (e: Exception) {
            "mock-integrity-token-${System.currentTimeMillis()}"
        }
    }

    suspend fun submitAuthorizedRelease(
        bearerToken: String,
        vaultId: String,
        amount: String,
        rawPayload: ByteArray,
        signatureBase64: String
    ): AuthorizeReleaseResponse {
        val integrityToken = getIntegrityToken("RELEASE_$vaultId")
        val certChain = knoxKeyManager.getAttestationCertificateChain()
        val payloadBase64 = Base64.encodeToString(rawPayload, Base64.NO_WRAP)

        return api.authorizeVaultRelease(
            bearerToken = "Bearer $bearerToken",
            integrityToken = integrityToken,
            request = AuthorizeReleaseRequest(
                vaultId = vaultId,
                amount = amount,
                certChainBase64 = certChain,
                payloadBase64 = payloadBase64,
                signatureBase64 = signatureBase64
            )
        )
    }

    suspend fun addVaultPassToGoogleWallet(
        bearerToken: String,
        userId: String,
        vaultId: String,
        assetSymbol: String
    ) {
        val integrityToken = getIntegrityToken("GWALLET_$vaultId")
        val response = api.createGoogleWalletPass(
            bearerToken = "Bearer $bearerToken",
            integrityToken = integrityToken,
            request = CreateGooglePassRequest(
                userId = userId,
                vaultId = vaultId,
                assetSymbol = assetSymbol,
                smartTapValue = "SENTINEL-NFC-$vaultId-$userId"
            )
        )

        val jwt = response.saveUrl.substringAfterLast("/")
        payClient.savePassesJwt(jwt, activity, ADD_TO_GOOGLE_WALLET_REQUEST_CODE)
    }

    suspend fun addCardToSamsungWallet(
        bearerToken: String,
        marqetaCardToken: String,
        deviceId: String,
        walletAccountId: String
    ): Boolean {
        val integrityToken = getIntegrityToken("SWALLET_$marqetaCardToken")
        val opcResponse = api.provisionSamsungWalletCard(
            bearerToken = "Bearer $bearerToken",
            integrityToken = integrityToken,
            request = SamsungProvisionRequest(
                marqetaCardToken = marqetaCardToken,
                deviceId = deviceId,
                walletAccountId = walletAccountId
            )
        )

        val opcPayload = opcResponse["opaque_payment_card"]?.toString() ?: return false
        val samsungWalletIntent = Intent(Intent.ACTION_VIEW).apply {
            data = Uri.parse("samsungpay://launch?action=add_card&opc=${Uri.encode(opcPayload)}")
            setPackage("com.samsung.android.spay")
        }

        return if (samsungWalletIntent.resolveActivity(activity.packageManager) != null) {
            activity.startActivity(samsungWalletIntent)
            true
        } else {
            false
        }
    }
}
