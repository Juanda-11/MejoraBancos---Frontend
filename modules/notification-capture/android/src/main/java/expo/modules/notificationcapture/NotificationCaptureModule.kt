package expo.modules.notificationcapture

import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NotificationCaptureModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("NotificationCapture")

    Function("hasPermission") {
      val enabled = Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
      enabled?.split(":")?.any { it.startsWith("${context.packageName}/") } == true
    }

    Function("isConfigured") {
      CaptureStore.isConfigured(context)
    }

    Function("openSettings") {
      context.startActivity(
        Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      )
    }

    Function("configure") { url: String, token: String, packages: List<String> ->
      CaptureStore.configure(context, url, token, packages)
    }

    Function("flush") {
      CaptureStore.flush(context)
    }

    Function("clear") {
      CaptureStore.clear(context)
    }
  }
}
