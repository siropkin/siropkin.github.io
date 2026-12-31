// ========================================================================
// JOURNEY DATA
// ========================================================================
const locations = [
    {
        country: "Russia",
        city: "Chaykovsky",
        coordinates: [54.1277, 56.7661],
        startDate: new Date(1985, 8, 13),
        endDate: new Date(2005, 9, 1),
        description: "Born to code"
    },
    {
        country: "Russia",
        city: "Izhevsk",
        coordinates: [53.2324, 56.8619],
        startDate: new Date(2005, 9, 2),
        endDate: new Date(2014, 3, 1),
        description: "Pelmeni & textbooks",
        labelSide: "top"
    },
    {
        country: "Russia",
        city: "Moscow",
        coordinates: [37.6173, 55.7558],
        startDate: new Date(2014, 3, 2),
        endDate: new Date(2020, 4, 1),
        description: "Subway warrior",
        labelSide: "bottom"
    },
    {
        country: "Russia",
        city: "St. Petersburg",
        coordinates: [30.3609, 59.9311],
        startDate: new Date(2020, 4, 2),
        endDate: new Date(2022, 2, 3),
        description: "White nights, cold bytes",
        labelSide: "left"
    },
    {
        country: "Turkey",
        city: "Antalya",
        coordinates: [30.7133, 36.8969],
        startDate: new Date(2022, 2, 4),
        endDate: new Date(2023, 10, 22),
        description: "Beach office vibes"
    },
    {
        country: "United States",
        city: "Annapolis",
        coordinates: [-76.4896, 38.9764],
        startDate: new Date(2023, 10, 23),
        endDate: new Date(2025, 7, 2),
        description: "American debugger"
    },
    {
        country: "United States",
        city: "San Mateo",
        coordinates: [-122.3263, 37.5666],
        startDate: new Date(2025, 7, 3),
        endDate: null,
        description: "Californication"
    }
];

// Days with a commit, per project. One project again:
// gh api "repos/<repo>/commits?author=siropkin&per_page=100" --paginate --jq '.[].commit.author.date[:10]' | sort -u
// (kursor: both repos, kursor and kursor-vscode). Read on 2026-12-24.
const COMMIT_DAYS = {
    'siropkin/chrome-bridge': `
        2026-08-31 2026-09-01 2026-09-02 2026-09-04 2026-09-05 2026-09-06 2026-09-07 2026-09-08 2026-09-09
        2026-09-10 2026-09-11 2026-09-12 2026-09-13 2026-09-15 2026-09-21 2026-09-30 2026-10-02 2026-10-13
        2026-10-14 2026-10-15 2026-10-21 2026-11-03 2026-11-04 2026-11-05 2026-11-06 2026-11-07 2026-11-08
        2026-11-09 2026-11-10 2026-11-11 2026-11-12 2026-11-30 2026-12-01 2026-12-02 2026-12-03 2026-12-04
        2026-12-05 2026-12-06 2026-12-08 2026-12-09 2026-12-11 2026-12-18`,
    'siropkin/kursor': `
        2023-06-06 2023-06-08 2023-06-11 2023-06-12 2023-06-13 2023-06-14 2023-06-15 2023-06-16 2023-06-19
        2023-06-21 2023-07-13 2023-07-17 2023-07-27 2023-10-25 2023-12-07 2024-07-23 2024-07-25 2024-07-29
        2024-08-01 2024-08-26 2024-11-01 2024-11-02 2024-11-04 2024-11-06 2024-11-18 2024-11-20 2025-04-30
        2025-08-07 2026-01-26 2026-02-22 2026-02-23 2026-02-24 2026-12-03 2026-12-04`,
    'siropkin/offer-radar': `
        2026-09-05 2026-09-07 2026-09-11 2026-09-12 2026-09-13 2026-09-14 2026-09-15 2026-09-19 2026-09-25
        2026-09-26 2026-09-30 2026-10-08 2026-10-19 2026-10-26 2026-11-03 2026-11-11 2026-11-19 2026-11-30
        2026-12-01 2026-12-02 2026-12-03 2026-12-10 2026-12-21`,
    'siropkin/robinhood-ai-trading-bot': `
        2024-10-24 2024-10-28 2024-10-29 2024-10-30 2024-11-01 2024-11-08 2024-11-26 2024-12-03 2024-12-04
        2024-12-09 2025-01-07 2025-01-27 2025-01-29 2025-02-03 2025-03-28 2025-06-19 2026-06-30`,
    'siropkin/side-project-census': `
        2026-09-14 2026-09-26 2026-12-02`,
};

