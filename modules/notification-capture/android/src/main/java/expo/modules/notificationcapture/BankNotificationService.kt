package expo.modules.notificationcapture

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import org.json.JSONObject
import java.text.Normalizer
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class BankNotificationService : NotificationListenerService() {
  private val sensitive = Regex("\\b(codigo|clave|contrasena|otp|token|pin)\\b")

  override fun onNotificationPosted(sbn: StatusBarNotification) {
    // Primer filtro: solo las apps de los bancos que el usuario agregó.
    if (!CaptureStore.isAllowed(this, sbn.packageName)) return
    if (sbn.notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

    val extras = sbn.notification.extras
    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    val text = (extras.getCharSequence(Notification.EXTRA_BIG_TEXT)
      ?: extras.getCharSequence(Notification.EXTRA_TEXT))?.toString().orEmpty()
    val full = "$title $text"

    // Sin valor en pesos no hay movimiento. Los códigos de seguridad no salen del celular.
    if (!full.contains('$')) return
    val plain = Normalizer.normalize(full, Normalizer.Form.NFD)
      .replace(Regex("\\p{M}"), "")
      .lowercase()
    if (sensitive.containsMatchIn(plain)) return

    val date = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
    date.timeZone = TimeZone.getTimeZone("UTC")

    CaptureStore.enqueue(
      this,
      JSONObject()
        .put("app", sbn.packageName)
        .put("title", title.take(200))
        .put("text", text.take(1000))
        .put("receivedAt", date.format(Date(sbn.postTime)))
    )
    CaptureStore.flush(this)
  }

  override fun onListenerConnected() {
    CaptureStore.flush(this)
  }
}
