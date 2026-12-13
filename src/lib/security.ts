export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Prevent header/subject injection. */
export function stripNewlines(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}

/** Collapse whitespace and drop control chars (single-line fields). */
export function cleanLine(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

/** Drop control chars except newlines (multi-line fields). */
export function cleanText(input: string): string {
  return input
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
