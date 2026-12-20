/* v4 — üst bölüm: karelerden oluşan Arapça zikirler.
   Yalnızca açılış bölümünde. Her zikir, ızgaranın küçük karelerinden
   oluşan bir kelime şekline dönüşür ve yukarıdan aşağı, hafifçe salınarak akar. Alttan çıkan kelimenin yerine
   yukarıdan yenisi girer. Açılışta kareler dağınık yerlerden toplanır, imleç kareleri iter,
   ara sıra bir kare yeşil parlar. Bölüm ekrandan çıkınca çizim durur. */
(function () {
    "use strict";
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cv = document.querySelector(".v4-field");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, T, cols, rows;

    // Harekesiz yazım: hareke işaretleri kare boyutunda okunmayı bozar
    var DHIKR = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله", "بسم الله",
                 "ما شاء الله", "توكلت على الله", "يا حي يا قيوم", "حسبنا الله", "سبحان الله العظيم", "لا حول ولا قوة إلا بالله"];
    var FONT = "'Noto Naskh Arabic', 'Amiri', 'Traditional Arabic', 'Segoe UI', Tahoma, serif";
    var words = [], wordIndex = 0, mouse = { x: -9999, y: -9999 };
    var off = document.createElement("canvas"), octx = off.getContext("2d", { willReadFrequently: true });

    // Bir zikri kare listesine çevir (her piksel = bir ızgara karesi)
    function shape(text, hTiles) {
        octx.font = "bold " + hTiles + "px " + FONT;
        var w = Math.ceil(octx.measureText(text).width) + 4, h = Math.ceil(hTiles * 1.7);
        off.width = w; off.height = h;
        octx.font = "bold " + hTiles + "px " + FONT;
        octx.direction = "rtl"; octx.textAlign = "right"; octx.textBaseline = "middle";
        octx.fillStyle = "#000";
        octx.fillText(text, w - 2, h * 0.55);
        var d = octx.getImageData(0, 0, w, h).data, tiles = [];
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 110) tiles.push({ x: x, y: y, ph: Math.random() * 6.28, flash: 0, sx: 0, sy: 0 });
        }
        return { tiles: tiles, w: w, h: h };
    }

    function make(atTop) {
        var depth = Math.random();                          // 0 yakın, 1 uzak
        var hTiles = Math.round((W < 700 ? 6 : 6) + depth * 4);
        var s = shape(DHIKR[wordIndex++ % DHIKR.length], hTiles);
        if (!s.tiles.length) return null;
        var wd = {
            s: s, depth: depth,
            gx: Math.random() * Math.max(1, cols - s.w),
            gy: atTop ? -s.h - Math.random() * rows * 0.5 : Math.random() * Math.max(1, rows - s.h),
            sway: Math.random() * 6.28, swayAmp: 0.15 + Math.random() * 0.35,
            v: (1.4 + (1 - depth) * 2.2) * (0.8 + Math.random() * 0.4),   // kare/sn, aşağı doğru
            alpha: 0.42 - depth * 0.22, born: atTop ? performance.now() - 1400 : performance.now()
        };
        if (!atTop) wd.s.tiles.forEach(function (t) { t.sx = (Math.random() - 0.5) * cols * 0.8; t.sy = (Math.random() - 0.5) * rows * 0.8; });
        return wd;
    }

    function resize() {
        W = cv.clientWidth; H = cv.clientHeight;
        T = W < 700 ? 5 : 6;
        cols = Math.ceil(W / T); rows = Math.ceil(H / T);
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function populate() {
        words = [];
        var n = W < 700 ? 10 : 20;
        for (var i = 0; i < n; i++) { var w = make(false); if (w) words.push(w); }
    }
    resize();
    populate();
    window.addEventListener("resize", function () { resize(); populate(); });
    if (document.fonts) document.fonts.ready.then(populate);
    cv.parentNode.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    cv.parentNode.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });

    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function draw(now, dt) {
        ctx.clearRect(0, 0, W, H);

        words.sort(function (a, b) { return b.depth - a.depth; });
        for (var i = 0; i < words.length; i++) {
            var wd = words[i];
            if (!reduced) {
                wd.gy += wd.v * dt / 1000;
                wd.gx += Math.sin(now / 2200 + wd.sway) * wd.swayAmp * dt / 1000;
                if (wd.gy > rows + 2) { var nw = make(true); if (nw) words[i] = wd = nw; }   // alttan çıktı: yukarıdan yenisi
            }
            var asm = reduced ? 1 : ease(Math.min(1, (now - wd.born) / 1400));
            for (var k = 0; k < wd.s.tiles.length; k++) {
                var t = wd.s.tiles[k];
                var px = Math.round(wd.gx + t.x + t.sx * (1 - asm)) * T, py = Math.round(wd.gy + t.y + t.sy * (1 - asm)) * T;
                if (px < -T || px > W || py < -T || py > H) continue;
                var dx = px - mouse.x, dy = py - mouse.y, d2 = dx * dx + dy * dy;   // imleç kareleri iter
                if (d2 < 6400) { var f = (1 - Math.sqrt(d2) / 80) * 4, dd = Math.sqrt(d2) || 1; px += Math.round(dx / dd * f) * T; py += Math.round(dy / dd * f) * T; }
                if (!reduced && Math.random() < 0.0002) t.flash = 1;
                var a = wd.alpha * (0.75 + 0.25 * Math.sin(now / 700 + t.ph)) * (0.4 + 0.6 * asm);
                if (t.flash > 0) { ctx.fillStyle = "rgba(19, 196, 90," + Math.min(1, 0.35 + t.flash) + ")"; t.flash -= dt / 900; }
                else ctx.fillStyle = "rgba(11, 120, 58," + a + ")";
                ctx.fillRect(px + 0.5, py + 0.5, T - 1, T - 1);
            }
        }
    }

    var last = 0, running = false;
    function loop(now) {
        if (!running) return;
        requestAnimationFrame(loop);
        var dt = last ? Math.min(100, now - last) : 16;
        last = now;
        draw(now, dt);
    }
    function play() { if (!running) { running = true; last = 0; requestAnimationFrame(loop); } }
    if (reduced) { draw(0, 0); window.addEventListener("resize", function () { draw(0, 0); }); return; }
    play();
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) play(); else running = false; }).observe(cv);
})();

