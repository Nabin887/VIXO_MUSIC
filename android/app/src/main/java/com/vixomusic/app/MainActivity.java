package com.vixomusic.app;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean isAudioPlaying = false;
    private String currentTitle = "VIXO MUSIC";
    private String currentArtist = "Playing in background";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setDomStorageEnabled(true);
            settings.setJavaScriptEnabled(true);
            webView.addJavascriptInterface(new PlaybackBridge(), "VixoAndroid");
        }
    }

    private void syncForegroundService() {
        Intent serviceIntent = new Intent(this, VixoPlaybackService.class);
        if (isAudioPlaying) {
            serviceIntent.putExtra(VixoPlaybackService.EXTRA_TITLE, currentTitle);
            serviceIntent.putExtra(VixoPlaybackService.EXTRA_ARTIST, currentArtist);
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(serviceIntent);
                } else {
                    startService(serviceIntent);
                }
            } catch (Exception ignored) {
            }
        } else {
            try {
                stopService(serviceIntent);
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().resumeTimers();
        }
        if (isAudioPlaying) {
            syncForegroundService();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().resumeTimers();
        }
    }

    @Override
    public void onDestroy() {
        isAudioPlaying = false;
        syncForegroundService();
        super.onDestroy();
    }

    private class PlaybackBridge {
        @JavascriptInterface
        public void setPlaybackState(boolean playing, String title, String artist) {
            runOnUiThread(() -> {
                isAudioPlaying = playing;
                if (title != null && !title.trim().isEmpty()) {
                    currentTitle = title.trim();
                }
                if (artist != null && !artist.trim().isEmpty()) {
                    currentArtist = artist.trim();
                }
                syncForegroundService();
            });
        }
    }
}
