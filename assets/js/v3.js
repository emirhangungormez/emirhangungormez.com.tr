/* Emirhan Güngörmez — site etkileşimleri */
(function () {
    "use strict";
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var NS = "http://www.w3.org/2000/svg";
    var onView = function (el, fn, th) {
        if (!el) return;
        if (!("IntersectionObserver" in window) || reduced) { fn(); return; }
        var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fn(); o.disconnect(); } }, { threshold: th || 0.25 });
        o.observe(el);
    };

    /* Menü ve üst başlık */
    var burger = $(".hd-burger"), mnav = $("#mnav"), hd = $(".hd"), lastY = window.scrollY;
    if (burger && mnav) {
        var setMenu = function (on) {
            mnav.hidden = !on;
            burger.setAttribute("aria-expanded", on ? "true" : "false");
            document.body.style.overflow = on ? "hidden" : "";
        };
        burger.addEventListener("click", function () { setMenu(mnav.hidden); });
        mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    }
    window.addEventListener("scroll", function () {
        var y = window.scrollY;
        if (hd && (!mnav || mnav.hidden)) hd.classList.toggle("away", y > 200 && y > lastY);
        lastY = y;
    }, { passive: true });

    /* Seçili işler: kartlar, oklar, numara hapları */
    var track = $('[data-track="works"]');
    if (track) {
        var cards = $$(".wcard", track), pills = $$('[data-pills="works"] .pill');
        var cur = function () {
            var best = 0, bd = Infinity, x0 = cards[0].offsetLeft;
            cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - x0 - track.scrollLeft); if (d < bd) { bd = d; best = i; } });
            return best;
        };
        var goTo = function (i) {
            i = Math.max(0, Math.min(cards.length - 1, i));
            track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduced ? "auto" : "smooth" });
        };
        var sync = function () {
            var i = cur(), max = track.scrollWidth - track.clientWidth - 2;
            pills.forEach(function (p, k) { p.classList.toggle("on", k === i); });
            $$('[data-for="works"]').forEach(function (b) { b.disabled = b.dataset.dir === "-1" ? track.scrollLeft < 2 : track.scrollLeft > max; });
        };
        pills.forEach(function (p) { p.addEventListener("click", function () { goTo(+p.dataset.i); }); });
        $$('[data-for="works"]').forEach(function (b) { b.addEventListener("click", function () { goTo(cur() + +b.dataset.dir); }); });
        track.addEventListener("scroll", function () { requestAnimationFrame(sync); }, { passive: true });
        window.addEventListener("resize", sync);
        sync();
    }

    /* Yaklaşım: kart üzerine gelince büyür (geçişler CSS'te) */
    var bns = $$(".bn");
    bns.forEach(function (b) {
        var on = function () { if (!b.classList.contains("on")) bns.forEach(function (o) { o.classList.toggle("on", o === b); }); };
        b.addEventListener("mouseenter", on);
        b.addEventListener("focus", on);
        b.addEventListener("click", on);
    });

    /* Süreç: her adımdan çıkan kırmızı çizgiler bir noktada birleşir, tek çizgi gözlemciye uzanır */
    var proc = $(".proc"), fan = $(".fan");
    if (proc && fan) {
        var steps = $$(".steps li", proc), built = false;
        var build = function () {
            while (fan.firstChild) fan.removeChild(fan.firstChild);
            var fr = fan.getBoundingClientRect(), pr = proc.getBoundingClientRect();
            var stacked = steps.length && fr.bottom <= steps[0].getBoundingClientRect().top + 5;
            var W = fr.width, H = Math.max(fr.height, 320);
            fan.setAttribute("viewBox", "0 0 " + W + " " + H);
            var ys = steps.map(function (s) { var r = s.getBoundingClientRect(); return stacked ? null : r.top + 14 - fr.top; });
            if (stacked || ys.some(function (y) { return y === null; })) ys = steps.map(function (_, i) { return 30 + i * ((H - 60) / (steps.length - 1)); });
            var top = Math.min.apply(null, ys), bot = Math.max.apply(null, ys);
            var fx = W * 0.52, fy = (top + bot) / 2, end = W * 0.86;
            var N = 15, lines = [];
            for (var k = 0; k < N; k++) {
                var y0 = top - 20 + k * ((bot - top + 40) / (N - 1));
                var p = document.createElementNS(NS, "path");
                p.setAttribute("d", "M0 " + y0 + " C " + (fx * 0.45) + " " + y0 + ", " + (fx * 0.72) + " " + (fy + (y0 - fy) * 0.12) + ", " + fx + " " + fy);
                p.setAttribute("pathLength", "1");
                p.setAttribute("class", "fl drawn");
                p.style.animationDelay = (k * 0.04) + "s";
                fan.appendChild(p);
                lines.push({ el: p, y: y0 });
            }
            var trunk = document.createElementNS(NS, "path");
            trunk.setAttribute("d", "M" + fx + " " + fy + " L " + (end + 40) + " " + fy);
            trunk.setAttribute("pathLength", "1");
            trunk.setAttribute("class", "fl drawn trunk");
            fan.appendChild(trunk);
            // Dürbünle ufka bakan figür ve uzun gölgesi
            var g = document.createElementNS(NS, "g");
            g.setAttribute("class", "fig");
            g.setAttribute("transform", "translate(" + end + " " + (fy - 62) + ")");
            g.innerHTML = '<path class="fig-shadow" d="M-6 62 L 78 66 L 80 64 L -4 60 Z"/>' +
                '<circle cx="0" cy="7" r="6.5"/>' +
                '<path d="M-7 15 h14 l3 24 h-5 l-1 23 h-4 l-1-15 -1 15 h-4 l-1-23 h-5 z"/>' +
                '<path d="M3 18 l17-7 2 4 -17 8 z"/><path d="M19 8 l7-3 2 6 -7 3 z"/>';
            fan.appendChild(g);
            var pick = function (i) {
                steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
                var y = ys[i];
                lines.forEach(function (l) { var near = Math.abs(l.y - y) < (bot - top) / (steps.length * 1.1); l.el.classList.toggle("hot", near); l.el.classList.toggle("dim", !near); });
            };
            steps.forEach(function (s, i) { s.onmouseenter = function () { pick(i); }; s.onclick = function () { pick(i); }; });
            proc.onmouseleave = function () { steps.forEach(function (s) { s.classList.remove("on"); }); lines.forEach(function (l) { l.el.classList.remove("hot", "dim"); }); };
            if (built) fan.classList.add("go");
        };
        build();
        onView(fan, function () { built = true; fan.classList.add("go"); }, 0.3);
        var rt;
        window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 150); });
        if (document.fonts) document.fonts.ready.then(build);
    }

    /* Karakter: noktalar yerine oturur, büyük noktaları bulanık mavi bir yol birleştirir */
    var traits = $(".traits");
    if (traits) {
        var rows = $$(".tr-row", traits), path = $(".tr-path path", traits), svgEl = $(".tr-path", traits);
        rows.forEach(function (r, ri) {
            var tr = $(".track", r), vals = r.dataset.dots.split(",").map(Number), me = +r.dataset.me;
            vals.forEach(function (v, k) {
                var d = document.createElement("span");
                d.className = "dot" + (k === me ? " me" : "") + (ri === 1 && k === me ? " hot" : "");
                d.style.left = (v * 100) + "%";
                d.style.transitionDelay = (ri * 0.12 + k * 0.06) + "s";
                tr.appendChild(d);
            });
        });
        var drawPath = function () {
            var box = traits.getBoundingClientRect(), pts = [];
            svgEl.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
            $$(".dot.me", traits).forEach(function (d) {
                var tr = d.parentNode.getBoundingClientRect();
                pts.push([tr.left + tr.width * parseFloat(d.style.left) / 100 - box.left, tr.top + tr.height / 2 - box.top]);
            });
            if (pts.length < 2) return;
            var s = "M" + pts[0][0] + " " + pts[0][1];
            for (var i = 1; i < pts.length; i++) {
                var a = pts[i - 1], b = pts[i], my = (a[1] + b[1]) / 2;
                s += " C " + a[0] + " " + my + ", " + b[0] + " " + my + ", " + b[0] + " " + b[1];
            }
            path.setAttribute("d", s);
        };
        drawPath();
        window.addEventListener("resize", drawPath);
        if (document.fonts) document.fonts.ready.then(drawPath);
        onView(traits, function () { traits.classList.add("go"); }, 0.35);
    }

    /* Yazılar: ortadaki sayfa önde, diğerleri arkada üst üste dizilir */
    var stack = $('[data-track="books"]');
    if (stack) {
        var bks = $$(".bk", stack), idx = 0, openBtn = $("[data-open]");
        var layout = function () {
            var narrow = window.innerWidth < 720;
            bks.forEach(function (b, i) {
                var o = i - idx, ao = Math.abs(o), s = Math.sign(o);
                var tx = o * (narrow ? 7 : 10) + s * (narrow ? 2 : 4);
                b.style.transform = "translate(-50%, -50%) translateX(" + tx + "%) translateZ(" + (-ao * 90) + "px) rotateY(" + (-s * Math.min(ao, 2) * 9) + "deg) scale(" + (1 - ao * 0.05) + ")";
                b.style.zIndex = String(20 - ao);
                b.style.opacity = ao > 3 ? "0" : "1";
                b.style.filter = ao ? "brightness(" + (1 - ao * 0.12) + ")" : "none";
                b.classList.toggle("on", o === 0);
                var a = $(".spread", b);
                a.setAttribute("tabindex", o === 0 ? "0" : "-1");
                b.setAttribute("aria-hidden", o === 0 ? "false" : "true");
            });
            if (openBtn) openBtn.setAttribute("href", $(".spread", bks[idx]).getAttribute("href"));
            $$('[data-for="books"]').forEach(function (btn) { btn.disabled = btn.dataset.dir === "-1" ? idx === 0 : idx === bks.length - 1; });
        };
        var move = function (d) { idx = Math.max(0, Math.min(bks.length - 1, idx + d)); layout(); };
        $$('[data-for="books"]').forEach(function (b) { b.addEventListener("click", function () { move(+b.dataset.dir); }); });
        stack.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); });
        var sx = null;
        stack.addEventListener("pointerdown", function (e) { sx = e.clientX; });
        stack.addEventListener("pointerup", function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 40) move(e.clientX < sx ? 1 : -1); sx = null; });
        bks.forEach(function (b, i) { b.addEventListener("click", function (e) { if (i !== idx) { e.preventDefault(); idx = i; layout(); } }); });
        window.addEventListener("resize", layout);
        layout();
    }

    /* Yolculuk: satırlar sırayla belirir, kırık çizgi çizilir */
    var jl = $(".jl");
    if (jl) {
        $$("li:not(.gap)", jl).forEach(function (li, k) { li.style.setProperty("--k", k); });
        onView(jl, function () { jl.classList.add("go"); }, 0.15);
    }

    /* Videolar: kanaldaki en son videolarla güncelle; ulaşılamazsa sayfadaki sabit liste kalır */
    var vids = $(".vids");
    if (vids && window.fetch) {
        fetch("/api/videos").then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
            if (!list || !list.length) return;
            var tpl = $(".vid", vids);
            if (!tpl) return;
            vids.innerHTML = "";
            list.forEach(function (v) {
                var a = tpl.cloneNode(true);
                a.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id);
                var img = $("img", a);
                img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(v.id) + "/hqdefault.jpg";
                $("b", a).textContent = v.title;
                $("small", a).textContent = v.date;
                vids.appendChild(a);
            });
        }).catch(function () {});
    }

    /* Özgeçmiş: yazdır düğmesi (tarayıcının yazdırma penceresinden PDF olarak da kaydedilebilir) */
    $$("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });

    /* Kaydırınca belirme */
    var rv = $$(".reveal, .page-body > section, .page-body > .block, .sec > .wrap, .sec-head, .bento, .vids, .cards");
    rv.forEach(function (el) { el.classList.add("reveal"); });
    if ("IntersectionObserver" in window && !reduced) {
        var io = new IntersectionObserver(function (en) {
            en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
        }, { rootMargin: "0px 0px -8% 0px" });
        rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add("is-in"); });
})();

