package app.resultssearch.live;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Shows the bundled results search page and lets it read the Pro Timing
 * results feed. Browsers block that feed from other sites, so the app
 * fetches it natively and hands it to the page.
 */
public class MainActivity extends Activity {
    private static final String START_URL = "file:///android_asset/www/index.html";
    private static final Pattern FEED = Pattern.compile("^/live/r\\d{1,3}\\.json$");
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0E1116);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);           // only used for the bundled page
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);   // target=_blank comes through shouldOverrideUrlLoading
        web.setWebViewClient(new Client());
        setContentView(web);
        if (state == null || web.restoreState(state) == null) web.loadUrl(START_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    static boolean isFeed(Uri u) {
        String host = u.getHost();
        return "https".equals(u.getScheme()) && host != null
                && (host.equals("protiming.co.za") || host.equals("www.protiming.co.za"))
                && u.getPath() != null && FEED.matcher(u.getPath()).matches();
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (url.startsWith("file:///android_asset/")) return false;
            Uri u = Uri.parse(url);
            String scheme = u.getScheme();
            if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme)) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
                } catch (ActivityNotFoundException ignored) {
                }
            }
            return true; // never navigate away from the app page
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (!"GET".equalsIgnoreCase(req.getMethod()) || !isFeed(u)) return null;
            return fetchFeed(u.toString());
        }
    }

    /** Runs on WebView's background thread. */
    static WebResourceResponse fetchFeed(String url) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Cache-Control", "no-store");
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(7000);
            c.setReadTimeout(7000);
            c.setUseCaches(false);
            c.setRequestProperty("Accept", "application/json");
            int code = c.getResponseCode();
            if (code != 200) return fail(headers, code, "Feed returned " + code);
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            InputStream in = c.getInputStream();
            byte[] chunk = new byte[16384];
            int n;
            while ((n = in.read(chunk)) != -1) {
                buf.write(chunk, 0, n);
                if (buf.size() > 8 * 1024 * 1024) return fail(headers, 502, "Feed too large");
            }
            in.close();
            return new WebResourceResponse("application/json", "utf-8", 200, "OK", headers,
                    new ByteArrayInputStream(buf.toByteArray()));
        } catch (Exception e) {
            return fail(headers, 502, "Feed unreachable");
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static WebResourceResponse fail(Map<String, String> headers, int code, String reason) {
        if (code < 400 || code > 599) code = 502;
        return new WebResourceResponse("text/plain", "utf-8", code, reason, headers,
                new ByteArrayInputStream(new byte[0]));
    }
}
