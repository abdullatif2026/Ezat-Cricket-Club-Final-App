/* Ezat Cricket Club - offline support (service worker)
   Change VERSION whenever you upload new files, so phones refresh their saved copy. */

var VERSION = "ezat-v9";

var CORE_FILES = [
    "./",
    "index.html",
    "scores.html",
    "scorer.html",
    "squad.html",
    "players.html",
    "galaries.html",
    "about.html",
    "home.css",
    "nav.css",
    "scores.css",
    "scorer.css",
    "styl.css",
    "stylee.css",
    "galaries.css",
    "about.css",
    "manifest.webmanifest",
    "icon-192.png",
    "icon-512.png"
];

/* photos and logos are saved too, so every page works fully offline */
var PHOTOS = [
    "2logo.png",
    "EZAT_Cricket_Club_5_Player_Squad_Poster.jpg",
    "Ezat Cricket Club Blue Poster Background-Recovered copy.jpg",
    "a.b memo.jpeg",
    "ab.latif.png",
    "bilal.png",
    "ena memor.jpeg",
    "ena.png",
    "esmat.png",
    "ezat.png",
    "file_00000000c50081f4a97ffb6a19bb9849.png",
    "file_00000000ffa081f4babf4b95e3b1ebb4.png",
    "hikmat.png",
    "kalim.png",
    "logo.jpg.jpg",
    "m.png",
    "madani mem.jpeg",
    "members.png",
    "tulha.png",
    "zain memo.jpeg",
    "zain.png"
];


/* Make a clean copy of a response (some hosts redirect page.html to /page,
   and a redirected copy cannot be used offline) */
function clean(response) {
    if (!response || !response.ok) { return Promise.resolve(null); }
    if (!response.redirected) { return Promise.resolve(response); }
    return response.blob().then(function (blob) {
        return new Response(blob, { status: 200, statusText: "OK", headers: response.headers });
    });
}

function absolute(file) { return new URL(file, self.registration.scope).href; }

self.addEventListener("install", function (event) {
    event.waitUntil(
        caches.open(VERSION).then(function (cache) {
            /* one by one, so one missing file does not stop the rest */
            return Promise.all(CORE_FILES.concat(PHOTOS).map(function (file) {
                var url = absolute(file);
                return fetch(url, { cache: "reload" }).then(clean).then(function (copy) {
                    if (copy) { return cache.put(url, copy); }
                }).catch(function () {});
            }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys().then(function (names) {
            return Promise.all(names.filter(function (n) { return n !== VERSION; })
                .map(function (n) { return caches.delete(n); }));
        }).then(function () { return self.clients.claim(); })
    );
});

/* Find a saved page, also when the address has no .html */
function findPage(request) {
    var url = new URL(request.url);
    var path = url.pathname;
    var tries = [request.url];
    var plain = url.origin + path;
    tries.push(plain);
    if (path.slice(-1) === "/") { tries.push(url.origin + path + "index.html"); }
    else if (path.indexOf(".") < 0) { tries.push(url.origin + path + ".html"); }
    return caches.open(VERSION).then(function (cache) {
        var i = 0;
        function next() {
            if (i >= tries.length) { return cache.match(absolute("index.html")); }
            return cache.match(tries[i++], { ignoreSearch: true }).then(function (hit) { return hit || next(); });
        }
        return next();
    });
}

self.addEventListener("fetch", function (event) {
    var request = event.request;
    if (request.method !== "GET") { return; }

    var url = new URL(request.url);
    if (url.origin !== self.location.origin) { return; }

    /* Pages: try the internet first (so updates show), fall back to the saved copy */
    if (request.mode === "navigate") {
        event.respondWith(
            new Promise(function (resolve, reject) {
                var done = false;
                var timer = setTimeout(function () {
                    if (!done) { done = true; findPage(request).then(function (hit) { hit ? resolve(hit) : reject(); }); }
                }, 5000);
                fetch(request).then(function (response) {
                    if (done) { return; }
                    done = true; clearTimeout(timer);
                    if (response && response.ok && !response.redirected) {
                        var copy = response.clone();
                        caches.open(VERSION).then(function (cache) { cache.put(request.url, copy); });
                    }
                    resolve(response);
                }).catch(function () {
                    if (done) { return; }
                    done = true; clearTimeout(timer);
                    findPage(request).then(function (hit) { hit ? resolve(hit) : reject(); });
                });
            })
        );
        return;
    }

    /* Images, CSS and the rest: show the saved copy fast, refresh it in the background */
    event.respondWith(
        caches.match(request, { ignoreSearch: true }).then(function (hit) {
            var refresh = fetch(request).then(function (response) {
                if (response && response.status === 200) {
                    var copy = response.clone();
                    caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
                }
                return response;
            }).catch(function () { return hit; });
            return hit || refresh;
        })
    );
});
