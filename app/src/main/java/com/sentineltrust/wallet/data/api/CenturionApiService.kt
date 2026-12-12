package com.sentineltrust.wallet.data.api

import com.sentineltrust.wallet.data.AssetEntity
import com.sentineltrust.wallet.data.TransactionEntity
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST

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
}
