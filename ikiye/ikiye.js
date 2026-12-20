/* ==========================================================================
   emirhangungormez.com.tr — Üst hero (İkiye + Matrix) & minimalist alt bölümler
   ========================================================================== */
(function () {
    "use strict";
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Mobil menü ---------- */
    var burger = document.querySelector(".top-burger");
    var drawer = document.getElementById("mnav");
    if (burger && drawer) {
        burger.addEventListener("click", function () {
            var open = burger.getAttribute("aria-expanded") === "true";
            burger.setAttribute("aria-expanded", String(!open));
            drawer.hidden = open;
        });
        drawer.querySelectorAll("a").forEach(function (a) {
            a.addEventListener("click", function () {
                burger.setAttribute("aria-expanded", "false");
                drawer.hidden = true;
            });
        });
    }

    /* ---------- 0) Yalnızca üst hero alanında akan düz Matrix kodu (gölge/parlama yok) ---------- */
    (function () {
        var hero = document.querySelector(".hero");
        if (!hero) return;
        var cv = hero.querySelector(".bg-code");
        if (!cv) {
            cv = document.createElement("canvas");
            cv.className = "bg-code";
            cv.setAttribute("aria-hidden", "true");
            hero.insertBefore(cv, hero.firstChild);
        }
        var ctx = cv.getContext("2d");
        var MATRIX = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:・.=*+-<>¦|_";
        var W = 0, H = 0, dpr = 1, colW = 19, rowH = 16, streams = [];
        var visible = true;

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (es) {
                visible = es[0].isIntersecting;
                last = 0;
            }).observe(hero);
        }

        function pickChar(seed) {
            return MATRIX[Math.abs(seed) % MATRIX.length];
        }

        function makeStream(col, randomY, deep) {
            var len = deep ? (11 + ((Math.random() * 13) | 0)) : (15 + ((Math.random() * 18) | 0));
            var totalH = H + len * rowH;
            return {
                col: col,
                x: col * colW + colW * 0.5 + (deep ? colW * 0.35 : 0),
                y: randomY ? Math.random() * totalH : -(Math.random() * 140),
                speed: deep ? (24 + Math.random() * 28) : (40 + Math.random() * 52),
                len: len,
                deep: deep,
                alpha: deep ? (0.24 + Math.random() * 0.18) : (0.42 + Math.random() * 0.24),
                seed: (Math.random() * 100000) | 0,
                step: 0,
                flipRate: 5 + Math.random() * 7
            };
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = hero.offsetWidth;
            H = hero.offsetHeight;
            if (W < 2 || H < 2) return;
            cv.width = Math.round(W * dpr);
            cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            colW = W < 640 ? 15 : 19;
            rowH = W < 640 ? 14 : 16;
            var count = Math.ceil(W / colW);
            streams = [];
            for (var c = 0; c < count; c++) {
                if (Math.random() < 0.85) streams.push(makeStream(c, true, true));
                if (Math.random() < 0.72) streams.push(makeStream(c, true, false));
            }
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
        }

        var last = 0;
        function render(now) {
            if (!reduced) requestAnimationFrame(render);
            if (document.hidden || !visible || W < 2 || H < 2) { last = 0; return; }
            var dt = Math.min(0.05, (now - (last || now)) / 1000);
            last = now;
            ctx.clearRect(0, 0, W, H);
            var fFront = (W < 640 ? 12 : 14) + "px ui-monospace, 'Cascadia Mono', Consolas, monospace";
            var fDeep = (W < 640 ? 9 : 11) + "px ui-monospace, 'Cascadia Mono', Consolas, monospace";
            var tick = Math.floor(now / 105);

            for (var s = 0; s < streams.length; s++) {
                var st = streams[s];
                if (!reduced) {
                    st.y += st.speed * dt;
                    st.step += dt * st.flipRate;
                    if (st.y - st.len * rowH > H + 30) {
                        streams[s] = makeStream(st.col, false, st.deep);
                        continue;
                    }
                }
                var uX = st.x / W;
                var sideWeight = uX < 0.42 ? (0.48 + 0.52 * (uX / 0.42)) : 1;
                var baseA = st.alpha * sideWeight;
                if (baseA <= 0.04) continue;

                ctx.font = st.deep ? fDeep : fFront;
                var headRow = Math.floor(st.y / rowH);
                for (var k = 0; k < st.len; k++) {
                    var gy = (headRow - k) * rowH;
                    if (gy < -rowH || gy > H + rowH) continue;
                    var u = 1 - k / st.len;
                    var flicker = ((st.seed + (headRow - k) * 31 + tick) % 25 === 0) ? tick : 0;
                    var ch = pickChar(st.seed + (headRow - k) * 17 + (k === 0 ? Math.floor(st.step) : flicker));

                    if (k === 0) {
                        ctx.globalAlpha = Math.min(0.72, (st.deep ? 0.38 : 0.68) * baseA);
                        ctx.fillStyle = st.deep ? "#15803d" : "#0b9a44";
                        ctx.fillText(ch, st.x, gy);
                    } else {
                        var a = (0.03 + Math.pow(u, 1.65) * (st.deep ? 0.22 : 0.42)) * baseA;
                        ctx.globalAlpha = Math.min(0.48, a);
                        if (k <= 2) ctx.fillStyle = "#0b9a44";
                        else if (u > 0.5) ctx.fillStyle = "#4b5550";
                        else if (u > 0.24) ctx.fillStyle = "#8a918d";
                        else ctx.fillStyle = "#c2c7c4";
                        ctx.fillText(ch, st.x, gy);
                    }
                }
            }
            ctx.globalAlpha = 1;
        }

        resize();
        requestAnimationFrame(render);
        var rt;
        window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    })();

    /* ---------- 1) İkiye hero sahnesi (sol organik, sağ dijital) ---------- */
    (function () {
        var stage = document.querySelector(".stage");
        if (!stage) return;
        var IW = 1774, IH = 887;
        var SEAM = 900;
        var BOT = 0.8;

        var cvL = stage.querySelector(".layer.l"), cvR = stage.querySelector(".layer.r"), cvT = stage.querySelector(".threads");
        var cL = cvL.getContext("2d"), cR = cvR.getContext("2d"), cT = cvT.getContext("2d");

        var CODE = ("const self = split(human);  while (self.left.holds(self.right)) { tension += will - fate; if (tension > flesh) tear(); }  " +
            "function tear() { return [body, signal]; }  let mind = new Signal(0b1011, 'awake');  for (const nerve of body) mind.encode(nerve);  " +
            "// bir yarim hala ciglik atiyor  export default { left: 'et', right: 'kod' };  if (!reality.verified) throw new Error('simulation');  " +
            "self.right.eyes = closed; self.left.mouth = open;  hair.map(strand => strand.toString(2));  ");
        function rnd(s) { return s[(Math.random() * s.length) | 0]; }

        var imgL = new Image(), imgR = new Image(), hairImg = new Image(), loaded = 0, ready = false;
        var W = 0, H = 0, dpr = 1, CELL = 7, cols = 0, rows = 0, sx = 1;
        var ink, body, bodyL, bodyR, hair, side, heat, glyph;
        var threads = [], frags = [];

        function size() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = stage.offsetWidth; H = stage.offsetHeight;
            if (W < 2 || H < 2) return false;
            sx = W / IW;
            [cvL, cvR, cvT].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
            [cL, cR, cT].forEach(function (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); });
            CELL = W < 500 ? 4 : W < 900 ? 5 : 7;
            cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
            var n = cols * rows;
            var o = document.createElement("canvas"); o.width = cols; o.height = rows; var oc = o.getContext("2d");
            oc.drawImage(imgL, 0, 0, cols, rows); var dL = oc.getImageData(0, 0, cols, rows).data;
            oc.clearRect(0, 0, cols, rows); oc.drawImage(imgR, 0, 0, cols, rows); var dR = oc.getImageData(0, 0, cols, rows).data;
            oc.clearRect(0, 0, cols, rows); oc.drawImage(hairImg, 0, 0, cols, rows); var hd = oc.getImageData(0, 0, cols, rows).data;
            ink = new Float32Array(n); body = new Float32Array(n); bodyL = new Float32Array(n); bodyR = new Float32Array(n);
            hair = new Float32Array(n); side = new Uint8Array(n); heat = new Float32Array(n); glyph = new Array(n);
            var seamC = SEAM * sx / CELL;
            for (var i = 0; i < n; i++) {
                var aL = dL[i * 4 + 3] / 255, aR = dR[i * 4 + 3] / 255;
                bodyL[i] = aL; bodyR[i] = aR;
                side[i] = aR > 0.3 ? 1 : aL > 0.3 ? 0 : ((i % cols) < seamC ? 0 : 1);
                var d = side[i] ? dR : dL;
                ink[i] = 1 - (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
                body[i] = side[i] ? aR : aL;
                hair[i] = hd[i * 4] / 255;
                glyph[i] = CODE[((i % cols) + Math.floor(i / cols) * 37) % CODE.length];
            }
            [cL, cR].forEach(function (c) { c.font = (CELL + 2) + "px ui-monospace, 'Cascadia Mono', Consolas, monospace"; c.textAlign = "center"; c.textBaseline = "middle"; });
            cT.lineCap = "round";
            buildThreads();
            return true;
        }

        function seamGuess() { return (SEAM - 260) * sx / CELL; }
        function buildThreads() {
            threads = [];
            var maxGap = 230 * sx / CELL, y = 1, yMax = rows * BOT;
            while (y < yMax) {
                var le = -1, ri = -1;
                for (var x = 0; x < cols; x++) {
                    var i = y * cols + x;
                    if (bodyL[i] > 0.5) le = x;
                    if (bodyR[i] > 0.5 && ri < 0 && x > seamGuess()) ri = x;
                }
                if (le >= 0 && ri > le + 1 && ri - le < maxGap) {
                    var ay = (y + 0.5) * CELL / sx;
                    threads.push({
                        ax: (le + 0.5) * CELL / sx, ay: ay, bx: (ri + 0.5) * CELL / sx, by: ay + (Math.random() - 0.5) * 26,
                        ox: 0, oy: 0, vx: 0, vy: 0, green: Math.random() < 0.4, w: 0.5 + Math.random() * 1.1,
                        ph: Math.random() * 6.28, sag: 0.6 + Math.random() * 1.4
                    });
                }
                y += Math.max(1, Math.round((10 + Math.random() * 16) * sx / CELL));
            }
        }

        var mx = -1e4, my = -1e4, over = false, lastMove = -1e9, near = 0;
        function track(cx, cy) {
            var r = stage.getBoundingClientRect(); mx = cx - r.left; my = cy - r.top; over = true; lastMove = performance.now();
            near = Math.max(0, 1 - Math.abs(mx - SEAM * sx) / (W * 0.35)) * (my > 0 && my < H ? 1 : 0.4);
        }
        window.addEventListener("pointermove", function (e) { track(e.clientX, e.clientY); }, { passive: true });
        window.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t) track(t.clientX, t.clientY); }, { passive: true });
        document.addEventListener("pointerleave", function () { over = false; near = 0; });

        var t0 = 0, sep = 0, tug = 0, nextTug = 2600, mL = new DOMMatrix(), mR = new DOMMatrix();
        function noise(t) { return Math.sin(t * 0.9) * 0.5 + Math.sin(t * 2.3 + 1.7) * 0.3 + Math.sin(t * 5.1 + 0.4) * 0.2; }
        function layerMatrix(dx, dy, deg) {
            return new DOMMatrix().translate(W / 2 + dx, H + dy).rotate(deg).translate(-W / 2, -H);
        }

        var last = 0, onScreen = true;
        if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; last = 0; }).observe(stage);

        function frame(now) {
            requestAnimationFrame(frame);
            if (!ready || !onScreen) return;
            if (!t0) t0 = now;
            var t = (now - t0) / 1000, dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
            var open = Math.min(1, t / 2.4); open = open * open * (3 - 2 * open);
            if (now - t0 > nextTug) { tug = 1; nextTug = now - t0 + 2200 + Math.random() * 3800; }
            tug *= 0.955;
            var strain = 0.5 + 0.5 * noise(t * 0.8);
            var target = reduced ? 0.02 : open * (0.016 + 0.014 * strain + 0.03 * tug * tug + 0.02 * near);
            sep += (target - sep) * (target > sep ? 0.09 : 0.03);
            var g = sep * W, rot = sep * 22, shake = reduced ? 0 : tug * tug * 1.6;
            var jx = (Math.random() - 0.5) * shake, jy = (Math.random() - 0.5) * shake;
            mL = layerMatrix(-g / 2 + jx, jy - sep * 40, -rot);
            mR = layerMatrix(g / 2 - jx, -jy + sep * 30, rot * 0.8);
            cvL.style.transform = mL.toString(); cvR.style.transform = mR.toString();

            drawLayer(cL, 0, now, t, dt);
            drawLayer(cR, 1, now, t, dt);
            drawThreads(t, dt);
        }

        function drawLayer(c, s, now, t, dt) {
            c.globalAlpha = 1; c.clearRect(0, 0, W, H);
            c.drawImage(s ? imgR : imgL, 0, 0, W, H);
            var yb = H * BOT;
            var fy = s ? H * 0.72 : H * 0.66;
            c.globalCompositeOperation = "destination-out";
            var gg = c.createLinearGradient(0, fy, 0, H);
            gg.addColorStop(0, "rgba(0,0,0,0)");
            gg.addColorStop(0.32, "rgba(0,0,0,0.14)");
            gg.addColorStop(0.62, "rgba(0,0,0,0.52)");
            gg.addColorStop(0.86, "rgba(0,0,0,0.88)");
            gg.addColorStop(1, "rgba(0,0,0,1)");
            c.fillStyle = gg; c.fillRect(0, fy, W, H - fy);
            c.globalCompositeOperation = "source-over";
            // Sol figür tamamen organik; dijital efektler yalnızca sağ figürde
            if (!s) { c.globalAlpha = 1; return; }
            var inv = mR.inverse(), p = inv.transformPoint(new DOMPoint(mx, my)), px = p.x, py = p.y;
            var rad = Math.max(60, W * 0.11), idle = now - lastMove > 4000;
            var scanY = idle ? ((t * 0.14) % 1.8) * H - 0.4 * H : -1e4;
            for (var y = 0; y < rows; y++) {
                var cy = y * CELL + CELL / 2, sd = (cy - scanY) / (H * 0.03), scan = idle ? Math.exp(-sd * sd) * 0.75 : 0;
                for (var x = 0; x < cols; x++) {
                    var i = y * cols + x;
                    if (side[i] !== 1) continue;
                    var x0 = x * CELL, y0 = y * CELL, hr = hair[i];
                    var botFade = cy > fy ? Math.max(0, 1 - (cy - fy) / (H - fy)) : 1;
                    if (cy > yb && body[i] > 0.25) {
                        var fb = (cy - yb) / (H - yb), hb = ((i * 2654435761) % 1000) / 1000;
                        if (hb > fb * 0.95) {
                            if (Math.random() < 0.03) glyph[i] = Math.random() < 0.5 ? rnd("01") : rnd(CODE);
                            c.globalAlpha = Math.min(1, (0.32 + ink[i] * 0.88) * (1 - fb * 0.45)) * Math.min(1, fb * 3);
                            c.fillStyle = Math.random() < 0.14 ? "#0b9a44" : (ink[i] > 0.5 ? "#111111" : "#555555");
                            c.fillText(glyph[i], x0 + CELL / 2, y0 + CELL / 2 + 0.5);
                            if (!reduced && fb > 0.5 && Math.random() < 0.0004 && frags.length < 220)
                                frags.push({ s: 1, x: x0 + CELL / 2, y: y0 + CELL / 2, vx: (Math.random() - 0.5) * 10, vy: 14 + Math.random() * 18, life: 1, ch: rnd(CODE), g: Math.random() < 0.45 });
                        }
                    }
                    if (hr > 0.1 && ((i * 2654435761) % 1000) / 1000 < hr * 0.95) {
                        if (Math.random() < 0.06) glyph[i] = Math.random() < 0.45 ? rnd("01") : rnd(CODE);
                        var fl = 0.78 + 0.22 * Math.sin(t * 3 + i * 0.7);
                        c.globalAlpha = Math.min(1, hr * 1.9) * fl;
                        c.fillStyle = ink[i] > 0.55 && body[i] > 0.5 ? (Math.random() < 0.48 ? "#2bd46d" : "#e8fff0") : (Math.random() < 0.16 ? "#0b9a44" : (hr > 0.35 ? "#111111" : "#3a3a3a"));
                        c.fillText(glyph[i], x0 + CELL / 2, y0 + CELL / 2 + 0.5);
                        if (!reduced && hr > 0.25 && Math.random() < 0.0016 * hr && frags.length < 220)
                            frags.push({ s: 1, x: x0 + CELL / 2, y: y0 + CELL / 2, vx: 6 + Math.random() * 22, vy: -(8 + Math.random() * 20), life: 1, ch: rnd(CODE), g: Math.random() < 0.5 });
                    }
                    var h = heat[i], fresh = false;
                    if (over) {
                        var dx = x0 + CELL / 2 - px, dy = cy - py, dd = Math.sqrt(dx * dx + dy * dy);
                        if (dd < rad) { var k = 1 - dd / rad; k = k * k * (3 - 2 * k); if (k > h) { h += (k - h) * 0.35; fresh = true; } }
                    }
                    if (scan > h) { h = scan; fresh = true; }
                    h -= dt * (idle ? 0.9 : 0.5);
                    heat[i] = h = h < 0 ? 0 : h;
                    var he = h * botFade;
                    if (he <= 0.01) continue;
                    var bd = body[i];
                    c.globalCompositeOperation = "destination-out";
                    c.globalAlpha = Math.min(1, he * 1.25) * Math.min(1, bd * 1.4);
                    c.fillStyle = "#000000"; c.fillRect(x0, y0, CELL, CELL);
                    c.globalCompositeOperation = "source-over";
                    if (bd < 0.3) continue;
                    if (Math.random() < 0.02 * he) glyph[i] = Math.random() < 0.5 ? rnd("01") : rnd(CODE);
                    var l = ink[i];
                    c.globalAlpha = Math.min(1, Math.min(1, he * 1.6) * (0.45 + l * 0.88) * bd);
                    c.fillStyle = fresh && h < 0.55 ? "#0b9a44" : (l > 0.5 ? "#111111" : l > 0.22 ? "#333333" : "#666666");
                    c.fillText(glyph[i], x0 + CELL / 2, y0 + CELL / 2 + 0.5);
                }
            }
            for (var f = frags.length - 1; f >= 0; f--) {
                var q = frags[f];
                if (q.s !== 1) continue;
                q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 4 * dt; q.life -= dt * 0.45;
                if (q.life <= 0) { frags.splice(f, 1); continue; }
                if (Math.random() < 0.1) q.ch = rnd(CODE);
                c.globalAlpha = q.life * 0.9; c.fillStyle = q.g ? "#0b9a44" : "#1a1a1a";
                c.fillText(q.ch, q.x, q.y);
            }
            c.globalAlpha = 1;
        }

        var SEG = 12;
        function anchors(th) {
            return [mL.transformPoint(new DOMPoint(th.ax * sx, th.ay * sx)), mR.transformPoint(new DOMPoint(th.bx * sx, th.by * sx))];
        }
        function initRope(th, a, b) {
            var d = Math.hypot(b.x - a.x, b.y - a.y);
            th.rest = d * (1.04 + th.sag * 0.03);
            th.pts = [];
            for (var k = 0; k < SEG; k++) {
                var u = k / (SEG - 1), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u + Math.sin(Math.PI * u) * d * 0.08;
                th.pts.push({ x: x, y: y, px: x, py: y });
            }
        }
        function drawThreads(t, dt) {
            cT.clearRect(0, 0, W, H);
            var g = 900 * (W / 1300), steps = 2, h = Math.min(dt, 1 / 30) / steps, R = Math.max(6, W * 0.006);
            threads.forEach(function (th) {
                var ab = anchors(th), a = ab[0], b = ab[1];
                if (!th.pts) initRope(th, a, b);
                var P = th.pts, n = P.length;
                var rest = Math.max(th.rest, Math.hypot(b.x - a.x, b.y - a.y) * 1.002) / (n - 1);
                for (var st = 0; st < steps; st++) {
                    for (var k = 1; k < n - 1; k++) {
                        var q = P[k], vx = (q.x - q.px) * 0.97, vy = (q.y - q.py) * 0.97;
                        q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + g * h * h;
                    }
                    P[0].x = a.x; P[0].y = a.y; P[n - 1].x = b.x; P[n - 1].y = b.y;
                    for (var it = 0; it < 12; it++) {
                        for (var k2 = 0; k2 < n - 1; k2++) {
                            var p1 = P[k2], p2 = P[k2 + 1], dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.hypot(dx, dy) || 1e-4, diff = (d - rest) / d;
                            var w1 = k2 === 0 ? 0 : 0.5, w2 = k2 + 1 === n - 1 ? 0 : 0.5;
                            if (!w1 && !w2) continue;
                            var s1 = w1 / (w1 + w2), s2 = w2 / (w1 + w2);
                            p1.x += dx * diff * s1; p1.y += dy * diff * s1; p2.x -= dx * diff * s2; p2.y -= dy * diff * s2;
                        }
                    }
                }
                if (over) for (var k3 = 1; k3 < n - 1; k3++) {
                    var c = P[k3], ex = c.x - mx, ey = c.y - my, dd = Math.hypot(ex, ey);
                    if (dd < R && dd > 1e-3) { var f = (R - dd) / dd * 0.06; c.x += ex * f; c.y += ey * f; }
                }
                var tension = Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / (rest * (n - 1)));
                var gr = cT.createLinearGradient(a.x, a.y, b.x, b.y);
                gr.addColorStop(0, "#111111"); gr.addColorStop(0.55, th.green ? "#0b9a44" : "#22382b"); gr.addColorStop(1, th.green ? "#0b9a44" : "#111111");
                cT.strokeStyle = gr; cT.globalAlpha = 0.9;
                cT.lineWidth = th.w * (1.1 - 0.35 * tension);
                cT.beginPath(); cT.moveTo(P[0].x, P[0].y);
                for (var k4 = 1; k4 < n - 1; k4++) { var mx2 = (P[k4].x + P[k4 + 1].x) / 2, my2 = (P[k4].y + P[k4 + 1].y) / 2; cT.quadraticCurveTo(P[k4].x, P[k4].y, mx2, my2); }
                cT.lineTo(P[n - 1].x, P[n - 1].y);
                cT.stroke();
            });
            cT.globalAlpha = 1;
        }

        function boot() {
            if (!size()) { requestAnimationFrame(boot); return; }
            ready = true; stage.classList.add("on"); requestAnimationFrame(frame);
        }
        function start() {
            if (++loaded < 3) return;
            boot();
        }
        imgL.onload = start; imgR.onload = start; hairImg.onload = start;
        imgL.src = "/ikiye/left.webp?v=10"; imgR.src = "/ikiye/right.webp?v=10"; hairImg.src = "/ikiye/hair.png?v=10";
        var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (ready) size(); }, 120); });
    })();

    /* ---------- 2) Sakin belirme (alt bölümler için yumuşak geçiş) ---------- */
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
        }, { threshold: 0.14 });
        nodes.forEach(function (n) { io.observe(n); });
    })();

    /* ---------- 3) Seçili işler: hover/focus ile sade önizleme değişimi ---------- */
    (function () {
        var rows = Array.prototype.slice.call(document.querySelectorAll(".work-row"));
        var img = document.querySelector("[data-work-img]");
        var desc = document.querySelector("[data-work-desc]");
        var year = document.querySelector("[data-work-year]");
        if (!rows.length || !img) return;
        var active = 0;

        function activate(idx) {
            if (idx === active) return;
            active = idx;
            var r = rows[idx];
            rows.forEach(function (el, i) { el.classList.toggle("on", i === idx); });
            var src = r.getAttribute("data-img");
            var alt = r.getAttribute("data-alt") || "";
            if (src && img.getAttribute("src") !== src) {
                img.style.opacity = "0";
                setTimeout(function () {
                    img.src = src;
                    img.alt = alt;
                    img.style.opacity = "1";
                }, 140);
            }
            if (desc) desc.textContent = r.getAttribute("data-desc") || "";
            if (year) year.textContent = r.getAttribute("data-year") || "";
        }

        rows.forEach(function (r, idx) {
            r.addEventListener("mouseenter", function () { activate(idx); });
            r.addEventListener("focus", function () { activate(idx); });
        });
    })();

    /* ---------- 4) YouTube (@han23studio) canlı yenileme ---------- */
    (function () {
        var grid = document.querySelector("[data-yt-feed]");
        if (!grid || !window.fetch || location.hostname === "127.0.0.1" || location.hostname === "localhost") return;
        fetch("/api/videos").then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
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
    })();
})();
