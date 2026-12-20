/* Lab: Matrix havasında terminal.
   - Arkada yeşil Arapça zikir harflerinden dijital yağmur (açılıştaki zikir motifinin karanlık hali).
   - Komutlar sitenin gerçek içeriğini gösterir (işler, yazılar, videolar, özgeçmiş, iletişim); içerik sayfadaki JSON'dan gelir.
   - Gizli bir yol: Matrix karakterleriyle (Trinity, Morpheus, Kâhin, Smith, Neo) kader, gerçeklik ve simülasyon üzerine
     küçük felsefi bulmacalar. İlerleme yalnızca bu tarayıcıda (localStorage) tutulur; hiçbir veri gönderilmez. */
(function () {
    var D = JSON.parse(document.getElementById("lab-data").textContent);
    var TR = D.lang === "tr";
    var out = document.querySelector(".term-out"), input = document.querySelector(".term-in input");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------- dijital yağmur ---------------- */
    var rain = (function () {
        var cv = document.querySelector(".lab-rain"), ctx = cv.getContext("2d");
        var CH = "سبحان الله الحمد لله الله أكبر لا إله إلا الله أستغفر الله بسم الله ما شاء الله توكلت على الله يا حي يا قيوم حسبنا الله".replace(/\s/g, "");
        var size = 18, cols = 0, drops = [], speed = 1, tint = "43,212,109", w = 0, h = 0, last = 0, run = true;
        function fit() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cols = Math.ceil(w / size);
            drops = []; for (var i = 0; i < cols; i++) drops.push({ y: Math.random() * -h / size, v: 0.35 + Math.random() * 0.65 });
            ctx.fillStyle = "#020503"; ctx.fillRect(0, 0, w, h);
        }
        function frame(t) {
            if (!run) return;
            requestAnimationFrame(frame);
            if (t - last < 50) return;               // ~20 kare/sn: ağır, sakin akış
            last = t;
            ctx.fillStyle = "rgba(2,5,3,.11)"; ctx.fillRect(0, 0, w, h);
            ctx.font = size + "px 'Segoe UI', 'Noto Naskh Arabic', 'Geeza Pro', serif"; ctx.textAlign = "center";
            for (var i = 0; i < cols; i++) {
                var d = drops[i], ch = CH[(Math.random() * CH.length) | 0], x = i * size + size / 2, y = d.y * size;
                ctx.fillStyle = "rgba(" + tint + ",.55)"; ctx.fillText(ch, x, y - size);
                ctx.fillStyle = tint === "255,255,255" ? "#fff" : "#d9ffe6"; ctx.fillText(ch, x, y);
                d.y += d.v * speed;
                if (y > h && Math.random() > 0.975) { d.y = Math.random() * -8; d.v = 0.35 + Math.random() * 0.65; }
            }
        }
        fit(); window.addEventListener("resize", fit);
        if (reduced) { speed = 0; for (var k = 0; k < 40; k++) frame(k * 60); run = false; }
        else requestAnimationFrame(frame);
        document.addEventListener("visibilitychange", function () { if (reduced) return; run = !document.hidden; if (run) requestAnimationFrame(frame); });
        return {
            set: function (s, c) { speed = reduced ? 0 : s; if (c) tint = c; },
        };
    })();

    /* ---------------- çıktı yardımcıları ---------------- */
    var queue = Promise.resolve(), busy = false;
    function scroll() { out.scrollTop = out.scrollHeight; }
    function line(text, cls) {
        var p = document.createElement("p");
        if (cls) p.className = cls;
        if (text instanceof Node) p.appendChild(text); else p.textContent = text == null ? "" : text;
        out.appendChild(p); scroll(); return p;
    }
    function link(text, href, blank) {
        var a = document.createElement("a"); a.textContent = text; a.href = href;
        if (blank) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
        return a;
    }
    function frag() { var f = document.createDocumentFragment(); for (var i = 0; i < arguments.length; i++) { var x = arguments[i]; f.appendChild(typeof x === "string" ? document.createTextNode(x) : x); } return f; }
    function row(a, b) { var r = document.createElement("div"); r.className = "row"; var s = document.createElement("span"); s.textContent = a; r.appendChild(s); var t = document.createElement("span"); if (b instanceof Node) t.appendChild(b); else t.textContent = b; r.appendChild(t); out.appendChild(r); scroll(); }
    // hikâye satırları: harf harf yazılır (sırayla, birbirini beklemeden çakışmaz)
    function say(text, cls, speed) {
        queue = queue.then(function () {
            return new Promise(function (done) {
                var p = line("", cls || "say");
                if (reduced || !text) { p.textContent = text; done(); return; }
                var i = 0, sp = speed || 16;
                (function tick() { i += 1 + (Math.random() < .3 ? 1 : 0); p.textContent = text.slice(0, i); scroll(); if (i < text.length) setTimeout(tick, sp); else setTimeout(done, 90); })();
            });
        });
        return queue;
    }
    function after(fn) { queue = queue.then(function () { fn(); }); return queue; }
    function pause(ms) { queue = queue.then(function () { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); }); return queue; }

    // açılıştaki kare dili: yazıyı karelerden kur
    function banner(text) {
        var c = document.createElement("canvas"), s = 5, g = 1, fs = 11;
        var t = document.createElement("canvas").getContext("2d"); t.font = "bold " + fs + "px 'PP Mori', sans-serif";
        var W = Math.ceil(t.measureText(text).width) + 2, H = fs + 4;
        var o = document.createElement("canvas"); o.width = W; o.height = H; var oc = o.getContext("2d");
        oc.font = "bold " + fs + "px 'PP Mori', sans-serif"; oc.fillStyle = "#000"; oc.textBaseline = "top"; oc.fillText(text, 1, 2);
        var px = oc.getImageData(0, 0, W, H).data;
        var maxW = Math.max(120, out.clientWidth - 40); if (W * s > maxW) s = Math.max(3, Math.floor(maxW / W));
        c.width = W * s; c.height = H * s; c.className = "banner";
        var cx = c.getContext("2d");
        for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 110) {
            cx.fillStyle = Math.random() < .06 ? "#d9ffe6" : "rgba(43,212,109," + (0.65 + Math.random() * .35).toFixed(2) + ")";
            cx.fillRect(x * s, y * s, s - g, s - g);
        }
        out.appendChild(c); scroll();
    }

    /* ---------------- bulmaca durumu ---------------- */
    var KEY = "lab-keys";
    var keys = {}; try { keys = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(keys)); } catch (e) {} }
    function has(k) { return !!keys[k]; }
    function give(k) { if (!keys[k]) { keys[k] = 1; save(); after(function () { line("  ◆ " + T.got + " " + T.k[k] + "  (" + count() + "/4)", "gold"); }); } }
    function count() { return ["uyanis", "kader", "zihin", "suphe"].filter(has).length; }
    var waiting = null;   // morpheus / kâhin bir seçim beklerken

    /* ---------------- metinler ---------------- */
    var T = TR ? {
        host: "misafir@matrix", boot: ["bağlantı kuruluyor…", "sinyal: zayıf · gerçeklik: doğrulanamadı"],
        hello: ["Bir şeyler yanlış. Dünyanın dokusunda ince bir çatlak var.", "Komutlar için 'yardim' yaz. Ya da beyaz tavşanı izle."],
        help: [["yardim", "bu listeyi gösterir"], ["kimim", "bu terminalin arkasındaki kişi"], ["isler", "seçili işler · aç: ac <no>"], ["yazilar", "yazılar · oku: oku <no>"],
               ["videolar", "son videolar · izle: izle <no>"], ["ozgecmis", "kısa özgeçmiş"], ["iletisim", "e-posta ve hesaplar"], ["ac <ad>", "cv · pdf · blog · github · linkedin · youtube …"],
               ["coz <metin>", "base64 ya da ikili (0/1) metni çözer"], ["ipucu", "yön gösterir"], ["bayrak", "topladığın anahtarlar"], ["temizle", "ekranı temizler"], ["eve", "ana sayfaya döner"]],
        helpNote: "İngilizce komutlar da çalışır (help, whoami, work…).",
        unknown: "komut bulunamadı: ", unknown2: " · 'yardim' yaz", got: "anahtar:",
        k: { uyanis: "uyanış", kader: "kader", zihin: "zihin", suphe: "şüphe" },
        works: "Seçili işler", posts: "Yazılar", vids: "Son videolar", loading: "yükleniyor…", noVids: "videolar şu an alınamadı.",
        openHint: "aç: ac <no>", readHint: "oku: oku <no>", watchHint: "izle: izle <no>", opening: "açılıyor: ", notFound: "bulunamadı: ",
        cvTitle: "Yolculuk", cvMore: "tam özgeçmiş: ac cv · PDF: ac pdf", contact: "E-posta", accounts: "Hesaplar",
        coz: "kullanım: coz <metin>", cozFail: "çözülemedi: bu ne base64 ne de ikili.", min: "dk",
        sudo: "Bu sistemde yönetici yok. Yalnızca seçimler var.", reset: "İlerleme silindi. Her şey baştan; ya da hiç başlamamış gibi.",
        flag: "Anahtarlar", flagNone: "Henüz hiçbiri. Beyaz tavşanı izle.",
        hint: [
            "Beyaz tavşan → tavsan",
            "Tavşanın notunu çöz → coz <not>",
            "Bir isim buldun. Onu çağır.",
            "Kâhin seni bekliyor → kahin",
            "Kâhin vazodaki kaşıktan söz etti → kasik",
            "Bir ajan yaklaşıyor → smith · cevap tek kelime: sistemi sorgulayan şey.",
            "Dört anahtar tamam. Son kapı → neo"],
        rabbit: ["Ekranın köşesinden beyaz bir tavşan geçti. Arkasında katlanmış bir not bıraktı:", "  TW9ycGhldXM=", "Notu açmak için: coz TW9ycGhldXM="],
        decoded: "Bir isim. Belki de bir kapı. → morpheus",
        trinity: ["trinity: Seni bir süredir izliyorduk.", "trinity: Seni buraya getiren bir soru var; aradığın şey de seni arıyor.", "trinity: Bekleme. Morpheus'u bul."],
        morpheus: ["morpheus: Gördüğün her şeyin bir rüya olabileceğini hiç düşündün mü?", "morpheus: Rüyadayken kimse rüyada olduğunu bilmez. Uyanınca da bildiğinden emin olamaz.",
                   "morpheus: Avucumda iki hap var. Seçim senin, ama geri dönüş yok."],
        pills: [["kirmizi", "tavşan deliğinin ne kadar derin olduğunu gör"], ["mavi", "perde insin, hiçbir şey olmamış olsun"]],
        blue: ["Perde indi. Ekran temiz, dünya tanıdık. Hiçbir şey olmadı.", "…ya da olduğunu unuttun."],
        red: ["Hap boğazından kayıyor. Ekran titriyor; zikirler hızlanıyor.", "morpheus: Sana gerçeği vaat etmedim; yalnızca kapıyı gösterdim.", "morpheus: Kâhin seni bekliyor. → kahin"],
        needRed: "kâhin: Henüz uyanmadın. Morpheus seni bekliyor.",
        oracle: ["kâhin: Otur. Sorunu biliyorum; önce ben sorayım.", "kâhin: Her şey yazılmış mı, yoksa kalemi sen mi tutuyorsun?"],
        oracleOpts: [["kader", "yazılmış olan olur"], ["secim", "yazan benim"]],
        fate: ["kâhin: Yazılmış olanı bilmeden yaşayan, onu her an yeniden yazıyormuş gibi yaşar.", "kâhin: Kader, sonunu bilmediğin bir metni özgürce okumaktır.", "kâhin: Bu cevabı da sen seçtin; fark ettin mi?"],
        choice: ["kâhin: Seçtin. Peki seçmeyi kim seçti?", "kâhin: İrade, yazılmış olanın içinde açılan bir pencere olabilir.", "kâhin: Merak etme; bunu da bilecektin."],
        vase: "kâhin: Giderken vazodaki kaşığa bak. → kasik",
        spoon: ["Masada eğri bir kaşık duruyor.", "Kaşığı bükmeye çalışma; olmaz. Bükülen kaşık değil, ona bakan zihin.", "Aynada bir yansıma kıpırdadı. Bir ajan geliyor. → smith"],
        spoonEarly: "Sıradan bir kaşık. Şimdilik.",
        smithEarly: "smith: Seni henüz tanımıyorum. Önce uyan.",
        smith: ["smith: Bay Anderson… Bir simülasyonun içindesin ve bunu kanıtlayamazsın.", "smith: Sana tek bir soru soracağım.",
                "smith: Sistemin içinden sistemi sorgulayabilen tek şey nedir?", "cevabını yaz: cevap <tek kelime>"],
        right: ["smith: …Şüphe.", "smith: Bir virüs gibi yayılıyor. Ondan nefret ediyorum.", "Sistemde bir çatlak açıldı. Hazırsan → neo"],
        wrong: "smith: Yanlış. Program bunu bekliyordu. Tekrar dene.",
        noQ: "Kimse sana bir şey sormadı. Henüz.",
        neoEarly: "neo: Henüz değil. Eksik anahtarlar: ",
        final: ["Yağmur duruyor.", "Harfler birer birer yerlerine düşüyor; yazılmış olan okunuyor.", "",
                D.lead, "", "Kaşık yoktu. Kapı da yoktu. Yalnızca soran vardı.", "", "★ UYANDIN · 4/4 anahtar"],
        finalMail: "Bir selam ver: ",
        matrix: "Matrix her yerde. Şu an bile, bu satırı okurken.",
        real: ["Var olmak, algılanmaktır, diyordu Berkeley.", "Bu konuda bir yazım var: "],
        home: "ana sayfaya dönülüyor…"
    } : {
        host: "guest@matrix", boot: ["establishing connection…", "signal: weak · reality: unverified"],
        hello: ["Something is wrong. There is a thin crack in the fabric of the world.", "Type 'help' for commands. Or follow the white rabbit."],
        help: [["help", "show this list"], ["whoami", "the person behind this terminal"], ["work", "selected work · open: open <no>"], ["writing", "writing · read: read <no>"],
               ["videos", "latest videos · watch: watch <no>"], ["cv", "short CV"], ["contact", "email and accounts"], ["open <name>", "cv · pdf · blog · github · linkedin · youtube …"],
               ["decode <text>", "decode base64 or binary (0/1) text"], ["hint", "point the way"], ["flag", "keys you have collected"], ["clear", "clear the screen"], ["home", "back to the home page"]],
        helpNote: "Turkish commands work too (yardim, kimim, isler…).",
        unknown: "command not found: ", unknown2: " · type 'help'", got: "key:",
        k: { uyanis: "awakening", kader: "fate", zihin: "mind", suphe: "doubt" },
        works: "Selected work", posts: "Writing", vids: "Latest videos", loading: "loading…", noVids: "videos could not be fetched right now.",
        openHint: "open: open <no>", readHint: "read: read <no>", watchHint: "watch: watch <no>", opening: "opening: ", notFound: "not found: ",
        cvTitle: "Journey", cvMore: "full CV: open cv · PDF: open pdf", contact: "Email", accounts: "Accounts",
        coz: "usage: decode <text>", cozFail: "could not decode: neither base64 nor binary.", min: "min",
        sudo: "There is no administrator in this system. Only choices.", reset: "Progress erased. Back to the beginning; or as if it never began.",
        flag: "Keys", flagNone: "None yet. Follow the white rabbit.",
        hint: [
            "The white rabbit → rabbit",
            "Decode the rabbit's note → decode <note>",
            "You found a name. Call it.",
            "The Oracle is waiting → oracle",
            "The Oracle mentioned the spoon in the vase → spoon",
            "An agent is coming → smith · the answer is one word: the thing that questions the system.",
            "All four keys. The last door → neo"],
        rabbit: ["A white rabbit crossed the corner of the screen. It left a folded note behind:", "  TW9ycGhldXM=", "To open it: decode TW9ycGhldXM="],
        decoded: "A name. Maybe a door. → morpheus",
        trinity: ["trinity: We have been watching you for a while.", "trinity: A question brought you here; what you are looking for is looking for you too.", "trinity: Don't wait. Find Morpheus."],
        morpheus: ["morpheus: Have you ever considered that everything you see might be a dream?", "morpheus: No one inside a dream knows they are dreaming. Awake, no one can be sure they know.",
                   "morpheus: There are two pills in my hand. The choice is yours, but there is no way back."],
        pills: [["red", "see how deep the rabbit hole goes"], ["blue", "let the curtain fall, as if nothing happened"]],
        blue: ["The curtain falls. The screen is clean, the world familiar. Nothing happened.", "…or you forgot that it did."],
        red: ["The pill slides down your throat. The screen flickers; the dhikr quickens.", "morpheus: I never promised you the truth; I only showed you the door.", "morpheus: The Oracle is waiting. → oracle"],
        needRed: "oracle: You have not woken up yet. Morpheus is waiting for you.",
        oracle: ["oracle: Sit down. I know your question; let me ask first.", "oracle: Is everything already written, or are you holding the pen?"],
        oracleOpts: [["fate", "what is written will be"], ["choice", "I am the one writing"]],
        fate: ["oracle: Whoever lives without knowing what is written lives as if rewriting it every moment.", "oracle: Fate is reading, freely, a text whose ending you don't know.", "oracle: You chose this answer too; did you notice?"],
        choice: ["oracle: You chose. But who chose the choosing?", "oracle: Will may be a window that opens inside what is written.", "oracle: Don't worry; you were going to know this too."],
        vase: "oracle: On your way out, look at the spoon in the vase. → spoon",
        spoon: ["A bent spoon lies on the table.", "Don't try to bend the spoon; you can't. It is not the spoon that bends, but the mind that looks at it.", "A reflection moved in the mirror. An agent is coming. → smith"],
        spoonEarly: "An ordinary spoon. For now.",
        smithEarly: "smith: I don't know you yet. Wake up first.",
        smith: ["smith: Mr. Anderson… You are inside a simulation and you cannot prove otherwise.", "smith: I will ask you one question.",
                "smith: What is the only thing that can question the system from inside the system?", "type your answer: answer <one word>"],
        right: ["smith: …Doubt.", "smith: It spreads like a virus. I hate it.", "A crack opened in the system. When you are ready → neo"],
        wrong: "smith: Wrong. The program expected that. Try again.",
        noQ: "Nobody asked you anything. Yet.",
        neoEarly: "neo: Not yet. Missing keys: ",
        final: ["The rain stops.", "The letters fall into place one by one; what was written is being read.", "",
                D.lead, "", "There was no spoon. There was no door either. Only the one who asked.", "", "★ YOU WOKE UP · 4/4 keys"],
        finalMail: "Say hello: ",
        matrix: "The Matrix is everywhere. Even now, as you read this line.",
        real: ["To be is to be perceived, said Berkeley.", "I wrote about this: "],
        home: "going home…"
    };

    /* ---------------- komutlar ---------------- */
    function stage() {   // ipucu için hangi aşamadayız
        if (has("suphe") && has("zihin") && has("kader") && has("uyanis")) return 6;
        if (has("zihin")) return 5;
        if (has("kader")) return 4;
        if (has("uyanis")) return 3;
        if (keys.decoded) return 2;
        if (keys.rabbit) return 1;
        return 0;
    }
    function open(href, blank) { if (blank) window.open(href, "_blank", "noopener"); else location.href = href; }
    function findSocial(q) { q = q.toLowerCase(); for (var i = 0; i < D.social.length; i++) if (D.social[i][0].toLowerCase().replace(/[^a-z]/g, "").indexOf(q.replace(/[^a-z]/g, "")) === 0) return D.social[i]; return null; }
    function decode(s) {
        s = s.trim();
        if (/^[01\s]+$/.test(s)) {
            var bits = s.replace(/\s/g, ""); if (bits.length % 8) return null;
            var r = ""; for (var i = 0; i < bits.length; i += 8) r += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2)); return r;
        }
        try { var b = atob(s.replace(/\s/g, "")); try { return decodeURIComponent(escape(b)); } catch (e) { return b; } } catch (e) { return null; }
    }
    var vids = null;

    var C = {};
    function def(names, fn) { names.split(" ").forEach(function (n) { C[n] = fn; }); }

    def("yardim help", function () {
        T.help.forEach(function (h) { row(h[0], h[1]); });
        line(T.helpNote, "dim");
    });
    def("kimim whoami", function () {
        line("Emirhan Güngörmez", "hi");
        line(D.roles.join(" · "), "dim");
        line(D.intro);
        line(D.loc, "dim");
    });
    def("isler work ls", function () {
        line(T.works, "hi");
        D.works.forEach(function (w, i) { row(String(i + 1).padStart(2, "0"), frag(link(w.n, w.h, true), "  ", (function () { var s = document.createElement("span"); s.className = "dim"; s.textContent = "— " + w.cat + " · " + w.y; return s; })())); });
        line(T.openHint, "dim");
    });
    def("yazilar writing blog", function () {
        line(T.posts, "hi");
        D.posts.forEach(function (p, i) { row("y" + (i + 1), frag(link(p.title, p.href), (function () { var s = document.createElement("span"); s.className = "dim"; s.textContent = "  " + p.date + " · " + p.min + " " + T.min; return s; })())); });
        line(T.readHint, "dim");
    });
    def("videolar videos", function () {
        line(T.vids, "hi");
        var l = line(T.loading, "dim");
        fetch("/api/videos").then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
            l.remove(); vids = list || [];
            if (!vids.length) { line(T.noVids, "dim"); return; }
            vids.forEach(function (v, i) { row("v" + (i + 1), frag(link(v.title, "https://www.youtube.com/watch?v=" + encodeURIComponent(v.id), true), (function () { var s = document.createElement("span"); s.className = "dim"; s.textContent = "  " + v.date; return s; })())); });
            line(T.watchHint, "dim");
        }).catch(function () { l.textContent = T.noVids; });
    });
    def("ozgecmis cv", function (a) {
        if (a) return C.ac(a);
        line(T.cvTitle, "hi");
        D.jobs.forEach(function (j) { row("·", frag(j.t + "  ", (function () { var s = document.createElement("span"); s.className = "dim"; s.textContent = j.d; return s; })())); });
        line(frag(link(TR ? "Tüm özgeçmiş" : "Full CV", D.cv), "  ·  ", link("PDF", D.pdf)), "");
    });
    def("iletisim contact mail", function () {
        line(frag(T.contact + ": ", link(D.email, "mailto:" + D.email)));
        line(T.accounts + ":", "dim");
        D.social.forEach(function (s) { row("", link(s[0], s[1], true)); });
    });
    def("ac open", function (a) {
        a = (a || "").trim().toLowerCase();
        if (!a) { line(T.openHint, "dim"); return; }
        var n = parseInt(a, 10);
        if (/^\d+$/.test(a) && D.works[n - 1]) { line(T.opening + D.works[n - 1].n, "dim"); open(D.works[n - 1].h, true); return; }
        if (/^y\d+$/.test(a)) return C.oku(a.slice(1));
        if (/^v\d+$/.test(a)) return C.izle(a.slice(1));
        if (a === "cv" || a === "ozgecmis") { line(T.opening + a, "dim"); open(D.cv); return; }
        if (a === "pdf") { line(T.opening + "PDF", "dim"); open(D.pdf, true); return; }
        if (a === "blog" || a === "yazilar" || a === "writing") { open(D.blog); return; }
        if (a === "mail" || a === "eposta" || a === "email") { open("mailto:" + D.email); return; }
        var w = D.works.filter(function (x) { return x.n.toLowerCase().replace(/[^a-z0-9]/g, "").indexOf(a.replace(/[^a-z0-9]/g, "")) === 0; })[0];
        if (w) { line(T.opening + w.n, "dim"); open(w.h, true); return; }
        var s = findSocial(a);
        if (s) { line(T.opening + s[0], "dim"); open(s[1], true); return; }
        line(T.notFound + a, "err");
    });
    def("oku read", function (a) {
        var p = D.posts[parseInt(String(a || "").replace(/\D/g, ""), 10) - 1];
        if (!p) { line(T.readHint, "dim"); return; }
        line(T.opening + p.title, "dim"); open(p.href);
    });
    def("izle watch", function (a) {
        var i = parseInt(String(a || "").replace(/\D/g, ""), 10) - 1;
        if (!vids) { C.videolar(); return; }
        var v = vids[i]; if (!v) { line(T.watchHint, "dim"); return; }
        line(T.opening + v.title, "dim"); open("https://www.youtube.com/watch?v=" + encodeURIComponent(v.id), true);
    });
    def("coz decode", function (a) {
        if (!a) { line(T.coz, "dim"); return; }
        var r = decode(a);
        if (r == null || !r.trim()) { line(T.cozFail, "err"); return; }
        line("→ " + r, "hi");
        if (r.trim().toLowerCase() === "morpheus") { keys.decoded = 1; save(); say(T.decoded, "dim"); }
    });
    def("temizle clear cls", function () { out.innerHTML = ""; });
    def("eve home exit cikis", function () { line(T.home, "dim"); setTimeout(function () { location.href = D.home; }, 400); });
    def("ipucu hint", function () { say(T.hint[stage()], "dim"); });
    def("bayrak flag", function () {
        if (!count()) { line(T.flagNone, "dim"); return; }
        line(T.flag + " (" + count() + "/4)", "hi");
        ["uyanis", "kader", "zihin", "suphe"].forEach(function (k) { row(has(k) ? "◆" : "·", has(k) ? T.k[k] : "???"); });
    });
    def("sudo", function () { say(T.sudo, "dim"); });
    def("sifirla reset", function () { keys = {}; save(); rain.set(1, "43,212,109"); say(T.reset, "dim"); });
    def("banner", function () { banner("EMİRHAN"); });

    // --- hikâye ---
    def("tavsan rabbit beyaztavsan whiterabbit", function () {
        keys.rabbit = 1; save();
        say(T.rabbit[0], "say"); after(function () { line(T.rabbit[1], "hi"); }); say(T.rabbit[2], "dim");
    });
    def("trinity", function () { T.trinity.forEach(function (s) { say(s, "say"); }); });
    def("morpheus", function () {
        T.morpheus.forEach(function (s) { say(s, "say"); });
        after(function () { T.pills.forEach(function (p) { row(p[0], p[1]); }); waiting = "pill"; });
    });
    def("kirmizi red", function () {
        if (waiting !== "pill") { say(T.noQ, "dim"); return; }
        waiting = null; rain.set(2.1);
        T.red.forEach(function (s, i) { say(s, i ? "say" : "hi"); });
        give("uyanis");
    });
    def("mavi blue", function () {
        if (waiting !== "pill") { say(T.noQ, "dim"); return; }
        waiting = null; keys = {}; save();
        out.innerHTML = ""; rain.set(0.45);
        pause(500); say(T.blue[0], "say"); pause(900); say(T.blue[1], "dim");
        after(function () { setTimeout(function () { rain.set(1); }, 4000); });
    });
    def("kahin oracle", function () {
        if (!has("uyanis")) { say(T.needRed, "say"); return; }
        T.oracle.forEach(function (s) { say(s, "say"); });
        after(function () { T.oracleOpts.forEach(function (p) { row(p[0], p[1]); }); waiting = "fate"; });
    });
    function oracleAnswer(lines) {
        if (waiting !== "fate") { say(T.noQ, "dim"); return; }
        waiting = null;
        lines.forEach(function (s) { say(s, "say"); });
        give("kader");
        pause(300); say(T.vase, "dim");
    }
    def("kader fate", function () { oracleAnswer(T.fate); });
    def("secim choice", function () { oracleAnswer(T.choice); });
    def("kasik spoon", function () {
        if (!has("kader")) { say(T.spoonEarly, "dim"); return; }
        say(T.spoon[0], "dim"); say(T.spoon[1], "say"); give("zihin"); pause(300); say(T.spoon[2], "dim");
    });
    def("smith agentsmith ajan agent", function () {
        if (!has("zihin")) { say(T.smithEarly, "say"); return; }
        rain.set(1.4, "200,255,215");
        T.smith.forEach(function (s, i) { say(s, i === 3 ? "dim" : "say"); });
        after(function () { waiting = "smith"; });
    });
    var OK = ["şüphe", "suphe", "kuşku", "kusku", "soru", "sorgu", "düşünce", "dusunce", "bilinç", "bilinc", "akıl", "akil", "zihin", "irade",
              "doubt", "question", "questioning", "thought", "thinking", "mind", "consciousness", "will", "reason", "awareness"];
    def("cevap answer", function (a) {
        if (waiting !== "smith") { say(T.noQ, "dim"); return; }
        var w = (a || "").trim().toLowerCase().split(/\s+/)[0] || "";
        if (OK.indexOf(w) < 0) { say(T.wrong, "err"); return; }
        waiting = null; rain.set(1, "43,212,109");
        T.right.forEach(function (s, i) { say(s, i === 2 ? "dim" : "say"); });
        give("suphe");
    });
    def("neo theone", function () {
        var miss = ["uyanis", "kader", "zihin", "suphe"].filter(function (k) { return !has(k); });
        if (miss.length) { say(T.neoEarly + miss.map(function (k) { return "???"; }).join(" · ") + " (" + count() + "/4)", "say"); return; }
        rain.set(0.08, "255,255,255");
        document.body.classList.add("flash");
        T.final.forEach(function (s, i) { if (i === 3) { pause(500); say(s, "hi", 45); pause(500); } else say(s, i === 7 ? "gold" : "say", 22); });
        after(function () { line(frag(T.finalMail, link(D.email, "mailto:" + D.email))); setTimeout(function () { document.body.classList.remove("flash"); rain.set(1, "43,212,109"); }, 5000); });
    });
    def("matrix", function () { say(T.matrix, "say"); rain.set(3); setTimeout(function () { rain.set(1); }, 2500); });
    def("gercek real reality", function () {
        say(T.real[0], "say");
        after(function () { line(frag(T.real[1], link(D.berkeley.title, D.berkeley.href)), "dim"); });
    });

    /* ---------------- giriş satırı ---------------- */
    var hist = [], hi = 0;
    function norm(s) { return s.toLowerCase().replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i"); }
    function run(raw) {
        var s = raw.trim();
        line(frag((function () { var b = document.createElement("b"); b.textContent = T.host + ":~$ "; return b; })(), s), "cmd");
        if (!s) return;
        hist.push(s); hi = hist.length;
        var sp = s.indexOf(" "), name = norm(sp < 0 ? s : s.slice(0, sp)), arg = sp < 0 ? "" : s.slice(sp + 1);
        name = name.replace(/-/g, "");
        // seçim beklerken tek kelimelik cevaplar
        if (C[name]) { C[name](arg); return; }
        line(T.unknown + s.split(" ")[0] + T.unknown2, "err");
    }
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { var v = input.value; input.value = ""; after(function () { run(v); }); }   // yazılan satır bitmeden araya girmesin
        else if (e.key === "ArrowUp") { if (hi > 0) { hi--; input.value = hist[hi]; } e.preventDefault(); }
        else if (e.key === "ArrowDown") { if (hi < hist.length - 1) { hi++; input.value = hist[hi]; } else { hi = hist.length; input.value = ""; } e.preventDefault(); }
        else if (e.key === "Tab") {
            e.preventDefault();
            var v2 = norm(input.value.trim()); if (!v2 || v2.indexOf(" ") >= 0) return;
            var visible = T.help.map(function (h) { return h[0].split(" ")[0]; });
            var m = visible.filter(function (n) { return n.indexOf(v2) === 0; });
            if (m.length === 1) input.value = m[0] + " ";
        }
    });
    document.querySelector(".term").addEventListener("click", function (e) { if (!e.target.closest("a, button") && !window.getSelection().toString()) input.focus(); });
    document.querySelectorAll(".term-chips button").forEach(function (b) { b.addEventListener("click", function () { after(function () { run(b.textContent); }); }); });

    /* ---------------- açılış ---------------- */
    T.boot.forEach(function (s) { say(s, "dim", 12); });
    after(function () { banner("EMİRHAN"); });
    T.hello.forEach(function (s) { say(s, "say", 18); });
    after(function () { if (count()) line("◆ " + count() + "/4 · " + (TR ? "kaldığın yerden devam: ipucu" : "continue where you left off: hint"), "gold"); input.focus({ preventScroll: true }); });
})();
