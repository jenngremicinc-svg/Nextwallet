package com.sentineltrust.wallet.network

import com.sentineltrust.wallet.BuildConfig
import com.squareup.moshi.Moshi
import com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Response
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.moshi.MoshiConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query
import java.util.UUID
import java.util.concurrent.TimeUnit

data class LedgerLineDto(
    val account_code: String,
    val direction: String,
    val amount_cents: Long,
    val currency: String = "USD"
)

data class PostTransactionRequest(
    val reference_id: String,
    val entity_id: String = "DEFAULT_TRUST",
    val description: String,
    val status: String = "POSTED",
    val lines: List<LedgerLineDto>
)

data class TrialBalanceRow(
    val account_code: String,
    val total_debits: String,
    val total_credits: String
)

data class TrialBalanceResponse(
    val ok: Boolean,
    val balances: List<TrialBalanceRow> = emptyList(),
    val error: String? = null
)

data class TransactionResponse(
    val ok: Boolean,
    val transactionId: String? = null,
    val reference_id: String? = null,
    val error: String? = null
)

interface SentinelApiService {
    @GET("ledger/trial-balance")
    suspend fun getTrialBalance(@Query("entity_id") entityId: String? = null): TrialBalanceResponse

    @POST("ledger/transactions")
    suspend fun postTransaction(@Body request: PostTransactionRequest): TransactionResponse
}

object SessionTokenStore {
    @Volatile
    var bearerToken: String? = null
}

class AuthAndIdempotencyInterceptor : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val builder = original.newBuilder()
            .header("Accept", "application/json")
            .header("X-Client-Platform", "android-native")

        val token = SessionTokenStore.bearerToken
        if (!token.isNullOrBlank() && original.header("Authorization") == null) {
            builder.header("Authorization", "Bearer $token")
        }

        if (original.method.equals("POST", ignoreCase = true) && original.header("Idempotency-Key") == null) {
            builder.header("Idempotency-Key", UUID.randomUUID().toString())
        }

        return chain.proceed(builder.build())
    }
}

object ApiClient {
    private val moshi: Moshi by lazy {
        Moshi.Builder()
            .addLast(KotlinJsonAdapterFactory())
            .build()
    }

    private val loggingInterceptor: HttpLoggingInterceptor by lazy {
        HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC else HttpLoggingInterceptor.Level.NONE
        }
    }

    private val okHttpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .addInterceptor(AuthAndIdempotencyInterceptor())
            .addInterceptor(loggingInterceptor)
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(25, TimeUnit.SECONDS)
            .build()
    }

    val service: SentinelApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BuildConfig.API_BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(MoshiConverterFactory.create(moshi))
            .build()
            .create(SentinelApiService::class.java)
    }
}
