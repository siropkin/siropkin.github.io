// ========================================================================
// JOURNEY DATA
// ========================================================================
const locations = [
    {
        country: "Russia",
        city: "Chaykovsky",
        coordinates: [54.1277, 56.7661],
        startDate: new Date(1985, 8, 19),
        endDate: new Date(2005, 9, 1),
        description: "Born to code"
    },
    {
        country: "Russia",
        city: "Izhevsk",
        coordinates: [53.2324, 56.8619],
        startDate: new Date(2005, 9, 2),
        endDate: new Date(2014, 3, 1),
        description: "Pelmeni & textbooks"
    },
    {
        country: "Russia",
        city: "Moscow",
        coordinates: [37.6173, 55.7558],
        startDate: new Date(2014, 3, 2),
        endDate: new Date(2020, 4, 1),
        description: "Subway warrior"
    },
    {
        country: "Russia",
        city: "St. Petersburg",
        coordinates: [30.3609, 59.9311],
        startDate: new Date(2020, 4, 2),
        endDate: new Date(2022, 2, 3),
        description: "White nights, cold bytes"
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

const realNow = new Date(); // Actual current time (durations, recency shading, the pulse)

// ========================================================================
// GLOBAL CONFIGURATION - Single source of truth
// ========================================================================
const CONFIG = {
    // Responsive breakpoints
    BREAKPOINTS: {
        MOBILE: 768
    },

    // Map display settings
    MAP: {
        BORDER_WIDTH: 0.8,
    },

    // Point styling
    POINT: {
        RADIUS_MIN: { MOBILE: 8, DESKTOP: 6 },
        RADIUS_MAX: { MOBILE: 24, DESKTOP: 20 },
        SHADOW_BLUR: 12,
        SHADOW_OFFSET: 3,
        BORDER_WIDTH: 1,
        LABEL_FONT_SIZE: 10,
    },

    // Colors - synced with CSS variables
    COLORS: {
        // Canvas colors from CSS
        COUNTRY: null, // Will be set from CSS
        BORDER: null,  // Will be set from CSS
        // Point color interpolation
        BG_INTERPOLATION: {
            START: [28, 25, 23],
            END: [240, 240, 240]
        },
        BORDER_INTERPOLATION: {
            START: [245, 245, 244],
            END: [170, 170, 170]
        },
        OPACITY: { MIN: 0.4, MAX: 1.0 },
    },

    // General settings
    DEBOUNCE_DELAY: 100,
};

// ========================================================================
// UTILITIES
// ========================================================================

// Helper to read CSS variables
const getCSSVar = (varName) => {
    return getComputedStyle(document.documentElement)
        .getPropertyValue(varName).trim();
};

// Check if mobile viewport
const isMobile = () => window.innerWidth <= CONFIG.BREAKPOINTS.MOBILE;

// Debounce utility
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};

// Date utilities - consolidated
const DateUtils = {
    format: (date) => {
        const d = date instanceof Date ? date : new Date(date);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    },

    getDurationDays: (start, end, now = new Date()) => {
        const parseDate = (d) => d instanceof Date ? d : (d ? new Date(d) : now);
        const startDate = parseDate(start);
        const endDate = parseDate(end);
        return Math.ceil(Math.abs(endDate - startDate) / (1000 * 60 * 60 * 24));
    },

    formatDuration: (start, end, now = new Date()) => {
        return DateUtils.formatDays(DateUtils.getDurationDays(start, end, now));
    },

    formatDays: (days) => {
        const years = Math.floor(days / 365);
        const months = Math.floor((days % 365) / 30);

        if (years === 0 && months === 0) {
            return days === 1 ? '1 day' : `${days} days`;
        }

        return [
            years > 0 ? `${years} year${years > 1 ? 's' : ''}` : '',
            months > 0 ? `${months} month${months > 1 ? 's' : ''}` : ''
        ].filter(Boolean).join(' ');
    },

    // Compact: "20y", "8.5y", "3mo"
    formatDaysCompact: (days) => {
        if (days >= 365) return `${(days / 365).toFixed(1).replace(/\.0$/, '')}y`;
        return `${Math.max(1, Math.round(days / 30.4))}mo`;
    }
};

// Color interpolation utility
const ColorInterpolator = {
    create: (startRGB, endRGB, power = 0.5) => (age) => {
        const t = Math.pow(age, power);
        const r = Math.round(startRGB[0] + t * (endRGB[0] - startRGB[0]));
        const g = Math.round(startRGB[1] + t * (endRGB[1] - startRGB[1]));
        const b = Math.round(startRGB[2] + t * (endRGB[2] - startRGB[2]));
        return `rgb(${r}, ${g}, ${b})`;
    }
};

// ========================================================================
// INITIALIZATION
// ========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize colors from CSS
    CONFIG.COLORS.COUNTRY = getCSSVar('--color-canvas-country');
    CONFIG.COLORS.BORDER = getCSSVar('--color-canvas-border');
    const mapApp = createMapApp(locations);
    mapApp.init();

    // Wait for layout before resizing
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            mapApp.resizeCanvas();
        });
    });

    // Console easter egg
    console.log('Psssst... there\'s more → https://www.instagram.com/ivan.seredkin');
});