/* Yumuşak kaydırma ve kaydırma çubuğu (yayındaki eski sitenin smooth-scrollbar hissi, damping .07):
   fare tekerleği hedefe süzülerek gider; sağda yalnızca kaydırırken beliren ince bir çubuk.
   Sayfa kendi (yerel) kaydırmasıyla kalır: yapışkan öğeler, kaydırma olayları ve dokunmatik kaydırma bozulmaz. */
(function () {
    var fine = window.matchMedia("(pointer: fine)").matches, reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    var root = document.documentElement, DAMP = 0.07;
    root.classList.add("ss");

    // --- kaydırma çubuğu ---
    var track = document.createElement("div"), thumb = document.createElement("div");
    track.className = "ss-track"; thumb.className = "ss-thumb"; track.setAttribute("aria-hidden", "true");
    track.appendChild(thumb); document.body.appendChild(track);
    var hideT;
    function maxY() { return Math.max(0, root.scrollHeight - window.innerHeight); }
    function paint() {
        var h = window.innerHeight, sh = root.scrollHeight, m = maxY();
        track.style.display = m > 0 ? "" : "none";
        var th = Math.max(20, h * h / sh);
        thumb.style.height = th + "px";
        thumb.style.transform = "translateY(" + (m ? (window.scrollY / m) * (h - th) : 0) + "px)";
    }
    function show() { track.classList.add("show"); clearTimeout(hideT); hideT = setTimeout(function () { if (!drag) track.classList.remove("show"); }, 600); }
    window.addEventListener("scroll", function () { paint(); show(); }, { passive: true });
    window.addEventListener("resize", paint);
    if ("ResizeObserver" in window) new ResizeObserver(paint).observe(document.body);
    paint();

    // --- tekerlekle süzülme ---
    var target = window.scrollY, cur = window.scrollY, raf = 0, ours = false;
    function step() {
        var d = target - cur;
        if (Math.abs(d) < 0.5) { cur = target; raf = 0; }
        else { cur += d * DAMP; raf = requestAnimationFrame(step); }
        ours = true; window.scrollTo({ top: cur, behavior: "instant" });
    }
    function go(y) { target = Math.max(0, Math.min(maxY(), y)); if (!raf) { cur = window.scrollY; raf = requestAnimationFrame(step); } }
    window.addEventListener("scroll", function () {   // klavye, bul, bağlantı gibi dış kaydırmalarda hedefi eşitle
        if (ours) { ours = false; return; }
        if (!raf) target = cur = window.scrollY;
    }, { passive: true });
    function scrollableParent(el, dy) {
        for (; el && el !== document.body && el !== root; el = el.parentElement) {
            var s = getComputedStyle(el);
            if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) {
                if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
            }
        }
        return false;
    }
    if (!reduced) {
        window.addEventListener("wheel", function (e) {
            if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
            if (scrollableParent(e.target, dy)) return;
            if (document.querySelector(".mnav:not([hidden])")) return;
            e.preventDefault();
            if (!raf) target = window.scrollY;
            go(target + dy);
        }, { passive: false });
        // aynı sayfadaki bağlantılar (#isler gibi) de aynı süzülmeyle gitsin
        document.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest('a[href*="#"]');
            if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
            var u = new URL(a.href, location.href);
            if (u.pathname !== location.pathname || !u.hash || u.hash === "#") return;
            var el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
            if (!el) return;
            e.preventDefault();
            history.pushState(null, "", u.hash);
            go(el.getBoundingClientRect().top + window.scrollY - 72);
        });
    }

    // --- çubuğu sürükleme / tıklama ---
    var drag = false, dy0 = 0, sy0 = 0;
    thumb.addEventListener("pointerdown", function (e) {
        drag = true; dy0 = e.clientY; sy0 = window.scrollY; track.classList.add("drag", "show"); thumb.setPointerCapture(e.pointerId); e.preventDefault();
    });
    thumb.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var h = window.innerHeight, th = thumb.offsetHeight, m = maxY();
        var y = sy0 + (e.clientY - dy0) * (m / Math.max(1, h - th));
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        target = cur = Math.max(0, Math.min(m, y)); ours = true; window.scrollTo({ top: cur, behavior: "instant" });
    });
    thumb.addEventListener("pointerup", function () { drag = false; track.classList.remove("drag"); show(); });
    track.addEventListener("pointerdown", function (e) {
        if (e.target !== track) return;
        var h = window.innerHeight, th = thumb.offsetHeight;
        go(((e.clientY - th / 2) / Math.max(1, h - th)) * maxY());
    });
})();
