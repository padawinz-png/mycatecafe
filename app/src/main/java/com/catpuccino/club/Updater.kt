package com.catpuccino.club

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.Executors

/**
 * Updates the app from the git repository. dist/latest.json describes the newest build and names its APK in the same folder.
 * Android itself refuses an APK that is not signed with the same key as the installed app.
 */
class Updater(private val activity: Activity, private val report: (JSONObject) -> Unit) {
    private class Update(val url: String, val sha256: String, val size: Long)

    private val worker = Executors.newSingleThreadExecutor()
    @Volatile private var update: Update? = null
    @Volatile private var apk: File? = null

    fun check(branch: String) = run {
        update = null
        apk = null
        val latest = JSONObject(manifest(branch))
        val code = latest.getInt("versionCode")
        if (code <= BuildConfig.VERSION_CODE) return@run state("current")
        val file = latest.getString("file")
        require(Regex("[A-Za-z0-9._-]+\\.apk").matches(file)) { "The update has a bad file name." }
        update = Update("$RAW/$branch/dist/$file", latest.getString("sha256"), latest.getLong("size"))
        report(JSONObject().put("state", "available").put("versionName", latest.getString("versionName")).put("size", latest.getLong("size")).put("notes", latest.optJSONArray("notes")))
    }

    fun download() = run {
        val u = update ?: throw IOException("Check for an update first.")
        val folder = File(activity.cacheDir, "updates").apply { deleteRecursively(); mkdirs() }
        val target = File(folder, "update.apk")
        val hash = MessageDigest.getInstance("SHA-256")
        open(u.url).run {
            inputStream.use { input ->
                target.outputStream().use { output ->
                    val buffer = ByteArray(64 * 1024)
                    var done = 0L
                    var shown = -1
                    while (true) {
                        val n = input.read(buffer)
                        if (n < 0) break
                        output.write(buffer, 0, n)
                        hash.update(buffer, 0, n)
                        done += n
                        val percent = (done * 100 / u.size.coerceAtLeast(1)).toInt().coerceAtMost(100)
                        if (percent != shown) { shown = percent; report(JSONObject().put("state", "downloading").put("percent", percent)) }
                    }
                }
            }
        }
        if (hash.digest().joinToString("") { "%02x".format(it) } != u.sha256) {
            target.delete()
            throw IOException("The download was damaged. Please try again.")
        }
        apk = target
        launchInstaller(target)
    }

    fun install() = run { launchInstaller(apk?.takeIf { it.exists() } ?: throw IOException("Download the update first.")) }

    private fun launchInstaller(file: File) {
        if (!activity.packageManager.canRequestPackageInstalls()) {
            state("permission")
            activity.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${activity.packageName}")))
            return
        }
        state("ready")
        val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.files", file)
        activity.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    /** The GitHub API is always fresh. The raw file can be five minutes old, so it is only the fallback. */
    private fun manifest(branch: String): String = try {
        read("https://api.github.com/repos/${BuildConfig.UPDATE_REPO}/contents/dist/latest.json?ref=${Uri.encode(branch)}")
    } catch (e: IOException) {
        read("$RAW/$branch/dist/latest.json")
    }

    private fun read(url: String) = open(url).inputStream.bufferedReader().use { it.readText() }

    private fun open(url: String): HttpURLConnection = (URL(url).openConnection() as HttpURLConnection).apply {
        connectTimeout = 15000
        readTimeout = 30000
        useCaches = false
        setRequestProperty("Accept", "application/vnd.github.raw+json, */*")
        setRequestProperty("User-Agent", "catpuccino-club")
        if (responseCode == 404) throw IOException("No update was found on that branch.")
        if (responseCode != 200) throw IOException("The update server answered $responseCode. Try again later.")
    }

    private fun state(name: String) = report(JSONObject().put("state", name))

    private fun run(work: () -> Unit) {
        worker.execute {
            try {
                work()
            } catch (e: Exception) {
                val offline = e is java.net.UnknownHostException || e is java.net.SocketTimeoutException || e is java.net.ConnectException
                report(JSONObject().put("state", "error").put("message", if (offline) "No internet connection." else e.message ?: e.toString()))
            }
        }
    }

    private companion object { const val RAW = "https://raw.githubusercontent.com/${BuildConfig.UPDATE_REPO}" }
}
