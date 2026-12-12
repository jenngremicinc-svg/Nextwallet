package com.sentineltrust.wallet.security

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.util.Log
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.PrivateKey
import java.security.Signature

object KnoxVaultAttestation {
    private const val TAG = "KnoxVaultAttestation"
    private const val KEY_ALIAS = "CenturionKnoxStrongBoxKey"

    fun generateStrongBoxKey(): Boolean {
        return try {
            val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            if (keyStore.containsAlias(KEY_ALIAS)) {
                return true
            }

            val keyPairGenerator = KeyPairGenerator.getInstance(
                KeyProperties.KEY_ALGORITHM_EC,
                "AndroidKeyStore"
            )

            val parameterSpecBuilder = KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
            ).setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA512)
                .setAlgorithmParameterSpec(java.security.spec.ECGenParameterSpec("secp256r1"))

            try {
                parameterSpecBuilder.setIsStrongBoxBacked(true)
            } catch (e: Exception) {
                Log.w(TAG, "StrongBox not available on this device, falling back to TEE Keystore", e)
            }

            keyPairGenerator.initialize(parameterSpecBuilder.build())
            keyPairGenerator.generateKeyPair()
            Log.i(TAG, "Successfully generated hardware-backed StrongBox key pair.")
            true
        } catch (e: Exception) {
            Log.e(TAG, "Failed to generate StrongBox key pair", e)
            false
        }
    }

    fun signData(data: ByteArray): String? {
        return try {
            val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            val privateKey = keyStore.getKey(KEY_ALIAS, null) as? PrivateKey ?: return null

            val signature = Signature.getInstance("SHA256withECDSA").apply {
                initSign(privateKey)
                update(data)
            }
            val signedBytes = signature.sign()
            Base64.encodeToString(signedBytes, Base64.NO_WRAP)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to sign data with Knox key", e)
            null
        }
    }
}
