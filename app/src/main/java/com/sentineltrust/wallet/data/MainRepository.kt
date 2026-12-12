package com.sentineltrust.wallet.data

import android.content.Context
import android.util.Log
import com.sentineltrust.wallet.data.api.RetrofitClient
import com.sentineltrust.wallet.data.api.SyncRequest
import com.sentineltrust.wallet.network.ApiClient
import com.sentineltrust.wallet.network.LedgerLineDto
import com.sentineltrust.wallet.network.PostTransactionRequest
import com.sentineltrust.wallet.network.SessionTokenStore
import com.sentineltrust.wallet.security.PlayIntegrityHelper
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.util.UUID

class MainRepository(private val assetDao: AssetDao) {
    private val TAG = "MainRepository"

    val allAssets: Flow<List<AssetEntity>> = assetDao.getAllAssets()
    val allTransactions: Flow<List<TransactionEntity>> = assetDao.getAllTransactions()

    suspend fun addAsset(asset: AssetEntity) {
        assetDao.insertAsset(asset)
    }

    suspend fun addTransaction(tx: TransactionEntity) {
        assetDao.insertTransaction(tx)
    }

    suspend fun syncLedgerBalances(entityId: String? = null): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val response = ApiClient.service.getTrialBalance(entityId)
            if (response.ok) {
                response.balances.forEach { row ->
                    val debits = row.total_debits.toLongOrNull() ?: 0L
                    val credits = row.total_credits.toLongOrNull() ?: 0L
                    val netDollars = (debits - credits) / 100.0
                    val existing = assetDao.getAssetByRegistryId(row.account_code)
                    assetDao.upsertAsset(
                        AssetEntity(
                            id = existing?.id ?: 0L,
                            title = "Account ${row.account_code}",
                            registryId = row.account_code,
                            category = "Ledger Account",
                            value = netDollars,
                            ltv = 0,
                            chain = "Neon-ACID",
                            status = "SYNCED_NEON"
                        )
                    )
                }
            }
        }
    }

    suspend fun executeVaultTransfer(
        fromAccount: String,
        toAccount: String,
        amountCents: Long,
        memo: String
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val req = PostTransactionRequest(
                reference_id = "MOB-${UUID.randomUUID().toString().take(8).uppercase()}",
                description = memo,
                lines = listOf(
                    LedgerLineDto(account_code = toAccount, direction = "DEBIT", amount_cents = amountCents),
                    LedgerLineDto(account_code = fromAccount, direction = "CREDIT", amount_cents = amountCents)
                )
            )
            val res = ApiClient.service.postTransaction(req)
            if (!res.ok) {
                throw IllegalStateException(res.error ?: "Ledger rejected transaction")
            }
            syncLedgerBalances().getOrThrow()
        }
    }

    suspend fun syncWithBackend(
        context: Context,
        token: String,
        deviceId: String,
        assets: List<AssetEntity>,
        transactions: List<TransactionEntity>
    ): Boolean {
        return withContext(Dispatchers.IO) {
            try {
                SessionTokenStore.bearerToken = token
                val integrityToken = PlayIntegrityHelper.getIntegrityToken(context, "sync-nonce-${System.currentTimeMillis()}") ?: "mock-token"
                val request = SyncRequest(
                    deviceId = deviceId,
                    integrityToken = integrityToken,
                    assets = assets,
                    transactions = transactions
                )
                val response = RetrofitClient.apiService.syncLedger("Bearer $token", request)
                if (response.isSuccessful) {
                    Log.i(TAG, "Successfully synced ledger with Centurion backend")
                    true
                } else {
                    Log.w(TAG, "Backend sync failed: ${response.errorBody()?.string()}")
                    false
                }
            } catch (e: Exception) {
                Log.e(TAG, "Exception during backend sync", e)
                false
            }
        }
    }
}
