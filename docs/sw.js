/* Radio Chat Unlimited M0XOO web app - always loads the newest version; uses the last copy only when offline.
   v4.20: one copy per file (the ?v=... part of the address is ignored), so offline always gets the NEWEST copy -
   before, every ?v= address had its own copy and offline could pick a very old one. Old copies are cleared. */
var C = "rcu-web-2";
function key(u) {
  var x = new URL(u);
  x.search = ""; x.hash = "";
  if (x.pathname.slice(-1) == "/") x.pathname += "index.html";
  return x.href;
}
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k != C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method != "GET" || new URL(r.url).origin != location.origin) return;
  var k = key(r.url);
  e.respondWith(fetch(r, { cache: "no-cache" }).then(function (res) {
    if (res.ok) { var c = res.clone(); caches.open(C).then(function (ca) { ca.put(k, c); }); }
    return res;
  }).catch(function () {
    return caches.open(C).then(function (ca) {
      return ca.match(k).then(function (m) {
        if (m || r.mode != "navigate") return m || Response.error();
        return ca.match(key(self.registration.scope)).then(function (h) { return h || Response.error(); });
      });
    });
  }));
});
