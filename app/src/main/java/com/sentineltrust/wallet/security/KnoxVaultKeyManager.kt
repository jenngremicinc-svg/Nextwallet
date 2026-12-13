package com.sentineltrust.wallet.security

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.util.Log
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.PrivateKey
import java.security.Signature
import java.security.spec.ECGenParameterSpec

class KnoxVaultKeyManager(private val activity: FragmentActivity) {
    private val tag = "KnoxVaultKeyManager"
    private val keyAlias = "CenturionKnoxStrongBoxKey"

    fun generateHardwareSigningKey(challenge: ByteArray): Boolean {
        return try {
            val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            if (keyStore.containsAlias(keyAlias)) {
                return true
            }

            val keyPairGenerator = KeyPairGenerator.getInstance(
                KeyProperties.KEY_ALGORITHM_EC,
                "AndroidKeyStore"
            )

            val builder = KeyGenParameterSpec.Builder(
                keyAlias,
                KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
            ).setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA512)
                .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                .setAttestationChallenge(challenge)

            try {
                builder.setUserAuthenticationRequired(true)
                builder.setUserAuthenticationValidityDurationSeconds(30)
                try {
                    builder.setIsStrongBoxBacked(true)
                } catch (e: Exception) {
                    Log.w(tag, "StrongBox not available, falling back to TEE Keystore", e)
                }
                keyPairGenerator.initialize(builder.build())
                keyPairGenerator.generateKeyPair()
                Log.i(tag, "Successfully generated StrongBox hardware attestation key pair with user authentication.")
            } catch (authEx: Exception) {
                Log.w(tag, "Secure lock screen not enabled or user auth unsupported. Retrying key generation without user auth requirement.", authEx)
                val fallbackBuilder = KeyGenParameterSpec.Builder(
                    keyAlias,
                    KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
                ).setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA512)
                    .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                    .setAttestationChallenge(challenge)

                try {
                    fallbackBuilder.setIsStrongBoxBacked(true)
                } catch (e: Exception) {
                    // ignore
                }
                keyPairGenerator.initialize(fallbackBuilder.build())
                keyPairGenerator.generateKeyPair()
                Log.i(tag, "Successfully generated hardware attestation key pair (fallback mode).")
            }
            true
        } catch (e: Exception) {
            Log.e(tag, "Failed to generate StrongBox hardware key", e)
            false
        }
    }

    fun getAttestationCertificateChain(): List<String> {
        return try {
            val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            val certs = keyStore.getCertificateChain(keyAlias) ?: return emptyList()
            certs.map { cert ->
                Base64.encodeToString(cert.encoded, Base64.NO_WRAP)
            }
        } catch (e: Exception) {
            Log.e(tag, "Failed to retrieve attestation certificate chain", e)
            emptyList()
        }
    }

    fun signPayloadWithBiometrics(
        activity: FragmentActivity,
        payload: ByteArray,
        onSuccess: (String) -> Unit,
        onError: (String) -> Unit
    ) {
        try {
            val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            val privateKey = keyStore.getKey(keyAlias, null) as? PrivateKey
            if (privateKey == null) {
                onError("Hardware signing key not found.")
                return
            }

            val signature = Signature.getInstance("SHA256withECDSA")
            val cryptoObject = BiometricPrompt.CryptoObject(signature.apply { initSign(privateKey) })

            val executor = ContextCompat.getMainExecutor(activity)
            val biometricPrompt = BiometricPrompt(
                activity,
                executor,
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        super.onAuthenticationSucceeded(result)
                        val cipher = result.cryptoObject?.signature
                        if (cipher != null) {
                            cipher.update(payload)
                            val signedBytes = cipher.sign()
                            val sigBase64 = Base64.encodeToString(signedBytes, Base64.NO_WRAP)
                            onSuccess(sigBase64)
                        } else {
                            onError("Crypto signature object missing after authentication.")
                        }
                    }

                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                        super.onAuthenticationError(errorCode, errString)
                        onError(errString.toString())
                    }

                    override fun onAuthenticationFailed() {
                        super.onAuthenticationFailed()
                        onError("Biometric authentication failed.")
                    }
                }
            )

            val promptInfo = BiometricPrompt.PromptInfo.Builder()
                .setTitle("Samsung Knox Vault Authorization")
                .setSubtitle("Authorize high-security asset release with biometric signature")
                .setNegativeButtonText("Cancel")
                .build()

            biometricPrompt.authenticate(promptInfo, cryptoObject)
        } catch (e: Exception) {
            Log.e(tag, "Error during biometric signature", e)
            onError(e.message ?: "Unknown signing error")
        }
    }
}
