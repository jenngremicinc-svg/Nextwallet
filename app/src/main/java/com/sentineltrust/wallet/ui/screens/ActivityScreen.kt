package com.sentineltrust.wallet.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentineltrust.wallet.MainViewModel
import com.sentineltrust.wallet.data.TransactionEntity
import com.sentineltrust.wallet.ui.theme.AccentEmerald
import com.sentineltrust.wallet.ui.theme.AccentGold
import com.sentineltrust.wallet.ui.theme.DarkBackground
import com.sentineltrust.wallet.ui.theme.DarkCard
import com.sentineltrust.wallet.ui.theme.DarkCardBorder
import com.sentineltrust.wallet.ui.theme.TextPrimary
import com.sentineltrust.wallet.ui.theme.TextSecondary

@Composable
fun ActivityScreen(viewModel: MainViewModel) {
    val transactions by viewModel.transactions.collectAsState()

    val displayTransactions = if (transactions.isEmpty()) {
        listOf(
            TransactionEntity(1, "Mint", "Tokenized Manhattan Commercial Tower", "+$5,400,000", "2 hours ago", "Completed"),
            TransactionEntity(2, "Yield", "Distributed Quarterly T-Bill Dividend", "+$142,500", "1 day ago", "Completed"),
            TransactionEntity(3, "Collateralize", "Locked Swiss Gold Bullion for Credit Line", "$2,500,000", "3 days ago", "Completed"),
            TransactionEntity(4, "Mint", "Tokenized US Treasury Bond Index VII", "+$3,200,000", "5 days ago", "Completed")
        )
    } else {
        transactions
    }

    Scaffold(
        containerColor = DarkBackground
    ) { paddingVals ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingVals)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                Text(text = "Audit Trail & Activity", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Text(text = "Real-time on-chain tokenization log", fontSize = 14.sp, color = TextSecondary)
            }

            items(displayTransactions) { tx ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkCardBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(text = tx.type.uppercase(), fontSize = 11.sp, fontWeight = FontWeight.Bold, color = AccentGold)
                                Text(text = "· ${tx.timestamp}", fontSize = 11.sp, color = TextSecondary)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(text = tx.description, fontSize = 15.sp, fontWeight = FontWeight.Medium, color = TextPrimary)
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text(text = tx.amount, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = AccentEmerald)
                            Spacer(modifier = Modifier.height(4.dp))
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(AccentEmerald.copy(alpha = 0.2f))
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Text(text = tx.status, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = AccentEmerald)
                            }
                        }
                    }
                }
            }

            item {
                Spacer(modifier = Modifier.height(64.dp))
            }
        }
    }
}
