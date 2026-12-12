package com.sentineltrust.wallet.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.fragment.app.FragmentActivity
import com.sentineltrust.wallet.data.api.SentinelNetworkClient
import com.sentineltrust.wallet.security.BiometricStepUp
import com.sentineltrust.wallet.security.KnoxVaultKeyManager
import com.sentineltrust.wallet.wallet.WalletAndVaultCoordinator
import kotlinx.coroutines.launch

data class VaultItem(
    val id: String,
    val title: String,
    val assetSymbol: String,
    val balanceFormatted: String,
    val pendingReleaseAmount: String
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SentinelAdaptiveWorkspace(
    windowWidthSizeClass: WindowWidthSizeClass,
    activity: FragmentActivity,
    knoxKeyManager: KnoxVaultKeyManager
) {
    val vaults = remember {
        listOf(
            VaultItem("VLT-01", "Primary Treasury Reserve", "USDC", "$12,450,000.00", "$250,000.00"),
            VaultItem("VLT-02", "REMIC Trust Custody", "USD", "$48,900,000.00", "$1,100,000.00"),
            VaultItem("VLT-03", "Fedwire Settlement Pool", "USDC", "$5,320,000.00", "$75,000.00")
        )
    }

    var selectedVault by remember { mutableStateOf(vaults.first()) }
    val api = remember { SentinelNetworkClient.create() }
    val coordinator = remember { WalletAndVaultCoordinator(activity, api, knoxKeyManager) }
    val bearerToken = "mock-bearer-token-sec-99"
    val userId = "usr-enterprise-01"

    val isDesktopOrDex = windowWidthSizeClass == WindowWidthSizeClass.Expanded

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (isDesktopOrDex) "JMGR DePloye wallet • Samsung DeX Console" else "JMGR DePloye wallet",
                        fontWeight = FontWeight.SemiBold
                    )
                }
            )
        }
    ) { paddingValues ->
        if (isDesktopOrDex) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Card(modifier = Modifier.weight(0.4f).fillMaxHeight()) {
                    VaultListPane(
                        vaults = vaults,
                        selectedVaultId = selectedVault.id,
                        onSelectVault = { selectedVault = it }
                    )
                }
                Card(modifier = Modifier.weight(0.6f).fillMaxHeight()) {
                    VaultDetailAndKnoxPane(
                        vault = selectedVault,
                        activity = activity,
                        knoxKeyManager = knoxKeyManager,
                        coordinator = coordinator,
                        bearerToken = bearerToken,
                        userId = userId
                    )
                }
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                VaultListPane(
                    vaults = vaults,
                    selectedVaultId = selectedVault.id,
                    onSelectVault = { selectedVault = it }
                )
                HorizontalDivider()
                VaultDetailAndKnoxPane(
                    vault = selectedVault,
                    activity = activity,
                    knoxKeyManager = knoxKeyManager,
                    coordinator = coordinator,
                    bearerToken = bearerToken,
                    userId = userId
                )
            }
        }
    }
}