/* ===== Seçili işler: üzerine gelinen projenin görseli karelerle, çapraz bir dalga halinde değişir ===== */
(function () {
    "use strict";
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cv = document.querySelector(".v4w-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d"), links = Array.prototype.slice.call(document.querySelectorAll(".v4w-list a"));
    var meta = document.querySelector(".v4w-meta"), desc = document.querySelector(".v4w-desc");
    var next = document.createElement("canvas"), nctx = next.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, T = 18, cache = {}, cur = -1, anim = null;

    function size() {
        W = cv.clientWidth; H = cv.clientHeight;
        cv.width = next.width = Math.round(W * dpr); cv.height = next.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        T = W < 500 ? 12 : 18;
    }
    function load(src, cb) {
        if (cache[src]) { if (cache[src].complete) cb(cache[src]); else cache[src].addEventListener("load", function () { cb(cache[src]); }); return; }
        var img = new Image();
        img.onload = function () { cb(img); };
        img.src = src;
        cache[src] = img;
    }
    // görseli tuvali dolduracak şekilde (cover) çiz
    function cover(c, img) {
        c.fillStyle = "#ecece7"; c.fillRect(0, 0, W, H);
        var s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
        c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    }
    function dissolve() {
        var cols = Math.ceil(W / T), rows = Math.ceil(H / T), tiles = [], t0 = performance.now(), dur = reduced ? 0 : 520;
        for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) tiles.push({ x: x, y: y, at: ((x + y) / (cols + rows)) * dur + Math.random() * 160, done: false });
        if (anim) cancelAnimationFrame(anim);
        (function step(now) {
            var el = now - t0, left = 0;
            for (var i = 0; i < tiles.length; i++) {
                var tl = tiles[i];
                if (tl.done) continue;
                var px = tl.x * T, py = tl.y * T;
                if (el >= tl.at + 110) {        // yeni görselin parçası
                    ctx.drawImage(next, px * dpr, py * dpr, T * dpr, T * dpr, px, py, T, T);
                    tl.done = true;
                } else if (el >= tl.at) {       // kısa bir yeşil parıltı
                    ctx.fillStyle = "rgba(19, 196, 90, .85)";
                    ctx.fillRect(px, py, T, T);
                    left++;
                } else left++;
            }
            if (left) anim = requestAnimationFrame(step); else anim = null;
        })(t0);
    }
    function select(i) {
        if (i === cur) return;
        cur = i;
        var a = links[i];
        links.forEach(function (l, k) { l.classList.toggle("on", k === i); });
        meta.textContent = a.dataset.meta;
        desc.textContent = a.dataset.desc;
        load(a.dataset.img, function (img) { if (cur !== i) return; cover(nctx, img); dissolve(); });
    }
    size();
    links.forEach(function (a, i) {
        a.addEventListener("mouseenter", function () { select(i); });
        a.addEventListener("focus", function () { select(i); });
    });
    window.addEventListener("resize", function () { size(); var c = cur; cur = -1; select(c < 0 ? 0 : c); });
    select(0);
})();

