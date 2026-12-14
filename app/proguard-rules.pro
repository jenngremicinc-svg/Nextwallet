# Sentinel Trust OS - Release R8 / ProGuard Configuration
# Preserve stack trace line numbers with obscured source filename
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Kotlin Metadata & Coroutines
-keep class kotlin.Metadata { *; }
-keepclassmembers class kotlinx.coroutines.** { volatile <fields>; }
-dontwarn kotlinx.coroutines.**

# Keep DTOs, Retrofit Services, and Moshi Models in com.sentineltrust.wallet
-keepattributes Signature,InnerClasses,EnclosingMethod,RuntimeVisibleAnnotations,RuntimeVisibleParameterAnnotations
-keep class com.sentineltrust.wallet.data.** { *; }
-keepclassmembers class com.sentineltrust.wallet.data.** { *; }
-keep class com.sentineltrust.wallet.network.** { *; }
-keepclassmembers class com.sentineltrust.wallet.network.** { *; }
-keep class com.sentineltrust.wallet.security.** { *; }
-keepclassmembers class com.sentineltrust.wallet.security.** { *; }
-keep class * extends androidx.room.RoomDatabase { *; }

# Moshi & Moshi Codegen
-keep class com.squareup.moshi.** { *; }
-keepclasseswithmembers class * {
    @com.squareup.moshi.JsonClass <init>(...);
}
-keepclassmembers class * {
    @com.squareup.moshi.Json <fields>;
    @com.squareup.moshi.Json <methods>;
}
-dontwarn com.squareup.moshi.**

# Retrofit & OkHttp
-keepattributes Exceptions
-keepclassmembers,allowshrinking,allowobfuscation interface * {
    @retrofit2.http.* <methods>;
}
-dontwarn retrofit2.**
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-dontwarn org.conscrypt.**

# Google Play Integrity & Google Wallet (Pay) SDKs
-keep class com.google.android.play.core.integrity.** { *; }
-keep class com.google.android.gms.pay.** { *; }
-keep class com.google.android.gms.common.api.** { *; }
-dontwarn com.google.android.play.core.**
-dontwarn com.google.android.gms.**

# AndroidX Biometrics & Jetpack Credential Manager
-keep class androidx.biometric.** { *; }
-keep class androidx.credentials.** { *; }
-dontwarn androidx.credentials.**

# Strip verbose debug logs in release builds
-assumenosideeffects class android.util.Log {
    public static int d(...);
    public static int v(...);
    public static int i(...);
}