// ========================================================================
// SHARED
// ========================================================================
const now = new Date();
const DAY = 24 * 60 * 60 * 1000;
const MOBILE = 768;
const isMobile = () => window.innerWidth <= MOBILE;
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const COUNTRY_FLAGS = {
    'Russia': '🇷🇺',
    'Turkey': '🇹🇷',
    'United States': '🇺🇸'
};

// Every journey chart reads this list; a place is known by its index in it
const places = locations.map((loc, index) => ({
    ...loc,
    index,
    flag: COUNTRY_FLAGS[loc.country] || '🏳️',
    days: Math.ceil(((loc.endDate || now) - loc.startDate) / DAY)
}));

const formatMonth = (date) => date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// "36 years 5 months"
const formatDays = (days) => {
    const allMonths = Math.floor(days / (365.25 / 12));
    if (allMonths === 0) return plural(days, 'day');
    const years = Math.floor(allMonths / 12);
    const months = allMonths % 12;
    return [years && plural(years, 'year'), months && plural(months, 'month')].filter(Boolean).join(' ');
};

// "20y", "8.5y", "3mo"
const formatDaysCompact = (days) => days >= 365
    ? `${(days / 365.25).toFixed(1).replace(/\.0$/, '')}y`
    : `${Math.max(1, Math.round(days / 30.4))}mo`;

const formatDates = (place) => `${formatMonth(place.startDate)} — ${place.endDate ? formatMonth(place.endDate) : 'Present'}`;

// Recency: ink for today, `oldest` for age 1 (0 = now)
const recencyColor = (age, oldest) => {
    const t = Math.sqrt(Math.max(0, Math.min(1, age)));
    return [28, 25, 23].map((c, i) => Math.round(c + t * (oldest[i] - c)));
};
const rgb = (color) => `rgb(${color.join(', ')})`;

// ========================================================================
// TOOLTIP: one for every chart
// ========================================================================
const tooltip = (() => {
    const el = document.getElementById('tooltip');
    const GAP = 12;

    const hide = () => { el.style.display = 'none'; };

    // Beside the mark when there is room, else above it, else below
    const show = (html, anchor, beside) => {
        el.innerHTML = html;
        el.style.display = 'block';
        const a = anchor.getBoundingClientRect();
        const { width, height } = el.getBoundingClientRect();
        let left = a.left + a.width / 2 - width / 2;
        let top = a.top - height - GAP;
        if (beside && a.right + GAP + width <= window.innerWidth - GAP) {
            left = a.right + GAP;
            top = a.top + a.height / 2 - height / 2;
        } else if (top < document.querySelector('header').getBoundingClientRect().bottom) {
            top = a.bottom + GAP;
        }
        el.style.left = `${Math.max(GAP, Math.min(left, window.innerWidth - width - GAP))}px`;
        el.style.top = `${top}px`;
    };

    window.addEventListener('scroll', hide, { passive: true });
    return { show, hide };
})();

const placeTip = (place) => `
    <strong>${place.city}, ${place.country}</strong><br>
    ${place.description}<br>
    <small>🗓️ ${formatDates(place)}</small><br>
    <small>⏳ Time Spent: ${formatDays(place.days)}</small><br>
    <small>⏰ Time Passed: ${place.endDate ? formatDays(Math.floor((now - place.endDate) / DAY)) : 'Current'}</small>`;