/* ===== Yaklaşım: dikey çizgiler çizilir, sütunlardaki metin kelime kelime belirir ===== */
(function () {
    "use strict";
    var box = document.querySelector(".v4a-cols");
    if (!box) return;
    var cols = box.querySelectorAll(".v4a-col");
    cols.forEach(function (col, ci) {
        var k = 0;
        col.querySelectorAll("h3, .q, .d").forEach(function (el) {
            var words = el.textContent.split(" ");
            el.textContent = "";
            words.forEach(function (w, i) {
                var s = document.createElement("span");
                s.className = "w";
                s.textContent = w;
                s.style.transitionDelay = (ci * 0.22 + k++ * 0.035) + "s";
                el.appendChild(s);
                if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
            });
        });
    });
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { box.classList.add("go"); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { box.classList.add("go"); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(box);
})();

/* ===== Nasıl çalışıyorum: aynı anda bir satır açık; açıklama kelime kelime, etiketler sırayla belirir ===== */
(function () {
    "use strict";
    var items = Array.prototype.slice.call(document.querySelectorAll(".v4p-item"));
    if (!items.length) return;
    items.forEach(function (it) {
        // açıklamayı kelimelere böl, etiketlere sıralı gecikme ver
        var d = it.querySelector(".d"), words = d.textContent.split(" ");
        d.textContent = "";
        words.forEach(function (w, i) {
            var s = document.createElement("span");
            s.className = "w"; s.textContent = w;
            s.dataset.delay = (0.12 + i * 0.018).toFixed(3);
            d.appendChild(s);
            if (i < words.length - 1) d.appendChild(document.createTextNode(" "));
        });
        Array.prototype.forEach.call(it.querySelectorAll(".v4p-tags li"), function (li, i) {
            li.dataset.delay = (0.35 + words.length * 0.018 * 0.5 + i * 0.07).toFixed(3);
        });
    });
    function apply(it, open) {
        it.classList.toggle("open", open);
        it.querySelector(".v4p-row").setAttribute("aria-expanded", open ? "true" : "false");
        // açılırken gecikmeli, kapanırken hemen
        Array.prototype.forEach.call(it.querySelectorAll("[data-delay]"), function (el) { el.style.transitionDelay = open ? el.dataset.delay + "s" : "0s"; });
    }
    items.forEach(function (it, i) {
        apply(it, it.classList.contains("open"));
        it.querySelector(".v4p-row").addEventListener("click", function () {
            var willOpen = !it.classList.contains("open");
            items.forEach(function (o) { if (o !== it) apply(o, false); });
            apply(it, willOpen);
        });
    });
})();

/* Yazılar: kapanan kitabın kapağında başlık görünsün */
(function () {
    "use strict";
    Array.prototype.forEach.call(document.querySelectorAll(".v4 .bk"), function (b) {
        var t = b.querySelector(".pg-title"), r = b.querySelector(".pg.r");
        if (t && r) r.setAttribute("data-t", t.textContent);
    });
})();

/* Yazılar: kitap değişimi sırayla — öndeki kitabın sağ sayfası kapanır, dizi kayar, yeni kitap açılır.
   v3.js "on" sınıfını hemen değiştirir; burada "open" sınıfı ve "turning" (kaymayı geciktirir) zamanlanır. */
(function () {
    "use strict";
    var stack = document.querySelector('.v4 [data-track="books"]');
    if (!stack) return;
    var bks = Array.prototype.slice.call(stack.querySelectorAll(".bk"));
    var wide = window.matchMedia("(min-width: 641px)");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var CLOSE = 320, SLIDE = 470, timer = null, ztimer = null, zHeld = null;
    var cur = stack.querySelector(".bk.on");
    if (cur) cur.classList.add("open");
    function change() {
        var on = stack.querySelector(".bk.on");
        if (!on || on === cur) return;
        var prev = cur;
        cur = on;
        clearTimeout(timer); clearTimeout(ztimer);
        if (zHeld) { zHeld.el.style.zIndex = zHeld.z; zHeld = null; }
        bks.forEach(function (b) { b.classList.remove("open"); });
        if (!wide.matches || reduced) { on.classList.add("open"); return; }
        stack.classList.add("turning");               // önce kapanış; kayma CLOSE kadar bekler
        if (prev) {                                   // kapanan kitap kapanış bitene dek en önde kalsın
            zHeld = { el: prev, z: prev.style.zIndex };
            prev.style.zIndex = "40";
            ztimer = setTimeout(function () { if (zHeld) { zHeld.el.style.zIndex = zHeld.z; zHeld = null; } }, CLOSE);
        }
        timer = setTimeout(function () {
            stack.classList.remove("turning");
            on.classList.add("open");                 // kayma bittikten sonra aç
        }, CLOSE + SLIDE);
    }
    var mo = new MutationObserver(change);
    bks.forEach(function (b) { mo.observe(b, { attributes: true, attributeFilter: ["class"] }); });
})();

/* Düşünce haritası: giriş animasyonundan sonra noktaların sıralı gecikmesini kaldır (üzerine gelme anında tepki versin) */
(function () {
    "use strict";
    var traits = document.querySelector(".v4 .traits");
    if (!traits) return;
    var mo = new MutationObserver(function () {
        if (!traits.classList.contains("go")) return;
        mo.disconnect();
        setTimeout(function () {
            Array.prototype.forEach.call(traits.querySelectorAll(".dot"), function (d) { d.style.transitionDelay = "0s"; });
        }, 1800);
    });
    mo.observe(traits, { attributes: true, attributeFilter: ["class"] });
})();

/* Nasıl çalışıyorum: çizgilerin vardığı yerde insan figürü yerine bir ürün — kendi kendine yazılan bir kod penceresi.
   v3.js çizimi her yenilediğinde (.fig yeniden oluşur) pencere tekrar yerleştirilir. Taban çizgisi yerel y=62. */
(function () {
    "use strict";
    var fan = document.querySelector(".v4 .fan");
    if (!fan) return;
    var NS = "http://www.w3.org/2000/svg";
    var X0 = 0, Y0 = 30, W = 92, H = 64;
    var WIN = '<rect class="win" x="' + X0 + '" y="' + Y0 + '" width="' + W + '" height="' + H + '" rx="9"/>' +
        '<path class="bar" d="M' + X0 + ' ' + (Y0 + 12) + ' H' + (X0 + W) + '"/>' +
        '<circle class="dot" cx="9" cy="' + (Y0 + 6) + '" r="1.9"/><circle class="dot" cx="15.5" cy="' + (Y0 + 6) + '" r="1.9"/><circle class="dot" cx="22" cy="' + (Y0 + 6) + '" r="1.9"/>' +
        '<text class="tag" x="' + (X0 + W - 8) + '" y="' + (Y0 + 8.6) + '" text-anchor="end">&lt;/&gt;</text>' +
        '<g class="code"></g><rect class="caret" width="1.6" height="5.4" rx=".8"/>';
    // satırlar: [girinti, [[genişlik, tür], ...]]  tür: "" gri, "r" kırmızı, "k" koyu
    var LINES = [[0, [[9, "r"], [22, ""]]], [7, [[13, "k"], [8, "r"], [16, ""]]], [7, [[24, ""], [9, "r"]]], [14, [[18, ""], [7, "k"]]], [7, [[12, "r"], [14, ""]]], [0, [[6, "r"]]]];
    var total = 0;
    LINES.forEach(function (l) { l[1].forEach(function (tk) { total += tk[0]; }); });
    var prog = 0, hold = 0;
    function patch() {
        var g = fan.querySelector(".fig");
        if (!g || g.getAttribute("data-v4")) return;
        g.setAttribute("data-v4", "1");
        // ekran genişliğine göre büyüt: çizimin sağında kalan alana sığsın
        var vb = (fan.getAttribute("viewBox") || "0 0 700 400").split(" "), Wv = +vb[2] || 700;
        var sc = Math.max(0.8, Math.min(1.6, (Wv * 0.14 + 24 - 6) / W));
        // dar ekranda pencere taşmasın: sağ kenara sığacak kadar sola kaydır
        var x = Math.min(-24, Wv * 0.14 - 2 - W * sc);
        g.innerHTML = '<g transform="translate(' + x.toFixed(1) + ' 62) scale(' + sc.toFixed(3) + ') translate(0 -62)">' + WIN + '</g>';
        draw();
    }
    function draw() {
        var g = fan.querySelector(".fig"), code = g && g.querySelector(".code"), caret = g && g.querySelector(".caret");
        if (!code) return;
        while (code.firstChild) code.removeChild(code.firstChild);
        var left = prog, cx = X0 + 9, cy = Y0 + 19;
        for (var i = 0; i < LINES.length && left > 0; i++) {
            var x = X0 + 9 + LINES[i][0], y = Y0 + 19 + i * 7.4;
            for (var k = 0; k < LINES[i][1].length && left > 0; k++) {
                var tk = LINES[i][1][k], w = Math.min(tk[0], left);
                var r = document.createElementNS(NS, "rect");
                r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", 3.4); r.setAttribute("rx", 1.7);
                r.setAttribute("class", "tk " + tk[1]);
                code.appendChild(r);
                left -= w; x += w + 2.6; cx = x - 2.6 + 1.6; cy = y;
            }
        }
        caret.setAttribute("x", cx); caret.setAttribute("y", cy - 1);
    }
    var visible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(fan);
    else visible = true;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) prog = total;
    setInterval(function () {
        if (!visible || reduced) return;
        if (prog >= total) { if (++hold > 30) { prog = 0; hold = 0; } }
        else prog = Math.min(total, prog + 2.2);
        draw();
    }, 60);
    patch();
    new MutationObserver(patch).observe(fan, { childList: true });
})();

/* ===== Nasıl çalışıyorum: çizimin kutusu değişince (yazı tipi yüklenmesi, yerleşim kayması) çizimi yeniden kur.
   v3.js çizimi o anki boyuta göre bir kez kurar; boyut sonradan değişirse çizim küçülüp köşede kalıyordu. ===== */
(function () {
    var fan = document.querySelector(".fan");
    if (!fan || !("ResizeObserver" in window)) return;
    var t;
    new ResizeObserver(function () {
        var r = fan.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var vb = (fan.getAttribute("viewBox") || "").split(" ");
        if (Math.abs(+vb[2] - r.width) < 2 && Math.abs(+vb[3] - Math.max(r.height, 320)) < 2) return;
        clearTimeout(t);
        t = setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 120);
    }).observe(fan);
    window.addEventListener("load", function () { window.dispatchEvent(new Event("resize")); });
})();

