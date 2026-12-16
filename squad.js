/* Ezat Cricket Club - squad page script: mobile menu, scroll reveal, photo viewer */

(function () {
    "use strict";

    /* ---------- Mobile menu ---------- */
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");

    if (header && toggle) {
        toggle.addEventListener("click", function () {
            var open = header.classList.toggle("open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.textContent = open ? "✕" : "☰";
        });
    }

    /* ---------- Scroll reveal ---------- */
    var reveals = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        reveals.forEach(function (el) { observer.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add("visible"); });
    }

    /* ---------- Lightbox: click a poster to enlarge ---------- */
    var photos = document.querySelectorAll(".poster-card img");

    if (photos.length) {
        var box = document.createElement("div");
        box.className = "lightbox";
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-label", "Enlarged poster");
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
