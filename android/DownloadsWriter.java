package com.primeflow.invoicedesk;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import java.io.OutputStream;

/** Copies a finished PDF into the public Downloads collection. API 29+. */
public final class DownloadsWriter {
    private DownloadsWriter() {}

    public static void write(Context context, String filename, byte[] bytes) {
        if (Build.VERSION.SDK_INT < 29) return;
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, filename);
            values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
            values.put(MediaStore.Downloads.IS_PENDING, 1);
            ContentResolver resolver = context.getContentResolver();
            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) return;
            try (OutputStream os = resolver.openOutputStream(uri)) {
                if (os == null) return;
                os.write(bytes);
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
        } catch (Exception ignored) {
            // The folder copy already succeeded. A missing Downloads row should not fail the save.
        }
    }
}