/* ===== Seçili işler: görsel ekrana girince beyaz kareler çapraz bir dalgayla, kısa bir yeşil parıltıyla çözülür;
   üzerine gelince seyrek yeşil kareler görselin üstünden geçer. Açılışın (zikirler) kare dilinin ölçülü bir yankısı. ===== */
(function () {
    var cards = document.querySelectorAll(".wk");
    if (!cards.length) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var CELL = 18, GREEN = "11,154,68";
    function setup(card) {
        var fig = card.querySelector(".wk-img"), cv = card.querySelector(".wk-px");
        var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
        var st = { cols: 0, rows: 0, tiles: [], mode: "", t0: 0, raf: 0, revealed: reduced };
        function size() {
            var r = fig.getBoundingClientRect();
            cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
            st.cols = Math.ceil(r.width / CELL); st.rows = Math.ceil(r.height / CELL);
            st.tiles = [];
            for (var y = 0; y < st.rows; y++) for (var x = 0; x < st.cols; x++) st.tiles.push({ x: x, y: y, r: Math.random() });
            if (!st.revealed) paintCover(); else ctx.clearRect(0, 0, cv.width, cv.height);
        }
        function paintCover() {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.fillStyle = "#f6f6f3"; ctx.fillRect(0, 0, cv.width, cv.height);
        }
        function frame(now) {
            var el = now - st.t0, span = st.cols + st.rows, alive = false;
            ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            st.tiles.forEach(function (t) {
                var d = (t.x + t.y) / span;
                if (st.mode === "reveal") {
                    var at = d * 900 + t.r * 260, k = el - at;
                    if (k < 0) { ctx.fillStyle = "#f6f6f3"; ctx.fillRect(t.x * CELL, t.y * CELL, CELL, CELL); alive = true; }
                    else if (k < 220) { ctx.fillStyle = "rgba(" + GREEN + "," + (0.55 * (1 - k / 220)).toFixed(3) + ")"; ctx.fillRect(t.x * CELL + 1, t.y * CELL + 1, CELL - 2, CELL - 2); alive = true; }
                } else if (st.mode === "hover" && t.r < 0.16) {
                    var a2 = d * 650 + t.r * 400, k2 = el - a2;
                    if (k2 < 0) alive = true;
                    else if (k2 < 380) { ctx.fillStyle = "rgba(" + GREEN + "," + (0.5 * Math.sin(Math.PI * k2 / 380)).toFixed(3) + ")"; ctx.fillRect(t.x * CELL + 1, t.y * CELL + 1, CELL - 2, CELL - 2); alive = true; }
                }
            });
            if (alive) st.raf = requestAnimationFrame(frame);
            else { st.raf = 0; if (st.mode === "reveal") st.revealed = true; st.mode = ""; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
        }
        function run(mode) {
            if (reduced) return;
            if (st.mode === "reveal" && mode === "hover") return;
            cancelAnimationFrame(st.raf); st.mode = mode; st.t0 = performance.now(); st.raf = requestAnimationFrame(frame);
        }
        size();
        var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (!st.raf) size(); }, 150); });
        card.addEventListener("mouseenter", function () { if (st.revealed && !st.raf) run("hover"); });
        return { reveal: function () { if (!st.revealed && st.mode !== "reveal") run("reveal"); } };
    }
    var list = Array.prototype.map.call(cards, setup);
    if (reduced || !("IntersectionObserver" in window)) { list.forEach(function (c) { c.reveal(); }); return; }
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { list[Array.prototype.indexOf.call(cards, e.target)].reveal(); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    cards.forEach(function (c) { io.observe(c); });
})();