// ========================================================================
// JOURNEY: flags / cities / timeline
// ========================================================================
const renderTimeline = (() => {
    // --- Flags: emoji area ∝ time lived in the country ---
    const countries = [...new Set(places.map((p) => p.country))].map((country) => {
        const lived = places.filter((p) => p.country === country);
        return { country, lived, flag: lived[0].flag, days: lived.reduce((sum, p) => sum + p.days, 0) };
    }).sort((a, b) => b.days - a.days);

    const flagsEl = document.getElementById('chart-flags');
    flagsEl.innerHTML = countries.map((c) => {
        const size = Math.round(110 * Math.sqrt(c.days / countries[0].days));
        const [years, yearWord, ...months] = formatDays(c.days).split(' ');
        return `<div class="flag-stat" data-places="${c.lived.map((p) => p.index).join(' ')}">
            <span class="flag-emoji" style="font-size:${size}px" aria-hidden="true">${c.flag}</span>
            <span class="flag-name">${c.country}</span>
            <span class="flag-days"><span>${years} ${yearWord}</span> <span>${months.join(' ')}</span></span>
        </div>`;
    }).join('');
    // role="img" hides children from the a11y tree — the label must carry the data itself
    flagsEl.setAttribute('aria-label',
        `Time lived in each country: ${countries.map((c) => `${c.country} ${formatDays(c.days)}`).join(', ')}`);

    // --- Cities: name size ∝ sqrt(duration). Buttons: the keyboard's way into all four charts ---
    const cities = [...places].sort((a, b) => b.days - a.days);
    document.getElementById('chart-cities').innerHTML = cities.map((p) => {
        const size = Math.round(15 + 29 * Math.sqrt(p.days / cities[0].days));
        return `<button type="button" class="city-row" data-places="${p.index}">
            <span class="city-line" style="font-size:${size}px">
                <span aria-hidden="true">${p.flag}</span>
                <span class="city-name">${p.city}</span>
            </span>
            <span class="city-days">${formatDaysCompact(p.days)}${p.endDate ? '' : ' · now'}</span>
        </button>`;
    }).join('');

    // --- Timeline: one chronological bar, segments ∝ duration, shaded by recency ---
    const timelineEl = document.getElementById('chart-timeline');
    timelineEl.setAttribute('aria-label',
        `Timeline of where I lived: ${places.map((p) => `${p.city} ${formatDates(p)}`).join(', ')}`);

    const totalDays = places.reduce((sum, p) => sum + p.days, 0);
    // Ages are scaled to the oldest END date, or the first 20 years would sit at mid-grey and the
    // ramp would never get light. It ends on the page's light stone (#e7e5e4)
    const age = (p) => now - (p.endDate || now);
    const maxAge = Math.max(...places.map(age));
    let startDays = 0;
    const segs = places.map((p) => {
        const color = recencyColor(age(p) / maxAge, [231, 229, 228]);
        const seg = { p, color, startPct: (startDays / totalDays) * 100, pct: (p.days / totalDays) * 100 };
        startDays += p.days;
        return seg;
    });

    // Mobile: vertical bar — the horizontal one squeezes the last 5 years into unlabeled slivers.
    // Years at boundaries (left), names at segment midpoints (right). No trailing "now":
    // 2025 sits 16px above the bar's end, they'd collide
    const vertical = () => {
        const years = segs.map((s, i) =>
            `<span class="tl-year${i === 0 ? ' first' : ''}" style="top:${s.startPct}%">${s.p.startDate.getFullYear()}</span>`).join('');
        const bar = segs.map((s) =>
            `<div class="tl-seg" data-places="${s.p.index}" style="flex:${s.p.days} 1 0;background:${rgb(s.color)}"></div>`).join('');
        const names = segs.map((s) =>
            `<span class="tl-vname" data-places="${s.p.index}" style="top:${s.startPct + s.pct / 2}%">${s.p.flag} ${s.p.city}</span>`).join('');
        return `<div class="tl-vert"><div class="tl-vyears">${years}</div><div class="tl-bar">${bar}</div><div class="tl-vnames">${names}</div></div>`;
    };

    const horizontal = (width) => {
        const bar = segs.map((s) => {
            const px = (s.pct / 100) * width;
            // The ramp's light half takes ink text, the dark half white (they cross at about #757575)
            return `<div class="tl-seg ${s.color[0] > 117 ? 'on-light' : 'on-dark'}" data-places="${s.p.index}" style="flex:${s.p.days} 1 0;background:${rgb(s.color)}">
                ${px >= 22 ? `<span class="tl-flag">${s.p.flag}</span>` : ''}
                ${px >= 96 ? `<span class="tl-name">${s.p.city}</span>` : ''}
            </div>`;
        }).join('');

        // Year marks at chapter boundaries, on one row; a mark drops to the second row only when
        // it would touch the one before it
        let prevX = -Infinity;
        let prevAlt = false;
        const marks = [...segs.map((s) => ({ pct: s.startPct, label: s.p.startDate.getFullYear() })), { pct: 100, label: 'now' }];
        const years = marks.map((m, i) => {
            const x = (m.pct / 100) * width;
            const alt = x - prevX < 40 && !prevAlt;
            prevX = x;
            prevAlt = alt;
            const cls = `tl-year${alt ? ' alt' : ''}${i === 0 ? ' first' : ''}${i === marks.length - 1 ? ' last' : ''}`;
            return `<span class="${cls}" style="left:${m.pct}%">${m.label}</span>`;
        }).join('');
        return `<div class="tl-bar">${bar}</div><div class="tl-years">${years}</div>`;
    };

    return () => {
        // clientWidth counts the column's side padding — the bar only gets what is inside it
        const cs = getComputedStyle(timelineEl);
        const width = timelineEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        timelineEl.innerHTML = isMobile() ? vertical() : horizontal(width);
    };
})();

