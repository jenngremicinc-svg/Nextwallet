package com.sentineltrust.wallet.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "assets")
data class AssetEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val title: String,
    val registryId: String,
    val category: String, // Real Estate, Bonds, Commodities, Digital, IP, Equity
    val value: Double,
    val ltv: Int,
    val chain: String, // Polygon, Ethereum, Arbitrum
    val status: String // Active, Tokenized, Pending, Collateralized
)

@Entity(tableName = "transactions")
data class TransactionEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val type: String, // Mint, Yield, Redeem, Collateralize
    val description: String,
    val amount: String,
    val timestamp: String,
    val status: String // Completed, Pending
)