/* ===== Nasıl çalışıyorum: aşamaların üstündeki kareler ekrana girince sırayla yeşile döner, sonda tek hedef ===== */
(function () {
    var box = document.querySelector(".v4z-steps");
    if (!box) return;
    if (!("IntersectionObserver" in window)) { box.classList.add("go"); return; }
    var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { box.classList.add("go"); io.disconnect(); setTimeout(function () { box.classList.add("done"); }, 1700); }
    }, { threshold: 0.3 });
    io.observe(box);
})();

/* ===== Dil seçici: beyaz kapsül etkin dilin altında durur. Tıklayınca diğer dile kayar, kayma bitince sayfa değişir;
   yeni sayfada kapsül zaten yerindedir (ikinci kez kaymaz). ===== */
(function () {
    var groups = document.querySelectorAll(".lang");
    if (!groups.length) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function place(g, a) {
        g.style.setProperty("--x", a.offsetLeft + "px");
        g.style.setProperty("--w", a.offsetWidth + "px");
        g.querySelectorAll("a").forEach(function (o) { o.classList.toggle("is-on", o === a); });
    }
    groups.forEach(function (g) {
        var links = g.querySelectorAll("a"), cur = g.querySelector("a[aria-current]") || links[0];
        function init() {
            if (!cur.offsetWidth) return false;
            g.classList.add("instant");
            place(g, cur);
            void g.offsetWidth;
            g.classList.add("ready");
            requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.remove("instant"); }); });
            return true;
        }
        if (!init()) {   // gizli menüdeki seçici görünür olunca kurulsun
            var mo = new MutationObserver(function () { if (init()) mo.disconnect(); });
            var host = g.closest("[hidden]"); if (host) mo.observe(host, { attributes: true, attributeFilter: ["hidden"] });
        }
        links.forEach(function (a) {
            a.addEventListener("click", function (e) {
                if (a === cur || e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
                e.preventDefault();
                place(g, a);
                setTimeout(function () { location.href = a.href; }, 440);
            });
        });
        if (document.fonts) document.fonts.ready.then(function () { if (cur.offsetWidth) place(g, g.querySelector(".is-on") || cur); });
        window.addEventListener("resize", function () { if (cur.offsetWidth) place(g, cur); });
    });
})();