// ========================================================================
// JOURNEY: the map
// ========================================================================
const map = (() => {
    const container = document.getElementById('map-container');
    const canvas = document.getElementById('map');
    const overlays = document.getElementById('map-overlays');
    const ctx = canvas.getContext('2d');
    const base = document.createElement('canvas'); // the land: drawn once per size, reused on every hover
    const LABEL_PX = 10;

    let dpr = 1;
    let projection = null;
    let points = [];
    let focused = null;

    const radius = (() => {
        const lived = (now - places[0].startDate) / DAY;
        return (days, [min, max]) => min + (max - min) * Math.sqrt(days / lived);
    })();

    // Biggest circle first: small ones (Izhevsk under Chaykovsky) stay on top, for the eye and the pointer
    const buttons = [...places].sort((a, b) => b.days - a.days).map((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `map-overlay-btn${p.endDate ? '' : ' i-am-here'}`;
        btn.dataset.places = p.index;
        btn.setAttribute('aria-label', `${p.city}, ${p.country}. ${formatDates(p)} (${formatDays(p.days)})`);
        overlays.appendChild(btn);
        return { p, btn };
    });

    // Fit the journey and its surroundings: the corridor US→Russia takes about 80% of the width.
    // MultiPoint, not a bounds polygon: d3 resamples polygon edges along great circles, they bulge
    // to the pole and shrink the fit
    const createProjection = (width, height) => {
        const lon = places.map((p) => p.coordinates[0]);
        const lat = places.map((p) => p.coordinates[1]);
        const marginX = Math.max(width * 0.03, 32); // keeps the biggest circle off the edge
        return d3.geoMercator().fitExtent(
            [[marginX, height * 0.08], [width - marginX, height * 0.92]],
            {
                type: 'MultiPoint',
                coordinates: [
                    [Math.min(...lon) - 20, Math.min(...lat) - 8],
                    [Math.max(...lon) + 20, Math.max(...lat) + 8]
                ]
            }
        );
    };

    // A circle whose centre is under a smaller neighbour slides its number into its own visible crescent
    const placeNumber = (point, onTop) => {
        const cover = onTop.find((q) => Math.hypot(point.x - q.x, point.y - q.y) < q.r);
        if (!cover) return { nx: point.x, ny: point.y };
        const dist = Math.hypot(point.x - cover.x, point.y - cover.y);
        const away = dist < 0.01 ? [0.7, 0.7] : [(point.x - cover.x) / dist, (point.y - cover.y) / dist];
        const offset = Math.max(0, Math.min((cover.r - dist + point.r) / 2, point.r - LABEL_PX * 0.35 - 1));
        return { nx: point.x + away[0] * offset, ny: point.y + away[1] * offset };
    };

    const drawBase = (world) => {
        base.width = canvas.width;
        base.height = canvas.height;
        const b = base.getContext('2d');
        b.scale(dpr, dpr);
        const path = d3.geoPath(projection, b);

        b.beginPath();
        path(topojson.feature(world, world.objects.countries));
        b.fillStyle = cssVar('--color-canvas-country');
        b.fill();

        b.beginPath();
        path(topojson.mesh(world, world.objects.countries));
        b.strokeStyle = cssVar('--color-canvas-border');
        b.lineWidth = 0.8 / dpr;
        b.stroke();
    };

    const draw = () => {
        if (!points.length) return;
        const alpha = (point) => (!focused || focused.includes(point.p.index) ? 1 : 0.15);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(base, 0, 0);
        ctx.scale(dpr, dpr);

        // The route, in the order I lived it: great circles, dotted
        ctx.save();
        ctx.globalAlpha = focused ? 0.25 : 1;
        ctx.beginPath();
        d3.geoPath(projection, ctx)({ type: 'LineString', coordinates: places.map((p) => p.coordinates) });
        ctx.strokeStyle = cssVar('--color-text-muted');
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.setLineDash([0, 5]);
        ctx.stroke();
        ctx.restore();

        // Circles are see-through: land under each one first, so the route ends at its edge
        ctx.fillStyle = cssVar('--color-canvas-country');
        points.forEach((point) => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, point.r, 0, 2 * Math.PI);
            ctx.fill();
        });

        points.forEach((point) => {
            ctx.save();
            ctx.globalAlpha = alpha(point) * (1 - point.age * 0.6);
            ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
            ctx.shadowBlur = 12 * dpr; // shadows ignore the canvas scale
            ctx.shadowOffsetY = 3 * dpr;
            ctx.beginPath();
            ctx.arc(point.x, point.y, point.r, 0, 2 * Math.PI);
            ctx.fillStyle = rgb(recencyColor(point.age, [240, 240, 240]));
            ctx.fill();
            ctx.shadowColor = 'transparent';
            const edge = Math.round(245 - 75 * Math.sqrt(point.age));
            ctx.strokeStyle = `rgb(${edge}, ${edge}, ${edge})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        });

        // Text after all circles, so a nudged number stays readable
        ctx.textBaseline = 'middle';
        points.forEach((point) => {
            ctx.save();
            ctx.globalAlpha = alpha(point);
            ctx.font = `bold ${LABEL_PX}px Arial`;
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = 'rgba(28, 25, 23, 0.55)';
            ctx.strokeText(point.p.index + 1, point.nx, point.ny);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(point.p.index + 1, point.nx, point.ny);

            // City names only where they fit; a phone has the numbers and the tooltip
            if (!isMobile()) {
                // Right of the circle, unless a neighbour is there (labelSide in the data)
                const side = point.p.labelSide;
                const x = point.x + ({ left: -1, top: 0, bottom: 0 }[side] ?? 1) * (point.r + 6);
                const y = point.y + ({ top: -1, bottom: 1 }[side] ?? 0) * (point.r + 10);
                ctx.font = `500 12px ${cssVar('--font-sans')}`;
                ctx.textAlign = { left: 'right', top: 'center', bottom: 'center' }[side] || 'left';
                ctx.lineWidth = 3;
                ctx.strokeStyle = cssVar('--color-canvas-country');
                ctx.strokeText(point.p.city, x, y);
                ctx.fillStyle = cssVar('--color-text');
                ctx.fillText(point.p.city, x, y);
            }
            ctx.restore();
        });
    };

    let worldPromise = null;
    const loadWorld = () => {
        worldPromise ??= Promise.all([
            fetch('vendor/countries-110m.json').then((res) => {
                if (!res.ok) throw new Error(`Map data: ${res.status}`);
                return res.json();
            }),
            document.fonts.load('500 12px "DM Sans"') // canvas text does not wait for a web font
        ]).then(([world]) => world);
        return worldPromise;
    };

    let drawnSize = '';
    const resize = async () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return; // the view is hidden
        const world = await loadWorld();
        const size = [width, height, window.devicePixelRatio].join();
        if (size === drawnSize || width !== container.clientWidth) return;
        drawnSize = size;

        dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;

        projection = createProjection(width, height);
        const radii = isMobile() ? [8, 24] : [6, 20];
        points = buttons.map(({ p, btn }) => {
            const [x, y] = projection(p.coordinates);
            const r = radius(p.days, radii);
            Object.assign(btn.style, { left: `${x - r}px`, top: `${y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
            return { p, x, y, r, age: (now - (p.endDate || now)) / (now - places[0].startDate) };
        });
        points.forEach((point, i) => Object.assign(point, placeNumber(point, points.slice(i + 1))));

        drawBase(world);
        draw();
    };

    const safeResize = () => resize().catch((error) => {
        console.error(error);
        container.innerHTML = '<p style="text-align:center;padding:2rem;">Map data failed to load</p>';
    });

    return {
        container,
        resize: safeResize,
        focus: (indexes) => { focused = indexes; draw(); }
    };
})();

