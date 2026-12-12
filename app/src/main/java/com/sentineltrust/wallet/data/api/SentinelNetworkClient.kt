package com.sentineltrust.wallet.data.api

import com.sentineltrust.wallet.BuildConfig
import com.squareup.moshi.Moshi
import com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.moshi.MoshiConverterFactory
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST
import java.util.concurrent.TimeUnit

data class AuthorizeReleaseRequest(
    val vaultId: String,
    val amount: String,
    val certChainBase64: List<String>,
    val payloadBase64: String,
    val signatureBase64: String
)

data class AuthorizeReleaseResponse(
    val approved: Boolean,
    val hardwareKeyFingerprint: String
)

data class CreateGooglePassRequest(
    val userId: String,
    val vaultId: String,
    val assetSymbol: String,
    val smartTapValue: String
)

data class CreateGooglePassResponse(
    val saveUrl: String,
    val objectId: String
)

data class SamsungProvisionRequest(
    val marqetaCardToken: String,
    val deviceId: String,
    val walletAccountId: String
)

interface SentinelVaultApi {
    @POST("api/mobile/vault/authorize-release")
    suspend fun authorizeVaultRelease(
        @Header("Authorization") bearerToken: String,
        @Header("X-Play-Integrity-Token") integrityToken: String,
        @Body request: AuthorizeReleaseRequest
    ): AuthorizeReleaseResponse

    @POST("api/wallet/google/create-pass")
    suspend fun createGoogleWalletPass(
        @Header("Authorization") bearerToken: String,
        @Header("X-Play-Integrity-Token") integrityToken: String,
        @Body request: CreateGooglePassRequest
    ): CreateGooglePassResponse

    @POST("api/wallet/samsung/provision-opc")
    suspend fun provisionSamsungWalletCard(
        @Header("Authorization") bearerToken: String,
        @Header("X-Play-Integrity-Token") integrityToken: String,
        @Body request: SamsungProvisionRequest
    ): Map<String, Any>
}

object SentinelNetworkClient {
    private val moshi: Moshi by lazy {
        Moshi.Builder()
            .addLast(KotlinJsonAdapterFactory())
            .build()
    }

    fun create(): SentinelVaultApi {
        val okHttp = OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(20, TimeUnit.SECONDS)
            .build()

        return Retrofit.Builder()
            .baseUrl(BuildConfig.API_BASE_URL)
            .client(okHttp)
            .addConverterFactory(MoshiConverterFactory.create(moshi))
            .build()
            .create(SentinelVaultApi::class.java)
    }
}