@Composable
private fun VaultListPane(
    vaults: List<VaultItem>,
    selectedVaultId: String,
    onSelectVault: (VaultItem) -> Unit
) {
    Column(modifier = Modifier.padding(16.dp)) {
        Text("Custody Vaults", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(vaults) { vault ->
                val isSelected = vault.id == selectedVaultId
                Surface(
                    color = if (isSelected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                    shape = MaterialTheme.shapes.medium,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectVault(vault) }
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(vault.title, fontWeight = FontWeight.SemiBold)
                        Text("${vault.balanceFormatted} (${vault.assetSymbol})", style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }
    }
}

@Composable
private fun VaultDetailAndKnoxPane(
    vault: VaultItem,
    activity: FragmentActivity,
    knoxKeyManager: KnoxVaultKeyManager,
    coordinator: WalletAndVaultCoordinator,
    bearerToken: String,
    userId: String
) {
    val coroutineScope = rememberCoroutineScope()
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(vault.title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text("Vault ID: ${vault.id}", style = MaterialTheme.typography.labelLarge)

        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Available Liquidity", style = MaterialTheme.typography.labelMedium)
                Text(vault.balanceFormatted, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(8.dp))
                Text("Pending Settlement Release: ${vault.pendingReleaseAmount}", style = MaterialTheme.typography.bodyMedium)
            }
        }

        Button(
            onClick = {
                val payload = "RELEASE:${vault.id}:${vault.pendingReleaseAmount}:${System.currentTimeMillis()}".toByteArray()
                knoxKeyManager.signPayloadWithBiometrics(
                    activity = activity,
                    payload = payload,
                    onSuccess = { signatureBase64 ->
                        isLoading = true
                        statusMessage = "Verifying Knox Vault attestation with server..."
                        coroutineScope.launch {
                            try {
                                val res = coordinator.submitAuthorizedRelease(
                                    bearerToken = bearerToken,
                                    vaultId = vault.id,
                                    amount = vault.pendingReleaseAmount,
                                    rawPayload = payload,
                                    signatureBase64 = signatureBase64
                                )
                                statusMessage = if (res.approved) {
                                    "Settlement Approved • Knox Key: ${res.hardwareKeyFingerprint.take(16)}..."
                                } else {
                                    "Settlement Rejected by Server"
                                }
                            } catch (e: Exception) {
                                statusMessage = "Backend Verification Failed: ${e.message}"
                            } finally {
                                isLoading = false
                            }
                        }
                    },
                    onError = { err -> statusMessage = "Biometric Cancelled: $err" }
                )
            },
            enabled = !isLoading,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Sign & Submit Release (Samsung Pass / Knox)")
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedButton(
                onClick = {
                    BiometricStepUp.authenticate(
                        activity = activity,
                        title = "Provision Google Wallet Pass",
                        subtitle = "Verify identity to save ${vault.id} Smart Tap pass",
                        onSuccess = {
                            isLoading = true
                            coroutineScope.launch {
                                try {
                                    coordinator.addVaultPassToGoogleWallet(
                                        bearerToken = bearerToken,
                                        userId = userId,
                                        vaultId = vault.id,
                                        assetSymbol = vault.assetSymbol
                                    )
                                    statusMessage = "Launched Google Wallet Smart Tap Pass"
                                } catch (e: Exception) {
                                    statusMessage = "Google Wallet Error: ${e.message}"
                                } finally {
                                    isLoading = false
                                }
                            }
                        },
                        onError = { err -> statusMessage = "Biometric Step-Up Cancelled: $err" }
                    )
                },
                enabled = !isLoading,
                modifier = Modifier.weight(1f)
            ) {
                Text("Add to Google Wallet")
            }

            OutlinedButton(
                onClick = {
                    BiometricStepUp.authenticate(
                        activity = activity,
                        title = "Provision Samsung Wallet Card",
                        subtitle = "Verify identity to push card OPC",
                        onSuccess = {
                            isLoading = true
                            coroutineScope.launch {
                                try {
                                    val launched = coordinator.addCardToSamsungWallet(
                                        bearerToken = bearerToken,
                                        marqetaCardToken = "card_${vault.id.lowercase()}",
                                        deviceId = android.os.Build.ID,
                                        walletAccountId = userId
                                    )
                                    statusMessage = if (launched) {
                                        "Provisioning Card to Samsung Wallet..."
                                    } else {
                                        "Samsung Wallet app not installed on this device"
                                    }
                                } catch (e: Exception) {
                                    statusMessage = "Samsung Wallet Error: ${e.message}"
                                } finally {
                                    isLoading = false
                                }
                            }
                        },
                        onError = { err -> statusMessage = "Biometric Step-Up Cancelled: $err" }
                    )
                },
                enabled = !isLoading,
                modifier = Modifier.weight(1f)
            ) {
                Text("Add to Samsung Wallet")
            }
        }

        if (isLoading) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        }

        if (statusMessage != null) {
            Text(
                text = statusMessage!!,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}
