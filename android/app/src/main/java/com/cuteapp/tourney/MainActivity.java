package com.cuteapp.tourney;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.view.WindowManager;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.util.Log;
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
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.CustomCredential;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialUnsupportedException;
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException;
import androidx.credentials.exceptions.NoCredentialException;
import androidx.credentials.exceptions.ClearCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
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
    private StoreActions storeActions;
    private FrameLayout root;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingBackup;
    private CancellationSignal googleRequest;
    private static final String GOOGLE_CLIENT = BuildConfig.GOOGLE_WEB_CLIENT_ID;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        web.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        String theme=getPreferences(MODE_PRIVATE).getString("theme-mode","system");
        updateSystemBars(theme.equals("dark") || theme.equals("system") && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES);
        WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING);
        ViewCompat.setOnApplyWindowInsetsListener(root,(view,insets)->{
            androidx.core.graphics.Insets bars=insets.getInsets(WindowInsetsCompat.Type.systemBars()|WindowInsetsCompat.Type.displayCutout());
            androidx.core.graphics.Insets keyboard=insets.getInsets(WindowInsetsCompat.Type.ime());
            view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            float density=getResources().getDisplayMetrics().density;
            double bottom=Math.max(0,(root.getHeight()-bars.top-Math.max(bars.bottom,keyboard.bottom))/density);
            web.post(()->web.evaluateJavascript("window.dispatchEvent(new CustomEvent('tourney:keyboard-frame',{detail:{bottom:"+bottom+",width:"+(web.getWidth()/density)+",duration:0,startedAt:"+System.currentTimeMillis()+"}}))",null));
            return WindowInsetsCompat.CONSUMED;
        });
        root.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // SAF content:// files selected by the user.
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        web.setBackgroundColor(Color.WHITE);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (isAppUrl(request.getUrl())) return loader.shouldInterceptRequest(request.getUrl());
                if (isFirebaseUrl(request.getUrl()) && !request.isForMainFrame()) return null;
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
        storeActions=new StoreActions(this,(id,value,error)->{
            if(web!=null&&isAppUrl(Uri.parse(web.getUrl()==null?"":web.getUrl())))web.evaluateJavascript("window.dispatchEvent(new CustomEvent('tourney:native-result',{detail:{id:"+JSONObject.quote(id)+",value:"+(value==null?"null":value.toString())+",error:"+JSONObject.quote(error==null?"":error)+"}}))",null);
        },status->{if(web!=null)web.evaluateJavascript("window.dispatchEvent(new CustomEvent('tourney:update-state',{detail:{installStatus:"+status+"}}))",null);});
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

    private boolean isFirebaseUrl(Uri uri) {
        String host = uri.getHost();
        return "https".equals(uri.getScheme()) && uri.getPort() == -1
                && ("identitytoolkit.googleapis.com".equals(host) || "securetoken.googleapis.com".equals(host)
                || "firestore.googleapis.com".equals(host) || "tourney-55dd6.firebaseapp.com".equals(host));
    }

    private void googleResult(String token, String error) {
        googleRequest = null;
        if (web == null || !isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
        web.evaluateJavascript("window.dispatchEvent(new CustomEvent('rally-google-result',{detail:{token:"
                + JSONObject.quote(token == null ? "" : token) + ",error:"
                + JSONObject.quote(error == null ? "" : error) + "}}));", null);
    }

    @SuppressWarnings("deprecation")
    private void updateSystemBars(boolean dark) {
        int headerColor = dark ? Color.rgb(34, 34, 37) : Color.WHITE;
        root.setBackgroundColor(headerColor);
        web.setBackgroundColor(headerColor);
        WindowCompat.getInsetsController(getWindow(), root).setAppearanceLightStatusBars(!dark);
        WindowCompat.getInsetsController(getWindow(), root).setAppearanceLightNavigationBars(!dark);
        // Android 15+ draws transparent system bars over the root's inset padding.
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(headerColor);
            getWindow().setNavigationBarColor(headerColor);
        }
    }

    private String googleFailure(GetCredentialException error) {
        if (error instanceof GetCredentialCancellationException) return "Đã hủy đăng nhập Google.";
        if (error instanceof NoCredentialException) return "Google chưa trả về tài khoản khả dụng. Hãy chọn hoặc thêm tài khoản Google rồi thử lại. (NO_CREDENTIAL)";
        if (error instanceof GetCredentialUnsupportedException) return "Thiết bị chưa hỗ trợ dịch vụ đăng nhập Google. Hãy cập nhật Dịch vụ Google Play. (UNSUPPORTED)";
        if (error instanceof GetCredentialProviderConfigurationException) return "Không khởi tạo được dịch vụ đăng nhập Google. (PROVIDER_CONFIGURATION)";
        String detail = error.getMessage();
        if (detail == null || detail.isBlank()) detail = "Không có thông tin bổ sung.";
        detail = detail.replace('\n', ' ').replace('\r', ' ');
        if (detail.length() > 180) detail = detail.substring(0, 180);
        return "Chưa đăng nhập Google: " + error.getClass().getSimpleName() + " — " + detail;
    }

    public final class BackupBridge {
        @JavascriptInterface public void setThemeMode(String mode){runOnUiThread(()->{if(web==null||!isAppUrl(Uri.parse(web.getUrl()==null?"":web.getUrl())))return;if(mode.equals("dark")||mode.equals("light")||mode.equals("system"))getPreferences(MODE_PRIVATE).edit().putString("theme-mode",mode).apply();});}
        @JavascriptInterface public void requestStoreAction(String id,String action){runOnUiThread(()->{if(web==null||id==null||id.length()>100||!isAppUrl(Uri.parse(web.getUrl()==null?"":web.getUrl())))return;storeActions.request(id,action);});}

        @JavascriptInterface public void setSystemBars(boolean dark) {
            runOnUiThread(() -> {
                if (web == null || !isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
                updateSystemBars(dark);
            });
        }
        @JavascriptInterface public void requestGoogleSignIn(String clientId) {
            runOnUiThread(() -> {
                if (web == null || !GOOGLE_CLIENT.equals(clientId)
                        || !isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
                if (googleRequest != null) return;
                Log.i("TourneyAuth", "Requesting Google credential");
                googleRequest = new CancellationSignal();
                // A deliberate Google button must use the button flow. The bottom-sheet
                // flow can return no credentials when accounts need reauthentication.
                GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(GOOGLE_CLIENT).build();
                GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
                CredentialManager.create(MainActivity.this).getCredentialAsync(MainActivity.this, request,
                        googleRequest, ContextCompat.getMainExecutor(MainActivity.this),
                        new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                            @Override public void onResult(GetCredentialResponse response) {
                                try {
                                    if (!(response.getCredential() instanceof CustomCredential)) throw new IllegalArgumentException();
                                    CustomCredential credential = (CustomCredential) response.getCredential();
                                    if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) throw new IllegalArgumentException();
                                    String token = GoogleIdTokenCredential.createFrom(credential.getData()).getIdToken();
                                    Log.i("TourneyAuth", "Google credential received");
                                    googleResult(token, null);
                                } catch (Exception e) {
                                    Log.w("TourneyAuth", "Google credential parsing failed: " + e.getClass().getSimpleName());
                                    googleResult(null, "Chưa đọc được tài khoản Google. Vui lòng thử lại.");
                                }
                            }
                            @Override public void onError(GetCredentialException e) {
                                Log.w("TourneyAuth", "Google credential request failed: " + e.getClass().getSimpleName());
                                googleResult(null, googleFailure(e));
                            }
                        });
            });
        }

        @JavascriptInterface public void clearGoogleSignIn() {
            runOnUiThread(() -> {
                if (web == null || !isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
                CredentialManager.create(MainActivity.this).clearCredentialStateAsync(new ClearCredentialStateRequest(),
                        new CancellationSignal(), ContextCompat.getMainExecutor(MainActivity.this),
                        new CredentialManagerCallback<Void, ClearCredentialException>() {
                            @Override public void onResult(Void result) { }
                            @Override public void onError(ClearCredentialException error) { }
                        });
            });
        }
        @JavascriptInterface public void saveBackup(String json, String filename) {
            if (json == null || json.length() > 10 * 1024 * 1024) { runOnUiThread(() -> backupResult(false, false)); return; }
            runOnUiThread(() -> {
                if (!isAppUrl(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
                if (pendingBackup != null) return;
                try {
                    new JSONObject(json); // Only a JSON object from the app's own document can reach SAF.
                    pendingBackup = json;
                    String safeName = filename != null && filename.matches("tourney-[a-zA-Z0-9-]+\\.json") ? filename : "tourney-backup.json";
                    Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("application/json").putExtra(Intent.EXTRA_TITLE, safeName);
                    startActivityForResult(save, SAVE_BACKUP);
                } catch (Exception e) { pendingBackup = null; backupResult(false, false); }
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent intent) {
        super.onActivityResult(request, result, intent);
        if(request==StoreActions.UPDATE_REQUEST){storeActions.result(result);return;}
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
        web.evaluateJavascript("(()=>{if(window.TourneyCloseDropdown?.())return true;let m=document.querySelector('dialog[open]');if(m?.open){m.close();return true;}"
                + "if(document.querySelector('.account-back')){document.querySelector('.account-back').click();return true;}"
                + "if(document.body.classList.contains('menu-open')){document.body.classList.remove('menu-open');return true;}"
                + "let b=document.querySelector('nav button[data-id=overview]');if(b&&!b.classList.contains('active')){let t=document.querySelector('nav button[data-id=tournament]');if(t&&!t.disabled&&!t.classList.contains('active'))t.click();else b.click();return true;}return false;})()",
                value -> { if (!"true".equals(value)) moveTaskToBack(true); });
    }
    @Override protected void onResume(){super.onResume();if(web!=null)web.evaluateJavascript("window.dispatchEvent(new Event('tourney:resume'))",null);}
    @Override protected void onDestroy() {
        if(storeActions!=null)storeActions.destroy();
        if (googleRequest != null) googleRequest.cancel();
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (web != null) { web.removeJavascriptInterface("RallyAndroid"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
