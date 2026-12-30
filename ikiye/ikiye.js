/* emirhangungormez.com.tr — Canlı sayfa etkileşimleri (menü, scroll, işler önizleme, YouTube) */
(function () {
    "use strict";
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var burger = document.querySelector(".top-burger");
    var drawer = document.getElementById("mnav");
    if (burger && drawer) {
        burger.addEventListener("click", function () {
            var open = burger.getAttribute("aria-expanded") === "true";
            burger.setAttribute("aria-expanded", String(!open));
            drawer.hidden = open;
            document.body.style.overflow = open ? "" : "hidden";
        });
        drawer.querySelectorAll("a").forEach(function (a) {
            a.addEventListener("click", function () {
                burger.setAttribute("aria-expanded", "false");
                drawer.hidden = true;
                document.body.style.overflow = "";
            });
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && !drawer.hidden) {
                burger.setAttribute("aria-expanded", "false");
                drawer.hidden = true;
                document.body.style.overflow = "";
            }
        });
    }

    (function () {
        var bar = document.querySelector(".top-wrap");
        if (!bar) return;
        var lastY = window.scrollY || 0, tick = false;
        window.addEventListener("scroll", function () {
            if (tick) return;
            tick = true;
            requestAnimationFrame(function () {
                tick = false;
                var y = window.scrollY || 0;
                var open = drawer && !drawer.hidden;
                if (!open) bar.classList.toggle("away", y > 200 && y > lastY);
                lastY = y;
            });
        }, { passive: true });
    })();

    (function () {
        var nodes = document.querySelectorAll(".reveal");
        if (!nodes.length) return;
        if (!("IntersectionObserver" in window) || reduced) {
            nodes.forEach(function (n) { n.classList.add("in"); });
            return;
        }
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add("in");
                io.unobserve(e.target);
            });
        }, { threshold: 0.12 });
        nodes.forEach(function (n) { io.observe(n); });
    })();

    (function () {
        var rows = Array.prototype.slice.call(document.querySelectorAll(".work-row"));
        var frame = document.querySelector(".work-frame");
        var img = document.querySelector("[data-work-img]");
        var numEl = document.querySelector("[data-work-n]");
        var catEl = document.querySelector("[data-work-cat]");
        var titleEl = document.querySelector("[data-work-title]");
        var desc = document.querySelector("[data-work-desc]");
        var year = document.querySelector("[data-work-year]");
        var stackEl = document.querySelector("[data-work-stack]");
        var ctaEl = document.querySelector("[data-work-cta]");
        var detailEl = document.querySelector("[data-work-detail]");
        if (!rows.length || !img) return;
        var active = 0, timer;

        function activate(idx) {
            if (idx === active) return;
            active = idx;
            var r = rows[idx];
            rows.forEach(function (el, i) { el.classList.toggle("on", i === idx); });
            var src = r.getAttribute("data-img");
            var alt = r.getAttribute("data-alt") || "";
            if (src && img.getAttribute("src") !== src) {
                clearTimeout(timer);
                if (frame) frame.classList.add("switching");
                timer = setTimeout(function () {
                    img.src = src;
                    img.alt = alt;
                    if (frame) frame.classList.remove("switching");
                }, 140);
            }
            if (numEl) numEl.textContent = r.getAttribute("data-n") || "";
            if (catEl) catEl.textContent = r.getAttribute("data-cat") || "";
            if (titleEl) titleEl.textContent = r.getAttribute("data-title") || alt;
            if (desc) desc.textContent = r.getAttribute("data-desc") || "";
            if (year) year.textContent = r.getAttribute("data-year") || "";
            if (stackEl) {
                var raw = r.getAttribute("data-stack") || "";
                stackEl.innerHTML = "";
                raw.split("·").forEach(function (item) {
                    var s = item.trim();
                    if (!s) return;
                    var sp = document.createElement("span");
                    sp.textContent = s;
                    stackEl.appendChild(sp);
                });
            }
            if (ctaEl) {
                ctaEl.href = r.getAttribute("href") || "#";
                ctaEl.textContent = r.getAttribute("data-cta") || "İncele ↗";
            }
            if (detailEl) {
                var dHref = r.getAttribute("data-detail") || "";
                var dLabel = r.getAttribute("data-detail-label") || "";
                if (dHref && dLabel) {
                    detailEl.hidden = false;
                    detailEl.href = dHref;
                    detailEl.textContent = dLabel;
                    if (/^https?:\/\//.test(dHref)) {
                        detailEl.target = "_blank";
                        detailEl.rel = "noopener noreferrer";
                    } else {
                        detailEl.removeAttribute("target");
                        detailEl.removeAttribute("rel");
                    }
                } else {
                    detailEl.hidden = true;
                }
            }
        }

        rows.forEach(function (r, idx) {
            r.addEventListener("mouseenter", function () { activate(idx); });
            r.addEventListener("focus", function () { activate(idx); });
        });
    })();

    (function () {
        var grids = document.querySelectorAll("[data-yt-feed]");
        if (!grids.length || !window.fetch || location.hostname === "127.0.0.1" || location.hostname === "localhost") return;
        grids.forEach(function (grid) {
            var ch = grid.getAttribute("data-yt-feed") || "han23";
            fetch("/api/videos?channel=" + encodeURIComponent(ch)).then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
                if (!list || !list.length) return;
                var tpl = grid.querySelector(".vcard");
                if (!tpl) return;
                grid.innerHTML = "";
                list.forEach(function (v) {
                    var a = tpl.cloneNode(true);
                    a.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id);
                    var img = a.querySelector("img");
                    if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(v.id) + "/hqdefault.jpg";
                    var t = a.querySelector(".vtitle");
                    if (t) t.textContent = v.title;
                    var d = a.querySelector(".vdate");
                    if (d) d.textContent = v.date;
                    grid.appendChild(a);
                });
            }).catch(function () {});
        });
    })();
})();
