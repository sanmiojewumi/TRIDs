package com.primeflow.invoicedesk;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import androidx.documentfile.provider.DocumentFile;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import androidx.activity.result.ActivityResult;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "SaveFolder")
public class SaveFolderPlugin extends Plugin {
    @PluginMethod
    public void pick(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(
            Intent.FLAG_GRANT_READ_URI_PERMISSION
                | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        intent.putExtra(
                "android.provider.extra.INITIAL_URI",
                Uri.parse("content://com.android.externalstorage.documents/document/primary:Documents"));
        startActivityForResult(call, intent, "onPick");
    }

    @ActivityCallback
    private void onPick(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == android.app.Activity.RESULT_OK
            && result.getData() != null
            && result.getData().getData() != null) {
            Uri uri = result.getData().getData();
            int flags = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
            getContext().getContentResolver().takePersistableUriPermission(uri, flags);
            DocumentFile dir = DocumentFile.fromTreeUri(getContext(), uri);
            JSObject ret = new JSObject();
            ret.put("uri", uri.toString());
            ret.put("name", dir != null && dir.getName() != null ? dir.getName() : "Selected folder");
            call.resolve(ret);
            return;
        }
        call.reject("cancelled");
    }

    @PluginMethod
    public void writeHtml(PluginCall call) {
        String tree = call.getString("uri");
        String filename = call.getString("filename");
        String html = call.getString("html");
        if (tree == null || filename == null || html == null) {
            call.reject("uri, filename and html are required");
            return;
        }
        try {
            DocumentFile dir = DocumentFile.fromTreeUri(getContext(), Uri.parse(tree));
            if (dir == null || !dir.canWrite()) {
                call.reject("Cannot write to that folder");
                return;
            }
            String base = filename.endsWith(".html") ? filename.substring(0, filename.length() - 5) : filename;
            DocumentFile existing = dir.findFile(filename);
            if (existing == null) existing = dir.findFile(base);
            if (existing != null) existing.delete();
            DocumentFile file = dir.createFile("text/html", base);
            if (file == null) {
                call.reject("Could not create file");
                return;
            }
            try (java.io.OutputStream os = getContext().getContentResolver().openOutputStream(file.getUri(), "w")) {
                if (os == null) {
                    call.reject("Could not open file");
                    return;
                }
                os.write(html.getBytes(StandardCharsets.UTF_8));
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("name", file.getName());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void requestAccess(PluginCall call) {
        Intent intent = new Intent(getContext(), AccessActivity.class);
        startActivityForResult(call, intent, "onAccess");
    }

    @ActivityCallback
    private void onAccess(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == Activity.RESULT_OK) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
        } else {
            call.reject("Permission was not granted");
        }
    }

    @PluginMethod
    public void createFolder(PluginCall call) {
        String name = FolderStore.cleanName(call.getString("name"));
        try {
            String uri;
            if (Build.VERSION.SDK_INT >= 29) {
                uri = "documents:" + name;
            } else {
                java.io.File dir = new java.io.File(
                        android.os.Environment.getExternalStoragePublicDirectory(
                                android.os.Environment.DIRECTORY_DOCUMENTS),
                        name);
                if (!dir.exists() && !dir.mkdirs()) {
                    call.reject("Could not create folder");
                    return;
                }
                uri = Uri.fromFile(dir).toString();
            }
            JSObject ret = new JSObject();
            ret.put("uri", uri);
            ret.put("name", name);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void savePdf(PluginCall call) {
        String uri = call.getString("uri");
        String filename = call.getString("filename");
        String base64 = call.getString("base64");
        if (uri == null || filename == null || base64 == null) {
            call.reject("uri, filename and base64 are required");
            return;
        }
        try {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            FolderStore.write(getContext(), uri, filename, bytes);
            if (Build.VERSION.SDK_INT >= 29) {
                DownloadsWriter.write(getContext(), filename, bytes);
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("name", filename);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void writePdf(PluginCall call) {
        String tree = call.getString("uri");
        String filename = call.getString("filename");
        String base64 = call.getString("base64");
        if (tree == null || filename == null || base64 == null) {
            call.reject("uri, filename and base64 are required");
            return;
        }
        try {
            DocumentFile dir = DocumentFile.fromTreeUri(getContext(), Uri.parse(tree));
            if (dir == null || !dir.canWrite()) {
                call.reject("Cannot write to that folder");
                return;
            }
            String base = filename.endsWith(".pdf") ? filename.substring(0, filename.length() - 4) : filename;
            DocumentFile existing = dir.findFile(filename);
            if (existing == null) existing = dir.findFile(base);
            if (existing != null) existing.delete();
            DocumentFile file = dir.createFile("application/pdf", base);
            if (file == null) {
                call.reject("Could not create file");
                return;
            }
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            try (java.io.OutputStream os = getContext().getContentResolver().openOutputStream(file.getUri(), "w")) {
                if (os == null) {
                    call.reject("Could not open file");
                    return;
                }
                os.write(bytes);
            }
            if (Build.VERSION.SDK_INT >= 29) {
                DownloadsWriter.write(getContext(), filename, bytes);
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("name", file.getName());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
