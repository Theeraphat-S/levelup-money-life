import { describe, expect, it } from "vitest";
import css from "./index.css?raw";

describe("Tailwind theme tokens", () => {
  it("never names a colour after a font size", () => {
    // In @theme, --color-base would make `text-base` (a font size) also set the text colour.
    const theme = css.slice(css.indexOf("@theme {"), css.indexOf("\n}", css.indexOf("@theme {")));
    expect(theme).not.toMatch(/--color-(xs|sm|base|lg|xl|[2-9]xl)\s*:/);
  });
});
