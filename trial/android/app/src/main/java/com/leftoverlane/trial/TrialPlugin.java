package com.leftoverlane.trial;

import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.PowerManager;
import android.os.Process;
import android.os.SystemClock;
import android.system.Os;
import android.system.OsConstants;
import android.view.FrameMetrics;
import android.view.Window;
import android.webkit.WebView;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** What the page can't see: the real start time, the frames Android drew, and the state of the phone. */
@CapacitorPlugin(name = "Trial")
public class TrialPlugin extends Plugin {

    private static int activitiesCreated = 0;
    private static long createdAt = 0;
    private static boolean startReported = false;

    private HandlerThread thread;
    private Window.OnFrameMetricsAvailableListener listener;
    private long countStartedAt;
    private int frames;
    private int slow;

    static void activityCreated() {
        activitiesCreated++;
        createdAt = SystemClock.elapsedRealtime();
    }

    @PluginMethod
    public void info(PluginCall call) {
        Context context = getContext();
        long processStart = Process.getStartElapsedRealtime();
        long sinceStart = SystemClock.elapsedRealtime() - processStart;
        // Android sometimes starts the process early, before the tap: such a start says nothing.
        boolean cold = !startReported && activitiesCreated == 1 && createdAt - processStart < 3000;
        startReported = true;

        PowerManager power = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
        ActivityManager.MemoryInfo memory = new ActivityManager.MemoryInfo();
        ((ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(memory);
        Intent battery = context.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        PackageInfo webview = WebView.getCurrentWebViewPackage();

        JSObject out = new JSObject();
        out.put("coldStart", cold);
        out.put("sinceProcessStartMs", sinceStart);
        out.put("model", Build.MANUFACTURER + " " + Build.MODEL);
        out.put("android", Build.VERSION.RELEASE);
        out.put("webview", webview == null ? "?" : webview.versionName);
        out.put("refreshRate", (double) getActivity().getWindowManager().getDefaultDisplay().getRefreshRate());
        out.put("batterySaver", power.isPowerSaveMode());
        out.put("charging", battery != null && battery.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0);
        out.put("thermal", Build.VERSION.SDK_INT >= 29 ? power.getCurrentThermalStatus() : 0);
        out.put("ramMb", memory.totalMem / (1024 * 1024));
        out.put("pageSizeKb", Os.sysconf(OsConstants._SC_PAGESIZE) / 1024);
        call.resolve(out);
    }

    @PluginMethod
    public void startFrames(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            stopListening();
            synchronized (this) {
                frames = 0;
                slow = 0;
            }
            thread = new HandlerThread("frames");
            thread.start();
            listener = (window, metrics, dropped) -> {
                long total = metrics.getMetric(FrameMetrics.TOTAL_DURATION);
                synchronized (this) {
                    // `dropped` are reports we missed, not images that were missed: they were drawn.
                    frames += 1 + dropped;
                    if (total > 34_000_000L) slow++;
                }
            };
            countStartedAt = SystemClock.elapsedRealtime();
            getActivity().getWindow().addOnFrameMetricsAvailableListener(listener, new Handler(thread.getLooper()));
            call.resolve();
        });
    }

    @PluginMethod
    public void stopFrames(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            double seconds = (SystemClock.elapsedRealtime() - countStartedAt) / 1000.0;
            stopListening();
            JSObject out = new JSObject();
            synchronized (this) {
                out.put("frames", frames);
                out.put("seconds", seconds);
                out.put("slowPct", frames == 0 ? 0 : (100.0 * slow) / frames);
            }
            call.resolve(out);
        });
    }

    private void stopListening() {
        if (listener != null) getActivity().getWindow().removeOnFrameMetricsAvailableListener(listener);
        if (thread != null) thread.quitSafely();
        listener = null;
        thread = null;
    }
}
