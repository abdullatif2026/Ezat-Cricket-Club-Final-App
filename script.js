/* Ezat Cricket Club - small helper script used by every page */

(function () {
    "use strict";

    /* ---------- Mobile menu ---------- */
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");

    if (header && toggle) {
        toggle.addEventListener("click", function () {
            var open = header.classList.toggle("open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.textContent = open ? "\u2715" : "\u2630";
        });
    }

    /* ---------- Scroll reveal ---------- */
    var reveals = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        reveals.forEach(function (el) { revealObserver.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add("visible"); });
    }

    /* ---------- Number counters ---------- */
    var counters = document.querySelectorAll("[data-count]");

    function runCounter(el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        var suffix = el.getAttribute("data-suffix") || "";
        var duration = 1600;
        var start = null;

        function step(time) {
            if (!start) start = time;
            var progress = Math.min((time - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    if ("IntersectionObserver" in window) {
        var counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
        counters.forEach(function (el) {
            el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || "");
        });
    }

    /* ---------- Lightbox: click a photo to enlarge ---------- */
    var photos = document.querySelectorAll(".poster-card img, .home-gallery-grid img");

    if (photos.length) {
        var box = document.createElement("div");
        box.className = "lightbox";
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-label", "Enlarged photo");
        box.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><img alt="">';
        document.body.appendChild(box);

        var boxImg = box.querySelector("img");

        function openBox(img) {
            boxImg.src = img.currentSrc || img.src;
            boxImg.alt = img.alt;
            box.classList.add("open");
        }

        function closeBox() {
            box.classList.remove("open");
        }

        photos.forEach(function (img) {
            img.setAttribute("tabindex", "0");
            img.addEventListener("click", function () { openBox(img); });
            img.addEventListener("keydown", function (e) {
                if (e.key === "Enter") openBox(img);
            });
        });

        box.addEventListener("click", closeBox);
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") closeBox();
        });
    }
})();
