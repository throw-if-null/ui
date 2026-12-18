---
"@throw-if-null/yesteryear": patch
---

A toast added to a manager with `limit: 0` no longer runs a hidden timer: the manager started the new toast's timeout even though the limit held it, so a toast that was never shown removed itself when its timeout elapsed. A held toast's timer now starts only when the toast is shown, as documented; at `limit: 0` a held toast stays live and hidden until it is closed explicitly or the manager is destroyed.
