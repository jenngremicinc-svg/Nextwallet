package com.sentineltrust.wallet.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.TrendingUp
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Security
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentineltrust.wallet.MainViewModel
import com.sentineltrust.wallet.data.AssetEntity
import com.sentineltrust.wallet.ui.theme.AccentBlue
import com.sentineltrust.wallet.ui.theme.AccentEmerald
import com.sentineltrust.wallet.ui.theme.AccentGold
import com.sentineltrust.wallet.ui.theme.AccentPurple
import com.sentineltrust.wallet.ui.theme.DarkBackground
import com.sentineltrust.wallet.ui.theme.DarkCard
import com.sentineltrust.wallet.ui.theme.DarkCardBorder
import com.sentineltrust.wallet.ui.theme.TextPrimary
import com.sentineltrust.wallet.ui.theme.TextSecondary

@Composable
fun DashboardScreen(viewModel: MainViewModel) {
    val assets by viewModel.assets.collectAsState()
    val totalValuation = assets.sumOf { it.value }.let { if (it == 0.0) 14820000.0 else it }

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
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = "Institutional Portfolio", fontSize = 14.sp, color = TextSecondary)
                        Text(text = "JMGR DePloye wallet", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    }
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(DarkCard)
                            .border(1.dp, DarkCardBorder, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(imageVector = Icons.Default.Security, contentDescription = "Security", tint = AccentGold)
                    }
                }
            }

            item {
                Card(
                    shape = RoundedCornerShape(24.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkCardBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(24.dp)) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(AccentEmerald)
                            )
                            Text(text = "Verified On-Chain Treasury", fontSize = 12.sp, color = AccentEmerald, fontWeight = FontWeight.Medium)
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "$${String.format("%,.2f", totalValuation)}",
                            fontSize = 32.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(imageVector = Icons.AutoMirrored.Filled.TrendingUp, contentDescription = null, tint = AccentEmerald, modifier = Modifier.size(16.dp))
                            Text(text = "+8.4% (+$1.14M) this month", fontSize = 13.sp, color = AccentEmerald, fontWeight = FontWeight.SemiBold)
                        }
                        Spacer(modifier = Modifier.height(20.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Button(
                                onClick = { viewModel.showAddAssetDialog = true },
                                colors = ButtonDefaults.buttonColors(containerColor = AccentGold),
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(imageVector = Icons.Default.Add, contentDescription = null, tint = Color.Black, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(text = "Register Asset", color = Color.Black, fontWeight = FontWeight.Bold)
                            }
                            Button(
                                onClick = { viewModel.currentTab = 1 },
                                colors = ButtonDefaults.buttonColors(containerColor = DarkCardBorder),
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text(text = "View Portfolio", color = TextPrimary)
                                Spacer(modifier = Modifier.width(6.dp))
                                Icon(imageVector = Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = TextPrimary, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }

            item {
                Text(text = "Allocation Breakdown", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    AllocationCard("Real Estate", "$6.4M", "43%", AccentGold, Modifier.weight(1f))
                    AllocationCard("Treasury", "$4.2M", "28%", AccentBlue, Modifier.weight(1f))
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    AllocationCard("Commodities", "$2.5M", "17%", AccentEmerald, Modifier.weight(1f))
                    AllocationCard("IP & Equity", "$1.7M", "12%", AccentPurple, Modifier.weight(1f))
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(text = "Recent Tokenizations", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    Text(
                        text = "See All",
                        fontSize = 13.sp,
                        color = AccentGold,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier.clickableEffect { viewModel.currentTab = 3 }
                    )
                }
            }

            val displayAssets = if (assets.isEmpty()) {
                listOf(
                    AssetEntity(1, "Manhattan Commercial Tower", "RWA-8831", "Real Estate", 5400000.0, 60, "Polygon", "Active"),
                    AssetEntity(2, "US Treasury Bond Index VII", "RWA-4920", "Bonds", 3200000.0, 0, "Ethereum", "Active"),
                    AssetEntity(3, "Swiss Gold Bullion Vault 4", "RWA-9912", "Commodities", 2500000.0, 40, "Polygon", "Tokenized")
                )
            } else {
                assets.take(3)
            }

            items(displayAssets) { asset ->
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
                        Column {
                            Text(text = asset.title, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(text = "${asset.category} · ${asset.registryId} · ${asset.chain}", fontSize = 12.sp, color = TextSecondary)
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text(text = "$${String.format("%,.0f", asset.value)}", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text(text = asset.status, fontSize = 11.sp, color = AccentEmerald, fontWeight = FontWeight.Medium)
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

@Composable
fun AllocationCard(category: String, amount: String, percentage: String, accentColor: Color, modifier: Modifier = Modifier) {
    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = DarkCard),
        border = androidx.compose.foundation.BorderStroke(1.dp, DarkCardBorder),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(accentColor)
                )
                Text(text = percentage, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = accentColor)
            }
            Spacer(modifier = Modifier.height(12.dp))
            Text(text = category, fontSize = 13.sp, color = TextSecondary)
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = amount, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        }
    }
}
