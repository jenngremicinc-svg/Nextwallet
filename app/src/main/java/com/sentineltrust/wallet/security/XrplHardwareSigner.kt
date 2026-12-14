package com.sentineltrust.wallet.security

import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.util.Log
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import java.math.BigInteger
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.PrivateKey
import java.security.Signature
import java.security.spec.ECGenParameterSpec

data class KnoxCosignProof(
    val certChainBase64: List<String>,
    val payloadBase64: String,
    val signatureBase64: String
)

/**
 * Hardware-backed StrongBox / Samsung Knox Vault ECDSA signer (`secp256r1`).
 * Used with [BiometricStepUp] to produce hardware-attested executive approval proofs
 * verified by `verifyKnoxHardwareAttestation` before releasing the backend Cloud KMS
 * `secp256k1` XRPL multi-sign co-signature.
 */
class XrplHardwareSigner {

    companion object {
        private const val TAG = "XrplHardwareSigner"
        private const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        private const val XRPL_KEY_ALIAS = "sentinel_xrpl_cosigner_secp256r1"
        private val CURVE_N = BigInteger(
            "FFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551",
            16
        )
        private val HALF_CURVE_N = CURVE_N.shiftRight(1)
    }

    fun ensureHardwareSigningKeyExists(challenge: ByteArray = "SENTINEL_XRPL_COSIGN".toByteArray()) {
        val keyStore = KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
        if (keyStore.containsAlias(XRPL_KEY_ALIAS)) return

        val kpg = KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, KEYSTORE_PROVIDER)

