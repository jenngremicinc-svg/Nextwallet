package com.sentineltrust.wallet

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.Text
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.Composable
import androidx.fragment.app.FragmentActivity
import com.sentineltrust.wallet.security.KnoxVaultKeyManager
import com.sentineltrust.wallet.ui.screens.SentinelAdaptiveWorkspace
import com.sentineltrust.wallet.ui.theme.MyApplicationTheme

class MainActivity : FragmentActivity() {

    private lateinit var knoxKeyManager: KnoxVaultKeyManager

    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        knoxKeyManager = KnoxVaultKeyManager(this)
        val challenge = "sentinel-init-challenge-${System.currentTimeMillis()}".toByteArray()
        knoxKeyManager.generateHardwareSigningKey(challenge)

        setContent {
            val windowSizeClass = calculateWindowSizeClass(this)
            MyApplicationTheme {
                SentinelAdaptiveWorkspace(
                    windowWidthSizeClass = windowSizeClass.widthSizeClass,
                    activity = this,
                    knoxKeyManager = knoxKeyManager
                )
            }
        }
    }
}

@Composable
fun Greeting(name: String) {
    Text(text = "Hello $name!")
}
