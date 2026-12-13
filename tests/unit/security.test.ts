import { describe, expect, it } from "vitest";
import { cleanLine, escapeHtml, stripNewlines } from "@/lib/security";

describe("security helpers", () => {
  it("escapes HTML", () => expect(escapeHtml(`<script>"x"&'</script>`)).toBe("&lt;script&gt;&quot;x&quot;&amp;&#39;&lt;/script&gt;"));
  it("blocks header injection", () => expect(stripNewlines("Hi\r\nBcc: evil@x.com")).toBe("Hi Bcc: evil@x.com"));
  it("cleans control chars", () => expect(cleanLine("a\u0000b \n  c")).toBe("a b c"));
});
