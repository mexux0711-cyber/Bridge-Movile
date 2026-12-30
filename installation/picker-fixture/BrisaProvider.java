package test.superiorbridge.picker;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.util.Log;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Only the three bundled fixture resources are accessible, with a temporary grant. */
public final class BrisaProvider extends ContentProvider {
    private static final String[] NAMES = {
        "Brísa azul.geo.json", "Brísa azul.animation.json", "Brísa azul.png", "Waiting.geo.json"
    };
    private static final String[] MIMES = {
        "application/octet-stream", "text/plain", "application/zip", "text/plain"
    };

    static Uri uri(int index) {
        return Uri.parse("content://test.superiorbridge.picker.files/document/" + index);
    }
    private static int index(Uri u) {
        for (int i = 0; i < NAMES.length; i++) if (uri(i).equals(u)) return i;
        throw new IllegalArgumentException("Unknown test document");
    }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return MIMES[index(u)]; }
    @Override public Cursor query(Uri u, String[] columns, String selection,
                                  String[] args, String order) {
        int i = index(u);
        if (columns == null) columns = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor result = new MatrixCursor(columns, 1);
        MatrixCursor.RowBuilder row = result.newRow();
        for (String column : columns) {
            // SIZE is intentionally unknown. The bytes come from a pipe.
            row.add(OpenableColumns.DISPLAY_NAME.equals(column) ? NAMES[i] : null);
        }
        return result;
    }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("Read only");
        int i = index(u);
        final ParcelFileDescriptor[] pipe;
        try {
            pipe = ParcelFileDescriptor.createPipe();
        } catch (IOException ex) {
            throw new FileNotFoundException("Cannot open test pipe");
        }
        Log.i("BrisaLab", "open " + i + " " + NAMES[i] + " " + MIMES[i]);
        new Thread(() -> {
            try (OutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(pipe[1]);
                 InputStream in = getContext().getAssets().open("resource" + (i == 3 ? 0 : i))) {
                byte[] buffer = new byte[1024];
                if (i == 3) {
                    // Leave a partially delivered document in flight while the
                    // user cancels, then try to resume after another selection.
                    out.write(in.read());
                    android.os.SystemClock.sleep(35000);
                }
                int n;
                while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
            } catch (IOException ex) {
                if (i == 3) Log.i("BrisaLab", "Slow pipe closed");
                else Log.e("BrisaLab", "Pipe closed " + i, ex);
            }
        }, "BrisaLab-resource").start();
        return pipe[0];
    }
    @Override public int delete(Uri u, String sel, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues val, String sel, String[] args) { throw new UnsupportedOperationException(); }
    @Override public Uri insert(Uri u, ContentValues val) { throw new UnsupportedOperationException(); }
}
