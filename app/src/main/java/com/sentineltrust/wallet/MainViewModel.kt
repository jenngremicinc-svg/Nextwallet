package com.sentineltrust.wallet

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.sentineltrust.wallet.data.AppDatabase
import com.sentineltrust.wallet.data.AssetEntity
import com.sentineltrust.wallet.data.MainRepository
import com.sentineltrust.wallet.data.TransactionEntity
import com.sentineltrust.wallet.security.KnoxVaultAttestation
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val repository: MainRepository

    val assets: StateFlow<List<AssetEntity>>
    val transactions: StateFlow<List<TransactionEntity>>

    var showAddAssetDialog by mutableStateOf(false)
    var currentTab by mutableStateOf(0) // 0: Dashboard, 1: Assets, 2: Vaults, 3: Activity
    var isStrongBoxInitialized by mutableStateOf(false)
        private set

    init {
        val assetDao = AppDatabase.getDatabase(application).assetDao()
        repository = MainRepository(assetDao)

        assets = repository.allAssets.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        transactions = repository.allTransactions.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        // Initialize Samsung Knox Vault / Android Keystore StrongBox hardware-backed keys on startup
        viewModelScope.launch {
            isStrongBoxInitialized = KnoxVaultAttestation.generateStrongBoxKey()
        }
    }

    fun addAsset(title: String, category: String, value: Double, chain: String) {
        viewModelScope.launch {
            val registryId = "RWA-${(1000..9999).random()}"
            val entity = AssetEntity(
                title = title,
                registryId = registryId,
                category = category,
                value = value,
                ltv = 65,
                chain = chain,
                status = "Tokenized"
            )
            repository.addAsset(entity)
            repository.addTransaction(
                TransactionEntity(
                    type = "Mint",
                    description = "Tokenized $title on $chain",
                    amount = "+$${String.format("%,.0f", value)}",
                    timestamp = "Just now",
                    status = "Completed"
                )
            )
        }
    }

    fun syncDataWithServer(token: String) {
        viewModelScope.launch {
            val app = getApplication<Application>()
            val currentAssets = assets.value
            val currentTxs = transactions.value
            repository.syncWithBackend(app, token, "android-device-01", currentAssets, currentTxs)
            repository.syncLedgerBalances()
        }
    }
}
