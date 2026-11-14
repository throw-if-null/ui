---
"@throw-if-null/ui": patch
---

Close buttons and other ghost buttons on a title bar take the title bar's text color. The close buttons of `Dialog` and `Sheet` also take its hover and focus colors. Before, they used the page text color, which fails contrast on the retro title bars.
