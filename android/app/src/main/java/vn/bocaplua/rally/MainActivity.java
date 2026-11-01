package vn.bocaplua.rally;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewAssetLoader;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends ComponentActivity {
    private static final String HOST = WebViewAssetLoader.DEFAULT_DOMAIN;
    private static final String START_URL = "https://" + HOST + "/assets/www/index.html";
    private static final int OPEN_BACKUP = 10, SAVE_BACKUP = 11;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingBackup;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(246, 247, 243));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, keyboard.bottom));
            } else {
                view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        root.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // SAF content:// files selected by the user.
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        web.setBackgroundColor(Color.rgb(246, 247, 243));
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (isAppUrl(request.getUrl())) return loader.shouldInterceptRequest(request.getUrl());
                // The app works offline and never embeds third-party content or scripts.
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null,
                        new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (isAppUrl(request.getUrl())) return false;
                String scheme = request.getUrl().getScheme();
                if (request.isForMainFrame() && ("https".equals(scheme) || "http".equals(scheme))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl())); }
                    catch (ActivityNotFoundException ignored) { message("Không tìm thấy trình duyệt."); }
                }
                return true;
            }
        });
        web.addJavascriptInterface(new BackupBridge(), "RallyAndroid");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                // Some file providers label JSON as text/plain or octet-stream. App validates JSON contents.
                pick.setType("*/*");
                try { startActivityForResult(pick, OPEN_BACKUP); }
                catch (ActivityNotFoundException e) { fileCallback.onReceiveValue(null); fileCallback = null; message("Không mở được trình chọn file."); }
                return true;
            }
        });
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { handleBack(); }
        });
        web.loadUrl(START_URL);
    }

    private boolean isAppUrl(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && uri.getPort() == -1 && uri.getPath() != null && uri.getPath().startsWith("/assets/");
    }

    public final class BackupBridge {
        @JavascriptInterface public void saveBackup(String json, String filename) {
            if (json == null || json.length() > 10 * 1024 * 1024) { runOnUiThread(() -> backupResult(false, false)); return; }
            runOnUiThread(() -> {
                if (!isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
                if (pendingBackup != null) return;
                try {
                    new JSONObject(json); // Only a JSON object from the app's own document can reach SAF.
                    pendingBackup = json;
                    String safeName = filename != null && filename.matches("rally-[a-zA-Z0-9-]+\\.json") ? filename : "rally-backup.json";
                    Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("application/json").putExtra(Intent.EXTRA_TITLE, safeName);
                    startActivityForResult(save, SAVE_BACKUP);
                } catch (Exception e) { pendingBackup = null; backupResult(false, false); }
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent intent) {
        super.onActivityResult(request, result, intent);
        if (request == OPEN_BACKUP && fileCallback != null) {
            Uri uri = result == RESULT_OK && intent != null ? intent.getData() : null;
            fileCallback.onReceiveValue(uri == null ? null : new Uri[]{uri}); fileCallback = null;
        }
        if (request == SAVE_BACKUP) {
            String json = pendingBackup; pendingBackup = null;
            if (result != RESULT_OK || intent == null || intent.getData() == null) { backupResult(false, true); return; }
            if (json == null) { backupResult(false, false); return; }
            try (OutputStream output = getContentResolver().openOutputStream(intent.getData(), "wt")) {
                if (output == null) throw new IOException("No output stream");
                output.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException e) { backupResult(false, false); return; }
            backupResult(true, false);
        }
    }

    private void backupResult(boolean ok, boolean cancelled) {
        if (web != null) web.evaluateJavascript("window.dispatchEvent(new CustomEvent('rally-backup-result',{detail:{ok:"
                + ok + ",cancelled:" + cancelled + "}}));", null);
    }
    private void message(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
    private void handleBack() {
        web.evaluateJavascript("(()=>{let m=document.querySelector('dialog[open]');if(m?.open){m.close();return true;}"
                + "if(document.body.classList.contains('menu-open')){document.body.classList.remove('menu-open');return true;}"
                + "let b=document.querySelector('nav button[data-id=overview]');if(b&&!b.classList.contains('active')){let t=document.querySelector('nav button[data-id=tournament]');if(t&&!t.disabled&&!t.classList.contains('active'))t.click();else b.click();return true;}return false;})()",
                value -> { if (!"true".equals(value)) moveTaskToBack(true); });
    }
    @Override protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (web != null) { web.removeJavascriptInterface("RallyAndroid"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
