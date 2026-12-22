package com.catpuccino.club

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.util.Log
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.window.OnBackInvokedDispatcher
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.json.JSONObject
import java.io.IOException

/** Hosts the game, which is a web page bundled in assets/game, and gives it saving, vibration and updates. */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var updater: Updater
    private val prefs by lazy { getSharedPreferences("save", Context.MODE_PRIVATE) }
    @Volatile private var insets = JSONObject().put("top", 0).put("bottom", 0)

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        updater = Updater(this) { send("update", it) }
        web = WebView(this).apply {
            setBackgroundColor(Color.rgb(0xC9, 0xA5, 0xF5))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.textZoom = 100
            settings.allowFileAccess = false
            overScrollMode = WebView.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            addJavascriptInterface(Bridge(), "Native")
            webViewClient = AssetClient()
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(m: ConsoleMessage): Boolean {
                    Log.i("Game", "${m.message()} (${m.sourceId()}:${m.lineNumber()})")
                    return true
                }
            }
        }
        setContentView(web)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        ViewCompat.setOnApplyWindowInsetsListener(web) { v, i ->
            val density = resources.displayMetrics.density
            val cutout = i.getInsets(WindowInsetsCompat.Type.displayCutout())
            insets = JSONObject().put("top", cutout.top / density).put("bottom", cutout.bottom / density)
            v.setPadding(0, 0, 0, i.getInsets(WindowInsetsCompat.Type.ime()).bottom)
            send("insets", insets)
            i
        }
        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { goBack() }
        }
        web.loadUrl("$ORIGIN/index.html")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) WindowCompat.getInsetsController(window, web).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    override fun onPause() { web.onPause(); super.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }
    override fun onDestroy() { web.destroy(); super.onDestroy() }

    @Deprecated("Used before Android 13")
    override fun onBackPressed() = goBack()

    private fun goBack() = web.evaluateJavascript("window.onBack && onBack()") { if (it != "true") moveTaskToBack(true) }

    private fun send(event: String, data: JSONObject) = runOnUiThread {
        web.evaluateJavascript("window.onNative && onNative(${JSONObject.quote(event)}, $data)", null)
    }

    /** Serves the bundled game from a private https origin and blocks everything else, so no outside page can reach the bridge. */
    private inner class AssetClient : WebViewClient() {
        /** Android may stop the page's process to free memory. Start the screen again instead of closing the app; the save is already stored. */
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            Log.w("Game", "Page process ended, crashed=${detail.didCrash()}")
            val now = SystemClock.elapsedRealtime()
            if (now - lastRestart < 30_000) finish() else recreate()
            lastRestart = now
            return true
        }

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = !request.url.toString().startsWith("$ORIGIN/")

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val url = request.url
            if (url.scheme == "data" || url.scheme == "blob") return null
            if (!url.toString().startsWith("$ORIGIN/")) return missing()
            val name = url.path.orEmpty().trimStart('/')
            val type = when (name.substringAfterLast('.')) {
                "html" -> "text/html"
                "js" -> "text/javascript"
                "css" -> "text/css"
                "woff2" -> "font/woff2"
                else -> return missing()
            }
            return try {
                WebResourceResponse(type, if (type == "font/woff2") null else "utf-8", assets.open("game/$name"))
            } catch (e: IOException) {
                missing()
            }
        }

        private fun missing() = WebResourceResponse("text/plain", "utf-8", 404, "Not found", emptyMap(), "".byteInputStream())
    }

    @Suppress("unused")
    private inner class Bridge {
        @JavascriptInterface fun info(): String = JSONObject()
            .put("versionName", BuildConfig.VERSION_NAME)
            .put("versionCode", BuildConfig.VERSION_CODE)
            .put("device", "${Build.MANUFACTURER} ${Build.MODEL}, Android ${Build.VERSION.RELEASE}, WebView ${WebView.getCurrentWebViewPackage()?.versionName}")
            .put("insets", insets).toString()

        @JavascriptInterface fun load(): String = prefs.getString("game", "").orEmpty()
        @JavascriptInterface fun save(json: String) = prefs.edit().putString("game", json).apply()
        @JavascriptInterface fun checkUpdate(branch: String) = updater.check(branch)
        @JavascriptInterface fun downloadUpdate() = updater.download()
        @JavascriptInterface fun installUpdate() = updater.install()
        @JavascriptInterface fun restart() = runOnUiThread { web.reload() }

        @JavascriptInterface fun copy(text: String) = runOnUiThread {
            getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Cat-puccino Club", text))
        }

        @JavascriptInterface fun buzz(ms: Int) {
            getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createOneShot(ms.coerceIn(1, 200).toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
        }
    }

    private companion object {
        const val ORIGIN = "https://game.catpuccino.invalid"
        var lastRestart = -30_000L
    }
}