// ========================================================================
// JOURNEY: one place, four charts. Point at a place (or tap it, or Tab to it)
// and the others step back everywhere; a click keeps it while you scroll
// ========================================================================
const applyFocus = (() => {
    const journey = document.getElementById('journey');
    const markOf = (target) => (target instanceof Element ? target.closest('#journey [data-places]') : null);
    const placesOf = (mark) => mark.dataset.places.split(' ').map(Number);
    let hovered = null; // place indexes under the pointer or the keyboard focus
    let pinned = null;  // place indexes kept by a click

    const apply = () => {
        const focused = hovered || pinned;
        journey.querySelectorAll('[data-places]').forEach((mark) => {
            mark.classList.toggle('is-dim', Boolean(focused) && !placesOf(mark).some((i) => focused.includes(i)));
            if (mark.matches('button')) {
                mark.setAttribute('aria-pressed', String(Boolean(pinned) && placesOf(mark).some((i) => pinned.includes(i))));
            }
        });
        map.focus(focused);
    };

    const showTip = (mark) => {
        // A flag already says everything it has under it
        if (mark.matches('.flag-stat')) return tooltip.hide();
        const anchor = mark.querySelector('.city-line') || mark;
        tooltip.show(placeTip(places[placesOf(mark)[0]]), anchor, !mark.matches('.tl-seg'));
    };

    const hover = (mark) => {
        hovered = mark && placesOf(mark);
        if (mark) showTip(mark); else tooltip.hide();
        apply();
    };

    let current = null;
    document.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const mark = markOf(e.target);
        if (mark === current) return;
        current = mark;
        hover(mark);
    });
    journey.addEventListener('focusin', (e) => {
        if (e.target.matches(':focus-visible')) hover(markOf(e.target));
    });
    journey.addEventListener('focusout', () => hover(null));

    document.addEventListener('click', (e) => {
        const mark = markOf(e.target);
        if (!mark && !pinned) return;
        pinned = mark && String(pinned) !== String(placesOf(mark)) ? placesOf(mark) : null;
        if (pinned) showTip(mark); else tooltip.hide();
        apply();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        pinned = null;
        hover(null);
    });

    return apply;
})();

