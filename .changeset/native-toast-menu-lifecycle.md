---
'@throw-if-null/ui': patch
---

The native Toast and DropdownMenu controllers consume the `src/controller-lifecycle/` crosscut
(D-30) like the other controllers do: the mark, the already-enhanced check, the listener group,
the idempotent `destroy()` and the destroyed guard are the crosscut's, and each controller passes
its cleanup through the crosscut's `onDestroy` hook. The codes stay; the two lifecycle messages
become the crosscut's generated wording, which `ui-error.ts` allows in any release. The emitted
native modules change — the two controller modules shrink and `controller-lifecycle.js` joins
their graphs — and no stylesheet rule does.
