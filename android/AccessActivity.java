package com.primeflow.invoicedesk;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import androidx.core.content.ContextCompat;

/** Asks for storage access on older Android, then returns to the invoice screen. */
public class AccessActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 29
                || ContextCompat.checkSelfPermission(this, android.Manifest.permission.WRITE_EXTERNAL_STORAGE) == 0) {
            setResult(RESULT_OK);
            finish();
            return;
        }
        requestPermissions(
                new String[] {
                    android.Manifest.permission.WRITE_EXTERNAL_STORAGE,
                    android.Manifest.permission.READ_EXTERNAL_STORAGE
                },
                1);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        setResult(grantResults.length > 0 && grantResults[0] == 0 ? RESULT_OK : RESULT_CANCELED);
        finish();
    }
}