// Runs at the first layout, on every resize, and when a hidden view is shown again
new ResizeObserver(() => map.resize()).observe(map.container);
let timelineWidth = 0;
new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (!width || width === timelineWidth) return;
    timelineWidth = width;
    requestAnimationFrame(() => { // not in the observer's own turn: the new bar changes the height it watches
        renderTimeline();
        applyFocus();
    });
}).observe(document.getElementById('chart-timeline'));

// ========================================================================
// PROJECTS AND WRITING: sizes, days, live numbers
// ========================================================================
const commitDays = Object.entries(COMMIT_DAYS).map(([repo, days]) => ({ repo, days: days.trim().split(/\s+/) }));

const addMeta = (li, text, title = '') => {
    const meta = li.querySelector('.project-meta');
    if (meta.childNodes.length) {
        const sep = document.createElement('span');
        sep.className = 'sep';
        sep.textContent = '·';
        meta.appendChild(sep);
    }
    // DOM nodes, not innerHTML: store values are remote strings
    const val = document.createElement('span');
    val.textContent = text;
    val.title = title;
    meta.appendChild(val);
};

commitDays.forEach(({ repo, days }) => {
    const li = document.querySelector(`.featured [data-repo="${repo}"]`);
    li.dataset.days = days.length;
    addMeta(li, plural(days.length, 'day'), 'days with a commit');
});

