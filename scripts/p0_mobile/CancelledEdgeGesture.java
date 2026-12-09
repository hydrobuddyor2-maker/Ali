// CI-only real touch injection. This class is never compiled into the APK.
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.InputEvent;
import android.view.MotionEvent;
import java.lang.reflect.Method;

public final class CancelledEdgeGesture {
    private static Object manager;
    private static Method inject;

    private static void event(long down, int action, float x, float y) throws Exception {
        MotionEvent motion = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, x, y, 0);
        motion.setSource(InputDevice.SOURCE_TOUCHSCREEN);
        try {
            // WAIT_FOR_RESULT: wait for OS acceptance, not completion of every
            // dispatch. WAIT_FOR_FINISH serialized the move stream into a ~10 s drag.
            if (!Boolean.TRUE.equals(inject.invoke(manager, motion, 1))) {
                throw new IllegalStateException("OS rejected touch event " + action);
            }
        } finally {
            motion.recycle();
        }
    }

    public static void main(String[] args) throws Exception {
        Class<?> type = Class.forName("android.hardware.input.InputManagerGlobal");
        manager = type.getMethod("getInstance").invoke(null);
        inject = type.getMethod("injectInputEvent", InputEvent.class, int.class);
        float start = Float.parseFloat(args[0]);
        float end = Float.parseFloat(args[1]);
        float y = Float.parseFloat(args[2]);
        long down = SystemClock.uptimeMillis();
        event(down, MotionEvent.ACTION_DOWN, start, y);
        SystemClock.sleep(24);
        // Cross touch slop before SystemUI's long-press timeout, then send a
        // continuous gesture and allow native predictive progress to arrive.
        for (int i = 1; i <= 16; i++) {
            event(down, MotionEvent.ACTION_MOVE, start + (end - start) * i / 16f, y);
            SystemClock.sleep(16);
        }
        SystemClock.sleep(180);
        event(down, MotionEvent.ACTION_CANCEL, end, y);
        System.out.println("NATIVE_TOUCH_CANCEL_INJECTED");
    }
}
