/* =========================================================
   Luoma – sovelluksen toiminta
   Kaikki tiedot ovat demoa ja nollautuvat, kun sivu suljetaan.
   ========================================================= */

(function () {
    "use strict";


    /* ---------- Asetukset ---------- */

    const TOOLS = ["Sora", "Veo", "Runway", "Kling", "Pika", "Luma", "Hailuo", "Midjourney Video", "Muu"];
    const MONTHLY_POOL = 2000;   // kuukauden palkintopotti euroina
    const CREATOR_SHARE = 0.9;   // tekijä saa 90 % tipeistä
    const THEME_KEY = "luoma-theme";


    /* ---------- Esimerkkidata (keksittyjä kanavia ja videoita) ---------- */

    const DEMO_CREATORS = {
        revontuli: { name: "Revontulistudio", bio: "Pohjoisen valon unikuvia. Teen 30–60 sekunnin tunnelmavideoita.", hue: 200, subscribers: 48200 },
        pikselimetsa: { name: "Pikselimetsä", bio: "Kaupunkeja, jotka kasvavat takaisin luonnoksi.", hue: 130, subscribers: 21700 },
        kaukoputki: { name: "Kaukoputki", bio: "Lyhyitä scifi-tarinoita tulevaisuuden Suomesta.", hue: 260, subscribers: 96400 },
        unikuvat: { name: "Unikuvat", bio: "Surrealistisia leijuvia maailmoja.", hue: 330, subscribers: 12900 }
    };

    // age = montako päivää sitten julkaistu, seed = minkä näköinen animaatio piirretään
    const DEMO_VIDEOS = [
        { id: "v1lasimeri", title: "Lasimeren aamu", creator: "revontuli", tool: "Veo", seed: 211, duration: 42, views: 18420, likes: 1320, age: 2, description: "Aurinko nousee lasisen meren yllä.", prompt: "sunrise over a glass sea, slow dolly" },
        { id: "v2metsakaupunki", title: "Kaupunki joka kasvoi metsäksi", creator: "pikselimetsa", tool: "Runway", seed: 58, duration: 55, views: 9730, likes: 860, age: 5, description: "Tuhannen vuoden aikahyppy yhdessä minuutissa.", prompt: "city overgrown by forest, timelapse" },
        { id: "v3majakka", title: "Majakan viimeinen yö", creator: "kaukoputki", tool: "Sora", seed: 303, duration: 61, views: 122110, likes: 8045, age: 3, description: "Majakanvartija sammuttaa valon viimeisen kerran.", prompt: "lighthouse at night, stars, cinematic" },
        { id: "v4pilvilaiva", title: "Pilvilaiva", creator: "unikuvat", tool: "Kling", seed: 77, duration: 38, views: 6120, likes: 540, age: 9, description: "Purjelaiva seilaa pilvimeren yllä.", prompt: "sailing ship above clouds, dreamy" },
        { id: "v5dyynit", title: "Hiekkadyynien laulu", creator: "revontuli", tool: "Luma", seed: 145, duration: 47, views: 4410, likes: 390, age: 12, description: "Tuuli piirtää kuvioita dyyneihin.", prompt: "wind over dunes, golden hour" },
        { id: "v6talvi2099", title: "Talvipäivänseisaus 2099", creator: "kaukoputki", tool: "Veo", seed: 96, duration: 58, views: 52800, likes: 4104, age: 6, description: "Pisin yö, kun aurinkoa ei enää odoteta.", prompt: "polar night future village" },
        { id: "v7kuu", title: "Kuun kasvihuone", creator: "unikuvat", tool: "Pika", seed: 412, duration: 33, views: 3050, likes: 270, age: 1, description: "Tomaatteja kasvaa kraatterin reunalla.", prompt: "greenhouse on the moon" },
        { id: "v8vuono", title: "Sumuinen vuono", creator: "pikselimetsa", tool: "Hailuo", seed: 189, duration: 50, views: 7290, likes: 615, age: 4, description: "Aamusumu nousee vuonon vesiltä.", prompt: "misty fjord morning, aerial" },
        { id: "v9saaristo", title: "Saariston kesäyö", creator: "revontuli", tool: "Sora", seed: 520, duration: 44, views: 15600, likes: 1210, age: 8, description: "Aurinko ei laske ollenkaan.", prompt: "archipelago midsummer night" },
        { id: "v10asema", title: "Avaruusasema Lapin yllä", creator: "kaukoputki", tool: "Runway", seed: 333, duration: 52, views: 33400, likes: 2650, age: 10, description: "Kiertorata kulkee revontulten läpi.", prompt: "space station over lapland aurora" },
        { id: "v11kukat", title: "Lasikukkien niitty", creator: "unikuvat", tool: "Midjourney Video", seed: 640, duration: 29, views: 8900, likes: 930, age: 2, description: "Kukat soivat kuin kellot tuulessa.", prompt: "meadow of glass flowers, chimes" },
        { id: "v12silta", title: "Silta pilvien yli", creator: "pikselimetsa", tool: "Kling", seed: 271, duration: 40, views: 11200, likes: 880, age: 7, description: "Vanha rautatiesilta, joka jatkuu taivaalle.", prompt: "railway bridge into clouds" }
    ];

    const DEMO_TIPS = [
        { creator: "kaukoputki", amount: 5 },
        { creator: "kaukoputki", amount: 3 },
        { creator: "revontuli", amount: 5 },
        { creator: "revontuli", amount: 1 },
        { creator: "pikselimetsa", amount: 3 },
        { creator: "kaukoputki", amount: 5 },
        { creator: "unikuvat", amount: 1 }
    ];


    /* ---------- Sovelluksen tila ---------- */

    const state = {
        creators: { ...DEMO_CREATORS },
        videos: DEMO_VIDEOS.map(video => ({ ...video, kind: "demo" })),
        tips: DEMO_TIPS.map(tip => ({ ...tip })),
        likedVideoIds: new Set(),
        subscribedCreatorIds: new Set(["kaukoputki"]),
        toolFilter: "Kaikki",
        searchText: ""
    };


    /* ---------- Kuvakkeet ---------- */

    const ICONS = {
        home: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor"/></svg>',
        fire: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z" fill="currentColor"/></svg>',
        subscriptions: '<svg width="22" height="22" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 4h12M10 11v6l5-3z" stroke="currentColor" stroke-width="2" fill="currentColor"/></svg>',
        heart: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>',
        heartSmall: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>',
        money: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 9a3 3 0 00-3-1.5c-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2A3.2 3.2 0 019 15M12 6v12" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
        shield: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
        sun: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        moon: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="currentColor"/></svg>',
        play: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
        pause: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
        flag: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 21V4h11l-1.5 4L16 12H7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        share: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-5 4-10 11-11z" fill="currentColor"/></svg>'
    };


    /* ---------- Pienet apufunktiot ---------- */

    const app = document.getElementById("app");

    // Estää käyttäjän tekstiä muuttumasta HTML-koodiksi
    function escapeHtml(value) {
        const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return String(value ?? "").replace(/[&<>"']/g, character => replacements[character]);
    }

    function formatEuros(amount) {
        return amount.toLocaleString("fi-FI", { style: "currency", currency: "EUR" });
    }

    // 18420 → "18,4 t."
    function formatCount(number) {
        return new Intl.NumberFormat("fi-FI", { notation: "compact", maximumFractionDigits: 1 }).format(number || 0);
    }

    // 65 → "1:05"
    function formatDuration(seconds) {
        const total = Math.max(0, Math.round(seconds || 0));
        const minutes = Math.floor(total / 60);
        const rest = String(total % 60).padStart(2, "0");
        return minutes + ":" + rest;
    }

    function formatAge(days) {
        const d = Math.max(1, Math.round(days));
        if (d === 1) return "1 päivä sitten";
        if (d < 7) return d + " päivää sitten";
        if (d < 14) return "1 viikko sitten";
        return Math.round(d / 7) + " viikkoa sitten";
    }

    function currentMonthName() {
        return new Date().toLocaleDateString("fi-FI", { month: "long", year: "numeric" });
    }

    function daysLeftInMonth() {
        const today = new Date();
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        return lastDay - today.getDate();
    }

    function createVideoId() {
        return "v" + Math.random().toString(36).slice(2, 10);
    }

    function getCreator(creatorId) {
        return state.creators[creatorId] || { name: "Tuntematon tekijä", hue: 220, subscribers: 0 };
    }

    function findVideo(videoId) {
        return state.videos.find(video => video.id === videoId);
    }

    function showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(showToast.timer);
        showToast.timer = setTimeout(() => toast.classList.remove("show"), 3400);
    }


    /* ---------- Esimerkkivideoiden animaatio ----------
       Jokainen esimerkkivideo on koodilla piirretty maisema.
       Sama seed tuottaa aina saman näköisen maiseman. */

    function createRandom(seed) {
        let value = (seed * 7919) % 2147483646 + 1;
        return function () {
            value = (value * 16807) % 2147483647;
            return value / 2147483647;
        };
    }

    function drawScene(canvas, seed, time) {
        const ctx = canvas.getContext("2d");
        const width = canvas.width;
        const height = canvas.height;
        const random = createRandom(seed);
        const hue = random() * 360;
        const isNight = seed % 3 === 0;

        // Taivas
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, `hsl(${hue}, ${isNight ? 45 : 72}%, ${isNight ? 11 : 60}%)`);
        sky.addColorStop(1, `hsl(${hue + 50}, ${isNight ? 50 : 85}%, ${isNight ? 30 : 88}%)`);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Tähdet yöllä
        if (isNight) {
            ctx.fillStyle = "#fff";
            for (let i = 0; i < 70; i++) {
                const starX = random() * width;
                const starY = random() * height * 0.55;
                ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2 + i));
                ctx.fillRect(starX, starY, width / 500 + 1, width / 500 + 1);
            }
            ctx.globalAlpha = 1;
        }

        // Aurinko tai kuu
        const sunX = width * (0.25 + 0.5 * random()) + Math.sin(time * 0.12) * width * 0.04;
        const sunY = height * (0.26 + 0.16 * random()) + Math.sin(time * 0.2) * height * 0.015;
        ctx.fillStyle = isNight ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.25)";
        ctx.beginPath();
        ctx.arc(sunX, sunY, height * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? `hsla(${hue + 20}, 40%, 92%, .95)` : `hsla(${hue + 30}, 100%, 96%, .95)`;
        ctx.beginPath();
        ctx.arc(sunX, sunY, height * 0.11, 0, Math.PI * 2);
        ctx.fill();

        // Neljä liikkuvaa mäkikerrosta, takimmaisesta etummaiseen
        for (let layer = 0; layer < 4; layer++) {
            const baseY = height * (0.5 + layer * 0.12);
            const amplitude = height * (0.05 + random() * 0.07);
            const waveA = 1 + random() * 2;
            const waveB = 3 + random() * 4;
            const speed = (layer + 1) * 0.05;
            const phase = random() * 7;
            const lightness = isNight ? 24 - layer * 5 : 62 - layer * 12;

            ctx.fillStyle = `hsl(${hue + 20 + layer * 12}, ${isNight ? 30 : 45}%, ${lightness}%)`;
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width + 1; x += width / 80) {
                const angle = (x / width) * Math.PI * 2;
                const wave = Math.sin(angle * waveA + phase + time * speed) * 0.7
                    + Math.sin(angle * waveB + phase * 2 + time * speed * 1.7) * 0.3;
                ctx.lineTo(x, baseY - amplitude * wave);
            }
            ctx.lineTo(width, height);
            ctx.fill();
        }
    }

    // Pikkukuvat piirretään kerran ja tallennetaan muistiin
    const thumbnailCache = {};

    function getThumbnail(seed) {
        if (!thumbnailCache[seed]) {
            const canvas = document.createElement("canvas");
            canvas.width = 480;
            canvas.height = 270;
            drawScene(canvas, seed, 3);
            thumbnailCache[seed] = canvas.toDataURL("image/jpeg", 0.82);
        }
        return thumbnailCache[seed];
    }


    /* ---------- Suositukset ja ansiot ---------- */

    // Etusivun järjestys: suosio, tykkäysprosentti, tuoreus, tilatut kanavat ja tykätyt työkalut
    function recommendationScore(video) {
        const likedVideos = state.videos.filter(v => state.likedVideoIds.has(v.id));
        let score = Math.log10((video.views || 0) + 10) * 10;
        score += (video.likes || 0) / (video.views || 1) * 200;
        score -= (video.age || 0) * 0.6;
        if (state.subscribedCreatorIds.has(video.creator)) score += 8;
        if (likedVideos.some(v => v.tool === video.tool)) score += 4;
        if (video.creator === "oma") score += 50;
        return score;
    }

    // Laskee jokaiselle tekijälle tipit, osuuden potista ja kokonaisansiot
    function calculateEarnings() {
        const byCreator = {};

        function entryFor(creatorId) {
            if (!byCreator[creatorId]) {
                byCreator[creatorId] = { id: creatorId, videos: 0, views: 0, tips: 0 };
            }
            return byCreator[creatorId];
        }

        state.videos.forEach(video => {
            const entry = entryFor(video.creator);
            entry.videos += 1;
            entry.views += video.views || 0;
        });

        state.tips.forEach(tip => {
            entryFor(tip.creator).tips += tip.amount;
        });

        const entries = Object.values(byCreator);
        const totalViews = entries.reduce((sum, entry) => sum + entry.views, 0) || 1;

        return entries
            .map(entry => {
                const fromTips = entry.tips * CREATOR_SHARE;
                const fromPool = MONTHLY_POOL * entry.views / totalViews;
                return { ...entry, fromTips, fromPool, total: fromTips + fromPool };
            })
            .sort((a, b) => b.total - a.total);
    }


    /* ---------- HTML-palat ---------- */

    function avatarHtml(creatorId, className = "avatar") {
        const creator = getCreator(creatorId);
        const initial = escapeHtml((creator.name || "?")[0]);
        return `<span class="${className}" style="background:hsl(${Number(creator.hue) || 0},60%,45%)">${initial}</span>`;
    }

    function aiBadgeHtml(video) {
        return `<span class="ai-badge"><i class="ai-dot"></i>AI · ${escapeHtml(video.tool)}</span>`;
    }

    function durationHtml(video) {
        return video.duration ? `<span class="duration">${formatDuration(video.duration)}</span>` : "";
    }

    function videoCardHtml(video) {
        const creator = getCreator(video.creator);
        return `
      <a class="card" href="#v-${escapeHtml(video.id)}">
        <div class="thumb">
          <img src="${getThumbnail(video.seed)}" alt="" loading="lazy">
          ${aiBadgeHtml(video)}
          ${durationHtml(video)}
        </div>
        <div class="card-info">
          ${avatarHtml(video.creator)}
          <div>
            <h3>${escapeHtml(video.title)}</h3>
            <div class="meta">
              ${escapeHtml(creator.name)}<br>
              <span data-views="${escapeHtml(video.id)}">${formatCount(video.views)}</span> katselua · ${formatAge(video.age || 0)}
            </div>
          </div>
        </div>
      </a>`;
    }

    function filterChipsHtml() {
        const usedTools = TOOLS.filter(tool => state.videos.some(video => video.tool === tool));
        const options = ["Kaikki", ...usedTools];
        const buttons = options.map(tool => {
            const activeClass = state.toolFilter === tool ? " active" : "";
            return `<button class="chip${activeClass}" data-tool="${escapeHtml(tool)}">${escapeHtml(tool)}</button>`;
        });
        return `<div class="chips" role="group" aria-label="Suodata työkalun mukaan">${buttons.join("")}</div>`;
    }


    /* ---------- Teema (vaalea / tumma) ---------- */

    const themeButton = document.getElementById("theme-button");

    function getCurrentTheme() {
        const chosen = document.documentElement.dataset.theme;
        if (chosen) return chosen;
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    function updateThemeButton() {
        const isDark = getCurrentTheme() === "dark";
        themeButton.innerHTML = isDark ? ICONS.sun : ICONS.moon;
        themeButton.title = isDark ? "Vaihda vaaleaan tilaan" : "Vaihda tummaan tilaan";
    }

    function toggleTheme() {
        const newTheme = getCurrentTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = newTheme;
        try {
            localStorage.setItem(THEME_KEY, newTheme);
        } catch (error) {
            // Selain ei salli tallennusta: teema vaihtuu silti tälle käynnille
        }
        updateThemeButton();
    }


    /* ---------- Sivuvalikko ---------- */

    function isMobile() {
        return window.matchMedia("(max-width: 800px)").matches;
    }

    function toggleSidebar() {
        if (isMobile()) {
            document.body.classList.toggle("sidebar-open");
        } else {
            document.body.classList.toggle("sidebar-small");
        }
    }

    function navLinkHtml(hash, icon, label, isActive) {
        return `<a href="#${hash}" class="${isActive ? "active" : ""}">${icon}<span>${label}</span></a>`;
    }

    function renderSidebar(page) {
        const subscribed = [...state.subscribedCreatorIds].filter(id => state.creators[id]);

        const subscriptionLinks = subscribed.length
            ? subscribed.map(id => `<a href="#c-${escapeHtml(id)}">${avatarHtml(id, "nav-avatar")}<span>${escapeHtml(getCreator(id).name)}</span></a>`).join("")
            : '<p class="meta nav-note">Et ole vielä tilannut kanavia.</p>';

        document.getElementById("nav").innerHTML = `
      ${navLinkHtml("", ICONS.home, "Etusivu", page === "home")}
      ${navLinkHtml("suosituimmat", ICONS.fire, "Suosituimmat", page === "suosituimmat")}
      ${navLinkHtml("tilaukset", ICONS.subscriptions, "Tilaukset", page === "tilaukset")}
      ${navLinkHtml("tykatyt", ICONS.heart, "Tykätyt", page === "tykatyt")}
      <hr>
      ${navLinkHtml("ansiot", ICONS.money, "Ansiot", page === "ansiot")}
      ${navLinkHtml("saannot", ICONS.shield, "Säännöt", page === "saannot")}
      <div class="nav-extra">
        <hr>
        <div class="nav-heading">Tilaukset</div>
        ${subscriptionLinks}
        <hr>
        <p class="meta nav-note">Luoma on prototyyppi. Rahasummat ovat demoa, eikä oikeaa rahaa liiku.</p>
      </div>`;
    }


    /* ---------- Videosoitin ---------- */

    let stopCurrentPlayer = function () { };

    function addView(video) {
        video.views = (video.views || 0) + 1;
        document.querySelectorAll(`[data-views="${video.id}"]`).forEach(element => {
            element.textContent = formatCount(video.views);
        });
    }

    // Käyttäjän lataama oikea videotiedosto
    function mountFilePlayer(container, video) {
        container.innerHTML = `<video controls autoplay playsinline src="${escapeHtml(video.fileUrl)}"></video>`;
        const element = container.querySelector("video");
        let viewCounted = false;

        element.addEventListener("play", () => {
            if (!viewCounted) {
                viewCounted = true;
                addView(video);
            }
        });

        stopCurrentPlayer = () => element.pause();
    }

    // Esimerkkivideo tai linkki: piirretty animaatio omilla ohjaimilla
    function mountAnimatedPlayer(container, video) {
        const externalNotice = video.kind === "link"
            ? `<div class="external"><div>
           <p>Tämä video on julkaistu ulkoisessa palvelussa.</p>
           <a href="${escapeHtml(video.url)}" target="_blank" rel="noopener noreferrer">Katso alkuperäinen ↗</a>
         </div></div>`
            : "";

        container.innerHTML = `
      <canvas></canvas>
      <div class="controls">
        <button class="play-toggle" aria-label="Toista tai pysäytä"></button>
        <div class="progress"><b class="progress-fill"></b></div>
        <time></time>
      </div>
      <button class="big-play play-toggle" aria-label="Toista">${ICONS.play}</button>
      ${externalNotice}`;

        const canvas = container.querySelector("canvas");
        const playButton = container.querySelector(".controls .play-toggle");
        const bigPlayButton = container.querySelector(".big-play");
        const progressBar = container.querySelector(".progress");
        const progressFill = container.querySelector(".progress-fill");
        const timeLabel = container.querySelector("time");
        const length = video.duration || 45;

        let time = 0;
        let playing = video.kind !== "link";
        let lastFrame = 0;
        let frameRequest = 0;
        let viewCounted = false;

        if (playing) {
            viewCounted = true;
            addView(video);
        }

        function resizeCanvas() {
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.max(320, Math.round(container.clientWidth * pixelRatio));
            canvas.height = Math.round(canvas.width * 9 / 16);
            drawScene(canvas, video.seed, time);
        }

        function updateControls() {
            playButton.innerHTML = playing ? ICONS.pause : ICONS.play;
            bigPlayButton.hidden = playing || time > 0;
            progressFill.style.width = (time / length * 100) + "%";
            timeLabel.textContent = formatDuration(time) + " / " + formatDuration(length);
        }

        function nextFrame(timestamp) {
            if (playing) {
                const elapsed = (timestamp - (lastFrame || timestamp)) / 1000;
                time += Math.min(0.1, elapsed);
                if (time >= length) {
                    time = length;
                    playing = false;
                }
            }
            lastFrame = timestamp;
            drawScene(canvas, video.seed, time);
            updateControls();
            frameRequest = requestAnimationFrame(nextFrame);
        }

        function togglePlay() {
            if (time >= length) time = 0;
            playing = !playing;
            lastFrame = 0;
            if (playing && !viewCounted) {
                viewCounted = true;
                addView(video);
            }
        }

        function seek(event) {
            const box = progressBar.getBoundingClientRect();
            const position = (event.clientX - box.left) / box.width;
            time = length * Math.min(1, Math.max(0, position));
        }

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(container);

        container.querySelectorAll(".play-toggle").forEach(button => button.addEventListener("click", togglePlay));
        canvas.addEventListener("click", togglePlay);
        progressBar.addEventListener("click", seek);

        frameRequest = requestAnimationFrame(nextFrame);

        stopCurrentPlayer = () => {
            cancelAnimationFrame(frameRequest);
            resizeObserver.disconnect();
        };
    }

    function mountPlayer(container, video) {
        stopCurrentPlayer();
        if (video.kind === "file" && video.fileUrl) {
            mountFilePlayer(container, video);
        } else {
            mountAnimatedPlayer(container, video);
        }
    }


    /* ---------- Videolistat (etusivu, suosituimmat, tilaukset, tykätyt) ---------- */

    function applyFilters(videos) {
        const search = state.searchText.toLowerCase();
        return videos.filter(video => {
            const toolMatches = state.toolFilter === "Kaikki" || video.tool === state.toolFilter;
            const searchable = [video.title, video.tool, getCreator(video.creator).name, video.description].join(" ").toLowerCase();
            const searchMatches = !search || searchable.includes(search);
            return toolMatches && searchMatches;
        });
    }

    function renderVideoList(title, subtitle, videos, emptyMessage) {
        const visible = applyFilters(videos);
        const isFiltering = state.searchText || state.toolFilter !== "Kaikki";

        const content = visible.length
            ? `<div class="grid">${visible.map(videoCardHtml).join("")}</div>`
            : `<div class="empty">${isFiltering ? "Ei osumia. Kokeile toista hakua tai työkalua." : emptyMessage}</div>`;

        app.innerHTML = `
      ${filterChipsHtml()}
      <div class="section-head"><h2>${escapeHtml(title)}</h2><span>${escapeHtml(subtitle)}</span></div>
      ${content}
      <p class="footnote">Kaikki videot on tehty tekoälyllä, ja jokaisessa näkyy käytetty työkalu. Esimerkkikanavat ovat keksittyjä.</p>`;

        app.querySelectorAll("[data-tool]").forEach(button => {
            button.addEventListener("click", () => {
                state.toolFilter = button.dataset.tool;
                render({ keepScroll: true });
            });
        });
    }

    function renderHomePage() {
        const sorted = [...state.videos].sort((a, b) => recommendationScore(b) - recommendationScore(a));
        if (state.searchText) {
            renderVideoList("Hakutulokset: " + state.searchText, "", sorted, "Ei vielä videoita.");
        } else {
            renderVideoList("Suosittua sinulle", "Tilaamiesi kanavien ja suosion mukaan", sorted, "Ei vielä videoita.");
        }
    }

    function renderPopularPage() {
        const sorted = [...state.videos].sort((a, b) => b.views - a.views);
        renderVideoList("Suosituimmat", "Eniten katsotut", sorted, "Ei vielä videoita.");
    }

    function renderSubscriptionsPage() {
        const videos = state.videos
            .filter(video => state.subscribedCreatorIds.has(video.creator))
            .sort((a, b) => (a.age || 0) - (b.age || 0));
        renderVideoList("Tilaukset", "Tilaamiesi kanavien uusimmat", videos, "Et ole vielä tilannut kanavia. Paina videon alla Tilaa.");
    }

    function renderLikedPage() {
        const videos = state.videos.filter(video => state.likedVideoIds.has(video.id));
        renderVideoList("Tykätyt videot", "", videos, "Et ole vielä tykännyt videoista.");
    }


    /* ---------- Katselusivu ---------- */

    function getRecommendations(video) {
        return state.videos
            .filter(other => other.id !== video.id)
            .sort((a, b) => {
                const sameCreator = (b.creator === video.creator) - (a.creator === video.creator);
                const sameTool = (b.tool === video.tool) - (a.tool === video.tool);
                return sameCreator || sameTool || recommendationScore(b) - recommendationScore(a);
            })
            .slice(0, 10);
    }

    function recommendationHtml(video) {
        return `
      <a class="rec-item" href="#v-${escapeHtml(video.id)}">
        <div class="thumb">
          <img src="${getThumbnail(video.seed)}" alt="" loading="lazy">
          ${durationHtml(video)}
        </div>
        <div>
          <h3>${escapeHtml(video.title)}</h3>
          <div class="meta">${escapeHtml(getCreator(video.creator).name)}<br>${formatCount(video.views)} katselua · AI · ${escapeHtml(video.tool)}</div>
        </div>
      </a>`;
    }

    // Kanavan tiedot ja painikkeet videon alla. Piirretään uudelleen, kun tilaus tai tykkäys muuttuu.
    function renderVideoActions(video) {
        const creator = getCreator(video.creator);
        const isSubscribed = state.subscribedCreatorIds.has(video.creator);
        const isLiked = state.likedVideoIds.has(video.id);
        const subscriberCount = (creator.subscribers || 0) + (isSubscribed ? 1 : 0);

        const actions = document.getElementById("actions");
        actions.innerHTML = `
      <a class="channel-link" href="#c-${escapeHtml(video.creator)}">
        ${avatarHtml(video.creator)}
        <span><b>${escapeHtml(creator.name)}</b><br><span class="meta">${formatCount(subscriberCount)} tilaajaa</span></span>
      </a>
      <button class="pill ${isSubscribed ? "" : "dark"}" id="subscribe-button">${isSubscribed ? "Tilattu" : "Tilaa"}</button>
      <button class="pill ${isLiked ? "accent" : ""}" id="like-button">${ICONS.heartSmall} ${formatCount(video.likes)}</button>
      <button class="pill" id="share-button">${ICONS.share} Jaa</button>
      <button class="pill" id="report-button">${ICONS.flag} Ilmoita</button>`;

        document.getElementById("subscribe-button").addEventListener("click", () => {
            toggleSubscription(video.creator);
            renderVideoActions(video);
            renderSidebar("v");
        });

        document.getElementById("like-button").addEventListener("click", () => {
            toggleLike(video);
            renderVideoActions(video);
        });

        document.getElementById("share-button").addEventListener("click", shareCurrentPage);

        document.getElementById("report-button").addEventListener("click", () => {
            showToast("Ilmoitus vastaanotettu. Moderaattori tarkistaa videon.");
        });
    }

    function toggleSubscription(creatorId) {
        const name = getCreator(creatorId).name;
        if (state.subscribedCreatorIds.has(creatorId)) {
            state.subscribedCreatorIds.delete(creatorId);
            showToast("Tilaus peruttu.");
        } else {
            state.subscribedCreatorIds.add(creatorId);
            showToast("Tilasit kanavan " + name + ".");
        }
    }

    function toggleLike(video) {
        if (state.likedVideoIds.has(video.id)) {
            state.likedVideoIds.delete(video.id);
            video.likes -= 1;
        } else {
            state.likedVideoIds.add(video.id);
            video.likes += 1;
        }
    }

    async function shareCurrentPage() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast("Linkki kopioitu.");
        } catch (error) {
            showToast("Kopioi linkki osoiteriviltä.");
        }
    }

    function giveTip(video, amount) {
        state.tips.push({ creator: video.creator, amount: amount });
        const name = getCreator(video.creator).name;
        showToast(`Kiitos! ${name} saa ${formatEuros(amount * CREATOR_SHARE)} (demo, rahaa ei siirry).`);
    }

    function renderWatchPage(videoId) {
        const video = findVideo(videoId);
        if (!video) {
            app.innerHTML = '<div class="empty">Videota ei löytynyt. <a href="#">Etusivulle</a></div>';
            return;
        }

        const promptHtml = video.prompt ? `<p class="meta">Kehote: “${escapeHtml(video.prompt)}”</p>` : "";
        const tipButtons = [1, 3, 5].map(amount => `<button class="pill accent" data-tip="${amount}">${amount} €</button>`).join("");

        app.innerHTML = `
      <div class="watch">
        <div>
          <div class="player" id="player"></div>
          <h1 class="video-title">${escapeHtml(video.title)}</h1>
          <div class="actions" id="actions"></div>

          <div class="description">
            <div class="description-head">
              <span class="ai-label"><i class="ai-dot"></i>AI-luotu · ${escapeHtml(video.tool)}</span>
              <span><span data-views="${escapeHtml(video.id)}">${formatCount(video.views)}</span> katselua · ${formatAge(video.age || 0)}</span>
            </div>
            ${video.description ? `<p>${escapeHtml(video.description)}</p>` : ""}
            ${promptHtml}
            <p class="meta">Tämä video on tehty tekoälyllä. Tekijä on vahvistanut, ettei videossa esiinny tunnistettavia oikeita ihmisiä ilman lupaa.</p>
          </div>

          <div class="tip-box">
            <b>Tue tekijää</b>
            <span class="meta">Tekijä saa 90 %</span>
            ${tipButtons}
          </div>
        </div>

        <aside class="recommendations">
          ${getRecommendations(video).map(recommendationHtml).join("")}
        </aside>
      </div>`;

        renderVideoActions(video);
        mountPlayer(document.getElementById("player"), video);

        app.querySelectorAll("[data-tip]").forEach(button => {
            button.addEventListener("click", () => giveTip(video, Number(button.dataset.tip)));
        });
    }


    /* ---------- Kanavasivu ---------- */

    function renderChannelPage(creatorId) {
        const creator = getCreator(creatorId);
        const videos = state.videos.filter(video => video.creator === creatorId);
        const earnings = calculateEarnings().find(entry => entry.id === creatorId);
        const isSubscribed = state.subscribedCreatorIds.has(creatorId);
        const hue = Number(creator.hue) || 0;

        const videoList = videos.length
            ? `<div class="grid">${videos.map(videoCardHtml).join("")}</div>`
            : '<div class="empty">Kanavalla ei ole vielä videoita.</div>';

        app.innerHTML = `
      <div class="banner" style="background:linear-gradient(120deg,hsl(${hue},60%,40%),hsl(${hue + 50},65%,55%))"></div>
      <div class="channel-head">
        ${avatarHtml(creatorId)}
        <div class="channel-text">
          <h1>${escapeHtml(creator.name)}</h1>
          <p class="meta">${formatCount(creator.subscribers || 0)} tilaajaa · ${videos.length} videota · tämän kuun ansiot ${formatEuros(earnings ? earnings.total : 0)} (demo)</p>
          <p>${escapeHtml(creator.bio || "")}</p>
        </div>
        <button class="pill ${isSubscribed ? "" : "dark"}" id="channel-subscribe">${isSubscribed ? "Tilattu" : "Tilaa"}</button>
      </div>
      ${videoList}`;

        document.getElementById("channel-subscribe").addEventListener("click", () => {
            toggleSubscription(creatorId);
            render({ keepScroll: true });
        });
    }


    /* ---------- Ansiot-sivu ---------- */

    function renderEarningsPage() {
        const earnings = calculateEarnings();
        const highest = Math.max(1, ...earnings.map(entry => entry.total));
        const grandTotal = earnings.reduce((sum, entry) => sum + entry.total, 0);

        const rows = earnings.map(entry => `
      <tr>
        <td>
          <a href="#c-${escapeHtml(entry.id)}">${escapeHtml(getCreator(entry.id).name)}</a>
          <div class="bar"><b class="bar-fill" style="width:${entry.total / highest * 100}%"></b></div>
        </td>
        <td>${entry.videos}</td>
        <td>${formatCount(entry.views)}</td>
        <td>${formatEuros(entry.tips)}</td>
        <td>${formatEuros(entry.fromTips)}</td>
        <td>${formatEuros(entry.fromPool)}</td>
        <td><b>${formatEuros(entry.total)}</b></td>
      </tr>`).join("");

        app.innerHTML = `
      <h1 class="page-title">Näin tekijät ansaitsevat</h1>
      <p class="meta">Demo: luvut ovat kuvitteellisia, eikä oikeaa rahaa liiku.</p>

      <div class="boxes">
        <div class="box pool">
          <div>Palkintopotti, ${escapeHtml(currentMonthName())}</div>
          <div class="pool-amount">${formatEuros(MONTHLY_POOL).replace(",00", "")}</div>
          <p>Jaetaan katselujen mukaan. Kuukautta jäljellä ${daysLeftInMonth()} pv.</p>
        </div>
        <div class="box">
          <h2>1. Katsojien tipit</h2>
          <p>Katsoja voi antaa videolle 1, 3 tai 5 euron tipin. Tekijä saa 90 %, alusta pitää 10 % maksuliikenteen ja ylläpidon kuluihin.</p>
        </div>
        <div class="box">
          <h2>2. Kuukauden palkintopotti</h2>
          <p>Alusta varaa joka kuukausi potin mainos- ja tilaustuloista. Se jaetaan tekijöille sen mukaan, kuinka suuri osa katseluista on heidän videoillaan.</p>
        </div>
      </div>

      <h2>Tekijöille yhteensä ${formatEuros(grandTotal)}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Tekijä</th><th>Videot</th><th>Katselut</th><th>Tipit</th><th>Tekijälle 90 %</th><th>Potista</th><th>Yhteensä</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    }


    /* ---------- Säännöt-sivu ---------- */

    function renderRulesPage() {
        app.innerHTML = `
      <h1 class="page-title">Säännöt</h1>
      <p class="meta intro">Tekoälyvideot ovat tervetulleita, kun ne on merkitty rehellisesti eivätkä ne vahingoita ketään.</p>
      <ol class="rules">
        <li><b>Jokainen video merkitään tekoälyn tekemäksi.</b> Merkintää ei voi poistaa, ja latauksessa kerrotaan käytetty työkalu.</li>
        <li><b>Ei deepfakeja oikeista ihmisistä.</b> Tunnistettavaa oikeaa henkilöä ei saa esittää ilman hänen kirjallista lupaansa. Tämä koskee myös julkisuuden henkilöitä.</li>
        <li><b>Ei harhaanjohtavia ”uutisia”.</b> Videot, jotka esittävät keksittyjä tapahtumia ikään kuin todellisina, poistetaan.</li>
        <li><b>Videot tehdään muualla.</b> Luoma ei generoi videoita itse, vaan tekijät lataavat valmiin videon tai linkin. Näin alusta pysyy kevyenä ja tulot voidaan ohjata tekijöille.</li>
        <li><b>Tekijänoikeudet.</b> Lataa vain videoita, joihin sinulla on oikeudet ja joiden työkalun ehdot sallivat julkaisun.</li>
        <li><b>Ilmoita epäilyttävästä.</b> Jokaisen videon alla on Ilmoita-painike. Moderaattori tarkistaa ilmoitukset.</li>
      </ol>`;
    }


    /* ---------- Latauslomake ---------- */

    function renderUploadPage() {
        const hasChannel = Boolean(state.creators.oma);
        const toolOptions = TOOLS.map(tool => `<option>${escapeHtml(tool)}</option>`).join("");
        const channelField = hasChannel ? "" : '<label>Kanavasi nimi<input id="channel-name" type="text" maxlength="40"></label>';

        app.innerHTML = `
      <h1 class="page-title">Lataa video</h1>
      <p class="meta intro">Tee video valitsemallasi tekoälytyökalulla ja tuo valmis tulos tänne. Demossa video näkyy vain sinulle, kunnes suljet sivun.</p>

      <form class="form" id="upload-form" novalidate>
        <div class="source-choice">
          <button type="button" class="pill dark" data-source="file">Videotiedosto</button>
          <button type="button" class="pill" data-source="link">Linkki</button>
        </div>

        <label id="file-field" class="drop">Valitse MP4- tai WebM-tiedosto<input id="file-input" type="file" accept="video/mp4,video/webm"></label>
        <label id="link-field" hidden>Videon osoite<input id="url-input" type="url" placeholder="https://…"></label>

        <label>Otsikko<input id="title-input" type="text" maxlength="90"></label>
        <label>Kuvaus<textarea id="description-input" maxlength="600"></textarea></label>
        <label>Millä tekoälytyökalulla video tehtiin?
          <select id="tool-input"><option value="">Valitse työkalu</option>${toolOptions}</select>
        </label>
        <label>Kehote <span class="hint">Vapaaehtoinen. Kerro, millä kehotteella video syntyi.</span><input id="prompt-input" type="text" maxlength="300"></label>
        ${channelField}

        <label class="check"><input type="checkbox" checked disabled>Video on tehty tekoälyllä, ja siihen lisätään pysyvä AI-merkintä.</label>
        <label class="check"><input type="checkbox" id="no-real-people">Videossa ei esiinny tunnistettavia oikeita ihmisiä ilman heidän lupaansa.</label>
        <label class="check"><input type="checkbox" id="has-rights">Minulla on oikeus julkaista tämä video.</label>

        <p class="error" id="form-error" hidden></p>
        <div><button class="pill accent" type="submit">Julkaise</button></div>
      </form>`;

        let source = "file";

        app.querySelectorAll("[data-source]").forEach(button => {
            button.addEventListener("click", () => {
                source = button.dataset.source;
                app.querySelectorAll("[data-source]").forEach(other => other.classList.toggle("dark", other === button));
                document.getElementById("file-field").hidden = source !== "file";
                document.getElementById("link-field").hidden = source !== "link";
            });
        });

        document.getElementById("upload-form").addEventListener("submit", event => {
            event.preventDefault();
            publishVideo(source);
        });
    }

    function showFormError(message) {
        const errorElement = document.getElementById("form-error");
        errorElement.hidden = !message;
        errorElement.textContent = message || "";
    }

    // Tarkistaa lomakkeen ja palauttaa virheviestin, tai tyhjän jos kaikki on kunnossa
    function validateUpload(source, form) {
        if (source === "file" && !form.file) return "Valitse videotiedosto.";
        if (source === "link" && !/^https:\/\/\S+$/.test(form.url)) return "Anna https-alkuinen osoite.";
        if (!form.title) return "Anna videolle otsikko.";
        if (!form.tool) return "Kerro, millä työkalulla video tehtiin.";
        if (form.needsChannelName && !form.channelName) return "Anna kanavallesi nimi.";
        if (!form.noRealPeople || !form.hasRights) return "Vahvista molemmat kohdat ennen julkaisua.";
        return "";
    }

    function publishVideo(source) {
        const channelInput = document.getElementById("channel-name");
        const form = {
            file: document.getElementById("file-input").files[0],
            url: document.getElementById("url-input").value.trim(),
            title: document.getElementById("title-input").value.trim(),
            description: document.getElementById("description-input").value.trim(),
            tool: document.getElementById("tool-input").value,
            prompt: document.getElementById("prompt-input").value.trim(),
            needsChannelName: Boolean(channelInput),
            channelName: channelInput ? channelInput.value.trim() : "",
            noRealPeople: document.getElementById("no-real-people").checked,
            hasRights: document.getElementById("has-rights").checked
        };

        const error = validateUpload(source, form);
        showFormError(error);
        if (error) return;

        if (!state.creators.oma) {
            state.creators.oma = {
                name: form.channelName,
                bio: "Oma kanavasi.",
                hue: Math.floor(Math.random() * 360),
                subscribers: 0
            };
        }

        const newVideo = {
            id: createVideoId(),
            title: form.title,
            description: form.description,
            prompt: form.prompt,
            tool: form.tool,
            creator: "oma",
            kind: source,
            url: source === "link" ? form.url : null,
            fileUrl: source === "file" ? URL.createObjectURL(form.file) : null,
            seed: Math.floor(Math.random() * 900) + 10,
            duration: 0,
            views: 0,
            likes: 0,
            age: 0
        };

        state.videos.unshift(newVideo);
        showToast("Video julkaistu!");
        window.location.hash = "v-" + newVideo.id;
    }


    /* ---------- Sivujen vaihto ----------
       Sivu valitaan osoitteen #-osasta, esim. #ansiot tai #v-v3majakka */

    function readRoute() {
        const hash = decodeURIComponent(window.location.hash.slice(1));
        if (hash.startsWith("v-")) return { page: "v", id: hash.slice(2) };
        if (hash.startsWith("c-")) return { page: "c", id: hash.slice(2) };
        return { page: hash || "home", id: null };
    }

    const PAGES = {
        home: renderHomePage,
        suosituimmat: renderPopularPage,
        tilaukset: renderSubscriptionsPage,
        tykatyt: renderLikedPage,
        ansiot: renderEarningsPage,
        saannot: renderRulesPage,
        lataa: renderUploadPage
    };

    function render(options = {}) {
        stopCurrentPlayer();
        const route = readRoute();

        renderSidebar(route.page);
        document.body.classList.remove("sidebar-open");

        if (route.page === "v") {
            renderWatchPage(route.id);
        } else if (route.page === "c") {
            renderChannelPage(route.id);
        } else {
            const renderPage = PAGES[route.page] || renderHomePage;
            renderPage();
        }

        if (!options.keepScroll) window.scrollTo(0, 0);
    }


    /* ---------- Tapahtumat ja käynnistys ---------- */

    function runSearch(event) {
        event.preventDefault();
        state.searchText = document.getElementById("search-input").value.trim();
        const onHomePage = !window.location.hash || window.location.hash === "#";
        if (onHomePage) {
            render();
        } else {
            window.location.hash = "";
        }
    }

    // Kun hakukenttä tyhjennetään, näytetään taas kaikki videot
    function clearSearchWhenEmpty(event) {
        if (!event.target.value && state.searchText) {
            state.searchText = "";
            render({ keepScroll: true });
        }
    }

    document.getElementById("search-form").addEventListener("submit", runSearch);
    document.getElementById("search-input").addEventListener("input", clearSearchWhenEmpty);
    document.getElementById("menu-button").addEventListener("click", toggleSidebar);
    document.getElementById("scrim").addEventListener("click", () => document.body.classList.remove("sidebar-open"));
    themeButton.addEventListener("click", toggleTheme);
    window.addEventListener("hashchange", () => render());

    updateThemeButton();
    render();
})();
