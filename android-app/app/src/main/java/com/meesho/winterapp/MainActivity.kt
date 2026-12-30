package com.meesho.winterapp

import android.Manifest
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Debug
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import org.json.JSONObject
import kotlin.math.min
import kotlin.math.roundToInt

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var splashOverlay: LinearLayout
    private lateinit var errorLayout: LinearLayout
    private lateinit var retryButton: Button

    private var notifBanner: View? = null
    private var shimmerAnimator: ObjectAnimator? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pageLoadedOnce = false
    private var retryAttempted = false
    private var launchedFromNotif = false
    private var clearHistoryOnNextLoad = false
    private var lastSpecificUpiLaunchAt = 0L
    private val mainHandler = Handler(Looper.getMainLooper())

    private val notifPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        removeNotifBanner()
        if (granted) {
            NotificationHelper.ensureChannel(this)
            Toast.makeText(this, "Notifications enabled!", Toast.LENGTH_SHORT).show()
        }
    }

    private val upiPaymentLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val rawResponse = result.data?.getStringExtra("response").orEmpty()
        var statusParam = ""
        var txnId = ""
        var responseCode = ""

        if (rawResponse.isNotEmpty()) {
            rawResponse.split("&").forEach { pair ->
                val parts = pair.split("=", limit = 2)
                if (parts.size == 2) {
                    val key = parts[0].trim().lowercase()
                    val value = Uri.decode(parts[1].trim())
                    when (key) {
                        "status" -> statusParam = value.uppercase()
                        "txnid", "txnref" -> if (txnId.isEmpty()) txnId = value
                        "responsecode" -> responseCode = value
                    }
                }
            }
        }

        val payload = JSONObject()
        if (statusParam == "SUCCESS") {
            payload.put("status", "PAID")
            if (txnId.isNotEmpty()) payload.put("txnId", txnId)
        } else if (
            statusParam == "FAILURE" ||
            statusParam == "FAILED" ||
            result.resultCode == Activity.RESULT_CANCELED ||
            rawResponse.isEmpty()
        ) {
            payload.put("status", "FAILED")
            val reason = when {
                responseCode.isNotEmpty() -> "UPI payment failed ($responseCode). Please retry."
                statusParam.isNotEmpty() -> "Payment failed or cancelled in UPI app."
                else -> "Payment cancelled in UPI app."
            }
            payload.put("reason", reason)
        } else {
            return@registerForActivityResult
        }

        val js = "window.dispatchEvent(new CustomEvent('meesho:upi-result', { detail: $payload }));"
        webView.post {
            webView.evaluateJavascript(js, null)
        }
    }

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        filePathCallback = null

        val uris: Array<Uri>? = if (result.resultCode == Activity.RESULT_OK) {
            val data = result.data
            when {
                data?.clipData != null -> {
                    val count = data.clipData!!.itemCount
                    Array(count) { i -> data.clipData!!.getItemAt(i).uri }
                }
                data?.data != null -> arrayOf(data.data!!)
                else -> null
            }
        } else {
            null
        }
        callback.onReceiveValue(uris)
    }

    inner class AndroidAppBridge {
        @JavascriptInterface
        fun goHome() {
            runOnUiThread { handleBackNavigation() }
        }

        @JavascriptInterface
        fun showNotification(title: String, body: String, openPath: String?, imageUrl: String?) {
            NotificationHelper.showNotification(
                context = this@MainActivity,
                title = title,
                body = body,
                openPath = openPath,
                imageUrl = imageUrl
            )
        }

        @JavascriptInterface
        fun isNotificationEnabled(): Boolean {
            return NotificationHelper.hasNotificationPermission(this@MainActivity)
        }

        @JavascriptInterface
        fun requestNotifications() {
            runOnUiThread { requestNotifPermission() }
        }
    }

    companion object {
        private const val HOME_URL = "https://meeshoapp01.netlify.app/"
        private const val UPI_FALLBACK_BLOCK_MS = 4000L
        private const val SPLASH_OVERLAY_MAX_MS = 10000L
        private const val NOTIF_PROMPT_DELAY_MS = 2500L
        private const val NOTIF_MAX_SHOWS = 3
        private const val PREF_FILE = "meesho_app_prefs"
        private const val PREF_NOTIF_COUNT = "notif_prompt_count"
        private const val PREF_NOTIF_ASKED = "notif_asked_once"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        window.setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        )
        if (Debug.isDebuggerConnected() || Debug.waitingForDebugger()) {
            super.onCreate(savedInstanceState)
            finishAffinity()
            return
        }
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        NotificationHelper.ensureChannel(this)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.root)) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        webView = findViewById(R.id.webView)
        swipeRefresh = findViewById(R.id.swipeRefresh)
        progressBar = findViewById(R.id.progressBar)
        splashOverlay = findViewById(R.id.splashOverlay)
        errorLayout = findViewById(R.id.errorLayout)
        retryButton = findViewById(R.id.retryButton)

        startShimmerPulse()
        mainHandler.postDelayed({ hideSplashOverlay() }, SPLASH_OVERLAY_MAX_MS)
        mainHandler.postDelayed({ maybeShowNotifBanner() }, NOTIF_PROMPT_DELAY_MS)

        setupWebView()
        setupSwipeRefresh()
        setupBackNavigation()

        retryButton.setOnClickListener {
            retryAttempted = false
            errorLayout.visibility = View.GONE
            webView.visibility = View.VISIBLE
            webView.reload()
        }

        val launchUrl = resolveLaunchUrl(intent)
        if (savedInstanceState != null && launchUrl == null) {
            webView.restoreState(savedInstanceState)
        } else if (launchUrl != null) {
            launchedFromNotif = true
            webView.loadUrl(launchUrl)
        } else {
            webView.loadUrl(HOME_URL)
        }
    }

    override fun onResume() {
        super.onResume()
        if (Debug.isDebuggerConnected() || Debug.waitingForDebugger()) {
            finishAffinity()
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val launchUrl = resolveLaunchUrl(intent) ?: return
        launchedFromNotif = true
        webView.loadUrl(launchUrl)
    }

    private fun resolveLaunchUrl(intent: Intent?): String? {
        if (intent == null) return null
        val openPath = intent.getStringExtra("open_path")?.trim().orEmpty()
        val openUrl = intent.getStringExtra("open_url")?.trim().orEmpty()

        val rawPath = when {
            openPath.isNotEmpty() -> openPath
            openUrl.isNotEmpty() -> {
                val uri = Uri.parse(openUrl)
                val path = uri.path.orEmpty()
                val query = uri.query.orEmpty()
                if (query.isNotEmpty()) "$path?$query" else path
            }
            else -> ""
        }.trimStart('/')

        if (rawPath.isEmpty()) return null
        return HOME_URL + rawPath
    }

    private fun startShimmerPulse() {
        shimmerAnimator = ObjectAnimator.ofFloat(splashOverlay, View.ALPHA, 1.0f, 0.52f).apply {
            duration = 700L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }
    }

    private fun hideSplashOverlay() {
        if (splashOverlay.visibility == View.GONE) return
        shimmerAnimator?.cancel()
        shimmerAnimator = null
        splashOverlay.animate()
            .alpha(0f)
            .setDuration(250L)
            .withEndAction {
                splashOverlay.visibility = View.GONE
            }
            .start()
    }

    private fun maybeShowNotifBanner() {
        if (isFinishing || isDestroyed) return
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
        if (NotificationHelper.hasNotificationPermission(this)) return
        if (notifBanner != null) return

        val prefs = getSharedPreferences(PREF_FILE, MODE_PRIVATE)
        val count = prefs.getInt(PREF_NOTIF_COUNT, 0)
        if (count >= NOTIF_MAX_SHOWS) return

        prefs.edit().putInt(PREF_NOTIF_COUNT, count + 1).apply()
        buildAndShowNotifBanner()
    }

    private fun buildAndShowNotifBanner() {
        val contentRoot = findViewById<FrameLayout>(android.R.id.content) ?: return
        val brandColor = ContextCompat.getColor(this, R.color.meesho_plum)

        val overlay = FrameLayout(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#8A240027"))
            isClickable = true
            setOnClickListener { removeNotifBanner() }
        }

        val sheet = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(26), dp(28), dp(26), dp(22))
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadii = floatArrayOf(
                    dp(28).toFloat(), dp(28).toFloat(),
                    dp(28).toFloat(), dp(28).toFloat(),
                    0f, 0f, 0f, 0f
                )
            }
            elevation = dp(20).toFloat()
            isClickable = true
            val width = min(resources.displayMetrics.widthPixels, dp(420))
            layoutParams = FrameLayout.LayoutParams(
                width,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            )
        }

        val iconView = TextView(this).apply {
            text = "🔔"
            textSize = 30f
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(brandColor)
            }
            layoutParams = LinearLayout.LayoutParams(dp(72), dp(72))
        }

        val titleView = TextView(this).apply {
            text = "Don't miss a single deal!"
            setTextColor(Color.parseColor("#14181C"))
            textSize = 20f
            gravity = Gravity.CENTER
            setTypeface(typeface, Typeface.BOLD)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = dp(18)
            }
        }

        val subtitleView = TextView(this).apply {
            text = "Be the first to know about flash sales, order updates & exclusive offers."
            setTextColor(Color.parseColor("#6B7280"))
            textSize = 14f
            gravity = Gravity.CENTER
            setLineSpacing(dp(3).toFloat(), 1.0f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = dp(10)
                leftMargin = dp(4)
                rightMargin = dp(4)
            }
        }

        val enableBtn = TextView(this).apply {
            text = "Enable Notifications"
            setTextColor(Color.WHITE)
            textSize = 16f
            gravity = Gravity.CENTER
            setTypeface(typeface, Typeface.BOLD)
            setPadding(0, dp(15), 0, dp(15))
            background = GradientDrawable().apply {
                setColor(brandColor)
                cornerRadius = dp(14).toFloat()
            }
            elevation = dp(4).toFloat()
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = dp(24)
            }
            setOnClickListener { requestNotifPermission() }
        }

        val notNowBtn = TextView(this).apply {
            text = "Not now"
            setTextColor(Color.parseColor("#98A0AA"))
            textSize = 14f
            gravity = Gravity.CENTER
            setPadding(0, dp(16), 0, dp(4))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            setOnClickListener { removeNotifBanner() }
        }

        sheet.addView(iconView)
        sheet.addView(titleView)
        sheet.addView(subtitleView)
        sheet.addView(enableBtn)
        sheet.addView(notNowBtn)
        overlay.addView(sheet)
        contentRoot.addView(overlay)
        notifBanner = overlay
    }

    private fun removeNotifBanner() {
        val banner = notifBanner ?: return
        notifBanner = null
        val contentRoot = findViewById<FrameLayout>(android.R.id.content)
        contentRoot?.removeView(banner)
    }

    private fun requestNotifPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            removeNotifBanner()
            return
        }
        val prefs = getSharedPreferences(PREF_FILE, MODE_PRIVATE)
        val askedOnce = prefs.getBoolean(PREF_NOTIF_ASKED, false)
        val shouldShowRationale = ActivityCompat.shouldShowRequestPermissionRationale(
            this,
            Manifest.permission.POST_NOTIFICATIONS
        )

        if (shouldShowRationale || !askedOnce) {
            prefs.edit().putBoolean(PREF_NOTIF_ASKED, true).apply()
            notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else {
            openAppNotificationSettings()
            removeNotifBanner()
        }
    }

    private fun openAppNotificationSettings() {
        try {
            val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
                }
            } else {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:$packageName")
                }
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            startActivity(intent)
        } catch (_: Exception) {
        }
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).roundToInt()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        WebView.setWebContentsDebuggingEnabled(false)
        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            @Suppress("DEPRECATION")
            databaseEnabled = true
            loadsImagesAutomatically = true
            useWideViewPort = true
            loadWithOverviewMode = true
            allowFileAccess = true
            allowContentAccess = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            mediaPlaybackRequiresUserGesture = false
            javaScriptCanOpenWindowsAutomatically = true
        }

        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false
        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.isHapticFeedbackEnabled = false
        webView.isLongClickable = false
        webView.setOnLongClickListener { true }
        webView.addJavascriptInterface(AndroidAppBridge(), "AndroidApp")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress in 1..99 && pageLoadedOnce) {
                    progressBar.visibility = View.VISIBLE
                    progressBar.progress = newProgress
                } else {
                    progressBar.visibility = View.GONE
                }
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback

                return try {
                    val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "image/*"
                    }
                    fileChooserLauncher.launch(intent)
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                errorLayout.visibility = View.GONE
                webView.visibility = View.VISIBLE
                super.onPageStarted(view, url, favicon)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                swipeRefresh.isRefreshing = false
                progressBar.visibility = View.GONE
                CookieManager.getInstance().flush()
                if (!pageLoadedOnce) {
                    pageLoadedOnce = true
                    hideSplashOverlay()
                }
                if (clearHistoryOnNextLoad) {
                    clearHistoryOnNextLoad = false
                    view?.clearHistory()
                }
                injectBackHook(view)
                super.onPageFinished(view, url)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame != true) return

                val desc = error?.description?.toString() ?: ""
                if (desc.contains("ERR_CACHE_MISS")) return

                if (!retryAttempted && isTransientNetworkError(desc)) {
                    retryAttempted = true
                    webView.reload()
                    return
                }

                swipeRefresh.isRefreshing = false
                progressBar.visibility = View.GONE
                hideSplashOverlay()
                webView.visibility = View.GONE
                errorLayout.visibility = View.VISIBLE
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url?.toString() ?: return false
                return handleUrlNavigation(view, url)
            }
        }
    }

    private fun handleUrlNavigation(view: WebView?, url: String): Boolean {
        val parsed = Uri.parse(url)
        val scheme = parsed.scheme?.lowercase() ?: ""

        if (scheme == "intent") {
            return handleIntentScheme(view, url)
        }

        if (scheme == "upi") {
            val elapsed = SystemClock.elapsedRealtime() - lastSpecificUpiLaunchAt
            if (lastSpecificUpiLaunchAt > 0 && elapsed < UPI_FALLBACK_BLOCK_MS) {
                return true
            }
            launchUpiUri(url, allowFallback = false)
            return true
        }

        if (scheme in setOf("tez", "paytmmp", "phonepe", "bhim", "googlepay", "payzapp", "payu", "wallet")) {
            lastSpecificUpiLaunchAt = SystemClock.elapsedRealtime()
            launchUpiUri(url, allowFallback = true)
            return true
        }

        if (scheme != "http" && scheme != "https") {
            return true
        }

        val host = parsed.host?.lowercase() ?: ""
        if (
            host.contains("meeshoapp01.netlify.app") ||
            host.contains("paytm.in") ||
            host.contains("paytm.com") ||
            host.contains("supabase.co")
        ) {
            return false
        }

        // Keep all other external web links inside app security boundary (do not open Chrome/external browser)
        return true
    }

    private fun handleIntentScheme(view: WebView?, url: String): Boolean {
        return try {
            val intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME) ?: return true
            val dataUri = intent.data
            val dataScheme = dataUri?.scheme?.lowercase() ?: ""
            if (dataScheme in setOf("upi", "tez", "paytmmp", "phonepe", "bhim", "googlepay", "payzapp", "payu", "wallet")) {
                upiPaymentLauncher.launch(intent)
                return true
            }
            val dataString = intent.dataString
            if (dataString != null && (dataString.startsWith("https://meeshoapp01.netlify.app") || dataString.startsWith("https://securegw"))) {
                view?.loadUrl(dataString)
                return true
            }
            true
        } catch (_: Exception) {
            true
        }
    }

    private fun launchUpiUri(url: String, allowFallback: Boolean) {
        try {
            upiPaymentLauncher.launch(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (_: Exception) {
            if (!allowFallback) {
                Toast.makeText(this, "No UPI app installed on this device.", Toast.LENGTH_SHORT).show()
                return
            }
            val fallbackUpi = buildGenericUpiFallback(url)
            if (fallbackUpi != null) {
                try {
                    Toast.makeText(this, "Selected UPI app not installed. Opening UPI chooser...", Toast.LENGTH_SHORT).show()
                    upiPaymentLauncher.launch(Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUpi)))
                    return
                } catch (_: Exception) {
                    // Fall through
                }
            }
            Toast.makeText(this, "UPI app not installed. Please scan the QR code.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun buildGenericUpiFallback(rawUrl: String): String? {
        val uri = Uri.parse(rawUrl)
        val scheme = uri.scheme?.lowercase() ?: ""

        if (scheme == "phonepe" && uri.host == "native") {
            val encoded = uri.getQueryParameter("data") ?: return null
            return try {
                val decoded = String(Base64.decode(encoded, Base64.DEFAULT), Charsets.UTF_8)
                val root = JSONObject(decoded)
                val checkout = root.optJSONObject("p2pPaymentCheckoutParams")
                val contact = root.optJSONObject("contact")
                val vpa = contact?.optString("vpa", "")?.trim().orEmpty()
                if (vpa.isEmpty()) return null
                val name = contact?.optString("name", "Merchant")?.trim().orEmpty()
                val paise = checkout?.optLong("initialAmount", 0L) ?: 0L
                val amount = String.format(java.util.Locale.US, "%.2f", paise / 100.0)
                Uri.Builder()
                    .scheme("upi")
                    .authority("pay")
                    .appendQueryParameter("pa", vpa)
                    .appendQueryParameter("pn", name)
                    .appendQueryParameter("am", amount)
                    .appendQueryParameter("cu", "INR")
                    .build()
                    .toString()
            } catch (_: Exception) {
                null
            }
        }

        val pa = uri.getQueryParameter("pa") ?: return null
        val builder = Uri.Builder()
            .scheme("upi")
            .authority("pay")
            .appendQueryParameter("pa", pa)
        uri.getQueryParameter("pn")?.let { builder.appendQueryParameter("pn", it) }
        uri.getQueryParameter("am")?.let { builder.appendQueryParameter("am", it) }
        uri.getQueryParameter("tr")?.takeIf { it.isNotEmpty() }?.let { builder.appendQueryParameter("tr", it) }
        uri.getQueryParameter("tn")?.takeIf { it.isNotEmpty() }?.let { builder.appendQueryParameter("tn", it) }
        builder.appendQueryParameter("cu", uri.getQueryParameter("cu") ?: "INR")
        return builder.build().toString()
    }

    private fun isTransientNetworkError(description: String): Boolean {
        return description.contains("ERR_INTERNET_DISCONNECTED") ||
            description.contains("ERR_NETWORK_CHANGED") ||
            description.contains("ERR_CONNECTION_RESET") ||
            description.contains("ERR_CONNECTION_REFUSED")
    }

    private fun injectBackHook(view: WebView?) {
        view?.evaluateJavascript(
            """
            (function(){
              if(window.__meeshoBackHook) return;
              window.__meeshoBackHook = true;
              var realBack = window.history.back.bind(window.history);
              var realGo = window.history.go.bind(window.history);
              function hasPrev(){ try { return window.history.length > 1; } catch(e){ return true; } }
              window.history.back = function(){
                if(hasPrev()){ realBack(); } else { try{ AndroidApp.goHome(); }catch(e){} }
              };
              window.history.go = function(n){
                if(n === -1 || n === undefined){
                  if(hasPrev()){ realGo(-1); } else { try{ AndroidApp.goHome(); }catch(e){} }
                } else { realGo(n); }
              };
            })();
            """.trimIndent(),
            null
        )
    }

    private fun setupSwipeRefresh() {
        swipeRefresh.setColorSchemeResources(R.color.meesho_plum, R.color.meesho_orange)
        swipeRefresh.setOnRefreshListener {
            webView.reload()
        }
        webView.setOnScrollChangeListener { _, _, scrollY, _, _ ->
            swipeRefresh.isEnabled = (scrollY == 0)
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                handleBackNavigation()
            }
        })
    }

    private fun handleBackNavigation() {
        if (launchedFromNotif && !webView.canGoBack()) {
            launchedFromNotif = false
            clearHistoryOnNextLoad = true
            webView.loadUrl(HOME_URL)
            return
        }
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            showExitDialog()
        }
    }

    private fun showExitDialog() {
        AlertDialog.Builder(this)
            .setTitle("Exit Meesho?")
            .setMessage("Are you sure you want to exit the Meesho app?")
            .setPositiveButton("Exit") { _, _ -> finish() }
            .setNegativeButton("Stay", null)
            .setCancelable(true)
            .show()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        mainHandler.removeCallbacksAndMessages(null)
        shimmerAnimator?.cancel()
        shimmerAnimator = null
        removeNotifBanner()
        super.onDestroy()
    }
}
