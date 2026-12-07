{
    const $ = s => document.querySelector(s);
    const app = $('#app');
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const TOOLS = ['Sora', 'Veo', 'Runway', 'Kling', 'Pika', 'Luma', 'Hailuo', 'Midjourney Video', 'Muu'];
    const POOL = 2000, SHARE = .9;
    const eur = n => n.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });
    const cnum = n => new Intl.NumberFormat('fi-FI', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
    const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
    const ago = d => { const n = Math.max(1, Math.round(d)); return n === 1 ? '1 päivä sitten' : n < 7 ? n + ' päivää sitten' : n < 14 ? '1 viikko sitten' : Math.round(n / 7) + ' viikkoa sitten' };
    const rid = () => 'v' + Math.random().toString(36).slice(2, 10);
    const S = { videos: [], creators: {}, tips: [], liked: new Set(), subs: new Set(['kaukoputki']), filter: 'Kaikki', q: '' };

    /* ICONS */
    const I = {
        home: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor"/></svg>',
        fire: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z" fill="currentColor"/></svg>',
        subs: '<svg width="22" height="22" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 4h12M10 11v6l5-3z" stroke="currentColor" stroke-width="2" fill="currentColor"/></svg>',
        like: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>',
        money: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 9a3 3 0 00-3-1.5c-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2A3.2 3.2 0 019 15M12 6v12" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
        rules: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
        sun: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        moon: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="currentColor"/></svg>',
        play: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
        pause: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
        flag: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 21V4h11l-1.5 4L16 12H7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        share: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-5 4-10 11-11z" fill="currentColor"/></svg>'
    };

    /* ESIMERKKIDATA — keksittyjä kanavia ja videoita */
    const DEMO = {
        creators: {
            revontuli: { name: 'Revontulistudio', bio: 'Pohjoisen valon unikuvia. Teen 30–60 sekunnin tunnelmavideoita.', hue: 200, subs: 48200 },
            pikselimetsa: { name: 'Pikselimetsä', bio: 'Kaupunkeja, jotka kasvavat takaisin luonnoksi.', hue: 130, subs: 21700 },
            kaukoputki: { name: 'Kaukoputki', bio: 'Lyhyitä scifi-tarinoita tulevaisuuden Suomesta.', hue: 260, subs: 96400 },
            unikuvat: { name: 'Unikuvat', bio: 'Surrealistisia leijuvia maailmoja.', hue: 330, subs: 12900 }
        },
        videos: [
            { id: 'v1lasimeri', title: 'Lasimeren aamu', creator: 'revontuli', tool: 'Veo', seed: 211, dur: 42, views: 18420, likes: 1320, age: 2, desc: 'Aurinko nousee lasisen meren yllä.', prompt: 'sunrise over a glass sea, slow dolly', kind: 'demo' },
            { id: 'v2metsakaupunki', title: 'Kaupunki joka kasvoi metsäksi', creator: 'pikselimetsa', tool: 'Runway', seed: 58, dur: 55, views: 9730, likes: 860, age: 5, desc: 'Tuhannen vuoden aikahyppy yhdessä minuutissa.', prompt: 'city overgrown by forest, timelapse', kind: 'demo' },
            { id: 'v3majakka', title: 'Majakan viimeinen yö', creator: 'kaukoputki', tool: 'Sora', seed: 303, dur: 61, views: 122110, likes: 8045, age: 3, desc: 'Majakanvartija sammuttaa valon viimeisen kerran.', prompt: 'lighthouse at night, stars, cinematic', kind: 'demo' },
            { id: 'v4pilvilaiva', title: 'Pilvilaiva', creator: 'unikuvat', tool: 'Kling', seed: 77, dur: 38, views: 6120, likes: 540, age: 9, desc: 'Purjelaiva seilaa pilvimeren yllä.', prompt: 'sailing ship above clouds, dreamy', kind: 'demo' },
            { id: 'v5dyynit', title: 'Hiekkadyynien laulu', creator: 'revontuli', tool: 'Luma', seed: 145, dur: 47, views: 4410, likes: 390, age: 12, desc: 'Tuuli piirtää kuvioita dyyneihin.', prompt: 'wind over dunes, golden hour', kind: 'demo' },
            { id: 'v6talvi2099', title: 'Talvipäivänseisaus 2099', creator: 'kaukoputki', tool: 'Veo', seed: 96, dur: 58, views: 52800, likes: 4104, age: 6, desc: 'Pisin yö, kun aurinkoa ei enää odoteta.', prompt: 'polar night future village', kind: 'demo' },
            { id: 'v7kuu', title: 'Kuun kasvihuone', creator: 'unikuvat', tool: 'Pika', seed: 412, dur: 33, views: 3050, likes: 270, age: 1, desc: 'Tomaatteja kasvaa kraatterin reunalla.', prompt: 'greenhouse on the moon', kind: 'demo' },
            { id: 'v8vuono', title: 'Sumuinen vuono', creator: 'pikselimetsa', tool: 'Hailuo', seed: 189, dur: 50, views: 7290, likes: 615, age: 4, desc: 'Aamusumu nousee vuonon vesiltä.', prompt: 'misty fjord morning, aerial', kind: 'demo' },
            { id: 'v9saaristo', title: 'Saariston kesäyö', creator: 'revontuli', tool: 'Sora', seed: 520, dur: 44, views: 15600, likes: 1210, age: 8, desc: 'Aurinko ei laske ollenkaan.', prompt: 'archipelago midsummer night', kind: 'demo' },
            { id: 'v10asema', title: 'Avaruusasema Lapin yllä', creator: 'kaukoputki', tool: 'Runway', seed: 333, dur: 52, views: 33400, likes: 2650, age: 10, desc: 'Kiertorata kulkee revontulten läpi.', prompt: 'space station over lapland aurora', kind: 'demo' },
            { id: 'v11kukat', title: 'Lasikukkien niitty', creator: 'unikuvat', tool: 'Midjourney Video', seed: 640, dur: 29, views: 8900, likes: 930, age: 2, desc: 'Kukat soivat kuin kellot tuulessa.', prompt: 'meadow of glass flowers, chimes', kind: 'demo' },
            { id: 'v12silta', title: 'Silta pilvien yli', creator: 'pikselimetsa', tool: 'Kling', seed: 271, dur: 40, views: 11200, likes: 880, age: 7, desc: 'Vanha rautatiesilta, joka jatkuu taivaalle.', prompt: 'railway bridge into clouds', kind: 'demo' }],
        tips: [{ creator: 'kaukoputki', amount: 5 }, { creator: 'kaukoputki', amount: 3 }, { creator: 'revontuli', amount: 5 }, { creator: 'revontuli', amount: 1 }, { creator: 'pikselimetsa', amount: 3 }, { creator: 'kaukoputki', amount: 5 }, { creator: 'unikuvat', amount: 1 }]
    };

    /* ESIMERKKIVIDEOT: koodilla piirretyt maisema-animaatiot */
    const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
    function scene(c, seed, t) {
        const x = c.getContext('2d'), W = c.width, H = c.height, r = rng((seed * 7919) % 2147483646 + 1);
        const h = r() * 360, night = seed % 3 === 0;
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `hsl(${h},${night ? 45 : 72}%,${night ? 11 : 60}%)`); g.addColorStop(1, `hsl(${h + 50},${night ? 50 : 85}%,${night ? 30 : 88}%)`);
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        if (night) { x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const sx = r() * W, sy = r() * H * .55; x.globalAlpha = .35 + .45 * (.5 + .5 * Math.sin(t * 2 + i)); x.fillRect(sx, sy, W / 500 + 1, W / 500 + 1) } x.globalAlpha = 1 }
        const sx = W * (.25 + .5 * r()) + Math.sin(t * .12) * W * .04, sy = H * (.26 + .16 * r()) + Math.sin(t * .2) * H * .015;
        x.fillStyle = night ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(sx, sy, H * .18, 0, 7); x.fill();
        x.fillStyle = night ? `hsla(${h + 20},40%,92%,.95)` : `hsla(${h + 30},100%,96%,.95)`; x.beginPath(); x.arc(sx, sy, H * .11, 0, 7); x.fill();
        for (let i = 0; i < 4; i++) {
            const base = H * (.5 + i * .12), amp = H * (.05 + r() * .07), f1 = 1 + r() * 2, f2 = 3 + r() * 4, sp = (i + 1) * .05, ph = r() * 7;
            x.fillStyle = `hsl(${h + 20 + i * 12},${night ? 30 : 45}%,${night ? 24 - i * 5 : 62 - i * 12}%)`;
            x.beginPath(); x.moveTo(0, H);
            for (let px = 0; px <= W + 1; px += W / 80) { const u = px / W * Math.PI * 2; x.lineTo(px, base - amp * (Math.sin(u * f1 + ph + t * sp) * .7 + Math.sin(u * f2 + ph * 2 + t * sp * 1.7) * .3)) }
            x.lineTo(W, H); x.fill();
        }
    }
    const thumbs = {};
    function thumb(seed) { if (!thumbs[seed]) { const c = document.createElement('canvas'); c.width = 480; c.height = 270; scene(c, seed, 3); thumbs[seed] = c.toDataURL('image/jpeg', .82) } return thumbs[seed] }

    /* APUFUNKTIOT */
    const cr = id => S.creators[id] || { name: 'Tuntematon tekijä', hue: 220, subs: 0 };
    const av = (id, cls = 'av') => { const c = cr(id); return `<span class="${cls}" style="background:hsl(${+c.hue || 0},60%,45%)">${esc((c.name || '?')[0])}</span>` };
    const aib = v => `<span class="aib"><i></i>AI · ${esc(v.tool)}</span>`;
    function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3400) }
    function route() { const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('v-')) return ['v', h.slice(2)]; if (h.startsWith('c-')) return ['c', h.slice(2)]; return [h || 'home'] }
    function stats() {
        const by = {}, get = id => by[id] ??= { id, videos: 0, views: 0, tips: 0 };
        for (const v of S.videos) { const c = get(v.creator); c.videos++; c.views += +v.views || 0 }
        for (const t of S.tips) get(t.creator).tips += +t.amount || 0;
        const tv = Object.values(by).reduce((a, b) => a + b.views, 0) || 1;
        return Object.values(by).map(c => { const net = c.tips * SHARE, pool = POOL * c.views / tv; return { ...c, net, pool, total: net + pool } }).sort((a, b) => b.total - a.total);
    }
    const monthName = () => new Date().toLocaleDateString('fi-FI', { month: 'long', year: 'numeric' });
    const daysLeft = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() };
    /* "Suosittua sinulle": tilatut kanavat ja tykätyt työkalut nousevat, sitten suosio ja tuoreus */
    function score(v) { const liked = S.videos.filter(x => S.liked.has(x.id)); let s = Math.log10((v.views || 0) + 10) * 10 + (v.likes || 0) / (v.views || 1) * 200 - (v.age || 0) * .6; if (S.subs.has(v.creator)) s += 8; if (liked.some(x => x.tool === v.tool)) s += 4; if (v.creator === 'minun') s += 50; return s }
    const card = v => `<a class="card" href="#v-${esc(v.id)}"><div class="thumb"><img src="${thumb(+v.seed || 1)}" alt="" loading="lazy">${aib(v)}${v.dur ? `<span class="dur">${mmss(v.dur)}</span>` : ''}</div><div class="info">${av(v.creator)}<div><h3>${esc(v.title)}</h3><div class="meta">${esc(cr(v.creator).name)}<br><span data-views="${esc(v.id)}">${cnum(v.views)}</span> katselua · ${ago(v.age || 0)}</div></div></div></a>`;

    /* TEEMA */
    function curTheme() { return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') }
    function themeBtn() { $('#theme').innerHTML = curTheme() === 'dark' ? I.sun : I.moon; $('#theme').title = curTheme() === 'dark' ? 'Vaihda vaaleaan tilaan' : 'Vaihda tummaan tilaan' }
    $('#theme').onclick = () => { const t = curTheme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('luoma-theme', t) } catch (e) { } themeBtn() };

    /* SIVUVALIKKO */
    function navHTML(r) {
        const L = (h, ic, t, k) => `<a href="#${h}" class="${r === k ? 'on' : ''}">${ic}<span>${t}</span></a>`;
        const subs = [...S.subs].filter(id => S.creators[id]);
        return L('', 'home' === r ? I.home : I.home, 'Etusivu', 'home') + L('suosituimmat', I.fire, 'Suosituimmat', 'suosituimmat') + L('tilaukset', I.subs, 'Tilaukset', 'tilaukset') + L('tykatyt', I.like, 'Tykätyt', 'tykatyt') +
            '<hr>' + L('ansiot', I.money, 'Ansiot', 'ansiot') + L('saannot', I.rules, 'Säännöt', 'saannot') +
            `<div class="hide"><hr><div class="h">Tilaukset</div>${subs.length ? subs.map(id => `<a href="#c-${esc(id)}">${av(id, 'cav')}<span>${esc(cr(id).name)}</span></a>`).join('') : '<p class="meta" style="padding:0 12px">Et ole vielä tilannut kanavia.</p>'}<hr><p class="meta" style="padding:0 12px">Luoma on prototyyppi. Rahasummat ovat demoa, eikä oikeaa rahaa liiku.</p></div>`;
    }
    const isMobile = () => matchMedia('(max-width:800px)').matches;
    $('#menu').onclick = () => { if (isMobile()) document.body.classList.toggle('open'); else document.body.classList.toggle('mini') };
    $('#scrim').onclick = () => document.body.classList.remove('open');

    /* SOITIN */
    let stopP = () => { };
    function mountPlayer(el, v) {
        stopP();
        if (v.kind === 'file' && v.blobUrl) {
            el.innerHTML = `<video controls autoplay playsinline src="${esc(v.blobUrl)}"></video>`;
            const vid = el.querySelector('video'); let c = false; vid.addEventListener('play', () => { if (!c) { c = true; addView(v) } }); stopP = () => vid.pause(); return;
        }
        el.innerHTML = `<canvas></canvas><div class="ctl"><button data-p aria-label="Toista tai pysäytä"></button><div class="prog" data-seek><b></b></div><time></time></div><button class="big" data-p aria-label="Toista">${I.play}</button>` +
            (v.kind === 'link' ? `<div class="ext"><div><p>Tämä video on julkaistu ulkoisessa palvelussa.</p><a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">Katso alkuperäinen ↗</a></div></div>` : '');
        const c = el.querySelector('canvas'), dur = +v.dur || 45;
        let t = 0, playing = v.kind !== 'link', last = 0, raf = 0, counted = false;
        if (playing) { counted = true; addView(v) }
        const size = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = Math.max(320, Math.round(el.clientWidth * d)); c.height = Math.round(c.width * 9 / 16) };
        const ro = new ResizeObserver(() => { size(); scene(c, +v.seed || 1, t) }); ro.observe(el);
        const ui = () => { el.querySelector('.ctl [data-p]').innerHTML = playing ? I.pause : I.play; el.querySelector('.big').hidden = playing || t > 0; el.querySelector('.prog b').style.width = (t / dur * 100) + '%'; el.querySelector('time').textContent = mmss(t) + ' / ' + mmss(dur) };
        const loop = ts => { if (playing) { t += Math.min(.1, (ts - (last || ts)) / 1000); if (t >= dur) { t = dur; playing = false } } last = ts; scene(c, +v.seed || 1, t); ui(); raf = requestAnimationFrame(loop) };
        raf = requestAnimationFrame(loop);
        el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (t >= dur) t = 0; playing = !playing; last = 0; if (playing && !counted) { counted = true; addView(v) } });
        el.querySelector('canvas').onclick = () => { playing = !playing; last = 0 };
        el.querySelector('[data-seek]').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); t = dur * Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) };
        stopP = () => { cancelAnimationFrame(raf); ro.disconnect() };
    }

    /* TOIMINNOT */
    function addView(v) { v.views = (+v.views || 0) + 1; document.querySelectorAll(`[data-views="${v.id}"]`).forEach(e => e.textContent = cnum(v.views)) }

    /* NÄKYMÄT */
    function filtered(list) { const q = S.q.toLowerCase(); return list.filter(v => (S.filter === 'Kaikki' || v.tool === S.filter) && (!q || (v.title + ' ' + v.tool + ' ' + cr(v.creator).name + ' ' + (v.desc || '')).toLowerCase().includes(q))) }
    function chips() { const tools = ['Kaikki', ...TOOLS.filter(t => S.videos.some(v => v.tool === t))]; return `<div class="chips" role="group" aria-label="Suodata työkalun mukaan">${tools.map(t => `<button class="chip${S.filter === t ? ' on' : ''}" data-tool="${esc(t)}">${esc(t)}</button>`).join('')}</div>` }
    function listPage(title, sub, list, emptyMsg) {
        const l = filtered(list);
        app.innerHTML = chips() + `<div class="sec"><h2>${esc(title)}</h2><span>${esc(sub)}</span></div><div id="gridBox">${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : `<div class="empty">${S.q || S.filter !== 'Kaikki' ? 'Ei osumia. Kokeile toista hakua tai työkalua.' : emptyMsg}</div>`}</div><p class="foot">Kaikki videot on tehty tekoälyllä, ja jokaisessa näkyy käytetty työkalu. Esimerkkikanavat ovat keksittyjä.</p>`;
        app.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { S.filter = b.dataset.tool; render(true) });
    }
    const home = () => listPage(S.q ? `Hakutulokset: ${S.q}` : 'Suosittua sinulle', S.q ? '' : 'Tilaamiesi kanavien ja suosion mukaan', [...S.videos].sort((a, b) => score(b) - score(a)), 'Ei vielä videoita.');
    const popular = () => listPage('Suosituimmat', 'Eniten katsotut', [...S.videos].sort((a, b) => b.views - a.views), 'Ei vielä videoita.');
    const subsPage = () => listPage('Tilaukset', 'Tilaamiesi kanavien uusimmat', S.videos.filter(v => S.subs.has(v.creator)).sort((a, b) => (a.age || 0) - (b.age || 0)), 'Et ole vielä tilannut kanavia. Paina videon alla Tilaa.');
    const likedPage = () => listPage('Tykätyt videot', '', S.videos.filter(v => S.liked.has(v.id)), 'Et ole vielä tykännyt videoista.');

    function watch(id) {
        const v = S.videos.find(x => x.id === id);
        if (!v) { app.innerHTML = '<div class="empty">Videota ei löytynyt. <a href="#">Etusivulle</a></div>'; return }
        const c = cr(v.creator);
        const recs = S.videos.filter(x => x.id !== v.id).sort((a, b) => (b.creator === v.creator) - (a.creator === v.creator) || (b.tool === v.tool) - (a.tool === v.tool) || score(b) - score(a)).slice(0, 10);
        const draw = () => {
            const sub = S.subs.has(v.creator), lk = S.liked.has(v.id);
            $('#acts').innerHTML = `<a class="chan" href="#c-${esc(v.creator)}">${av(v.creator)}<span><b>${esc(c.name)}</b><br><span class="meta">${cnum((c.subs || 0) + (sub ? 1 : 0))} tilaajaa</span></span></a>
  <button class="pill ${sub ? '' : 'on'}" id="subB">${sub ? 'Tilattu' : 'Tilaa'}</button>
  <button class="pill ${lk ? 'acc' : ''}" id="likeB">${I.like.replace('22', '18').replace('22', '18')} ${cnum(v.likes)}</button>
  <button class="pill" id="shareB">${I.share} Jaa</button>
  <button class="pill" id="repB">${I.flag} Ilmoita</button>`;
            $('#subB').onclick = () => { sub ? S.subs.delete(v.creator) : S.subs.add(v.creator); toast(sub ? 'Tilaus peruttu.' : 'Tilasit kanavan ' + c.name + '.'); draw(); $('#nav').innerHTML = navHTML('v') };
            $('#likeB').onclick = () => { lk ? S.liked.delete(v.id) : S.liked.add(v.id); v.likes += lk ? -1 : 1; draw() };
            $('#shareB').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('Linkki kopioitu.') } catch (e) { toast('Kopioi linkki osoiteriviltä.') } };
            $('#repB').onclick = () => toast('Ilmoitus vastaanotettu. Moderaattori tarkistaa videon.');
        };
        app.innerHTML = `<div class="watch"><div><div class="screen" id="player"></div>
 <h1 class="vt">${esc(v.title)}</h1>
 <div class="bar2" id="acts"></div>
 <div class="desc"><div class="lab"><span class="ai"><i></i>AI-luotu · ${esc(v.tool)}</span><span data-views="${esc(v.id)}">${cnum(v.views)}</span> katselua · ${ago(v.age || 0)}</div>
 ${v.desc ? `<p>${esc(v.desc)}</p>` : ''}${v.prompt ? `<p class="meta">Kehote: “${esc(v.prompt)}”</p>` : ''}
 <p class="meta">Tämä video on tehty tekoälyllä. Tekijä on vahvistanut, ettei videossa esiinny tunnistettavia oikeita ihmisiä ilman lupaa.</p></div>
 <div class="tip"><b>Tue tekijää</b><span class="meta">Tekijä saa 90 %</span>${[1, 3, 5].map(a => `<button class="pill acc" data-tip="${a}">${a} €</button>`).join('')}</div>
 </div><aside class="rec">${recs.map(x => `<a class="mini2" href="#v-${esc(x.id)}"><div class="thumb"><img src="${thumb(+x.seed || 1)}" alt="" loading="lazy">${x.dur ? `<span class="dur">${mmss(x.dur)}</span>` : ''}</div><div><h3>${esc(x.title)}</h3><div class="meta">${esc(cr(x.creator).name)}<br>${cnum(x.views)} katselua · AI · ${esc(x.tool)}</div></div></a>`).join('')}</aside></div>`;
        draw();
        mountPlayer($('#player'), v);
        app.querySelectorAll('[data-tip]').forEach(b => b.onclick = () => { const a = +b.dataset.tip; S.tips.push({ creator: v.creator, amount: a }); toast(`Kiitos! ${c.name} saa ${eur(a * SHARE)} (demo, rahaa ei siirry).`) });
    }
    function channel(id) {
        const c = cr(id), vs = S.videos.filter(v => v.creator === id), st = stats().find(s => s.id === id), sub = S.subs.has(id);
        app.innerHTML = `<div class="banner" style="background:linear-gradient(120deg,hsl(${+c.hue || 0},60%,40%),hsl(${(+c.hue || 0) + 50},65%,55%))"></div>
 <div class="chead">${av(id)}<div style="flex:1"><h1 style="font-size:30px">${esc(c.name)}</h1><p class="meta">${cnum(c.subs || 0)} tilaajaa · ${vs.length} videota · tämän kuun ansiot ${eur(st ? st.total : 0)} (demo)</p><p style="margin:6px 0 0">${esc(c.bio || '')}</p></div><button class="pill ${sub ? '' : 'on'}" id="subC">${sub ? 'Tilattu' : 'Tilaa'}</button></div>
 ${vs.length ? `<div class="grid">${vs.map(card).join('')}</div>` : '<div class="empty">Kanavalla ei ole vielä videoita.</div>'}`;
        $('#subC').onclick = () => { sub ? S.subs.delete(id) : S.subs.add(id); render(true) };
    }
    function earnings() {
        const st = stats(), mx = Math.max(1, ...st.map(c => c.total)), tot = st.reduce((a, c) => a + c.total, 0);
        app.innerHTML = `<h1 style="font-size:28px">Näin tekijät ansaitsevat</h1><p class="meta">Demo: luvut ovat kuvitteellisia, eikä oikeaa rahaa liiku.</p>
 <div class="two"><div class="box pot"><div>Palkintopotti, ${esc(monthName())}</div><div class="n">${eur(POOL).replace(',00', '')}</div><p>Jaetaan katselujen mukaan. Kuukautta jäljellä ${daysLeft()} pv.</p></div>
 <div class="box"><h2>1. Katsojien tipit</h2><p>Katsoja voi antaa videolle 1, 3 tai 5 euron tipin. Tekijä saa 90 %, alusta pitää 10 % maksuliikenteen ja ylläpidon kuluihin.</p></div>
 <div class="box"><h2>2. Kuukauden palkintopotti</h2><p>Alusta varaa joka kuukausi potin mainos- ja tilaustuloista. Se jaetaan tekijöille sen mukaan, kuinka suuri osa katseluista on heidän videoillaan.</p></div></div>
 <h2>Tekijöille yhteensä ${eur(tot)}</h2>
 <div class="scroll" style="margin-top:10px"><table><thead><tr><th>Tekijä</th><th>Videot</th><th>Katselut</th><th>Tipit</th><th>Tekijälle 90 %</th><th>Potista</th><th>Yhteensä</th></tr></thead><tbody>
 ${st.map(c => `<tr><td><a href="#c-${esc(c.id)}">${esc(cr(c.id).name)}</a><div class="mbar"><b style="width:${c.total / mx * 100}%"></b></div></td><td>${c.videos}</td><td>${cnum(c.views)}</td><td>${eur(c.tips)}</td><td>${eur(c.net)}</td><td>${eur(c.pool)}</td><td><b>${eur(c.total)}</b></td></tr>`).join('')}
 </tbody></table></div>`;
    }
    function rules() {
        app.innerHTML = `<h1 style="font-size:28px">Säännöt</h1><p class="meta" style="margin-bottom:18px">Tekoälyvideot ovat tervetulleita, kun ne on merkitty rehellisesti eivätkä ne vahingoita ketään.</p>
 <ol class="rules"><li><b>Jokainen video merkitään tekoälyn tekemäksi.</b> Merkintää ei voi poistaa, ja latauksessa kerrotaan käytetty työkalu.</li>
 <li><b>Ei deepfakeja oikeista ihmisistä.</b> Tunnistettavaa oikeaa henkilöä ei saa esittää ilman hänen kirjallista lupaansa. Tämä koskee myös julkisuuden henkilöitä.</li>
 <li><b>Ei harhaanjohtavia ”uutisia”.</b> Videot, jotka esittävät keksittyjä tapahtumia ikään kuin todellisina, poistetaan.</li>
 <li><b>Videot tehdään muualla.</b> Luoma ei generoi videoita itse, vaan tekijät lataavat valmiin videon tai linkin. Näin alusta pysyy kevyenä ja tulot voidaan ohjata tekijöille.</li>
 <li><b>Tekijänoikeudet.</b> Lataa vain videoita, joihin sinulla on oikeudet ja joiden työkalun ehdot sallivat julkaisun.</li>
 <li><b>Ilmoita epäilyttävästä.</b> Jokaisen videon alla on Ilmoita-painike. Moderaattori tarkistaa ilmoitukset.</li></ol>`;
    }
    function upload() {
        const has = S.creators.minun;
        app.innerHTML = `<h1 style="font-size:28px">Lataa video</h1><p class="meta" style="margin-bottom:18px">Tee video valitsemallasi tekoälytyökalulla ja tuo valmis tulos tänne. Demossa video näkyy vain sinulle, kunnes suljet sivun.</p>
 <form class="form" id="up" novalidate>
 <div style="display:flex;gap:8px"><button type="button" class="pill on" data-src="file">Videotiedosto</button><button type="button" class="pill" data-src="link">Linkki</button></div>
 <label id="fileL" class="drop">Valitse MP4- tai WebM-tiedosto<input id="file" type="file" accept="video/mp4,video/webm"></label>
 <label id="linkL" hidden>Videon osoite<input id="url" type="url" placeholder="https://…"></label>
 <label>Otsikko<input id="title" type="text" maxlength="90"></label>
 <label>Kuvaus<textarea id="desc" maxlength="600"></textarea></label>
 <label>Millä tekoälytyökalulla video tehtiin?<select id="tool"><option value="">Valitse työkalu</option>${TOOLS.map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
 <label>Kehote <span class="hint">Vapaaehtoinen. Kerro, millä kehotteella video syntyi.</span><input id="prompt" type="text" maxlength="300"></label>
 ${has ? '' : `<label>Kanavasi nimi<input id="cname" type="text" maxlength="40"></label>`}
 <label class="check"><input type="checkbox" checked disabled>Video on tehty tekoälyllä, ja siihen lisätään pysyvä AI-merkintä.</label>
 <label class="check"><input type="checkbox" id="c1">Videossa ei esiinny tunnistettavia oikeita ihmisiä ilman heidän lupaansa.</label>
 <label class="check"><input type="checkbox" id="c2">Minulla on oikeus julkaista tämä video.</label>
 <p class="err" id="err" hidden></p>
 <div><button class="pill acc" type="submit">Julkaise</button></div></form>`;
        let src = 'file';
        app.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { src = b.dataset.src; app.querySelectorAll('[data-src]').forEach(x => x.classList.toggle('on', x === b)); $('#fileL').hidden = src !== 'file'; $('#linkL').hidden = src !== 'link' });
        $('#up').onsubmit = e => {
            e.preventDefault(); const err = m => { $('#err').hidden = !m; $('#err').textContent = m || '' };
            const f = $('#file').files[0], url = $('#url').value.trim(), title = $('#title').value.trim(), tool = $('#tool').value, cname = $('#cname')?.value.trim();
            if (src === 'file' && !f) return err('Valitse videotiedosto.');
            if (src === 'link' && !/^https:\/\/\S+$/.test(url)) return err('Anna https-alkuinen osoite.');
            if (!title) return err('Anna videolle otsikko.');
            if (!tool) return err('Kerro, millä työkalulla video tehtiin.');
            if ($('#cname') && !cname) return err('Anna kanavallesi nimi.');
            if (!$('#c1').checked || !$('#c2').checked) return err('Vahvista molemmat kohdat ennen julkaisua.');
            if (!S.creators.minun) S.creators.minun = { name: cname, bio: 'Oma kanavasi.', hue: Math.floor(Math.random() * 360), subs: 0 };
            const id = rid();
            S.videos.unshift({ id, title, desc: $('#desc').value.trim(), prompt: $('#prompt').value.trim(), tool, creator: 'minun', kind: src, url: src === 'link' ? url : null, blobUrl: f && src === 'file' ? URL.createObjectURL(f) : null, seed: Math.floor(Math.random() * 900) + 10, dur: 0, views: 0, likes: 0, age: 0 });
            toast('Video julkaistu!'); location.hash = 'v-' + id;
        };
    }
    function render(keep) {
        stopP(); const [r, a] = route();
        $('#nav').innerHTML = navHTML(r);
        document.body.classList.remove('open');
        if (r === 'v') watch(a); else if (r === 'c') channel(a); else if (r === 'suosituimmat') popular(); else if (r === 'tilaukset') subsPage(); else if (r === 'tykatyt') likedPage(); else if (r === 'ansiot') earnings(); else if (r === 'saannot') rules(); else if (r === 'lataa') upload(); else home();
        if (!keep) window.scrollTo(0, 0);
    }
    $('#sform').onsubmit = e => { e.preventDefault(); S.q = $('#q').value.trim(); if (location.hash && location.hash !== '#') location.hash = ''; else render() };
    $('#q').addEventListener('input', e => { if (!e.target.value && S.q) { S.q = ''; render(true) } });
    addEventListener('hashchange', () => render());
    S.creators = { ...DEMO.creators }; S.videos = DEMO.videos.map(v => ({ ...v })); S.tips = DEMO.tips.map(t => ({ ...t }));
    themeBtn(); render();
}
