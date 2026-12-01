package expo.modules.notificationcapture

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/**
 * Cola privada de notificaciones pendientes. Solo guarda lo que pasó los filtros
 * y lo borra cuando el servidor lo recibe.
 */
object CaptureStore {
  private const val MAX_PENDING = 100
  private val network = Executors.newSingleThreadExecutor()

  private fun prefs(context: Context) =
    context.getSharedPreferences("notification_capture", Context.MODE_PRIVATE)

  @Synchronized
  fun configure(context: Context, url: String, token: String, packages: List<String>) {
    prefs(context).edit()
      .putString("url", url)
      .putString("token", token)
      .putStringSet("packages", packages.map { it.lowercase() }.toSet())
      .apply()
  }

  @Synchronized
  fun clear(context: Context) = prefs(context).edit().clear().apply()

  fun isConfigured(context: Context) = prefs(context).contains("token")

  fun isAllowed(context: Context, packageName: String) =
    prefs(context).getStringSet("packages", emptySet())!!.contains(packageName.lowercase())

  @Synchronized
  fun enqueue(context: Context, item: JSONObject) {
    val queue = read(context)
    queue.put(item)
    while (queue.length() > MAX_PENDING) queue.remove(0)
    write(context, queue)
  }

  fun flush(context: Context) {
    val app = context.applicationContext
    network.execute {
      while (true) {
        val item = first(app) ?: break
        if (!send(app, item)) break
        remove(app, item.toString())
      }
    }
  }

  private fun read(context: Context) = JSONArray(prefs(context).getString("queue", "[]"))

  private fun write(context: Context, queue: JSONArray) =
    prefs(context).edit().putString("queue", queue.toString()).apply()

  @Synchronized
  private fun first(context: Context): JSONObject? = read(context).optJSONObject(0)

  @Synchronized
  private fun remove(context: Context, item: String) {
    val queue = read(context)
    for (i in 0 until queue.length()) {
      if (queue.getJSONObject(i).toString() == item) {
        queue.remove(i)
        break
      }
    }
    write(context, queue)
  }

  /** true si el elemento ya se puede borrar; false para reintentar después. */
  private fun send(context: Context, item: JSONObject): Boolean {
    val url = prefs(context).getString("url", null) ?: return false
    val token = prefs(context).getString("token", null) ?: return false
    return try {
      val connection = URL(url).openConnection() as HttpURLConnection
      try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        connection.doOutput = true
        connection.setRequestProperty("content-type", "application/json")
        connection.setRequestProperty("x-capture-token", token)
        connection.outputStream.use { it.write(item.toString().toByteArray()) }
        val status = connection.responseCode
        status in 200..299 || status == 400
      } finally {
        connection.disconnect()
      }
    } catch (error: Exception) {
      false
    }
  }
}
