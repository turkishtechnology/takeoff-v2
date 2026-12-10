---
'@takeoff-ui/react-spar': patch
---

Fix `Table` throwing "Missing getServerSnapshot" when rendered on the server
(`renderToString`, SSR frameworks). The table now renders its HTML on the server
and hydrates as before.
