import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val version = providers.gradleProperty("VERSION_NAME").get()
val code = version.split(".").map { it.toInt() }.let { (major, minor, patch) -> major * 10000 + minor * 100 + patch }

// keystore.properties is never committed. Without it only debug builds work.
val signing = Properties().apply {
    val file = rootProject.file(System.getenv("CATPUCCINO_KEYSTORE_PROPERTIES") ?: "keystore.properties")
    if (file.exists()) file.inputStream().use(::load)
}

android {
    namespace = "com.catpuccino.club"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.catpuccino.club"
        minSdk = 26
        targetSdk = 36
        versionCode = code
        versionName = version
        buildConfigField("String", "UPDATE_REPO", "\"padawinz-png/mycatecafe\"")
    }
    buildFeatures { buildConfig = true }
    signingConfigs {
        if (signing.containsKey("storeFile")) create("release") {
            storeFile = file(signing.getProperty("storeFile"))
            storePassword = signing.getProperty("storePassword")
            keyAlias = signing.getProperty("keyAlias")
            keyPassword = signing.getProperty("keyPassword")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("release")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }
}

dependencies {
    implementation("androidx.core:core:1.17.0")
}
