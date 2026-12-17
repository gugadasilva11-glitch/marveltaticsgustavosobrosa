package br.marveltatics.arena;
import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.webkit.*;
import android.net.Uri;
import android.widget.FrameLayout;
import java.io.IOException;

public final class ArenaActivity extends Activity {
    private WebView game;
    private static final String HOST = "offline.marvel-tatics.invalid";
    private static final String HOME = "https://" + HOST + "/index.html";
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        game = new WebView(this);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff101b25);
        frame.addView(game);
        frame.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(frame);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !"https".equals(request.getUrl().getScheme());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url=request.getUrl();
                if (!HOST.equals(url.getHost())) return null;
                String path=url.getPath();
                if(path==null || !path.matches("/[a-zA-Z0-9_.-]+")) return missing();
                String name=path.substring(1), mime="application/octet-stream";
                if(name.endsWith(".html")) mime="text/html";
                else if(name.endsWith(".js")) mime="application/javascript";
                else if(name.endsWith(".css")) mime="text/css";
                else if(name.endsWith(".png")) mime="image/png";
                else if(name.endsWith(".webp")) mime="image/webp";
                else if(name.endsWith(".mp3")) mime="audio/mpeg";
                else if(name.endsWith(".wav")) mime="audio/wav";
                try {return new WebResourceResponse(mime,mime.startsWith("text/")||name.endsWith(".js")?"UTF-8":null,getAssets().open(name));}
                catch(IOException e){return missing();}
            }
            private WebResourceResponse missing(){return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);}
        });
        game.setWebChromeClient(new WebChromeClient());
        game.loadUrl(HOME);
    }
    @Override public void onBackPressed(){
        new AlertDialog.Builder(this).setMessage("Voltar ao menu offline? A partida atual será encerrada.")
            .setNegativeButton("Continuar",null).setPositiveButton("Voltar ao menu",(d,w)->game.loadUrl(HOME)).setNeutralButton("Fechar aplicativo",(d,w)->finish()).show();
    }
    @Override protected void onPause(){super.onPause();game.onPause();}
    @Override protected void onResume(){super.onResume();game.onResume();}
}
