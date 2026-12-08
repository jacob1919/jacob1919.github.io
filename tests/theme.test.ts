import { describe, expect, it } from "vitest";
import {
  DEFAULT_CATEGORIES,
  resolveCategories,
  resolveThemeArtifacts,
} from "../shared/theme";

describe("Extensible Theme, Font & Category System", () => {
  it("resolves default phosphor theme and maple-mono fonts", () => {
    const result = resolveThemeArtifacts({
      title: "RETRO // LOG",
      author: "Jacob",
    });

    expect(result.colorScheme).toBe("dark");
    expect(result.themeColor).toBe("#0b0f0d");
    expect(result.stylesheets).toEqual([]);
    expect(result.css).toContain("--font-body:");
    expect(result.css).toContain("Maple Mono");
    expect(result.css).toContain("--reading-width: 72ch;");
  });

  it("supports switching theme presets, custom colors, and external/local fonts", () => {
    const result = resolveThemeArtifacts(
      {
        title: "My Log",
        author: "Jacob",
        theme: {
          preset: "paper",
          readingWidth: "68ch",
          fontSize: "17px",
          colors: {
            accentPrimary: "#1d4ed8",
          },
          fonts: {
            preset: "hack-wenkai",
            body: '"LXGW WenKai", serif',
            stylesheets: [
              "/fonts/hack-wenkai/regular/result.css",
              "https://fonts.googleapis.com/css2?family=Newsreader&display=swap",
            ],
            faces: [
              {
                family: "LXGW WenKai",
                src: "/fonts/LXGWWenKai.woff2",
                weight: "400",
              },
            ],
          },
        },
      },
      "/RetroBlog/"
    );

    expect(result.colorScheme).toBe("light");
    expect(result.themeColor).toBe("#f6f5f0");
    expect(result.stylesheets).toEqual([
      "/RetroBlog/fonts/hack-wenkai/regular/result.css",
      "https://fonts.googleapis.com/css2?family=Newsreader&display=swap",
    ]);
    expect(result.css).toContain("@font-face");
    expect(result.css).toContain('url("/RetroBlog/fonts/LXGWWenKai.woff2")');
    expect(result.css).toContain('format("woff2")');
    expect(result.css).toContain('--font-body: "LXGW WenKai", serif;');
    expect(result.css).toContain("--retro-green: #1d4ed8;");
    expect(result.css).toContain("--reading-width: 68ch;");
    expect(result.css).toContain("--reading-font-size: 17px;");
  });

  it("uses default categories when omitted and custom categories when configured", () => {
    expect(
      resolveCategories({ title: "Test", author: "Jacob" })
    ).toEqual(DEFAULT_CATEGORIES);

    const custom = resolveCategories({
      title: "Test",
      author: "Jacob",
      categories: [
        { id: "books", title: "阅读", icon: "book", accent: "green" },
        { id: "podcasts", title: "播客", icon: "headphones", accent: "amber" },
      ],
    });
    expect(custom).toHaveLength(2);
    expect(custom[1].id).toBe("podcasts");
  });
});