// ========================================================================
// MAP APPLICATION FACTORY
// ========================================================================
function createMapApp(locationData) {

    // ====================================================================
    // DOM ELEMENTS
    // ====================================================================
    const DOM = {
        container: document.getElementById('map-container'),
        canvas: document.getElementById('map'),
        overlays: document.getElementById('map-overlays'),
        tooltip: document.getElementById('tooltip'),
    };

    // ====================================================================
    // STATE
    // ====================================================================
    let ctx = null;
    let projection = null;
    let path = null;
    let cachedWorldData = null;
    let selectedLocationIndex = null;
    // Button pool for overlay accessibility
    let buttonPool = [];

    const now = realNow; // Static map — no time machine
    const allLocations = locationData.map((loc, index) => ({ ...loc, originalIndex: index }));

    // ====================================================================
    // DATA PIPELINE
    // ====================================================================
    const computeLocationData = () => {
        if (!projection) return [];

        const dpr = window.devicePixelRatio || 1;
        const minRadius = isMobile() ? CONFIG.POINT.RADIUS_MIN.MOBILE : CONFIG.POINT.RADIUS_MIN.DESKTOP;
        const maxRadius = isMobile() ? CONFIG.POINT.RADIUS_MAX.MOBILE : CONFIG.POINT.RADIUS_MAX.DESKTOP;

        const effectiveEnds = allLocations.map(loc => loc.endDate || now);
        const durations = allLocations.map((loc, i) =>
            DateUtils.getDurationDays(loc.startDate, effectiveEnds[i], effectiveEnds[i])
        );

        // SQRT scale: linear makes small durations invisible next to 20-year ones
        const maxPossibleDuration = DateUtils.getDurationDays(locationData[0].startDate, now, now);
        const radiusScale = d3.scaleSqrt(
            [0, maxPossibleDuration],
            [minRadius, maxRadius]
        );

        // Recency: current location dark, long-ago light
        const timelineStart = locationData[0].startDate;
        const getLocationAge = (effectiveEnd) => {
            const timeSinceEnd = now.getTime() - effectiveEnd.getTime();
            const maxAge = now.getTime() - timelineStart.getTime();
            return Math.max(0, Math.min(1, timeSinceEnd / maxAge));
        };

        const bgColorInterpolator = ColorInterpolator.create(
            CONFIG.COLORS.BG_INTERPOLATION.START,
            CONFIG.COLORS.BG_INTERPOLATION.END,
            0.5
        );
        const borderColorInterpolator = ColorInterpolator.create(
            CONFIG.COLORS.BORDER_INTERPOLATION.START,
            CONFIG.COLORS.BORDER_INTERPOLATION.END,
            0.5
        );

        return allLocations.map((loc, i) => {
            const [x, y] = projection(loc.coordinates);
            const age = getLocationAge(effectiveEnds[i]);

            return {
                location: loc,
                index: loc.originalIndex,
                x,
                y,
                cssX: x / dpr,
                cssY: y / dpr,
                radius: radiusScale(durations[i]),
                backgroundColor: bgColorInterpolator(age),
                borderColor: borderColorInterpolator(age),
                opacity: CONFIG.COLORS.OPACITY.MAX - (age * (CONFIG.COLORS.OPACITY.MAX - CONFIG.COLORS.OPACITY.MIN)),
                shouldPulse: loc.originalIndex === locationData.length - 1 && !loc.endDate,
                durationDays: durations[i],
            };
        });
    };

    // ====================================================================
    // PROJECTION & CANVAS
    // ====================================================================
    const createProjection = (width, height) => {
        // Fit the journey + its surroundings to the canvas — the corridor
        // US→Russia dominates (~80% of the width) without a whole-planet view.
        // MultiPoint, not a bounds polygon: polygon edges get great-circle
        // resampled in d3 and bulge poleward, which shrinks the fit.
        const longitudes = locationData.map(loc => loc.coordinates[0]);
        const latitudes = locationData.map(loc => loc.coordinates[1]);
        const journeyPoints = {
            type: 'MultiPoint',
            coordinates: [
                ...locationData.map(loc => loc.coordinates),
                [Math.min(...longitudes) - 20, Math.min(...latitudes) - 8],
                [Math.max(...longitudes) + 20, Math.max(...latitudes) + 8]
            ]
        };

        // Margin floor keeps the largest marker clear of the viewport edges
        // (device px — 96 covers a 24px-radius marker at dpr 3)
        const marginX = Math.max(width * 0.03, 96);

        return d3.geoMercator()
            .fitExtent(
                [[marginX, height * 0.08], [width - marginX, height * 0.92]],
                journeyPoints
            );
    };

    const resizeCanvas = () => {
        // Container size is handled by flexbox, just update canvas
        const dpr = window.devicePixelRatio || 1;
        const width = DOM.container.clientWidth;
        const height = DOM.container.clientHeight;

        DOM.canvas.width = width * dpr;
        DOM.canvas.height = height * dpr;
        DOM.canvas.style.width = `${width}px`;
        DOM.canvas.style.height = `${height}px`;

        projection = createProjection(DOM.canvas.width, DOM.canvas.height);
        path = d3.geoPath().projection(projection).context(ctx);

        drawMap();
    };

    // ====================================================================
    // BUTTON POOL
    // ====================================================================
    const showButtonTooltip = (btn) => {
        const rect = btn.getBoundingClientRect();
        showTooltip(
            JSON.parse(btn.dataset.location),
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            parseFloat(btn.dataset.cssRadius)
        );
    };

    const createButton = () => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-overlay-btn';
        Object.assign(btn.style, {
            position: 'absolute',
            border: 'none',
            borderRadius: '50%',
            background: 'transparent',
            padding: '0',
            margin: '0',
            cursor: 'pointer',
            pointerEvents: 'auto',
        });

        // Event handlers reference btn.dataset for current data
        btn.addEventListener('focus', () => showButtonTooltip(btn));
        btn.addEventListener('blur', hideTooltip);
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const index = Number.parseInt(btn.dataset.index, 10);
            if (Number.isFinite(index)) {
                selectedLocationIndex = index === selectedLocationIndex ? null : index;
                // Re-render to apply selected styles before showing tooltip
                render(computeLocationData());
            }
            showButtonTooltip(btn);
        });
        btn.addEventListener('mouseenter', () => showButtonTooltip(btn));
        btn.addEventListener('mouseleave', hideTooltip);

        return btn;
    };

    const updateButton = (btn, data, isSelected) => {
        const { location, cssX, cssY, radius, shouldPulse } = data;
        const dpr = window.devicePixelRatio || 1;
        const cssRadius = radius + CONFIG.POINT.BORDER_WIDTH / dpr;

        const startDateStr = DateUtils.format(location.startDate);
        const endDateStr = location.endDate ? DateUtils.format(location.endDate) : 'Present';
        const durationStr = DateUtils.formatDuration(location.startDate, location.endDate, now);
        const label = `${location.city}, ${location.country}. From ${startDateStr} to ${endDateStr} (${durationStr})`;

        btn.className = `map-overlay-btn${shouldPulse ? ' i-am-here' : ''}${isSelected ? ' is-selected' : ''}`;
        btn.setAttribute('aria-label', label);
        btn.style.left = `${cssX - cssRadius}px`;
        btn.style.top = `${cssY - cssRadius}px`;
        btn.style.width = `${cssRadius * 2}px`;
        btn.style.height = `${cssRadius * 2}px`;
        btn.style.display = '';
        btn.textContent = '';

        // Store data for event handlers
        btn.dataset.location = JSON.stringify(location);
        btn.dataset.cssRadius = cssRadius;
        btn.dataset.index = String(data.index);
    };

    const updateOverlayButtons = (computedData) => {
        const neededCount = computedData.length;

        // Create more buttons if needed
        while (buttonPool.length < neededCount) {
            const btn = createButton();
            buttonPool.push(btn);
            DOM.overlays.appendChild(btn);
        }

        // Update existing buttons with new data
        computedData.forEach((data, i) => {
            updateButton(buttonPool[i], data, data.index === selectedLocationIndex);
        });

        // Hide excess buttons
        for (let i = neededCount; i < buttonPool.length; i++) {
            buttonPool[i].style.display = 'none';
        }
    };

    // ====================================================================
    // DRAWING FUNCTIONS
    // ====================================================================
    const drawMapBase = () => {
        if (!ctx || !cachedWorldData) return;

        ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);

        // Draw countries
        ctx.beginPath();
        path(topojson.feature(cachedWorldData, cachedWorldData.objects.countries));
        ctx.fillStyle = CONFIG.COLORS.COUNTRY;
        ctx.fill();

        // Draw borders
        ctx.beginPath();
        path(topojson.mesh(cachedWorldData, cachedWorldData.objects.countries));
        ctx.strokeStyle = CONFIG.COLORS.BORDER;
        ctx.lineWidth = CONFIG.MAP.BORDER_WIDTH;
        ctx.stroke();
    };

    const drawPoint = (data) => {
        const { x, y, radius, backgroundColor, borderColor, opacity } = data;
        const dpr = window.devicePixelRatio || 1;

        // Draw point with shadow
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
        ctx.shadowBlur = CONFIG.POINT.SHADOW_BLUR * dpr;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = CONFIG.POINT.SHADOW_OFFSET * dpr;
        ctx.beginPath();
        ctx.arc(x, y, radius * dpr, 0, 2 * Math.PI);
        ctx.fillStyle = backgroundColor;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = CONFIG.POINT.BORDER_WIDTH * dpr;
        ctx.stroke();
        ctx.restore();
    };

    const drawLabel = (data) => {
        const dpr = window.devicePixelRatio || 1;
        ctx.save();
        ctx.font = `bold ${CONFIG.POINT.LABEL_FONT_SIZE * dpr}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3 * dpr;
        ctx.fillText(String(data.index + 1), (data.labelCssX ?? data.cssX) * dpr, (data.labelCssY ?? data.cssY) * dpr);
        ctx.restore();
    };

    const render = (computedData) => {
        drawMapBase();
        // Larger points first so smaller ones (e.g. Izhevsk under Chaykovsky) stay visible on top
        const ordered = [...computedData].sort((a, b) => b.radius - a.radius);
        // A point whose center is covered by an on-top neighbor slides its number
        // into the visible crescent of its own circle — always inside its circle.
        // Labels draw after all circles, so a nudged number stays readable.
        ordered.forEach((p, i) => {
            for (let j = i + 1; j < ordered.length; j++) {
                const q = ordered[j];
                const dx = p.cssX - q.cssX;
                const dy = p.cssY - q.cssY;
                const dist = Math.hypot(dx, dy);
                if (dist >= q.radius) continue;
                const away = dist < 0.01 ? { x: 0.7, y: 0.7 } : { x: dx / dist, y: dy / dist };
                const bandLo = Math.max(0, q.radius - dist); // crescent start along the away ray
                const glyphHalf = CONFIG.POINT.LABEL_FONT_SIZE * 0.35;
                const offset = Math.max(0, Math.min((bandLo + p.radius) / 2, p.radius - glyphHalf - 1));
                p.labelCssX = p.cssX + away.x * offset;
                p.labelCssY = p.cssY + away.y * offset;
                break; // one occluder is enough at this scale
            }
        });
        ordered.forEach(data => drawPoint(data));
        ordered.forEach(data => drawLabel(data));
        updateOverlayButtons(ordered);
    };

    const drawMap = async () => {
        if (!ctx) return;

        // Cache world data on first load
        if (!cachedWorldData) {
            try {
                cachedWorldData = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
            } catch (error) {
                console.error('Error loading world data:', error);
                DOM.container.innerHTML = '<p style="text-align:center;padding:2rem;">Map data failed to load</p>';
                return;
            }
        }

        // Use the new pipeline
        render(computeLocationData());
    };

    // ====================================================================
    // INTERACTION HANDLERS
    // ====================================================================
    const showTooltip = (location, x, y, buttonRadius) => {
        const startDate = location.startDate instanceof Date ? location.startDate : new Date(location.startDate);
        const endDate = location.endDate ? (location.endDate instanceof Date ? location.endDate : new Date(location.endDate)) : null;

        const effectiveEnd = endDate || now;
        const hasEnded = !!endDate;

        const startDateStr = DateUtils.format(startDate);
        const endDateStr = hasEnded ? DateUtils.format(endDate) : 'Present';

        // Time spent: from start to end (or now, for the current location)
        const durationStr = DateUtils.formatDuration(startDate, effectiveEnd, now);

        // Time passed: only for locations that have ended
        const distanceStr = hasEnded
            ? DateUtils.formatDuration(endDate, now, now)
            : 'Current';

        DOM.tooltip.innerHTML = `
            <strong>${location.city}, ${location.country}</strong><br>
            <small>🗓️ ${startDateStr} — ${endDateStr}</small><br>
            <small>⏳ Time Spent: ${durationStr}</small><br>
            <small>⏰ Time Passed: ${distanceStr}</small><br>
        `;

        DOM.tooltip.style.display = 'block';

        // Smart tooltip positioning with viewport boundary detection
        const tooltipRect = DOM.tooltip.getBoundingClientRect();
        const gap = 8;
        const offset = buttonRadius + gap;

        // Position to the right, with top edge aligned with button top edge
        let left = x + offset;
        let top = y + offset;

        // If doesn't fit on right, try left
        if (left + tooltipRect.width > window.innerWidth - gap) {
            left = x - tooltipRect.width - offset;
        }

        // Ensure tooltip stays within viewport bounds
        if (left < gap) {
            left = gap;
        }

        // Vertical adjustments to keep in viewport
        if (top < gap) {
            top = gap;
        }
        if (top + tooltipRect.height > window.innerHeight - gap) {
            top = window.innerHeight - tooltipRect.height - gap;
        }

        // Tooltip is positioned relative to #map-container, not viewport
        const containerRect = DOM.container.getBoundingClientRect();
        const finalLeft = left - containerRect.left;
        const finalTop = top - containerRect.top;

        DOM.tooltip.style.left = `${finalLeft}px`;
        DOM.tooltip.style.top = `${finalTop}px`;
    };

    const hideTooltip = () => {
        DOM.tooltip.style.display = 'none';
    };

    // ====================================================================
    // INITIALIZATION
    // ====================================================================
    const init = () => {
        ctx = DOM.canvas.getContext('2d');
        if (!ctx) {
            console.error('Failed to get 2D canvas context');
            DOM.container.innerHTML = '<p style="text-align:center;padding:2rem;">Canvas not supported in your browser</p>';
            return;
        }

        // Redraw on viewport changes and when the journey view becomes visible
        const debouncedResize = debounce(() => {
            requestAnimationFrame(resizeCanvas);
        }, CONFIG.DEBOUNCE_DELAY);

        window.addEventListener('resize', debouncedResize);
        window.addEventListener('orientationchange', () => {
            setTimeout(() => requestAnimationFrame(resizeCanvas), 50);
        });
        document.addEventListener('viewchange', (e) => {
            if (e.detail === 'journey') resizeCanvas();
        });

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

        // Initial draw
        resizeCanvas();
    };

    // ====================================================================
    // PUBLIC API
    // ====================================================================
    return { init, resizeCanvas };
}

// ========================================================================
// VIEW SWITCHER: journey / projects / writing (header nav)
// ========================================================================
(function initViewSwitcher() {
    const views = {
        journey: document.getElementById('journey'),
        projects: document.getElementById('projects'),
        writing: document.getElementById('writing')
    };
    const buttons = document.querySelectorAll('#view-nav button');

    const viewFromHash = () => {
        const name = location.hash.slice(1);
        return Object.hasOwn(views, name) ? name : 'journey';
    };
    let currentView = null;

    function setView(name, push = true) {
        Object.entries(views).forEach(([key, section]) => {
            section.hidden = key !== name;
        });
        buttons.forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.dataset.view === name));
        });
        document.querySelector('main').scrollTop = 0;
        if (push && name !== currentView) {
            const url = location.pathname + location.search + (name === 'journey' ? '' : '#' + name);
            history.pushState(null, '', url);
        }
        currentView = name;
        // Hidden views lay out at 0×0 — charts and the map must re-render once visible
        document.dispatchEvent(new CustomEvent('viewchange', { detail: name }));
    }

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => setView(btn.dataset.view));
    });

    window.addEventListener('hashchange', () => setView(viewFromHash(), false));

    setView(viewFromHash(), false);
})();

// ========================================================================
// JOURNEY CHARTS: flags / timeline / cities (from `locations`)
// ========================================================================
(function initJourneyCharts() {
    const COUNTRY_FLAGS = {
        'Russia': '🇷🇺',
        'Turkey': '🇹🇷',
        'United States': '🇺🇸'
    };
    const flag = (country) => COUNTRY_FLAGS[country] || '🏳️';
    const now = realNow;
    const daysLived = (loc) => DateUtils.getDurationDays(loc.startDate, loc.endDate, now);

    // Recency shading — the same ramp the map points use (old = light, current = dark)
    const spanMs = now.getTime() - locations[0].startDate.getTime();
    // Ink for today, the page's light stone (#e7e5e4) for the oldest stint: ages are scaled to the
    // oldest END date, or the first 20 years would sit at mid-grey and the ramp would never get light
    const ageInterpolator = ColorInterpolator.create(CONFIG.COLORS.BG_INTERPOLATION.START, [231, 229, 228], 0.5);
    const endAge = (loc) => (now.getTime() - (loc.endDate || now).getTime()) / spanMs;
    const maxAge = Math.max(...locations.map(endAge));
    const recency = (loc) => {
        const age = Math.max(0, Math.min(1, endAge(loc) / maxAge));
        return { age, color: ageInterpolator(age) };
    };

    // WCAG contrast between a segment bg and the two candidate text colors decides on-light/on-dark
    const relLuminance = (r, g, b) => {
        const f = (c) => {
            c /= 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const contrast = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const INK_LUM = relLuminance(28, 25, 23);
    const WHITE_LUM = relLuminance(255, 255, 255);
    const textOnLight = (bgColor) => {
        const [r, g, b] = bgColor.match(/\d+/g).map(Number);
        const bgLum = relLuminance(r, g, b);
        return contrast(bgLum, INK_LUM) >= contrast(bgLum, WHITE_LUM);
    };

    // --- Flags: emoji size ∝ sqrt(time lived in country) ---
    const countryDays = new Map();
    locations.forEach((loc) => {
        countryDays.set(loc.country, (countryDays.get(loc.country) || 0) + daysLived(loc));
    });
    const countries = [...countryDays.entries()]
        .map(([country, days]) => ({ country, days }))
        .sort((a, b) => b.days - a.days);
    const maxCountryDays = countries[0].days;

    const flagsEl = document.getElementById('chart-flags');
    flagsEl.innerHTML = countries.map((c) => {
        const size = Math.round(32 + 78 * Math.sqrt(c.days / maxCountryDays));
        return `<div class="flag-stat">
            <span class="flag-emoji" style="font-size:${size}px" aria-hidden="true">${flag(c.country)}</span>
            <span class="flag-name">${c.country}</span>
            <span class="flag-days">${DateUtils.formatDays(c.days)}</span>
        </div>`;
    }).join('');
    // role="img" hides children from the a11y tree — the label must carry the data itself
    flagsEl.setAttribute('aria-label',
        `Time lived in each country: ${countries.map((c) => `${c.country} ${DateUtils.formatDays(c.days)}`).join(', ')}`);

    // --- Timeline: one chronological bar, segments ∝ duration ---
    const timelineEl = document.getElementById('chart-timeline');
    const totalDays = DateUtils.getDurationDays(locations[0].startDate, now, now);

    const renderTimeline = () => {
        // clientWidth counts the column's side padding — the bar only gets what is inside it
        const cs = getComputedStyle(timelineEl);
        const width = timelineEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        let cumDays = 0;
        const segs = locations.map((loc) => {
            const days = daysLived(loc);
            const startPct = (cumDays / totalDays) * 100;
            cumDays += days;
            return { loc, days, startPct };
        });

        // Mobile: vertical bar — the horizontal one squeezes the last 5 years
        // into unlabeled slivers. Years at boundaries (left), names at segment
        // midpoints (right); single column, no collisions at 640px tall.
        if (isMobile()) {
            const bar = segs.map((s) => {
                const { color } = recency(s.loc);
                const endStr = s.loc.endDate ? DateUtils.format(s.loc.endDate) : 'Present';
                const title = `${s.loc.city}, ${s.loc.country} · ${DateUtils.format(s.loc.startDate)} – ${endStr} (${DateUtils.formatDays(s.days)})`;
                return `<div class="tl-seg" style="flex:${s.days} 1 0;background:${color}" title="${title}"></div>`;
            }).join('');
            // No trailing "now": 2025 sits 16px above the bar's end, they'd collide
            const years = segs.map((s, i) =>
                `<span class="tl-year${i === 0 ? ' first' : ''}" style="top:${s.startPct}%">${s.loc.startDate.getFullYear()}</span>`
            ).join('');
            const names = segs.map((s) => {
                const midPct = s.startPct + (s.days / totalDays) * 50;
                return `<span class="tl-vname" style="top:${midPct}%"><span aria-hidden="true">${flag(s.loc.country)}</span> ${s.loc.city}</span>`;
            }).join('');
            timelineEl.innerHTML = `<div class="tl-vert"><div class="tl-vyears">${years}</div><div class="tl-bar">${bar}</div><div class="tl-vnames">${names}</div></div>`;
            return;
        }

        const bar = segs.map((s) => {
            const { color } = recency(s.loc);
            const px = (s.days / totalDays) * width;
            const endStr = s.loc.endDate ? DateUtils.format(s.loc.endDate) : 'Present';
            const title = `${s.loc.city}, ${s.loc.country} · ${DateUtils.format(s.loc.startDate)} – ${endStr} (${DateUtils.formatDays(s.days)})`;
            return `<div class="tl-seg ${textOnLight(color) ? 'on-light' : 'on-dark'}" style="flex:${s.days} 1 0;background:${color}" title="${title}">
                ${px >= 22 ? `<span class="tl-flag" aria-hidden="true">${flag(s.loc.country)}</span>` : ''}
                ${px >= 96 ? `<span class="tl-name">${s.loc.city}</span>` : ''}
            </div>`;
        }).join('');

        // Year marks at chapter boundaries, on one row; a mark drops to the second row only when
        // it would touch the one before it (endpoints only on narrow screens)
        const showAll = width >= 600;
        const boundaries = [
            ...segs.map((s) => ({ pct: s.startPct, label: String(s.loc.startDate.getFullYear()) })),
            { pct: 100, label: 'now' }
        ];
        let prevX = -Infinity;
        let prevAlt = false;
        const years = boundaries.map((b, i) => {
            const isFirst = i === 0;
            const isLast = i === boundaries.length - 1;
            if (!showAll && !isFirst && !isLast) return '';
            const x = (b.pct / 100) * width;
            const alt = x - prevX < 40 && !prevAlt;
            prevX = x;
            prevAlt = alt;
            const cls = `tl-year${alt ? ' alt' : ''}${isFirst ? ' first' : ''}${isLast ? ' last' : ''}`;
            return `<span class="${cls}" style="left:${b.pct}%">${b.label}</span>`;
        }).join('');

        timelineEl.innerHTML = `<div class="tl-bar">${bar}</div><div class="tl-years">${years}</div>`;
    };

    renderTimeline();
    window.addEventListener('resize', debounce(renderTimeline, CONFIG.DEBOUNCE_DELAY));
    document.addEventListener('viewchange', (e) => {
        if (e.detail === 'journey') renderTimeline();
    });

    // --- Cities: name size ∝ sqrt(duration), echoing the flags chart ---
    const cities = locations
        .map((loc) => ({ loc, days: daysLived(loc) }))
        .sort((a, b) => b.days - a.days);
    const maxCityDays = cities[0].days;

    document.getElementById('chart-cities').innerHTML = cities.map(({ loc, days }) => {
        const size = Math.round(15 + 29 * Math.sqrt(days / maxCityDays));
        return `<div class="city-row">
            <div class="city-line" style="font-size:${size}px">
                <span aria-hidden="true">${flag(loc.country)}</span>
                <span class="city-name">${loc.city}</span>
            </div>
            <span class="city-days">${DateUtils.formatDaysCompact(days)}${loc.endDate ? '' : ' · now'}</span>
        </div>`;
    }).join('');
})();

// ========================================================================
// PROJECT META: GitHub stars + marketplace users (cached, silent on failure)
// ========================================================================
(function initProjectMeta() {
    const CACHE_TTL = 24 * 60 * 60 * 1000; // 24h — unauthenticated APIs rate-limit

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

    const STORES = {
        cws: {
            label: 'users',
            load: async (id) => {
                const d = await fetchJson(`https://img.shields.io/chrome-web-store/users/${id}.json`);
                return d && d.value ? String(d.value) : null;
            }
        },
        vsc: {
            label: 'installs',
            load: async (id) => {
                // Shields retired its VS Marketplace badge — use the gallery API (CORS-open)
                const d = await fetch('https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json;api-version=3.0-preview.1' },
                    body: JSON.stringify({
                        filters: [{ criteria: [{ filterType: 8, value: 'Microsoft.VisualStudio.Code' }, { filterType: 7, value: id }] }],
                        flags: 914 // include statistics
                    })
                }).then((res) => (res.ok ? res.json() : null)).catch(() => null);
                const stats = d && d.results && d.results[0] && d.results[0].extensions[0] && d.results[0].extensions[0].statistics;
                const install = stats && stats.find((s) => s.statisticName === 'install');
                return install ? String(Math.round(install.value)) : null;
            }
        },
        jb: {
            label: 'downloads',
            load: async (id) => {
                const d = await fetchJson(`https://img.shields.io/jetbrains/plugin/d/${id}.json`);
                return d && d.value ? String(d.value) : null;
            }
        },
    };

    // Featured names sized like the city list: ∝ sqrt of the row's number, within its own list
    // (projects: days with a commit; writing: likes)
    document.querySelectorAll('.projects-list.featured').forEach((list) => {
        const rows = [...list.querySelectorAll('[data-days], [data-likes]')];
        const size = (li) => Number(li.dataset.days || li.dataset.likes);
        const max = Math.max(...rows.map(size));
        rows.forEach((li) => li.style.setProperty('--s', Math.sqrt(size(li) / max).toFixed(3)));
    });

    // A number shows only when it is proof: "★ 0" or "8 users" reads as "nobody uses this"
    const MIN_PROOF = 10;
    const count = (v) => parseFloat(String(v).replace(/,/g, '')) * (/k$/i.test(v) ? 1e3 : /m$/i.test(v) ? 1e6 : 1);

    document.querySelectorAll('.projects-list [data-repo], .projects-list [data-store]').forEach(async (li) => {
        const parts = [];
        // Installs and downloads say more than stars: stars only when there is no store number
        if (li.dataset.store) {
            const [kind, id] = li.dataset.store.split(':');
            const store = STORES[kind];
            if (store) {
                const value = await cached(`store:${kind}:${id}`, () => store.load(id)).catch(() => null);
                if (value && count(value) >= MIN_PROOF) parts.push(`${value} ${store.label}`);
            }
        }
        if (!parts.length && li.dataset.repo) {
            const stars = await cached(`gh:stars:${li.dataset.repo}`, async () => {
                const d = await fetchJson(`https://api.github.com/repos/${li.dataset.repo}`);
                return d ? Number(d.stargazers_count) : null;
            }).catch(() => null);
            if (stars >= MIN_PROOF) parts.push(`★ ${stars}`); // thin space — full space reads too wide in mono
        }
        const meta = li.querySelector('.project-meta');
        if (meta && parts.length) {
            // Built with DOM nodes, not innerHTML: store values are remote strings.
            // Appended: a featured row's meta already holds its days
            parts.forEach((p) => {
                const sep = document.createElement('span');
                sep.className = 'sep';
                sep.textContent = '·';
                meta.appendChild(sep);
                const val = document.createElement('span');
                val.textContent = String(p);
                meta.appendChild(val);
            });
        }
    });
})();