// Names sized like the city list: ∝ sqrt of the row's number, within its own list
// (projects: days with a commit; writing: likes)
document.querySelectorAll('.projects-list.featured').forEach((list) => {
    const rows = [...list.children];
    const size = (li) => Number(li.dataset.days || li.dataset.likes);
    const max = Math.max(...rows.map(size));
    rows.forEach((li) => li.style.setProperty('--s', Math.sqrt(size(li) / max).toFixed(3)));
});

// --- "…and this is when": a row per project, a dot per month, dot area ∝ days with a commit ---
(function initCommitsChart() {
    const CELL = 12;
    const el = document.getElementById('chart-commits');
    const monthOf = (day) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1;
    const first = Math.min(...commitDays.map(({ days }) => monthOf(days[0])));
    const months = now.getFullYear() * 12 + now.getMonth() - first + 1;

    const rows = commitDays.map(({ repo, days }) => {
        const link = document.querySelector(`.featured [data-repo="${repo}"] .project-name a`);
        const perMonth = new Map();
        days.forEach((day) => perMonth.set(monthOf(day), (perMonth.get(monthOf(day)) || 0) + 1));
        return { name: link.textContent, days, perMonth };
    });
    const busiest = Math.max(...rows.flatMap((row) => [...row.perMonth.values()]));

    const strips = rows.map((row) => {
        const dots = [...row.perMonth].map(([month, count]) => {
            const x = (month - first) * CELL;
            const label = `${formatMonth(new Date(Math.floor(month / 12), month % 12))} · ${plural(count, 'day')}`;
            return `<g data-tip="${label}"><rect x="${x}" width="${CELL}" height="${CELL}" fill="none" pointer-events="all"/>
                <circle cx="${x + CELL / 2}" cy="${CELL / 2}" r="${((CELL / 2) * Math.sqrt(count / busiest)).toFixed(2)}"/></g>`;
        }).join('');
        return `<span class="commits-name">${row.name}</span>
            <svg viewBox="0 0 ${months * CELL} ${CELL}">${dots}</svg>`;
    }).join('');

    const years = [];
    for (let year = Math.ceil(first / 12); year * 12 < first + months; year++) {
        years.push(`<span class="tl-year first" style="left:${((year * 12 - first) / months) * 100}%">${year}</span>`);
    }
    if (first % 12) years.unshift(`<span class="tl-year first" style="left:0">${Math.floor(first / 12)}</span>`);

    el.innerHTML = `${strips}<div class="commits-years">${years.join('')}</div>`;
    el.setAttribute('aria-label', `Days with a commit: ${rows.map(({ name, days }) =>
        `${name} ${plural(days.length, 'day')}, ${formatMonth(new Date(`${days[0]}T12:00`))} — ${formatMonth(new Date(`${days.at(-1)}T12:00`))}`).join('; ')}`);

    const showTip = (e) => {
        const dot = e.target.closest('[data-tip]');
        if (dot) tooltip.show(dot.dataset.tip, dot, false); else tooltip.hide();
    };
    el.addEventListener('pointerover', showTip);
    el.addEventListener('pointerleave', tooltip.hide);
})();

