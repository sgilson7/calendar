// Where the calendar lives (T5): the file's text, kept in this app's own
// storage on the device. Kept here and nowhere else in the page;
// crates/core/tests/storage_fence.rs holds that.
const FILE = "calendar.file";

export const held = () => localStorage.getItem(FILE) || "";
export const keep = (text) => localStorage.setItem(FILE, text);

// The one service worker keeps the built page so it opens offline. The
// browser is also asked not to clear this app's storage when space runs low.
export function worker() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// Save a copy: the share sheet where there is one (an iPhone's "Save to
// Files"), else an ordinary download.
export async function saveCopy(name, text) {
  const blob = new Blob([text], { type: "application/json" });
  const copy = new File([blob], name, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [copy] })) {
    try {
      await navigator.share({ files: [copy] });
    } catch {
      // The person closed the share sheet.
    }
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Load a copy: the file picker, then the chosen file's text. null when the
// person picks nothing.
export function pickCopy() {
  return new Promise((done) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const chosen = input.files && input.files[0];
      if (!chosen) done(null);
      else chosen.text().then(done, () => done(null));
    });
    input.addEventListener("cancel", () => done(null));
    input.click();
  });
}
