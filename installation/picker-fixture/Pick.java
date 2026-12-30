package test.superiorbridge.picker;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Disposable, separate application. No storage or network permissions. */
public final class Pick extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Intent incoming = getIntent();
        LinearLayout layout = new LinearLayout(this);
        layout.setGravity(Gravity.CENTER);
        layout.setOrientation(LinearLayout.VERTICAL);
        setContentView(layout);
        TextView request = new TextView(this);
        boolean multiple = incoming.getBooleanExtra(Intent.EXTRA_ALLOW_MULTIPLE, false);
        request.setText(incoming.getAction() + " multiple=" + multiple);
        layout.addView(request);
        Button cancel = new Button(this);
        cancel.setText("Cancel fixture");
        cancel.setOnClickListener(v -> { setResult(RESULT_CANCELED); finish(); });
        layout.addView(cancel);
        if (!multiple || !Intent.ACTION_GET_CONTENT.equals(incoming.getAction())) return;

        Button slow = new Button(this);
        slow.setText("Start slow stream");
        slow.setOnClickListener(v -> {
            setResult(RESULT_OK, new Intent().setData(BrisaProvider.uri(3))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
            finish();
        });
        layout.addView(slow);

        Button select = new Button(this);
        select.setText("Return Brisa files");
        select.setOnClickListener(v -> {
            // Data and the first ClipData item intentionally refer to the same
            // document. URI path components reveal no names or extensions.
            Uri first = BrisaProvider.uri(0);
            ClipData clips = ClipData.newRawUri("Resources", first);
            clips.addItem(new ClipData.Item(BrisaProvider.uri(1)));
            clips.addItem(new ClipData.Item(BrisaProvider.uri(2)));
            Intent result = new Intent().setData(first)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            result.setClipData(clips);
            setResult(RESULT_OK, result);
            finish();
        });
        layout.addView(select);
    }
}
