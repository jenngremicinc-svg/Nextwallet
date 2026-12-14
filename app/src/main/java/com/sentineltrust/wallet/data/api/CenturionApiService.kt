package com.sentineltrust.wallet.data.api

import com.sentineltrust.wallet.data.AssetEntity
import com.sentineltrust.wallet.data.TransactionEntity
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Path

data class SyncRequest(
    val deviceId: String,
    val integrityToken: String,
    val assets: List<AssetEntity>,
    val transactions: List<TransactionEntity>
)

data class SyncResponse(
    val success: Boolean,
    val serverTimestamp: Long,
    val syncedCount: Int
)

data class WalletPassRequest(
    val passType: String,
    val cardId: String,
    val holderName: String
)

data class WalletPassResponse(
    val jwtToken: String,
    val saveUrl: String,
    val status: String
)

data class XrplKnoxCosignRequest(
    val certChainBase64: List<String>,
    val payloadBase64: String,
    val signatureBase64: String,
    val cosignerAccount: String,
    val cosignerPubKeyHex: String,
    val weight: Int = 1,
    val network: String = "testnet"
)

data class XrplMultiSigSignRequest(
    val account: String,
    val signingPubKey: String,
    val txnSignature: String,
    val weight: Int = 1,
    val network: String = "testnet"
)

data class XrplMultiSigResponse(
    val ok: Boolean,
    val status: String? = null,
    val currentWeight: Int? = null,
    val requiredWeight: Int? = null,
    val txHash: String? = null,
    val ledgerIndex: Long? = null,
    val hardwareAttested: Boolean? = null,
    val error: String? = null
)

interface CenturionApiService {
    @GET("api/v1/ledger/assets")
    suspend fun getRemoteAssets(
        @Header("Authorization") token: String
    ): Response<List<AssetEntity>>

    @POST("api/v1/ledger/sync")
    suspend fun syncLedger(
        @Header("Authorization") token: String,
        @Body request: SyncRequest
    ): Response<SyncResponse>

    @POST("api/v1/wallet/generate-pass")
    suspend fun generateWalletPass(
        @Header("Authorization") token: String,
        @Body request: WalletPassRequest
    ): Response<WalletPassResponse>

    @POST("api/xrpl/institutional/multisig/{proposalId}/knox-cosign")
    suspend fun knoxCosignXrplProposal(
        @Header("Authorization") token: String,
        @Path("proposalId") proposalId: String,
        @Body request: XrplKnoxCosignRequest
    ): Response<XrplMultiSigResponse>

    @POST("api/xrpl/institutional/multisig/{proposalId}/sign")
    suspend fun signXrplProposal(
        @Header("Authorization") token: String,
        @Path("proposalId") proposalId: String,
        @Body request: XrplMultiSigSignRequest
    ): Response<XrplMultiSigResponse>
}
