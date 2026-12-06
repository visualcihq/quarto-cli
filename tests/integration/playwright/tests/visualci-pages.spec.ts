import { test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getUrl } from "../src/utils";

// Screenshots every page the Playwright suite rendered, for VisualCI.
// Runs only when VISUALCI_PAGES names a file that lists the rendered HTML
// files (paths relative to tests/docs/playwright), one per line.
const listFile = process.env.VISUALCI_PAGES;
const pages = listFile
  ? readFileSync(listFile, "utf8").split("\n").map((p) => p.trim()).filter(Boolean)
  : [];
const outDir = resolve(__dirname, "..", "..", "..", "..", "visualci-out");

test.describe("VisualCI pages", () => {
  test.skip(!listFile, "VISUALCI_PAGES is not set");
  test.skip(({ browserName }) => browserName !== "chromium", "Chromium only");

  for (const path of pages) {
    test(path, async ({ page }) => {
      await page.goto(getUrl(path), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const isSlides = await page.locator(".reveal .slides").count() > 0;
      await page.screenshot({
        path: resolve(outDir, path.replace(/\.html$/, ".png")),
        fullPage: !isSlides,
        animations: "disabled",
        caret: "hide",
      });
    });
  }
});
