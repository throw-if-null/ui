---
"@throw-if-null/yesteryear": patch
---

A Toolbar item with a native `disabled` attribute is now skipped by the roving focus: the arrow keys step over it in both directions and around the wrap, Home and End go to the first and last item without the attribute, and it never holds the tab stop. The source documentation previously promised that such an item stays focusable, which a disabled button cannot be. An item with `aria-disabled="true"` keeps its behavior: it joins the roving focus, can hold the tab stop, and the controller cancels its activation.
