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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import com.sentineltrust.wallet.MainViewModel
import com.sentineltrust.wallet.security.BiometricStepUp
import com.sentineltrust.wallet.ui.theme.AccentEmerald
import com.sentineltrust.wallet.ui.theme.AccentGold
import com.sentineltrust.wallet.ui.theme.DarkBackground
import com.sentineltrust.wallet.ui.theme.DarkCard
import com.sentineltrust.wallet.ui.theme.DarkCardBorder
import com.sentineltrust.wallet.ui.theme.TextPrimary
import com.sentineltrust.wallet.ui.theme.TextSecondary

@Composable
fun VaultsScreen(viewModel: MainViewModel) {
    val context = LocalContext.current
    val activity = context as? FragmentActivity
    var authStatus by remember { mutableStateOf<String?>(null) }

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
                Text(text = "Institutional Vaults", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Text(text = "Secure multi-sig custody & collateral pools", fontSize = 14.sp, color = TextSecondary)
                if (authStatus != null) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(text = authStatus!!, fontSize = 12.sp, color = AccentEmerald, fontWeight = FontWeight.Medium)
                }
            }

            item {
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkCardBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(text = "PRIMARY CUSTODY VAULT", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AccentGold)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(AccentEmerald.copy(alpha = 0.2f))
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(text = "Multi-Sig 3/5", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = AccentEmerald)
                            }
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(text = "$11,320,000.00", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text(text = "Secured in Swiss & New York Hardware Enclaves", fontSize = 12.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(16.dp))
                        Button(
                            onClick = {
                                if (activity != null) {
                                    BiometricStepUp.authenticate(
                                        activity = activity,
                                        title = "Manage Custody Vault Keys",
                                        subtitle = "Biometric verification required to unlock enclave keys",
                                        onSuccess = { authStatus = "Vault key management authorized." },
                                        onError = { err -> authStatus = "Authorization blocked: $err" }
                                    )
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = AccentGold),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text(text = "Manage Vault Keys", color = Color.Black, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            item {
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkCardBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(text = "YIELD STAKING POOL", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AccentGold)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(AccentEmerald.copy(alpha = 0.2f))
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(text = "APY 6.8%", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = AccentEmerald)
                            }
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(text = "$3,500,000.00", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text(text = "Generating daily interest via Treasury Bills", fontSize = 12.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(16.dp))
                        Button(
                            onClick = {
                                if (activity != null) {
                                    BiometricStepUp.authenticate(
                                        activity = activity,
                                        title = "Authorize Yield Distribution",
                                        subtitle = "Confirm identity to initiate Treasury yield payout",
                                        onSuccess = { authStatus = "Yield distribution authorized." },
                                        onError = { err -> authStatus = "Authorization blocked: $err" }
                                    )
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = DarkCardBorder),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text(text = "Claim Yield Distribution", color = TextPrimary, fontWeight = FontWeight.Bold)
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