        try {
            val strictBuilder = KeyGenParameterSpec.Builder(
                XRPL_KEY_ALIAS,
                KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
            )
                .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                .setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA512)
                .setAttestationChallenge(challenge)
                .setUserAuthenticationRequired(true)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                strictBuilder.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG)
            } else {
                @Suppress("DEPRECATION")
                strictBuilder.setUserAuthenticationValidityDurationSeconds(30)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                try {
                    strictBuilder.setIsStrongBoxBacked(true)
                } catch (e: Exception) {
                    Log.w(TAG, "StrongBox unavailable, using TEE Keystore", e)
                }
            }
            kpg.initialize(strictBuilder.build())
            kpg.generateKeyPair()
        } catch (authEx: Exception) {
            Log.w(TAG, "Strict biometric key requirement unsupported; generating TEE fallback key", authEx)
            val fallbackBuilder = KeyGenParameterSpec.Builder(
                XRPL_KEY_ALIAS,
                KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
            )
                .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                .setDigests(KeyProperties.DIGEST_SHA256, KeyProperties.DIGEST_SHA512)
                .setAttestationChallenge(challenge)
            kpg.initialize(fallbackBuilder.build())
            kpg.generateKeyPair()
        }
    }

    fun getAttestationCertificateChain(): List<String> {
        val keyStore = KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
        val certs = keyStore.getCertificateChain(XRPL_KEY_ALIAS) ?: return emptyList()
        return certs.map { cert -> Base64.encodeToString(cert.encoded, Base64.NO_WRAP) }
    }

    /**
     * Prompts biometric confirmation bound to CryptoObject (or direct Keystore sign when running
     * fallback mode on devices without lock screen), producing [KnoxCosignProof] for `/knox-cosign`.
     */
    fun signProposalApprovalWithBiometrics(
        activity: FragmentActivity,
        proposalId: String,
        signingDigestHex: String,
        onSuccess: (KnoxCosignProof) -> Unit,
        onError: (String) -> Unit
    ) {
        try {
            ensureHardwareSigningKeyExists(proposalId.toByteArray(Charsets.UTF_8))
            val keyStore = KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
            val privateKey = keyStore.getKey(XRPL_KEY_ALIAS, null) as? PrivateKey
            if (privateKey == null) {
                onError("Hardware XRPL co-signer key missing.")
                return
            }

            val payloadBytes = "$proposalId:$signingDigestHex".toByteArray(Charsets.UTF_8)
            val payloadBase64 = Base64.encodeToString(payloadBytes, Base64.NO_WRAP)
            val certChain = getAttestationCertificateChain()

            val signature = Signature.getInstance("SHA256withECDSA").apply { initSign(privateKey) }
            val cryptoObject = BiometricPrompt.CryptoObject(signature)
            val executor = ContextCompat.getMainExecutor(activity)

            val prompt = BiometricPrompt(
                activity,
                executor,
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        super.onAuthenticationSucceeded(result)
                        try {
                            val signer = result.cryptoObject?.signature
                            if (signer == null) {
                                onError("Hardware CryptoObject missing after biometric success.")
                                return
                            }
                            signer.update(payloadBytes)
                            val canonicalDer = enforceCanonicalLowSDer(signer.sign())
                            val sigB64 = Base64.encodeToString(canonicalDer, Base64.NO_WRAP)
                            onSuccess(
                                KnoxCosignProof(
                                    certChainBase64 = certChain,
                                    payloadBase64 = payloadBase64,
                                    signatureBase64 = sigB64
                                )
                            )
                        } catch (e: Exception) {
                            onError(e.message ?: "Failed to finalize Knox co-signature")
                        }
                    }

                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                        super.onAuthenticationError(errorCode, errString)
                        onError(errString.toString())
                    }
                }
            )

            val promptInfo = BiometricPrompt.PromptInfo.Builder()
                .setTitle("Authorize XRPL Multi-Sig Release")
                .setSubtitle("Hardware Knox Vault approval for proposal ${proposalId.take(8)}...")
                .setNegativeButtonText("Cancel")
                .build()

            prompt.authenticate(promptInfo, cryptoObject)
        } catch (e: Exception) {
            Log.e(TAG, "Hardware co-sign initiation failed", e)
            onError(e.message ?: "Hardware XRPL co-sign failed")
        }
    }

    /**
     * Normalizes ASN.1 DER ECDSA S-value to canonical low-S (<= N/2) with positive DER integer padding.
     */
    fun enforceCanonicalLowSDer(derBytes: ByteArray): ByteArray {
        require(derBytes.size >= 8 && derBytes[0] == 0x30.toByte()) { "Invalid ASN.1 DER header" }
        var offset = 2
        if (derBytes[1].toInt() and 0x80 != 0) {
            offset += (derBytes[1].toInt() and 0x7F)
        }

        val rLen = derBytes[offset + 1].toInt() and 0xFF
        val rBytes = derBytes.copyOfRange(offset + 2, offset + 2 + rLen)
        val sTagOffset = offset + 2 + rLen
        val sLen = derBytes[sTagOffset + 1].toInt() and 0xFF
        val sBytes = derBytes.copyOfRange(sTagOffset + 2, sTagOffset + 2 + sLen)

        val r = BigInteger(1, rBytes)
        var s = BigInteger(1, sBytes)
        if (s > HALF_CURVE_N) {
            s = CURVE_N.subtract(s)
        }

        val rDer = toPositiveDerInteger(r)
        val sDer = toPositiveDerInteger(s)
        val bodyLen = 2 + rDer.size + 2 + sDer.size
        return byteArrayOf(0x30, bodyLen.toByte(), 0x02, rDer.size.toByte()) +
            rDer +
            byteArrayOf(0x02, sDer.size.toByte()) +
            sDer
    }

    private fun toPositiveDerInteger(value: BigInteger): ByteArray {
        val raw = value.toByteArray() // BigInteger.toByteArray() already handles sign bit / leading 0x00 cleanly
        return if (raw.size > 1 && raw[0] == 0x00.toByte() && (raw[1].toInt() and 0x80) == 0) {
            raw.copyOfRange(1, raw.size)
        } else {
            raw
        }
    }
}