// --- Stars and store numbers: cached for a day, silent on failure, asked for when the view is first opened ---
const loadProjectNumbers = (() => {
    const CACHE_TTL = DAY; // unauthenticated APIs rate-limit
    // A number shows only when it is proof: "★ 0" or "8 users" reads as "nobody uses this"
    const MIN_PROOF = 10;
    const count = (v) => parseFloat(String(v).replace(/,/g, '')) * (/k$/i.test(v) ? 1e3 : /m$/i.test(v) ? 1e6 : 1);

    async function cached(key, load) {
        try {
            const c = JSON.parse(localStorage.getItem(key));
            if (c && Date.now() - c.t < CACHE_TTL) return c.d;
        } catch { /* corrupted cache → reload */ }

        const d = await load();
        if (d == null) return null;
        try {
            localStorage.setItem(key, JSON.stringify({ t: Date.now(), d }));
        } catch { /* storage full → skip caching */ }
        return d;
    }

    const fetchJson = async (url) => {
        const res = await fetch(url);
        return res.ok ? res.json() : null;
    };

    const shield = (path) => async (id) => {
        const d = await fetchJson(`https://img.shields.io/${path}/${id}.json`);
        return d && d.value ? String(d.value) : null;
    };
    const STORES = {
        cws: { label: 'users', load: shield('chrome-web-store/users') },
        jb: { label: 'downloads', load: shield('jetbrains/plugin/d') }
    };

    let asked = false;
    return () => {
        if (asked) return;
        asked = true;
        document.querySelectorAll('.projects-list [data-repo]').forEach(async (li) => {
            // Installs and downloads say more than stars: stars only when there is no store number
            if (li.dataset.store) {
                const [kind, id] = li.dataset.store.split(':');
                const value = await cached(`store:${kind}:${id}`, () => STORES[kind].load(id)).catch(() => null);
                if (value && count(value) >= MIN_PROOF) return addMeta(li, `${value} ${STORES[kind].label}`);
            }
            const { repo } = li.dataset;
            const stars = await cached(`gh:stars:${repo}`, async () => {
                const d = await fetchJson(`https://api.github.com/repos/${repo}`);
                return d ? Number(d.stargazers_count) : null;
            }).catch(() => null);
            if (stars >= MIN_PROOF) addMeta(li, `★ ${stars}`); // thin space — full space reads too wide in mono
        });
    };
})();

// ========================================================================
// VIEW SWITCHER: journey / projects / writing (header nav)
// ========================================================================
(function initViewSwitcher() {
    const links = [...document.querySelectorAll('#view-nav a')];
    const views = links.map((link) => link.dataset.view);
    const viewFromHash = () => (views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'journey');
    let currentView = null;

    function setView(name) {
        const swap = () => {
            views.forEach((view) => { document.getElementById(view).hidden = view !== name; });
            links.forEach((link) => {
                if (link.dataset.view === name) link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
            });
            if (currentView) window.scrollTo(0, 0); // not on load: the browser restores its own place
            currentView = name;
        };
        tooltip.hide();
        if (name === 'projects') loadProjectNumbers();
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (currentView && currentView !== name && document.startViewTransition && !calm) document.startViewTransition(swap);
        else swap();
    }

    links.forEach((link) => {
        link.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab or window
            e.preventDefault();
            const { view } = link.dataset;
            if (view !== currentView) {
                history.pushState(null, '', location.pathname + location.search + (view === 'journey' ? '' : `#${view}`));
            }
            setView(view);
        });
    });
    window.addEventListener('popstate', () => setView(viewFromHash()));

    setView(viewFromHash());
})();

// ========================================================================
// FOOTER
// ========================================================================
// Email obfuscation
const emailLink = document.getElementById('email');
if (emailLink) {
    const buildEmail = () => 'mail' + 'to' + ':' + 'ivan' + '.' + 'seredkin' + '+srdkn' + '@' + 'gmail' + '.' + 'com';
    emailLink.addEventListener('mouseover', () => { emailLink.href = buildEmail(); });
    emailLink.addEventListener('focus', () => { emailLink.href = buildEmail(); });
    emailLink.addEventListener('mouseout', () => { emailLink.href = '#'; });
    emailLink.addEventListener('blur', () => { emailLink.href = '#'; });
    // href="#" would otherwise push a hash and flip the view to journey
    emailLink.addEventListener('click', (e) => {
        if (emailLink.getAttribute('href') === '#') e.preventDefault();
    });
}

// Console easter egg
console.log('Psssst... there\'s more → https://www.instagram.com/ivan.seredkin');
