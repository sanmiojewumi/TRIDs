package com.primeflow.invoicedesk;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import androidx.documentfile.provider.DocumentFile;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Writes a PDF into a created Documents folder, a legacy file folder, or a selected tree. */
public final class FolderStore {
    private FolderStore() {}

    public static String cleanName(String raw) {
        String name = raw == null ? "" : raw.replaceAll("[\\\\/:*?\"<>|]", "-").trim();
        return name.isEmpty() ? "PrimeFlow Invoices" : name;
    }

    public static void write(Context context, String uri, String filename, byte[] bytes) throws Exception {
        if (uri.startsWith("documents:")) {
            writeDocuments(context, uri.substring("documents:".length()), filename, bytes);
        } else if (uri.startsWith("file:")) {
            File dir = new File(Uri.parse(uri).getPath());
            if (!dir.exists() && !dir.mkdirs()) throw new Exception("Could not create folder");
            try (FileOutputStream os = new FileOutputStream(new File(dir, filename))) {
                os.write(bytes);
            }
        } else {
            writeTree(context, uri, filename, bytes);
        }
    }

    private static void writeDocuments(Context context, String folder, String filename, byte[] bytes) throws Exception {
        String name = cleanName(folder);
        if (Build.VERSION.SDK_INT < 29) {
            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS), name);
            if (!dir.exists() && !dir.mkdirs()) throw new Exception("Could not create folder");
            try (FileOutputStream os = new FileOutputStream(new File(dir, filename))) {
                os.write(bytes);
            }
            return;
        }
        ContentResolver resolver = context.getContentResolver();
        Uri collection = MediaStore.Files.getContentUri("external");
        String relative = Environment.DIRECTORY_DOCUMENTS + "/" + name + "/";
        resolver.delete(
                collection,
                MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?",
                new String[] {relative, filename});
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
        values.put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, relative);
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri item = resolver.insert(collection, values);
        if (item == null) throw new Exception("Could not create file");
        try (OutputStream os = resolver.openOutputStream(item)) {
            if (os == null) throw new Exception("Could not open file");
            os.write(bytes);
        }
        values.clear();
        values.put(MediaStore.MediaColumns.IS_PENDING, 0);
        resolver.update(item, values, null, null);
    }

    private static void writeTree(Context context, String tree, String filename, byte[] bytes) throws Exception {
        DocumentFile dir = DocumentFile.fromTreeUri(context, Uri.parse(tree));
        if (dir == null || !dir.canWrite()) throw new Exception("Cannot write to that folder");
        String base = filename.endsWith(".pdf") ? filename.substring(0, filename.length() - 4) : filename;
        DocumentFile existing = dir.findFile(filename);
        if (existing == null) existing = dir.findFile(base);
        if (existing != null) existing.delete();
        DocumentFile file = dir.createFile("application/pdf", base);
        if (file == null) throw new Exception("Could not create file");
        try (OutputStream os = context.getContentResolver().openOutputStream(file.getUri(), "w")) {
            if (os == null) throw new Exception("Could not open file");
            os.write(bytes);
        }
    }
}
