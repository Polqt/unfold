/** Opens the phone's own share sheet, or copies the text. Returns what to tell the visitor, if anything. */
export async function send(data: ShareData, text: string, say: { done: string; failed: string }) {
  // Phones have a sheet with everybody in it. On a computer the text itself is more use.
  if (matchMedia('(pointer: coarse)').matches && 'share' in navigator) {
    // It rejects when the sheet is closed again, which is no error.
    await navigator.share(data).catch(() => {});
    return '';
  }
  try {
    await navigator.clipboard.writeText(text);
    return say.done;
  } catch {
    return say.failed;
  }
}
