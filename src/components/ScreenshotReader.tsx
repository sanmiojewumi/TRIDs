import { useState } from "react";
import { parseScreenshot, type ScreenshotFields } from "../screenshotParse";
import { readScreenshot } from "../screenshot";

export function ScreenshotReader({
  clientNames,
  onRead,
}: {
  clientNames: string[];
  onRead: (fields: ScreenshotFields) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    setText("");
    setProgress(0);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    try {
      const read = await readScreenshot(file, setProgress);
      if (!read) {
        setError("No writing was found on that screenshot. Try a clearer picture of the job.");
        return;
      }
      setText(read);
      onRead(parseScreenshot(read, clientNames));
    } catch {
      setError("The screenshot could not be read. Try again with the job details filling the screen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>Read a screenshot</h2>
      <p className="hint">Screenshot the job in the contractor app, then choose that picture here. Check every field before you save. The reader can misread a letter or a number.</p>
      <label className="btn btn-ghost file-btn">
        {busy ? `Reading ${Math.round(progress * 100)}%` : "Choose screenshot"}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void onFile(file);
          }}
        />
      </label>
      {preview ? <img className="shot" src={preview} alt="Screenshot being read" /> : null}
      {error ? <p className="banner">{error}</p> : null}
      {text ? (
        <details>
          <summary>What was read</summary>
          <pre className="ocr-text">{text}</pre>
        </details>
      ) : null}
    </section>
  );
}
