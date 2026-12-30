/* ==========================================================================
   emirhangungormez.com.tr — Felsefe × Yazılım × Kızıl Elma Canlı Takip Motoru
   Tüm sayfadaki klasik yağlıboya eserler (atelier, kizilelma, ufuk) üzerinde
   ince vektör takip kutuları, bağlantı çizgileri ve canlı telemetri.
   Sıfır parlama, sıfır gölge.
   ========================================================================== */
(function () {
    "use strict";
    var frames = Array.prototype.slice.call(document.querySelectorAll("[data-cv]"));
    if (!frames.length) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isTR = (document.documentElement.lang || "tr").toLowerCase().indexOf("tr") === 0;

    var SCENES = {
        atelier: {
            defaultActive: 2,
            nodes: [
                { x: 0.112, y: 0.365, w: 0.118, h: 0.375, score: 0.8412, tr: "EVREN",     en: "COSMOS" },
                { x: 0.332, y: 0.125, w: 0.092, h: 0.275, score: 0.9640, tr: "İNŞA",      en: "PRAXIS" },
                { x: 0.455, y: 0.560, w: 0.172, h: 0.285, score: 1.0000, tr: "ALGORİTMA", en: "ALGORITHM" },
                { x: 0.502, y: 0.110, w: 0.095, h: 0.275, score: 0.9284, tr: "ONTOLOJİ",  en: "ONTOLOGY" },
                { x: 0.628, y: 0.032, w: 0.090, h: 0.275, score: 0.8871, tr: "MİMARİ",    en: "ARCHITECTURE" },
                { x: 0.675, y: 0.585, w: 0.155, h: 0.245, score: 0.7324, tr: "GEOMETRİ",  en: "GEOMETRY" }
            ],
            edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [3, 5]]
        },
        kizilelma: {
            defaultActive: 0,
            nodes: [
                { x: 0.422, y: 0.465, w: 0.105, h: 0.185, score: 1.0000, tr: "KIZIL ELMA", en: "THE IDEAL" },
                { x: 0.648, y: 0.180, w: 0.120, h: 0.240, score: 0.9614, tr: "İRADE",      en: "WILL" },
                { x: 0.775, y: 0.415, w: 0.145, h: 0.235, score: 0.8920, tr: "DİSİPLİN",   en: "DISCIPLINE" },
                { x: 0.605, y: 0.745, w: 0.155, h: 0.185, score: 0.9340, tr: "KARAR",      en: "RESOLVE" }
            ],
            edges: [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3]]
        },
        architect: {
            defaultActive: 1,
            nodes: [
                { x: 0.440, y: 0.555, w: 0.110, h: 0.220, score: 0.9120, tr: "EVREN",   en: "COSMOS" },
                { x: 0.560, y: 0.490, w: 0.115, h: 0.340, score: 1.0000, tr: "MİMARİ",  en: "ARCHITECTURE" },
                { x: 0.680, y: 0.095, w: 0.155, h: 0.310, score: 0.9540, tr: "ZANAAT",  en: "CRAFT" },
                { x: 0.475, y: 0.745, w: 0.285, h: 0.185, score: 0.9280, tr: "PLAN",    en: "BLUEPRINT" }
            ],
            edges: [[0, 1], [1, 2], [1, 3], [0, 3]]
        },
        writer: {
            defaultActive: 0,
            nodes: [
                { x: 0.505, y: 0.470, w: 0.165, h: 0.260, score: 1.0000, tr: "KALEM",   en: "QUILL" },
                { x: 0.655, y: 0.130, w: 0.145, h: 0.280, score: 0.9420, tr: "SÖZ",     en: "THOUGHT" },
                { x: 0.520, y: 0.720, w: 0.250, h: 0.200, score: 0.9180, tr: "HAFIZA",  en: "MANUSCRIPT" }
            ],
            edges: [[0, 1], [0, 2], [1, 2]]
        }
    };

    function mount(frame) {
        var key = frame.getAttribute("data-cv");
        var scene = SCENES[key];
        var cv = frame.querySelector(".atelier-cv");
        if (!scene || !cv) return;
        var ctx = cv.getContext("2d");

        var NODES = scene.nodes;
        var EDGES = scene.edges;
        var W = 0, H = 0, dpr = 1;
        var mx = -1e4, my = -1e4, over = false;
        var activeIdx = scene.defaultActive;
        var hoveredIdx = -1;
        var visible = true;

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (es) {
                visible = es[0].isIntersecting;
            }, { threshold: 0.02 }).observe(frame);
        }

        function nodeCenter(n) {
            return { cx: (n.x + n.w * 0.5) * W, cy: (n.y + n.h * 0.5) * H };
        }

        function formatScore(base, idx, tick) {
            if (base >= 0.9999) return "1.0000";
            var jitter = Math.sin(tick * 0.9 + idx * 2.1) * 0.0014;
            return Math.max(0.5, Math.min(0.9998, base + jitter)).toFixed(4);
        }

        function drawBox(n, idx, isHot, tick) {
            var x = Math.round(n.x * W) + 0.5;
            var y = Math.round(n.y * H) + 0.5;
            var w = Math.round(n.w * W);
            var h = Math.round(n.h * H);

            ctx.fillStyle = isHot ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.03)";
            ctx.fillRect(x, y, w, h);

            ctx.strokeStyle = isHot ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.62)";
            ctx.lineWidth = isHot ? 1.25 : 1;
            ctx.strokeRect(x, y, w, h);

            if (isHot) {
                var c = 7;
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
                ctx.moveTo(x + w - c, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + c);
                ctx.moveTo(x, y + h - c); ctx.lineTo(x, y + h); ctx.lineTo(x + c, y + h);
                ctx.moveTo(x + w - c, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - c);
                ctx.stroke();
            }

            var scoreStr = formatScore(n.score, idx, tick);
            var label = isHot ? ((isTR ? n.tr : n.en) + " · " + scoreStr) : scoreStr;
            var fontSize = W < 640 ? 9.5 : 11.5;
            ctx.font = "400 " + fontSize + "px 'PP Mori', ui-monospace, SFMono-Regular, monospace";
            var tw = ctx.measureText(label).width;
            var padX = 6, padY = 3;
            var bx = x + (w - tw) * 0.5 - padX;
            var by = y + (h - fontSize) * 0.5 - padY;

            ctx.fillStyle = isHot ? "rgba(17,17,17,0.82)" : "rgba(17,17,17,0.52)";
            ctx.fillRect(bx, by, tw + padX * 2, fontSize + padY * 2 + 1);

            ctx.fillStyle = "#ffffff";
            ctx.textBaseline = "top";
            ctx.fillText(label, bx + padX, by + padY + 0.5);
        }

        function draw(now) {
            if (!reduced) requestAnimationFrame(draw);
            if (document.hidden || !visible || W < 2 || H < 2) return;

            var tick = Math.floor(now / 1400);
            ctx.clearRect(0, 0, W, H);

            for (var e = 0; e < EDGES.length; e++) {
                var a = nodeCenter(NODES[EDGES[e][0]]);
                var b = nodeCenter(NODES[EDGES[e][1]]);
                var hotEdge = (EDGES[e][0] === hoveredIdx || EDGES[e][1] === hoveredIdx);
                ctx.strokeStyle = hotEdge ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.34)";
                ctx.lineWidth = hotEdge ? 1.1 : 0.85;
                ctx.beginPath();
                ctx.moveTo(a.cx, a.cy);
                ctx.lineTo(b.cx, b.cy);
                ctx.stroke();
            }

            if (over && hoveredIdx >= 0) {
                var tc = nodeCenter(NODES[hoveredIdx]);
                ctx.strokeStyle = "rgba(255,255,255,0.65)";
                ctx.setLineDash([3, 4]);
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(tc.cx, tc.cy);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            var hotTarget = hoveredIdx >= 0 ? hoveredIdx : activeIdx;
            for (var i = 0; i < NODES.length; i++) {
                drawBox(NODES[i], i, i === hotTarget, tick);
            }
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = frame.offsetWidth;
            H = frame.offsetHeight;
            if (W < 2 || H < 2) return;
            cv.width = Math.round(W * dpr);
            cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw(performance.now());
        }

        frame.addEventListener("pointermove", function (e) {
            var r = frame.getBoundingClientRect();
            mx = e.clientX - r.left;
            my = e.clientY - r.top;
            over = mx >= 0 && mx <= r.width && my >= 0 && my <= r.height;
            if (!over) { hoveredIdx = -1; return; }
            var best = -1, bestD = Infinity;
            for (var i = 0; i < NODES.length; i++) {
                var c = nodeCenter(NODES[i]);
                var d = Math.hypot(mx - c.cx, my - c.cy);
                if (d < bestD) { bestD = d; best = i; }
            }
            if (bestD < Math.max(W, H) * 0.24) {
                hoveredIdx = best;
                activeIdx = best;
            } else {
                hoveredIdx = -1;
            }
        }, { passive: true });

        frame.addEventListener("pointerleave", function () {
            over = false;
            hoveredIdx = -1;
        });

        resize();
        if (!reduced) requestAnimationFrame(draw);
        var rt;
        window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 130); });
    }

    frames.forEach(mount);
})();
