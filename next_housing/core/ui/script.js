/*
  ------------------------------------------------------------------------------------------------
    Next Housing - Complete housing system
  ------------------------------------------------------------------------------------------------
  _   _ ________   _________ _____ ____  _____  ______ 
 | \ | |  ____\ \ / /__   __/ ____/ __ \|  __ \|  ____|
 |  \| | |__   \ V /   | | | |   | |  | | |__) | |__   
 | . ` |  __|   > <    | | | |   | |  | |  _  /|  __|  
 | |\  | |____ / . \   | | | |___| |__| | | \ \| |____ 
 |_| \_|______/_/ \_\  |_|  \_____\____/|_|  \_\______|                                                       
                                                       
  ------------------------------------------------------------------------------------------------
    Created for Nextcore Studio by Junnho
  ------------------------------------------------------------------------------------------------
    
    Author: Nextcore Studio
    Copyright © 2026 Junnho. All rights reserved.
    Copyright © 2026 Nextcore Studio. All rights reserved.
    License: EULA (see LICENSE file)
    
    Website: https://www.nextcorestudio.com/
    Documentation: https://www.nextcorestudio.com/docs/next-housing/
    Script Page: https://www.nextcorestudio.com/scripts/next-housing/

--------------------------------------------------------------------------------------------------
*/
if (typeof window.translations === 'undefined') {
    window.translations = {};
}
if (typeof window.currentLocale === 'undefined') {
    window.currentLocale = 'en';
}
var translations = window.translations;
var currentLocale = window.currentLocale;

function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
    }
}

function getFromLocalStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch {
    }
}

const NH_RTL_LOCALES = new Set(['ar', 'fa', 'he', 'ur']);

function applyTextDirection(locale) {
    const normalizedLocale = String(locale || 'en').trim().toLowerCase();
    const language = normalizedLocale.split(/[-_]/)[0] || 'en';
    const isRtl = NH_RTL_LOCALES.has(language);

    if (document.documentElement) {
        document.documentElement.lang = normalizedLocale || 'en';
        document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }

    if (document.body) {
        document.body.classList.toggle('is-rtl', isRtl);
    }

}

applyTextDirection(currentLocale);

function normalizeScriptVersion(rawVersion) {
    const cleaned = String(rawVersion === undefined || rawVersion === null ? "" : rawVersion)
        .replace(/[\u0000-\u001F\u007F]/g, "")
        .trim();
    if (!cleaned) {
        return "";
    }

    return cleaned.toLowerCase().startsWith("v") ? cleaned : ("v" + cleaned);
}

function applyScriptVersionToHeaders(rawVersion) {
    const normalizedVersion = normalizeScriptVersion(rawVersion);
    if (!normalizedVersion) {
        return false;
    }

    document.querySelectorAll('.badge-version').forEach(function (badge) {
        badge.textContent = normalizedVersion;
    });
    window.nhScriptVersion = normalizedVersion;
    return true;
}

function getScriptVersionFromMetadata() {
    if (typeof GetResourceMetadata !== "function") {
        return "";
    }

    const resourceName = (typeof GetParentResourceName === "function" && GetParentResourceName())
        ? GetParentResourceName()
        : "next_housing";

    return GetResourceMetadata(resourceName, "version", 0) || "";
}

function syncScriptVersionBadges(rawVersion) {
    if (applyScriptVersionToHeaders(rawVersion)) {
        return;
    }

    try {
        applyScriptVersionToHeaders(getScriptVersionFromMetadata());
    } catch {
    }
}

syncScriptVersionBadges();

const NH_REFRESH_SPIN_CLASS = "nh-refresh-icon-spinning";
const NH_REFRESH_SPIN_DEFAULT_MS = 650;

function nhFindRefreshIcon(button) {
    if (!button || typeof button.querySelector !== "function") {
        return null;
    }

    return button.querySelector('i.ph-arrows-clockwise, i.ph-arrow-clockwise, i[class*="ph-arrows-clockwise"], i[class*="ph-arrow-clockwise"], i');
}

window.nhSpinRefreshButton = function (buttonOrSelector, durationMs) {
    let button = buttonOrSelector;
    if (!button) {
        return;
    }

    if (typeof button === "string") {
        button = document.querySelector(button);
    } else if (window.jQuery && button.jquery) {
        button = button.get(0);
    }

    if (!button || typeof button.querySelector !== "function") {
        return;
    }

    const icon = nhFindRefreshIcon(button);
    if (!icon) {
        return;
    }

    const parsedDuration = parseInt(durationMs, 10);
    const spinDuration = Number.isFinite(parsedDuration) && parsedDuration > 0
        ? Math.max(250, parsedDuration)
        : NH_REFRESH_SPIN_DEFAULT_MS;

    if (icon.__nhRefreshSpinTimer) {
        clearTimeout(icon.__nhRefreshSpinTimer);
        icon.__nhRefreshSpinTimer = null;
    }

    icon.classList.remove(NH_REFRESH_SPIN_CLASS);
    icon.style.setProperty("--nh-refresh-spin-duration", spinDuration + "ms");

    void icon.offsetWidth;

    icon.classList.add(NH_REFRESH_SPIN_CLASS);
    icon.__nhRefreshSpinTimer = window.setTimeout(function () {
        icon.classList.remove(NH_REFRESH_SPIN_CLASS);
        icon.style.removeProperty("--nh-refresh-spin-duration");
        icon.__nhRefreshSpinTimer = null;
    }, spinDuration + 50);
};

document.addEventListener("click", function (event) {
    if (!event || !event.target || typeof event.target.closest !== "function") {
        return;
    }

    const refreshButton = event.target.closest("#refresh-current-tab-btn, #pap-interface .pap-refresh-btn:not(#pap-map-toggle-btn), #wardrobe-refresh-btn");
    if (!refreshButton || refreshButton.disabled || refreshButton.classList.contains("is-disabled")) {
        return;
    }

    window.nhSpinRefreshButton(refreshButton);
});

const NH_DEFAULT_BRAND_TITLE = "Next Housing";
const NH_DEFAULT_BRAND_LOGO_SOURCE = "https://www.junnho.com/assets/images/logoBlanc.png";
const NH_BRAND_LOGO_MAX_LENGTH = 450000;
const NH_BRAND_LOGO_URL_MAX_LENGTH = 2048;
const NH_EXTENDED_STATE_TTL_MS = 2500;
const NH_EXT_RESOURCE_NAME = (typeof GetConvar === 'function')
    ? (GetConvar('next_housing_extended_resource', 'next_housing_extended') || 'next_housing_extended')
    : 'next_housing_extended';
let nhExtendedAssetsPromise = null;

function loadExtendedAssets(resourceName) {
    if (nhExtendedAssetsPromise) {
        return nhExtendedAssetsPromise;
    }

    const safeResourceName = typeof resourceName === 'string' && /^[a-zA-Z0-9_-]+$/.test(resourceName)
        ? resourceName
        : NH_EXT_RESOURCE_NAME;
    const baseUrl = `https://cfx-nui-${safeResourceName}/core/ui/assets`;
    const styles = [
        'css/backgrounds.css',
        'css/maps.css',
        'css/maps-agency.css',
        'css/maps-pap.css',
        'css/maps-manage.css'
    ];
    const scripts = [
        'js/backgrounds.js',
        'js/maps.js',
        'js/maps-agency.js',
        'js/maps-pap.js',
        'js/maps-manage.js'
    ];

    styles.forEach(function (path) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `${baseUrl}/${path}`;
        document.head.appendChild(link);
    });

    nhExtendedAssetsPromise = scripts.reduce(function (chain, path) {
        return chain.then(function () {
            return new Promise(function (resolve, reject) {
                const script = document.createElement('script');
                script.src = /^https?:\/\//i.test(path) ? path : `${baseUrl}/${path}`;
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        });
    }, Promise.resolve()).catch(function () {
        nhExtendedAssetsPromise = null;
    });

    return nhExtendedAssetsPromise;
}

window.nhWaitForExtendedAssets = function () {
    const state = window.nhExtendedState || {};

    if (state.available !== true) {
        return Promise.resolve();
    }

    return loadExtendedAssets(state.resource || NH_EXT_RESOURCE_NAME).then(function () {
        syncExtendedMapAvailability(window.nhExtendedState || state);
    });
};
const NH_BRAND_CONTEXTS = ["nh", "agency", "pap", "garage", "wardrobe"];
const NH_BRAND_SELECTORS = {
    nh: ["#headerTitle", "#dynamic-modal-brand-title"],
    agency: ["#job-interface .job-title"],
    pap: ["#pap-title"],
    garage: ["#garage-container .title"],
    wardrobe: ["#wardrobe-container .title"]
};
const NH_BRAND_HEADER_BLOCK_SELECTORS = [
    "#container .header > div:first-child",
    "#dynamic-global-modal .pap-modal-header > div:first-child",
    "#garage-container .header > div:first-child",
    "#job-interface .job-header > div:first-child",
    "#pap-interface .pap-header > div:first-child",
    "#wardrobe-container .header > div:first-child"
];

if (typeof window.nhExtendedState === "undefined") {
    window.nhExtendedState = {
        available: false,
        title: NH_DEFAULT_BRAND_TITLE,
        perMenuEnabled: false,
        squareDotEnabled: true,
        logoEnabled: false,
        agencyMapEnabled: false,
        agencyMapStyle: "satellite",
        agencyMapDefaultView: false,
        papMapEnabled: false,
        papMapStyle: "satellite",
        papMapDefaultView: false,
        manageMapEnabled: false,
        manageMapStyle: "satellite",
        backgroundStyle: "aurora",
        backgroundMonochrome: true,
        backgroundTransparency: false,
        logoSource: NH_DEFAULT_BRAND_LOGO_SOURCE,
        menuTitles: getDefaultBrandMenuTitles(NH_DEFAULT_BRAND_TITLE),
        canCustomize: false,
        canEdit: false,
        loaded: false,
        resource: NH_EXT_RESOURCE_NAME,
        maxLength: 48,
        lastFetchAt: 0,
    };
}

function nhEscapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function normalizeBrandTitle(value, fallback) {
    const baseFallback = (typeof fallback === "string" && fallback.trim() !== "")
        ? fallback.trim()
        : NH_DEFAULT_BRAND_TITLE;
    if (typeof value !== "string") {
        return baseFallback;
    }

    const cleaned = value
        .replace(/[\u0000-\u001F\u007F]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    return cleaned === "" ? baseFallback : cleaned;
}

function normalizeBrandBool(value, fallback) {
    if (value === undefined || value === null) {
        return fallback === true;
    }
    if (typeof value === "boolean") {
        return value;
    }
    if (typeof value === "number") {
        return value === 1;
    }
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on") {
            return true;
        }
        if (normalized === "0" || normalized === "false" || normalized === "no" || normalized === "off") {
            return false;
        }
    }
    return fallback === true;
}

function normalizeAgencyMapStyle(value, fallback) {
    const safeFallback = ["satellite", "default", "reliefs"].includes(fallback) ? fallback : "satellite";
    return ["satellite", "default", "reliefs"].includes(value) ? value : safeFallback;
}

function normalizeExtendedBackgroundStyle(value, fallback) {
    const allowed = ["aurora", "constellation", "silk", "prism", "halo", "crystal", "solar", "chrome", "rain", "zen"];
    if (allowed.includes(value)) return value;
    return allowed.includes(fallback) ? fallback : "aurora";
}

function normalizeBrandLogoSource(value, fallback) {
    const fallbackSource = (typeof fallback === "string" && fallback.trim() !== "")
        ? fallback.trim()
        : NH_DEFAULT_BRAND_LOGO_SOURCE;

    if (typeof value !== "string") {
        return fallbackSource;
    }

    const cleaned = value
        .replace(/[\u0000-\u001F\u007F]/g, "")
        .trim();

    if (cleaned === "" || cleaned.length > NH_BRAND_LOGO_MAX_LENGTH) {
        return fallbackSource;
    }

    const lowered = cleaned.toLowerCase();
    if (lowered.startsWith("https://") && cleaned.length <= NH_BRAND_LOGO_URL_MAX_LENGTH) {
        return cleaned;
    }

    if (/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(cleaned)) {
        return cleaned;
    }

    return fallbackSource;
}

function getExtendedState(stateOverride) {
    return stateOverride && typeof stateOverride === "object"
        ? stateOverride
        : (window.nhExtendedState || {});
}

function setMapButtonVisibility(buttonId, tabId, state, enabled) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    const tab = document.getElementById(tabId);
    const visible = state.available === true
        && normalizeBrandBool(enabled, false)
        && tab?.classList.contains("active") === true;
    button.classList.toggle("hidden", !visible);
}

window.applyAgencyMapButtonVisibility = function (stateOverride) {
    const state = getExtendedState(stateOverride);
    setMapButtonVisibility("agency-map-toggle-btn", "job-tab-houses", state, state.agencyMapEnabled);
};

window.applyPapMapButtonVisibility = function (stateOverride) {
    const state = getExtendedState(stateOverride);
    setMapButtonVisibility("pap-map-toggle-btn", "pap-tab-listings", state, state.papMapEnabled);
};

function ensureBrandLogoSlots() {
    NH_BRAND_HEADER_BLOCK_SELECTORS.forEach(function (selector) {
        const containers = document.querySelectorAll(selector);
        containers.forEach(function (container) {
            if (!container || container.dataset.nhBrandLogoReady === "1") {
                return;
            }

            const children = Array.from(container.childNodes);
            const textStack = document.createElement("div");
            textStack.className = "nh-brand-text-stack";
            children.forEach(function (child) {
                textStack.appendChild(child);
            });

            const logo = document.createElement("img");
            logo.className = "nh-brand-logo";
            logo.alt = "Brand logo";
            logo.decoding = "async";
            logo.loading = "lazy";
            logo.style.display = "none";

            container.classList.add("nh-brand-header-block");
            container.appendChild(logo);
            container.appendChild(textStack);
            container.dataset.nhBrandLogoReady = "1";
        });
    });
}

function applyBrandLogoToDom(stateOverride) {
    const state = getExtendedState(stateOverride);
    const showLogo = state.available === true && normalizeBrandBool(state.logoEnabled, true);
    const logoSource = normalizeBrandLogoSource(state.logoSource, NH_DEFAULT_BRAND_LOGO_SOURCE);

    ensureBrandLogoSlots();

    document.querySelectorAll(".nh-brand-header-block").forEach(function (container) {
        const logo = container.querySelector(".nh-brand-logo");
        if (!logo) return;

        if (showLogo) {
            if (logo.getAttribute("src") !== logoSource) {
                logo.setAttribute("src", logoSource);
            }
            logo.style.display = "";
            container.classList.add("has-logo");
        } else {
            logo.removeAttribute("src");
            logo.style.display = "none";
            container.classList.remove("has-logo");
        }
    });
}

function buildBrandTitleMarkup(title, squareDotEnabled) {
    const normalized = normalizeBrandTitle(title, NH_DEFAULT_BRAND_TITLE);
    const chunks = normalized.split(" ").filter(Boolean);
    const words = chunks.length > 0 ? chunks : [normalized];
    const useSquareDot = normalizeBrandBool(squareDotEnabled, true);

    if (!useSquareDot) {
        return words.map(function (word) {
            return nhEscapeHtml(word.toUpperCase());
        }).join(" ");
    }

    return words.map(function (word, index) {
        const safeWord = nhEscapeHtml(word.toUpperCase());
        if (index < words.length - 1) {
            return safeWord + '<span class="square-dot"></span>';
        }
        return safeWord;
    }).join("");
}

function getDefaultBrandMenuTitles(baseTitle) {
    const fallbackTitle = normalizeBrandTitle(baseTitle, NH_DEFAULT_BRAND_TITLE);
    return {
        nh: fallbackTitle,
        agency: fallbackTitle,
        pap: fallbackTitle,
        garage: fallbackTitle,
        wardrobe: fallbackTitle
    };
}

function normalizeBrandMenuTitles(menuTitles, fallbackTitle) {
    const normalized = getDefaultBrandMenuTitles(fallbackTitle);
    if (!menuTitles || typeof menuTitles !== "object") {
        return normalized;
    }

    NH_BRAND_CONTEXTS.forEach(function (context) {
        if (Object.prototype.hasOwnProperty.call(menuTitles, context)) {
            normalized[context] = normalizeBrandTitle(menuTitles[context], normalized[context]);
        }
    });

    return normalized;
}

function normalizeMapSettings(source, prefix, includeDefaultView) {
    const settings = {};
    settings[prefix + "MapEnabled"] = normalizeBrandBool(source[prefix + "MapEnabled"], false);
    settings[prefix + "MapStyle"] = normalizeAgencyMapStyle(source[prefix + "MapStyle"], "satellite");
    if (includeDefaultView) {
        settings[prefix + "MapDefaultView"] = normalizeBrandBool(source[prefix + "MapDefaultView"], false);
    }
    return settings;
}

function normalizeExtendedState(stateSource, logoFallback, titleOverride) {
    const source = (stateSource && typeof stateSource === "object") ? stateSource : {};
    const title = normalizeBrandTitle(
        titleOverride === undefined ? source.title : titleOverride,
        NH_DEFAULT_BRAND_TITLE
    );

    return {
        available: source.available === true,
        title: title,
        perMenuEnabled: source.perMenuEnabled === true,
        squareDotEnabled: normalizeBrandBool(source.squareDotEnabled, true),
        logoEnabled: normalizeBrandBool(source.logoEnabled, logoFallback),
        ...normalizeMapSettings(source, "agency", true),
        ...normalizeMapSettings(source, "pap", true),
        ...normalizeMapSettings(source, "manage", false),
        backgroundStyle: normalizeExtendedBackgroundStyle(source.backgroundStyle, "aurora"),
        backgroundMonochrome: normalizeBrandBool(source.backgroundMonochrome, true),
        backgroundTransparency: normalizeBrandBool(source.backgroundTransparency, false),
        logoSource: normalizeBrandLogoSource(source.logoSource, NH_DEFAULT_BRAND_LOGO_SOURCE),
        menuTitles: normalizeBrandMenuTitles(source.menuTitles, title),
        canCustomize: source.canCustomize === true,
        canEdit: source.canEdit === true,
        loaded: source.loaded === true,
        resource: source.resource || NH_EXT_RESOURCE_NAME,
        maxLength: Number.isFinite(Number(source.maxLength)) ? Number(source.maxLength) : 48,
        lastFetchAt: Number.isFinite(Number(source.lastFetchAt)) ? Number(source.lastFetchAt) : 0
    };
}

function syncExtendedMapAvailability(state) {
    window.applyAgencyMapButtonVisibility(state);
    if (typeof window.syncAgencyMapAvailability === "function") {
        window.syncAgencyMapAvailability(state);
    }
    window.applyPapMapButtonVisibility(state);
    if (typeof window.syncPapMapAvailability === "function") {
        window.syncPapMapAvailability(state);
    }
    if (typeof window.syncManageMapAvailability === "function") {
        window.syncManageMapAvailability(state);
    }
}

function readExtendedBool(primary, secondary, current, fallback) {
    if (primary !== undefined) {
        return normalizeBrandBool(primary, fallback);
    }

    return normalizeBrandBool(secondary, normalizeBrandBool(current, fallback));
}

function readExtendedStyle(primary, secondary, current, fallback, normalize) {
    const value = primary !== undefined ? primary : secondary;
    return normalize(value, normalize(current, fallback));
}

function readExtendedLogoSource(primary, secondary, current) {
    if (primary !== undefined) {
        return normalizeBrandLogoSource(primary, NH_DEFAULT_BRAND_LOGO_SOURCE);
    }

    return normalizeBrandLogoSource(
        secondary,
        normalizeBrandLogoSource(current, NH_DEFAULT_BRAND_LOGO_SOURCE)
    );
}

function keepExtendedState(state) {
    const preserved = normalizeExtendedState(state, true);
    preserved.loaded = true;
    preserved.lastFetchAt = Date.now();
    return preserved;
}

function resolveBrandTitleForContext(context, stateOverride) {
    const state = getExtendedState(stateOverride);
    if (state.available !== true) {
        return NH_DEFAULT_BRAND_TITLE;
    }
    const normalizedTitle = normalizeBrandTitle(state.title, NH_DEFAULT_BRAND_TITLE);
    const normalizedMenuTitles = normalizeBrandMenuTitles(state.menuTitles, normalizedTitle);
    const resolvedContext = NH_BRAND_CONTEXTS.includes(context) ? context : "nh";

    if (state.perMenuEnabled === true) {
        return normalizeBrandTitle(normalizedMenuTitles[resolvedContext], normalizedTitle);
    }

    return normalizedTitle;
}

function applyBrandStateToDom(stateOverride) {
    const state = getExtendedState(stateOverride);

    NH_BRAND_CONTEXTS.forEach(function (context) {
        const selectors = NH_BRAND_SELECTORS[context] || [];
        const contextTitle = resolveBrandTitleForContext(context, state);
        const markup = buildBrandTitleMarkup(contextTitle, state.squareDotEnabled);

        selectors.forEach(function (selector) {
            const elements = document.querySelectorAll(selector);
            elements.forEach(function (element) {
                element.innerHTML = markup;
            });
        });
    });

    const mainTitle = resolveBrandTitleForContext("nh", state);
    document.title = mainTitle + " (by Junnho)";
    applyBrandLogoToDom(state);
}

window.getBrandTitleForContext = function (context) {
    return resolveBrandTitleForContext(context, getExtendedState());
};

window.applyBrandTitle = function (title) {
    const state = getExtendedState();
    const normalizedTitle = state.available === true
        ? normalizeBrandTitle(title, NH_DEFAULT_BRAND_TITLE)
        : NH_DEFAULT_BRAND_TITLE;
    const nextState = normalizeExtendedState(state, true, normalizedTitle);

    window.nhExtendedState = nextState;
    applyBrandStateToDom(nextState);
};

window.applyBrandTitleForContext = function (context, title) {
    const state = getExtendedState();
    if (state.available !== true) {
        applyBrandStateToDom(state);
        return;
    }
    const baseTitle = normalizeBrandTitle(state.title, NH_DEFAULT_BRAND_TITLE);
    const normalizedContext = NH_BRAND_CONTEXTS.includes(context) ? context : "nh";
    const menuTitles = normalizeBrandMenuTitles(state.menuTitles, baseTitle);
    menuTitles[normalizedContext] = normalizeBrandTitle(title, baseTitle);

    const nextState = normalizeExtendedState(state, true, baseTitle);
    nextState.menuTitles = menuTitles;

    window.nhExtendedState = nextState;
    applyBrandStateToDom(nextState);
};

window.applyExtendedStatePayload = function (payload) {
    const incoming = (payload && typeof payload === "object") ? payload : {};
    const previousState = window.nhExtendedState || {};
    const nextState = normalizeExtendedState(incoming, incoming.available === true);
    nextState.loaded = true;
    nextState.lastFetchAt = Date.now();

    if (nextState.available !== true && previousState.available === true) {
        const misses = (Number(window.__nhExtendedTransientUnavailableCount) || 0) + 1;
        window.__nhExtendedTransientUnavailableCount = misses;

        if (misses < 3) {
            const preserved = keepExtendedState(previousState);
            preserved.available = true;

            window.nhExtendedState = preserved;
            applyBrandStateToDom(preserved);
            if (typeof window.applyExtendedTabState === "function") {
                window.applyExtendedTabState(preserved);
            }
            return preserved;
        }
    } else {
        window.__nhExtendedTransientUnavailableCount = 0;
    }

    if (!nextState.available) {
        nextState.title = NH_DEFAULT_BRAND_TITLE;
        nextState.perMenuEnabled = false;
        nextState.squareDotEnabled = true;
        nextState.logoEnabled = false;
        nextState.agencyMapEnabled = false;
        nextState.agencyMapStyle = "satellite";
        nextState.agencyMapDefaultView = false;
        nextState.papMapEnabled = false;
        nextState.papMapStyle = "satellite";
        nextState.papMapDefaultView = false;
        nextState.manageMapEnabled = false;
        nextState.manageMapStyle = "satellite";
        nextState.backgroundStyle = "aurora";
        nextState.backgroundMonochrome = true;
        nextState.backgroundTransparency = false;
        nextState.logoSource = NH_DEFAULT_BRAND_LOGO_SOURCE;
        nextState.menuTitles = getDefaultBrandMenuTitles(NH_DEFAULT_BRAND_TITLE);
        nextState.canCustomize = false;
        nextState.canEdit = false;
    }

    const pendingBackground = window.__nhExtendedPendingBackground;
    if (nextState.available && pendingBackground && typeof pendingBackground === "object") {
        nextState.backgroundStyle = normalizeExtendedBackgroundStyle(pendingBackground.backgroundStyle, nextState.backgroundStyle);
        nextState.backgroundMonochrome = normalizeBrandBool(pendingBackground.backgroundMonochrome, nextState.backgroundMonochrome);
        nextState.backgroundTransparency = normalizeBrandBool(pendingBackground.backgroundTransparency, nextState.backgroundTransparency);
    }

    nextState.menuTitles = normalizeBrandMenuTitles(nextState.menuTitles, nextState.title);

    window.nhExtendedState = nextState;
    if (nextState.available) {
        if (nextState.backgroundStyle !== "aurora" && typeof window.nhApplyExtendedBackground !== "function") {
            document.documentElement.classList.add("nh-extended-background-pending");
        } else if (nextState.backgroundStyle === "aurora") {
            document.documentElement.classList.remove("nh-extended-background-pending");
        }
        loadExtendedAssets(nextState.resource).then(function () {
            syncExtendedMapAvailability(nextState);
            const papInterface = document.getElementById("pap-interface");
            if (papInterface
                && !papInterface.classList.contains("hidden")
                && typeof window.nhActivatePapInterface === "function") {
                window.nhActivatePapInterface();
            }
            if (typeof window.nhApplyExtendedBackground === "function") {
                window.nhApplyExtendedBackground(nextState.backgroundStyle, true, nextState.backgroundMonochrome, nextState.backgroundTransparency);
            } else {
                document.documentElement.classList.remove("nh-extended-background-pending");
            }
        });
    }
    applyBrandStateToDom(nextState);
    syncExtendedMapAvailability(nextState);
    if (typeof window.nhApplyExtendedBackground === "function") {
        window.nhApplyExtendedBackground(nextState.backgroundStyle, nextState.available === true, nextState.backgroundMonochrome, nextState.backgroundTransparency);
    }

    if (typeof window.applyExtendedTabState === "function") {
        window.applyExtendedTabState(nextState);
    }

    return nextState;
};

window.fetchExtendedState = function (forceRefresh) {
    const deferred = $.Deferred();
    const now = Date.now();
    const state = window.nhExtendedState || {};
    const canUseCache = state.loaded === true
        && !forceRefresh
        && Number.isFinite(state.lastFetchAt)
        && (now - state.lastFetchAt) < NH_EXTENDED_STATE_TTL_MS;

    if (canUseCache) {
        applyBrandStateToDom(state);
        if (typeof window.applyExtendedTabState === "function") {
            window.applyExtendedTabState(state);
        }
        deferred.resolve(state);
        return deferred.promise();
    }

    $.post("https://next_housing/getExtendedState", JSON.stringify({ force: !!forceRefresh }), function (resp) {
        let payload = null;
        try {
            payload = (typeof resp === "string") ? JSON.parse(resp) : resp;
        } catch {
            payload = null;
        }

        const resolved = window.applyExtendedStatePayload(payload);
        deferred.resolve(resolved);
    }).fail(function () {
        const currentState = window.nhExtendedState || {};
        if (currentState.loaded === true) {
            const preserved = keepExtendedState(currentState);

            window.nhExtendedState = preserved;
            applyBrandStateToDom(preserved);
            if (typeof window.applyExtendedTabState === "function") {
                window.applyExtendedTabState(preserved);
            }
            deferred.resolve(preserved);
            return;
        }

        const fallback = window.applyExtendedStatePayload({ available: false });
        deferred.resolve(fallback);
    });

    return deferred.promise();
};


function clearScanTimeout() {
    if (window.scanTimeoutId) {
        clearTimeout(window.scanTimeoutId);
        window.scanTimeoutId = null;
    }
}

const MANAGE_LOADING_DELAY_MS = 180;
const MANAGE_SCAN_TIMEOUT_MS = 1000;

function clearManageLoadingDelay() {
    if (window.manageLoadingDelayId) {
        clearTimeout(window.manageLoadingDelayId);
        window.manageLoadingDelayId = null;
    }
}

function finalizeManageScan() {
    window.manageScanWaitingForResponse = false;
    window.manageScanToken = (window.manageScanToken || 0) + 1;
    clearScanTimeout();
    clearManageLoadingDelay();
}

function updateManageLockStatus(isLocked) {
    const status = isLocked ? translations.status_closed : translations.status_open;
    const action = isLocked ? translations.open : translations.close;
    const iconPath = isLocked ? "M7 11V7a5 5 0 0 1 10 0v4" : "M7 11V7a5 5 0 0 1 9.9-1";

    $("#lock").text(status);
    $("#toggle-lock-btn").attr("title", action).find("path").attr("d", iconPath);
}

function hideManageStatePanels() {
    $("#manage-loading-state").hide();
    $("#empty-state").hide();
    $("#house-info-state").hide();
    $("#delete-btn").hide();
    $("#toggle-lock-btn").hide();
    $("#interior-change-section").hide();
    $("#show-more-options-container").hide();
    $("#coords-sections-container").hide();
    $("#entrance-coords-section").hide();
    $("#garage-coords-section").hide();
    $(".create-form").addClass("no-scroll");
}

function hasManageHouseData() {
    const houseId = ($("#houseid").text() || "").trim();
    return houseId !== "" && houseId !== "-" && houseId.toUpperCase() !== "N/A";
}

function beginManageScan(options) {
    const opts = options || {};
    const loadingDelay = (typeof opts.loadingDelayMs === 'number' && opts.loadingDelayMs >= 0)
        ? opts.loadingDelayMs
        : MANAGE_LOADING_DELAY_MS;
    const scanTimeout = (typeof opts.scanTimeoutMs === 'number' && opts.scanTimeoutMs > 0)
        ? opts.scanTimeoutMs
        : MANAGE_SCAN_TIMEOUT_MS;
    const keepCurrentInfo = opts.keepCurrentInfo === true && hasManageHouseData();
    const shouldShowLoading = opts.suppressLoading !== true && !keepCurrentInfo;
    const fallbackToEmpty = opts.fallbackToEmpty !== false;

    window.manageScanWaitingForResponse = true;
    window.manageScanToken = (window.manageScanToken || 0) + 1;
    const scanToken = window.manageScanToken;
    clearScanTimeout();
    clearManageLoadingDelay();

    $('#manage-houses-loading').hide();
    $('#manage-houses-empty').hide();
    if (keepCurrentInfo) {
        $("#manage-loading-state").hide();
        $("#empty-state").hide();
    } else {
        hideManageStatePanels();
    }

    if (shouldShowLoading) {
        window.manageLoadingDelayId = setTimeout(function () {
            if (scanToken !== window.manageScanToken) {
                return;
            }
            window.manageLoadingDelayId = null;
            if (!window.manageScanWaitingForResponse) {
                return;
            }

            showManageLoadingState();

            loadAllHousesData(function (houses) {
                if (scanToken !== window.manageScanToken) {
                    return;
                }
                if (!window.manageScanWaitingForResponse) {
                    return;
                }

                if (houses.length === 0 && $('#manage-loading-state').is(':visible')) {
                    clearScanTimeout();
                    showManageEmptyState();
                }
            });
        }, loadingDelay);
    }

    window.scanTimeoutId = setTimeout(function () {
        if (scanToken !== window.manageScanToken) {
            return;
        }
        window.scanTimeoutId = null;
        window.manageScanWaitingForResponse = false;
        clearManageLoadingDelay();

        if (!fallbackToEmpty) {
            return;
        }

        $('#manage-loading-state').hide();
        showManageEmptyState();
    }, scanTimeout);

    return $.post('https://next_housing/scan', JSON.stringify({ scanSeq: scanToken }))
        .fail(function () {
            if (scanToken !== window.manageScanToken) {
                return;
            }
            if (!fallbackToEmpty) {
                finalizeManageScan();
                return;
            }
            finalizeManageScan();
            showManageEmptyState();
        });
}





$(function () {
    window.nhIsAdmin = false;
    window.__nhSettingsHydrating = window.__nhSettingsHydrating === true;
    window.__nhSettingsHydrationTimer = window.__nhSettingsHydrationTimer || null;
    window.__nhSettingsInitToken = window.__nhSettingsInitToken || 0;
    window.__nhSettingsUserTouched = window.__nhSettingsUserTouched || {};
    window.startSettingsHydration = function (durationMs) {
        const ms = (typeof durationMs === 'number' && durationMs > 0) ? durationMs : 1500;
        window.__nhSettingsHydrating = true;
        if (window.__nhSettingsHydrationTimer) {
            clearTimeout(window.__nhSettingsHydrationTimer);
        }
        window.__nhSettingsHydrationTimer = setTimeout(function () {
            window.__nhSettingsHydrating = false;
            window.__nhSettingsHydrationTimer = null;
        }, ms);
    };
    window.resetSettingsInitState = function () {
        window.__nhSettingsInitToken = (window.__nhSettingsInitToken || 0) + 1;
        window.__nhSettingsUserTouched = {};
        return window.__nhSettingsInitToken;
    };
    window.isSettingsInitTokenCurrent = function (token) {
        return token === window.__nhSettingsInitToken;
    };
    window.markSettingsFieldTouched = function (fieldId) {
        if (!fieldId) return;
        window.__nhSettingsUserTouched = window.__nhSettingsUserTouched || {};
        window.__nhSettingsUserTouched[fieldId] = true;
    };
    window.hasSettingsFieldBeenTouched = function (fieldId) {
        if (!fieldId) return false;
        return !!(window.__nhSettingsUserTouched && window.__nhSettingsUserTouched[fieldId]);
    };

    function display(bool) {
        if (bool) {
            const container = $("#container");

            if (typeof window.nhWaitForExtendedAssets === 'function') {
                window.nhWaitForExtendedAssets();
            }

            $("#nui-background").show();
            container
                .removeClass('nh-interface-minimized nh-interface-closing')
                .css('visibility', '')
                .addClass('show');
        } else {
            window.nhIsAdmin = false;
            if (typeof window.nhManageMapInterfaceClosed === 'function') {
                window.nhManageMapInterfaceClosed();
            }
            $("#nui-background").hide();
            $("#container")
                .removeClass('show nh-interface-minimized nh-interface-closing');
            $("#container").css('visibility', '');
            $("#preview-container").hide();
            $("#info-container").hide();
        }
    }

    let currentPaymentHouseId = null;
    let keysModalState = {
        houseId: null,
        identifier: null,
        keys: [],
        isOpen: false
    };

    loadCurrencySymbol();

    function openPaymentMethodModal(houseId, houseNumber, price, houseName) {
        currentPaymentHouseId = houseId;
        const acquisitionTitle = translations.job_modal_property_acquisition;
        const houseLabel = (translations.job_house_number).replace(/\s*#\s*$/, '').trim();
        const resolvedHouseName = (houseName || '').toString().trim();
        const localNameIsId = resolvedHouseName !== '' && (resolvedHouseName === String(houseNumber || '') || resolvedHouseName === String(houseId || ''));
        const fallbackHouseName = `${translations.job_house_number}${houseNumber || houseId || ''}`;
        const houseDisplayName = (resolvedHouseName !== '' && !localNameIsId) ? resolvedHouseName : fallbackHouseName;
        const safeHouseDisplayName = escapeHelpHtml(houseDisplayName);

        window.ModalManager.open({
            title: translations.job_buy_payment_method,
            containerClass: 'pap-form-modal agency-house-buy-modal',
            mainBlockHeader: {
                title: acquisitionTitle,
                target: '.agency-house-buy-main-block'
            },
            bodyHTML: `
                <div class="agency-modal-main-block agency-house-buy-main-block">
                    <div class="agency-house-buy-summary">
                        <div class="agency-house-buy-summary-item">
                            <span class="agency-house-buy-summary-label">${houseLabel}</span>
                            <span class="agency-house-buy-summary-value">${safeHouseDisplayName}</span>
                        </div>
                        <div class="agency-house-buy-summary-item">
                            <span class="agency-house-buy-summary-label">${translations.job_house_price}</span>
                            <span class="agency-house-buy-summary-value agency-house-buy-summary-price">${formatPrice(price)}</span>
                        </div>
                    </div>
                    <div class="agency-house-buy-actions">
                        <div class="agency-house-buy-section-label">${translations.job_buy_payment_method}</div>
                        <button class="pap-btn primary multimodal-action-btn agency-house-buy-btn" id="payment-treasury-btn">
                            <i class="ph ph-bank"></i>
                            <span>${translations.job_buy_with_treasury}</span>
                        </button>
                        <button class="pap-btn secondary multimodal-action-btn agency-house-buy-btn" id="payment-bank-btn">
                            <i class="ph ph-credit-card"></i>
                            <span>${translations.job_buy_with_bank}</span>
                        </button>
                        <button class="pap-btn secondary multimodal-action-btn agency-house-buy-btn" id="payment-cash-btn">
                            <i class="ph ph-money-wavy"></i>
                            <span>${translations.job_buy_with_cash}</span>
                        </button>
                    </div>
                </div>
            `,
            buttons: [
                {
                    text: translations.job_modal_cancel_btn,
                    class: 'pap-btn secondary multimodal-action-btn',
                    onClick: function () {
                        window.ModalManager.close();
                    }
                }
            ],
            onOpen: function ($modal) {
                $modal.find('#payment-treasury-btn').on('click', function () {
                    if (currentPaymentHouseId) {
                        $.post('https://next_housing/buyHouseForAgencyFromMarker', JSON.stringify({
                            houseId: currentPaymentHouseId,
                            paymentMethod: 'treasury'
                        }), function (response) {
                            if (response === 'ok') {
                                window.ModalManager.close();
                            }
                        });
                    }
                });

                $modal.find('#payment-bank-btn').on('click', function () {
                    if (currentPaymentHouseId) {
                        $.post('https://next_housing/buyHouseForAgencyFromMarker', JSON.stringify({
                            houseId: currentPaymentHouseId,
                            paymentMethod: 'bank'
                        }), function (response) {
                            if (response === 'ok') {
                                window.ModalManager.close();
                            }
                        });
                    }
                });

                $modal.find('#payment-cash-btn').on('click', function () {
                    if (currentPaymentHouseId) {
                        $.post('https://next_housing/buyHouseForAgencyFromMarker', JSON.stringify({
                            houseId: currentPaymentHouseId,
                            paymentMethod: 'cash'
                        }), function (response) {
                            if (response === 'ok') {
                                window.ModalManager.close();
                            }
                        });
                    }
                });
            },
            onClose: function () {
                currentPaymentHouseId = null;
                $.post('https://next_housing/closePaymentMethodModal', JSON.stringify({}));
            }
        });
    }

    function resetKeysModalState() {
        keysModalState = {
            houseId: null,
            identifier: null,
            keys: [],
            isOpen: false
        };
    }

    function isKeysModalActive() {
        if (!window.ModalManager || !window.ModalManager.isOpen) {
            return false;
        }

        const currentConfig = window.ModalManager.currentConfig || {};
        const containerClass = String(currentConfig.containerClass || '');
        return containerClass.indexOf('keys-management-modal') !== -1;
    }

    function showKeysModalMessage(message, title) {
        const t = translations || {};
        const safeMessage = $('<div>').text(message || t.action_impossible).html().replace(/\n/g, '<br>');

        window.ModalManager.open({
            title: title || t.key_management,
            stack: true,
            containerClass: 'multimodal-message-modal',
            bodyHTML: `
                <div class="pap-prompt-label" style="text-align: center;">
                    ${safeMessage}
                </div>
            `,
            buttons: [
                {
                    text: t.job_modal_ok || t.close,
                    class: 'pap-btn primary multimodal-action-btn',
                    onClick: function () {
                        window.ModalManager.close();
                    }
                }
            ]
        });
    }

    function refreshKeysModalTexts() {
        if (!isKeysModalActive()) {
            return;
        }

        const t = translations || {};
        const addKeyLabel = t.add_key;

        $('#dynamic-modal-subtitle').text(t.key_management);
        $('#keys-modal-add-label').text(t.who_to_give_key);
        $('#keys-modal-list-label').text(t.view_delete_keys);
        $('#keys-modal-add-btn')
            .attr('title', addKeyLabel);
        $('#keys-modal-playerid').attr('placeholder', t.who_to_give_key);
    }

    function renderKeysModalList(keys) {
        const $list = $('#keys-modal-list');
        if (!$list.length) {
            return;
        }

        $list.empty();
        const list = Array.isArray(keys) ? keys : [];
        const t = translations || {};

        if (list.length === 0) {
            const emptyLabel = String(t.no_keys || '');
            const emptyBadge = String(t.view_delete_keys || '');
            const $row = $('<div class="keys-row keys-empty-row"></div>');
            $row.append($('<span class="keys-name"></span>').text(emptyLabel));
            $row.append($('<span class="keys-badge"></span>').text(emptyBadge));
            $list.append($row);
            return;
        }
        list.forEach(function (key) {
            const name = String((key && (key.player_name || key.name || key.identifier)) || getTranslation('not_defined'));
            const identifier = String((key && key.identifier) || '');
            const isOwner = !!(key && key.isOwner === true);
            const isTenant = !!(key && key.isTenant === true);
            const isProtected = isOwner || isTenant;

            const badgeText = isOwner
                ? t.owner
                : (isTenant ? t.tenant : null);

            const $row = $('<div class="keys-row"></div>');
            $row.append($('<span class="keys-name"></span>').text(name));

            if (badgeText) {
                $row.append($('<span class="keys-badge"></span>').text(badgeText));
            }

            if (!isProtected) {
                const $removeBtn = $('<button class="pap-btn danger multimodal-action-btn keys-remove-btn"><i class="ph ph-trash"></i></button>');
                $removeBtn.attr('data-player', name);
                $removeBtn.attr('data-identifier', identifier);
                $row.append($removeBtn);
            }

            $list.append($row);
        });
    }

    function submitKeyAddition($scope) {
        if (!keysModalState.houseId) {
            return;
        }

        const $input = $scope.find('#keys-modal-playerid');
        const rawValue = String($input.val() || '').trim();
        const playerId = Number(rawValue);

        if (!rawValue || !Number.isInteger(playerId) || playerId <= 0) {
            showKeysModalMessage(
                (translations && (translations.invalid_parameters || translations.action_impossible)),
                (translations && translations.key_management)
            );
            $input.trigger('focus');
            return;
        }

        $.post('https://next_housing/keys:add', JSON.stringify({
            houseId: keysModalState.houseId,
            playerId: playerId
        }));

        $input.val('');
        $input.trigger('focus');
    }

    function requestKeyRemoval(targetName, targetIdentifier) {
        if (!keysModalState.houseId || !targetIdentifier) {
            return;
        }

        const t = translations || {};
        const template = t.confirm_remove_key || t.confirm_deletion || '';
        const confirmMessage = template.replace('%s', targetName || getTranslation('not_defined'));
        const confirmTitle = t.confirmation || t.confirm;

        const handleConfirmation = function (confirmed) {
            if (!confirmed) {
                return;
            }

            $.post('https://next_housing/keys:remove', JSON.stringify({
                houseId: keysModalState.houseId,
                playerName: targetName,
                playerIdentifier: targetIdentifier
            }));
        };

        if (typeof showJobConfirmWithOptions === 'function') {
            showJobConfirmWithOptions(confirmMessage, confirmTitle, handleConfirmation, { stack: true });
            return;
        }

        if (typeof showJobConfirm === 'function') {
            showJobConfirm(confirmMessage, confirmTitle, handleConfirmation);
            return;
        }

        window.showMultimodalConfirm(confirmMessage, confirmTitle, handleConfirmation);
    }

    function openKeysModal(data) {
        if (data && data.translations) {
            window.translations = data.translations;
            translations = window.translations;
            window.currentLocale = data.locale || 'en';
            currentLocale = window.currentLocale;
            applyTextDirection(currentLocale);
        }

        keysModalState.houseId = data && data.houseId || null;
        keysModalState.identifier = data && data.identifier || null;
        keysModalState.keys = (data && Array.isArray(data.keys)) ? data.keys : [];
        keysModalState.isOpen = true;

        const t = translations || {};

        window.ModalManager.open({
            title: t.key_management,
            containerClass: 'pap-form-modal keys-management-modal',
            footerClass: 'pap-form-modal-footer',
            mainBlockHeader: {
                title: t.key_management,
                target: '.keys-management-main-block'
            },
            bodyHTML: `
                <div class="agency-modal-main-block pap-form-main-block keys-management-main-block">
                    <div class="pap-form-group">
                        <label id="keys-modal-add-label" class="pap-form-label">${t.who_to_give_key}</label>
                        <div class="keys-modal-add-row">
                            <input type="number" id="keys-modal-playerid" class="pap-form-input pap-form-control" placeholder="${t.who_to_give_key}" min="1" />
                            <button class="visit-btn keys-modal-add-btn" id="keys-modal-add-btn"><i class="ph ph-plus"></i></button>
                        </div>
                    </div>

                    <div class="pap-form-group keys-management-list-group">
                        <label id="keys-modal-list-label" class="pap-form-label">${t.view_delete_keys}</label>
                        <div id="keys-modal-list" class="keys-modal-list"></div>
                    </div>
                </div>
            `,
            buttons: [
                {
                    text: t.job_modal_close || t.close,
                    class: 'pap-btn secondary multimodal-action-btn',
                    onClick: function () {
                        window.ModalManager.close();
                    }
                }
            ],
            onOpen: function ($modal) {
                renderKeysModalList(keysModalState.keys);
                refreshKeysModalTexts();

                const $input = $modal.find('#keys-modal-playerid');
                $input.trigger('focus');

                $modal.find('#keys-modal-add-btn').on('click', function () {
                    submitKeyAddition($modal);
                });

                $input.on('keydown', function (event) {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    submitKeyAddition($modal);
                });

                $modal.on('click', '.keys-remove-btn', function () {
                    const $button = $(this);
                    const targetName = String($button.attr('data-player') || '');
                    const targetIdentifier = String($button.attr('data-identifier') || '');
                    requestKeyRemoval(targetName, targetIdentifier);
                });
            },
            onClose: function () {
                resetKeysModalState();
                $.post('https://next_housing/keys:close', JSON.stringify({}));
            }
        });
    }

    window.closeKeysModal = function () {
        if (window.ModalManager && window.ModalManager.isOpen && keysModalState.houseId) {
            if (!isKeysModalActive()) {
                window.ModalManager.close();
                setTimeout(function () {
                    if (isKeysModalActive()) {
                        window.ModalManager.close();
                    }
                }, 0);
                return;
            }

            window.ModalManager.close();
            return;
        }

        resetKeysModalState();
        $.post('https://next_housing/keys:close', JSON.stringify({}));
    };

    function playDoorbellSound() {
        const audio = document.getElementById('doorbell-sound');
        if (audio) {
            
            if (audio.volume !== 0.05) {
                audio.volume = 0.05; 
            }
            audio.currentTime = 0;

            audio.play().catch(function (error) {
            });
        }
    }

    function playDoorSound() {
        const audio = document.getElementById('door-sound');
        if (audio) {
            if (audio.volume !== 0.05) {
                audio.volume = 0.05;
            }
            audio.currentTime = 0;
            audio.play().catch(function (error) {

            });
        }
    }

    function updateMenuEmoteSettingsVisibility() {
        const enabled = $('#menu-emotes-enabled').is(':checked');
        const agencyEnabled = $('#agency-emote-enabled').is(':checked');
        const papEnabled = $('#pap-emote-enabled').is(':checked');

        $('#agency-menu-emote-setting, #pap-menu-emote-setting').css('display', enabled ? 'flex' : 'none');
        $('#agency-menu-emote-customization-setting').css('display', enabled && agencyEnabled ? 'flex' : 'none');
        $('#agency-menu-emote-customization').css('display', enabled && agencyEnabled && $('#agency-emote-customize').is(':checked') ? 'flex' : 'none');
        $('#pap-menu-emote-customization-setting').css('display', enabled && papEnabled ? 'flex' : 'none');
        $('#pap-menu-emote-customization').css('display', enabled && papEnabled && $('#pap-emote-customize').is(':checked') ? 'flex' : 'none');
    }

    function applyMenuEmoteSettings(settings) {
        if (!settings || typeof settings !== 'object') {
            return;
        }

        $('#menu-emotes-enabled').prop('checked', settings.menuEmotesEnabled === true);
        $('#agency-emote-enabled').prop('checked', settings.agencyEmoteEnabled !== false);
        $('#agency-emote-customize').prop('checked', settings.agencyEmoteCustomEnabled === true);
        $('#agency-emote-dict').val(settings.agencyEmoteDict || 'amb@code_human_in_bus_passenger_idles@female@tablet@base');
        $('#agency-emote-name').val(settings.agencyEmoteName || 'base');
        $('#agency-emote-prop').val(settings.agencyEmoteProp !== undefined ? settings.agencyEmoteProp : 'prop_cs_tablet');
        $('#pap-emote-enabled').prop('checked', settings.papEmoteEnabled !== false);
        $('#pap-emote-customize').prop('checked', settings.papEmoteCustomEnabled === true);
        $('#pap-emote-dict').val(settings.papEmoteDict || 'amb@code_human_in_bus_passenger_idles@female@tablet@base');
        $('#pap-emote-name').val(settings.papEmoteName || 'base');
        $('#pap-emote-prop').val(settings.papEmoteProp !== undefined ? settings.papEmoteProp : 'prop_cs_tablet');
        updateMenuEmoteSettingsVisibility();
    }

    window.addEventListener('message', function (event) {
        if (event.data && event.data.scriptVersion) {
            syncScriptVersionBadges(event.data.scriptVersion);
        }

        if (event.data.type === "extendedTitleChanged") {
            const incomingExtended = (event.data.extended && typeof event.data.extended === "object")
                ? event.data.extended
                : {};
            const currentState = getExtendedState();
            window.applyExtendedStatePayload({
                available: true,
                title: event.data.title || event.data.brandTitle || incomingExtended.title || NH_DEFAULT_BRAND_TITLE,
                perMenuEnabled: (event.data.perMenuEnabled !== undefined)
                    ? event.data.perMenuEnabled === true
                    : incomingExtended.perMenuEnabled === true,
                squareDotEnabled: readExtendedBool(event.data.squareDotEnabled, incomingExtended.squareDotEnabled, currentState.squareDotEnabled, true),
                logoEnabled: readExtendedBool(event.data.logoEnabled, incomingExtended.logoEnabled, currentState.logoEnabled, true),
                agencyMapEnabled: readExtendedBool(event.data.agencyMapEnabled, incomingExtended.agencyMapEnabled, currentState.agencyMapEnabled, false),
                agencyMapStyle: readExtendedStyle(event.data.agencyMapStyle, incomingExtended.agencyMapStyle, currentState.agencyMapStyle, "satellite", normalizeAgencyMapStyle),
                agencyMapDefaultView: readExtendedBool(event.data.agencyMapDefaultView, incomingExtended.agencyMapDefaultView, currentState.agencyMapDefaultView, false),
                papMapEnabled: readExtendedBool(event.data.papMapEnabled, incomingExtended.papMapEnabled, currentState.papMapEnabled, false),
                papMapStyle: readExtendedStyle(event.data.papMapStyle, incomingExtended.papMapStyle, currentState.papMapStyle, "satellite", normalizeAgencyMapStyle),
                papMapDefaultView: readExtendedBool(event.data.papMapDefaultView, incomingExtended.papMapDefaultView, currentState.papMapDefaultView, false),
                manageMapEnabled: readExtendedBool(event.data.manageMapEnabled, incomingExtended.manageMapEnabled, currentState.manageMapEnabled, false),
                manageMapStyle: readExtendedStyle(event.data.manageMapStyle, incomingExtended.manageMapStyle, currentState.manageMapStyle, "satellite", normalizeAgencyMapStyle),
                backgroundStyle: readExtendedStyle(event.data.backgroundStyle, incomingExtended.backgroundStyle, currentState.backgroundStyle, "aurora", normalizeExtendedBackgroundStyle),
                backgroundMonochrome: readExtendedBool(event.data.backgroundMonochrome, incomingExtended.backgroundMonochrome, currentState.backgroundMonochrome, true),
                backgroundTransparency: readExtendedBool(event.data.backgroundTransparency, incomingExtended.backgroundTransparency, currentState.backgroundTransparency, false),
                logoSource: readExtendedLogoSource(event.data.logoSource, incomingExtended.logoSource, currentState.logoSource),
                menuTitles: event.data.menuTitles || incomingExtended.menuTitles,
                canCustomize: currentState.canCustomize === true,
                canEdit: currentState.canEdit === true,
            });
            return;
        }

        if (event.data.type === "extendedState" && event.data.extended) {
            window.applyExtendedStatePayload(event.data.extended);
            return;
        }

        if (event.data.type === "openPaymentMethodModal") {
            openPaymentMethodModal(event.data.houseId, event.data.houseNumber, event.data.price, event.data.houseName);
        } else if (event.data.type === "openKeysModal") {
            openKeysModal(event.data);
        } else if (event.data.type === "updateKeysModal") {
            if (event.data.translations) {
                window.translations = event.data.translations;
                translations = window.translations;
                window.currentLocale = event.data.locale || 'en';
                currentLocale = window.currentLocale;
                applyTextDirection(currentLocale);
            }
            if (Array.isArray(event.data.keys)) {
                keysModalState.keys = event.data.keys;
            }

            if (isKeysModalActive()) {
                refreshKeysModalTexts();
                renderKeysModalList(keysModalState.keys);
            }
        } else if (event.data.type === "showHelp") {
            showHelpMessage(event.data.messages);
        } else if (event.data.type === "hideHelp") {
            hideHelpMessages();
        } else if (event.data.type === "restoreMenu") {
            restoreMenuState();
        } else if (event.data.type === "close") {
            display(false);
        } else if (event.data.type === "reopen") {
            window.nhIsAdmin = event.data.isAdmin === true;
            display(true);
        } else if (event.data.type === "playDoorbellSound") {
            playDoorbellSound();
        } else if (event.data.type === "playDoorSound") {
            playDoorSound();
        }
    });

    window.addEventListener('message', function (event) {
        if (event.data && event.data.brandTitle) {
            const hasExtendedPayload = event.data.extended && typeof event.data.extended === 'object';
            const explicitUnavailable = hasExtendedPayload && event.data.extended.available === false;
            const currentState = window.nhExtendedState || {};

            if (currentState.perMenuEnabled === true) {
                if (event.data.extended) {
                    window.applyExtendedStatePayload(event.data.extended);
                } else {
                    applyBrandStateToDom(currentState);
                }
            } else {
                if (explicitUnavailable) {
                    window.applyBrandTitle(NH_DEFAULT_BRAND_TITLE);
                } else if (typeof event.data.brandTitle === 'string' && event.data.brandTitle.trim() !== '') {
                    window.applyBrandTitle(event.data.brandTitle);
                } else if (currentState.available === true) {
                    window.applyBrandTitle(currentState.title || NH_DEFAULT_BRAND_TITLE);
                } else {
                    window.applyBrandTitle(NH_DEFAULT_BRAND_TITLE);
                }
            }
        }

        if (event.data && event.data.extended) {
            window.applyExtendedStatePayload(event.data.extended);
        }

        if (event.data.translations) {
            window.translations = event.data.translations;
            window.currentLocale = event.data.locale || 'en';
            
            translations = window.translations;
            currentLocale = window.currentLocale;
            applyTextDirection(currentLocale);
            if (typeof translateInterface === 'function') translateInterface();
            refreshKeysModalTexts();
        }

        if (event.data.shells) {
            currentShells = event.data.shells || [];
            if (typeof renderShells === 'function') renderShells();
        }

        if (event.data.type === "shellsUpdated" && event.data.shells) {
            currentShells = event.data.shells || [];
            if (typeof renderShells === 'function') renderShells();
        }

        if (event.data.type === "languageChanged") {
            if (event.data.translations) {
                window.translations = event.data.translations;
                window.currentLocale = event.data.locale || 'en';
                translations = window.translations;
                currentLocale = window.currentLocale;
                applyTextDirection(currentLocale);

                if (typeof translateInterface === 'function') translateInterface();
                refreshKeysModalTexts();

                if (listModeActive && allHousesData && allHousesData.length > 0) {
                    if (typeof renderManageHousesList === 'function') renderManageHousesList();
                }

                const manageHouseId = Number($("#houseid").text());
                if (!listModeActive && $("#house-info-state").is(":visible") && Number.isFinite(manageHouseId) && Array.isArray(allHousesData)) {
                    const house = allHousesData.find(function (item) {
                        return Number(item && item.id) === manageHouseId;
                    });

                    if (house) updateManageLockStatus(house.locked);
                }
            }
            window.fetchExtendedState(false);
        }

        if (event.data.type === "housePreviewPlaceholdersSettingChanged") {
            const enabled = event.data.enabled === true;

            if (typeof window.nhSetHousePreviewPlaceholdersSetting === 'function') {
                window.nhSetHousePreviewPlaceholdersSetting(enabled, true);
            }

            $('#house-preview-placeholders-enabled').prop('checked', enabled);

            if (listModeActive && typeof renderManageHousesList === 'function') {
                renderManageHousesList();
            }
        }

        if (event.data.type === "garagesEnabledSettingChanged") {
            const enabled = event.data.enabled === true;

            if (typeof window.nhApplyGarageEnabledState === 'function') {
                window.nhApplyGarageEnabledState(enabled, { syncToggle: true });
            } else {
                window.nhGaragesEnabled = enabled;
                $('#garage-enabled').prop('checked', enabled);
            }
        }

        if (event.data.type === "stashesAllowVisitorBurglarySettingChanged") {
            $('#stash-allow-visitor-burglary').prop('checked', event.data.enabled === true);
        }

        if (event.data.type === "furnitureModeEnabledSettingChanged") {
            const enabled = event.data.enabled === true;
            $('#furniture-mode-enabled').prop('checked', enabled);
            updateFurnitureTabVisibility(enabled);
        }

        if (event.data.type === "decorationEnabledSettingChanged") {
            $('#decoration-enabled').prop('checked', event.data.enabled === true);
            updateFurnitureBuyState();
        }

        if (event.data.type === "openui") {
            if (event.data.status == true) {
                $.post('https://next_housing/uiReady', JSON.stringify({ token: event.data.uiToken }));

                window.nhIsAdmin = event.data.isAdmin === true;
                if (event.data.extended) {
                    window.applyExtendedStatePayload(event.data.extended);
                }

                window.fetchExtendedState(true);

                window.__nhInitialSettings = event.data.settings || null;
                if (window.__nhInitialSettings && typeof window.nhSetHousePreviewPlaceholdersSetting === 'function') {
                    window.nhSetHousePreviewPlaceholdersSetting(
                        window.__nhInitialSettings.housePreviewPlaceholdersEnabled,
                        window.__nhInitialSettings.housePreviewPlaceholdersEnabledLoaded === true
                    );
                }

                if (window.__nhInitialSettings && typeof window.nhApplyGarageEnabledState === 'function') {
                    const garageEnabledFromSnapshot = (window.__nhInitialSettings.garagesEnabledLoaded === true)
                        ? (window.__nhInitialSettings.garagesEnabled === true)
                        : true;
                    window.nhApplyGarageEnabledState(garageEnabledFromSnapshot, { syncToggle: true });
                }

                applyMenuEmoteSettings(window.__nhInitialSettings);

                if (
                    (!window.__nhInitialSettings || window.__nhInitialSettings.garagesEnabledLoaded !== true)
                    && typeof window.nhApplyGarageEnabledState === 'function'
                ) {
                    $.post('https://next_housing/getGaragesEnabled', JSON.stringify({}), function (resp) {
                        let enabled = true;
                        try {
                            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                            enabled = !!(data && (data.enabled === true || data.enabled === 1));
                        } catch {
                            enabled = true;
                        }

                        window.nhApplyGarageEnabledState(enabled, { syncToggle: true });
                    });
                }
                let savedTab = 'edit';

                const storedTab = getFromLocalStorage('next_housing_activeTab');
                if (storedTab && ['edit', 'create', 'shells', 'settings', 'agency', 'furniture', 'extended'].includes(storedTab)) {
                    const tabButton = $(`.tab-btn[data-tab='${storedTab}']`);
                    if (tabButton.length > 0 && tabButton.is(':visible')) {

                        savedTab = storedTab;
                    }
                }

                isRestoringTab = true;

                if (typeof activateTab === 'function') activateTab(savedTab);

                setTimeout(function () {
                    isRestoringTab = false;
                }, 500);

                if (event.data.translations) {

                    window.translations = event.data.translations;
                    window.currentLocale = event.data.locale || 'en';
                    translations = window.translations;
                    currentLocale = window.currentLocale;
                    applyTextDirection(currentLocale);
                }
                if (typeof translateInterface === 'function') {
                    translateInterface();
                }
                if (listModeActive && allHousesData.length > 0) {
                    if (typeof renderManageHousesList === 'function') renderManageHousesList();
                }

                loadCurrencySymbol();

                if (event.data.shells) {
                    currentShells = event.data.shells || [];
                    if (typeof renderShells === 'function') renderShells();
                }

                display(true);

                
                
                
                $.post('https://next_housing/getCustomShellsEnabled', JSON.stringify({}), function (resp) {

                    try {
                        const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                        if (data && typeof data.enabled !== 'undefined') {
                            const isEnabled = data.enabled === true || data.enabled === 1;
                            const shellsTab = $(".tab-btn[data-tab='shells']");
                            if (isEnabled) {
                                shellsTab.show();
                            } else {
                                shellsTab.hide();
                                const storedTab = getFromLocalStorage('next_housing_activeTab');
                                if (storedTab === 'shells') {

                                    if (typeof activateTab === 'function') activateTab('edit');
                                }
                            }
                        } else {
                            $(".tab-btn[data-tab='shells']").show();
                        }
                    } catch {
                        $(".tab-btn[data-tab='shells']").show();
                    }

                    if (typeof window.queueListModeButtonLayoutUpdate === 'function') {
                        window.queueListModeButtonLayoutUpdate();
                    }
                });

                $.post('https://next_housing/getFurnitureModeEnabled', JSON.stringify({}), function (resp) {
                    try {
                        const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                        const enabled = !!(data && (data.enabled === true || data.enabled === 1));
                        $('#furniture-mode-enabled').prop('checked', enabled);
                        updateFurnitureTabVisibility(enabled);
                        if (enabled && storedTab === 'furniture'
                            && typeof activateTab === 'function') {
                            activateTab('furniture');
                        }
                        updateFurnitureBuyState();
                    } catch {
                        $('#furniture-mode-enabled').prop('checked', false);
                        updateFurnitureTabVisibility(false);
                    }
                });

                $.post('https://next_housing/getDecorationEnabled', JSON.stringify({}), function (resp) {
                    try {
                        const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                        $('#decoration-enabled').prop('checked', !!(data && (data.enabled === true || data.enabled === 1)));
                        updateFurnitureBuyState();
                    } catch {
                        $('#decoration-enabled').prop('checked', false);
                        updateFurnitureBuyState();
                    }
                });

                $.post('https://next_housing/getFurnitureBuyEnabled', JSON.stringify({}), function (resp) {
                    try {
                        const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                        $('#furniture-buy-enabled').prop('checked', data && (data.enabled === true || data.enabled === 1));
                        updateFurnitureBuyState();
                    } catch {
                        $('#furniture-buy-enabled').prop('checked', false);
                        updateFurnitureBuyState();
                    }
                });

                const currentTab = $(".tab-btn.active").data('tab');
                if (currentTab === 'edit') {
                    beginManageScan({
                        suppressLoading: true,
                        fallbackToEmpty: true
                    });
                } else {
                    finalizeManageScan();
                }

                if (event.data.isAdmin) {
                    $("#discord-admin-text").show();
                } else {
                    $("#discord-admin-text").hide();
                }
            } else {
                window.nhIsAdmin = false;
                finalizeManageScan();
                display(false)
            }
        } else if (event.data.type === "showJobInterface"
            || event.data.type === "showPapInterface"
            || event.data.type === "openGarage"
            || event.data.type === "openWardrobe")
        {
            window.nhIsAdmin = false;
            window.fetchExtendedState(false);
        } else if (event.data.type === "menuEmotesSettingsChanged") {
            applyMenuEmoteSettings(event.data.settings);
        } else if (event.data.type === "builderui") {
            if (event.data.status == true) {
                window.nhIsAdmin = false;
                if (typeof activateTab === 'function') activateTab('create')
                if (typeof translateInterface === 'function') translateInterface();
                display(true);
                $("#discord-admin-text").hide();

                if (event.data.shells) {
                    currentShells = event.data.shells || [];
                    if (typeof renderShells === 'function') renderShells();
                    if (typeof window.restoreCreateInteriorSelection === 'function') {
                        window.restoreCreateInteriorSelection();
                    }
                }
            } else {
                window.nhIsAdmin = false;
                finalizeManageScan();
                display(false)
            }
        } else if (event.data.type === "infoui") {
            const incomingScanSeq = Number(event.data.scanSeq);
            if (Number.isFinite(incomingScanSeq) && window.manageScanToken && incomingScanSeq !== window.manageScanToken) {
                return;
            }

            if (!Number.isFinite(incomingScanSeq)) {
                if (event.data.status != true) {
                    return;
                }

                const currentHouseId = $("#houseid").text().trim();
                const incomingHouseId = event.data.data && event.data.data[0];
                if (!currentHouseId || String(incomingHouseId).trim() !== currentHouseId) {
                    return;
                }
            }

            const wasWaitingForManageScan = window.manageScanWaitingForResponse === true;
            finalizeManageScan();

            $("#container").addClass('show');
            $("#delete-btn").hide();
            const currentActiveTab = $(".tab-btn.active").data('tab');
            if (!isRestoringTab && wasWaitingForManageScan && currentActiveTab !== 'edit') {
                if (typeof activateTab === 'function') activateTab('edit');
            }

            const activeTabAfterSync = $(".tab-btn.active").data('tab');
            if (activeTabAfterSync && activeTabAfterSync !== 'edit') {
                return;
            }

            if (typeof translateInterface === 'function') translateInterface();


            if (event.data.status == true) {
                showManageInfoState();

                $("#houseid").text(event.data.data[0]);
                $("#bname").text(event.data.data[2]);
                const ownerName = event.data.data[4];
                const ownerIdentifier = event.data.data[3];
                const ownerText = (ownerName && ownerName.trim() !== '') ? ownerName : ((ownerIdentifier && ownerIdentifier.trim() !== '') ? (translations.no_data) : (translations.vacant));
                $("#oname").text(ownerText);

                $("#price_display").text(event.data.data[7] ? formatPrice(event.data.data[7]) : '-');
                const isLocked = event.data.data[6] === true;
                updateManageLockStatus(isLocked);
                window.currentInterior = event.data.data[5];
                window.initialInterior = event.data.data[5];
                if (typeof window.updateManageEntranceVisibility === 'function') {
                    window.updateManageEntranceVisibility(window.currentInterior);
                }
                $('#interior-change').val(window.currentInterior);
                const interiorName = (typeof getInteriorName === 'function') ? getInteriorName(window.currentInterior) : window.currentInterior;
                $("#interiornow").text(interiorName);

                if (event.data.shells) {
                    currentShells = event.data.shells || [];
                    if (typeof renderShells === 'function') renderShells();
                }
                if (event.data.entranceCoords) {

                    $("#entrancex").val(event.data.entranceCoords.x ? parseFloat(event.data.entranceCoords.x).toFixed(2) : '');
                    $("#entrancey").val(event.data.entranceCoords.y ? parseFloat(event.data.entranceCoords.y).toFixed(2) : '');
                    $("#entrancez").val(event.data.entranceCoords.z ? parseFloat(event.data.entranceCoords.z).toFixed(2) : '');
                } else {
                    $("#entrancex").val('');
                    $("#entrancey").val('');
                    $("#entrancez").val('');
                }
                if (event.data.garageCoords) {

                    $("#garagex-manage").val(event.data.garageCoords.x ? parseFloat(event.data.garageCoords.x).toFixed(2) : '');
                    $("#garagey-manage").val(event.data.garageCoords.y ? parseFloat(event.data.garageCoords.y).toFixed(2) : '');
                    $("#garagez-manage").val(event.data.garageCoords.z ? parseFloat(event.data.garageCoords.z).toFixed(2) : '');
                    $("#garageh-manage").val(event.data.garageCoords.h ? parseFloat(event.data.garageCoords.h).toFixed(2) : '');
                } else {
                    $("#garagex-manage").val('');
                    $("#garagey-manage").val('');
                    $("#garagez-manage").val('');
                    $("#garageh-manage").val('');
                }
                window.initialValues = {
                    interior: window.currentInterior,
                    entranceX: $("#entrancex").val(),
                    entranceY: $("#entrancey").val(),
                    entranceZ: $("#entrancez").val(),
                    garageX: $("#garagex-manage").val(),
                    garageY: $("#garagey-manage").val(),
                    garageZ: $("#garagez-manage").val(),
                    garageH: $("#garageh-manage").val()
                };


                window.triggerAutoSaveManage();
            } else {
                showManageEmptyState();
            }
        } else if (event.data.type === "close") {
            finalizeManageScan();
            display(false);
        } else if (event.data.type === "coords") {
            if (event.data.status == "house") {
                $('#housex').val(event.data.x.toFixed(2));
                $('#housey').val(event.data.y.toFixed(2));
                $('#housez').val(event.data.z.toFixed(2));
            } else if (event.data.status == "garage") {
                if (window.nhGaragesEnabled === true) {
                    $('#garagex').val(event.data.x.toFixed(2));
                    $('#garagey').val(event.data.y.toFixed(2));
                    $('#garagez').val(event.data.z.toFixed(2));
                    $('#garageh').val(event.data.h.toFixed(2));
                }
            } else if (event.data.status == "entrance") {
                $('#entrancex').val(event.data.x.toFixed(2)).trigger('change');
                $('#entrancey').val(event.data.y.toFixed(2)).trigger('change');
                $('#entrancez').val(event.data.z.toFixed(2)).trigger('change');
            } else if (event.data.status == "garage-manage") {
                if (window.nhGaragesEnabled === true) {
                    $('#garagex-manage').val(event.data.x.toFixed(2)).trigger('change');
                    $('#garagey-manage').val(event.data.y.toFixed(2)).trigger('change');
                    $('#garagez-manage').val(event.data.z.toFixed(2)).trigger('change');
                    $('#garageh-manage').val(event.data.h.toFixed(2)).trigger('change');
                }
            } else if (event.data.status == "stash-settings") {
                $('#stash-global-x').val(event.data.x.toFixed(2));
                $('#stash-global-y').val(event.data.y.toFixed(2));
                $('#stash-global-z').val(event.data.z.toFixed(2));
                if (typeof window.nhSaveSelectedStashInteriorCoords === 'function') {
                    window.nhSaveSelectedStashInteriorCoords();
                }
            } else if (event.data.status == "wardrobe-settings") {
                $('#wardrobe-global-x').val(event.data.x.toFixed(2));
                $('#wardrobe-global-y').val(event.data.y.toFixed(2));
                $('#wardrobe-global-z').val(event.data.z.toFixed(2));
                if (typeof window.nhSaveSelectedWardrobeInteriorCoords === 'function') {
                    window.nhSaveSelectedWardrobeInteriorCoords();
                }
            } else if (event.data.status == "shell-base-create") {
                $('#shell-base-x-create').val(event.data.x.toFixed(2));
                $('#shell-base-y-create').val(event.data.y.toFixed(2));
                $('#shell-base-z-create').val(event.data.z.toFixed(2));
            } else if (event.data.status == "shell-base-edit") {
                $('#shell-base-x-edit').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-base-y-edit').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-base-z-edit').val(event.data.z.toFixed(2)).trigger('input');
            } else if (event.data.status == "shell-entry-create") {
                $('#shell-entry-x-create').val(event.data.x.toFixed(2));
                $('#shell-entry-y-create').val(event.data.y.toFixed(2));
                $('#shell-entry-z-create').val(event.data.z.toFixed(2));
            } else if (event.data.status == "shell-entry-edit") {
                $('#shell-entry-x-edit').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-entry-y-edit').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-entry-z-edit').val(event.data.z.toFixed(2)).trigger('input');
            } else if (event.data.status == "shell-visit-create") {
                $('#shell-visit-x-create').val(event.data.x.toFixed(2));
                $('#shell-visit-y-create').val(event.data.y.toFixed(2));
                $('#shell-visit-z-create').val(event.data.z.toFixed(2));
                $('#shell-visit-h-create').val(event.data.h != null ? event.data.h.toFixed(2) : '');
            } else if (event.data.status == "shell-visit-edit") {
                $('#shell-visit-x-edit').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-visit-y-edit').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-visit-z-edit').val(event.data.z.toFixed(2)).trigger('input');
                $('#shell-visit-h-edit').val(event.data.h != null ? event.data.h.toFixed(2) : '').trigger('input');
            } else if (event.data.status == "shell-stash-edit") {
                $('#shell-stash-x-edit').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-stash-y-edit').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-stash-z-edit').val(event.data.z.toFixed(2)).trigger('input');
            } else if (event.data.status == "shell-wardrobe-edit") {
                $('#shell-wardrobe-x-edit').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-wardrobe-y-edit').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-wardrobe-z-edit').val(event.data.z.toFixed(2)).trigger('input');
            } else if (event.data.status == "shell-mlo-garage-edit") {
                $('#shell-mlo-garage-x').val(event.data.x.toFixed(2)).trigger('input');
                $('#shell-mlo-garage-y').val(event.data.y.toFixed(2)).trigger('input');
                $('#shell-mlo-garage-z').val(event.data.z.toFixed(2)).trigger('input');
                $('#shell-mlo-garage-h').val(event.data.h.toFixed(2)).trigger('input');
            }
        } else if (event.data.type === "lockupdate") {
            const isLocked = event.data.status === true;
            updateManageLockStatus(isLocked);
        } else if (event.data.type === "showShellTeleportWarning") {
            $('#shell-teleport-warning').show();
        } else if (event.data.type === "hideShellTeleportWarning") {
            $('#shell-teleport-warning').hide();
        }
    })

    $(document).on('click', '#shell-return-link', function (e) {
        e.preventDefault();
        $.post('https://next_housing/returnFromShellTeleport', JSON.stringify({}));
    });


    $('#container').on('click', '#delete-btn', function () {
        $("#confirm").show();
    });

    $('#info-container').on('click', '#close', function () {
        $.post('https://next_housing/exit', JSON.stringify({}));
        display(false)
    });


    $('#confirm').on('click', '#close', function () {
        $("#confirm").hide();
    });

    window.CloseMenu = function () {
        $.post('https://next_housing/exit', JSON.stringify({}));
        display(false);
    };

    if (typeof StatusChange === 'function') StatusChange();
    if (typeof activateTab === 'function') activateTab('edit');

    $(".tab-btn[data-tab='shells']").hide();

    $('#list-mode-btn').hide();

    $('.sidebar-item').on('click', function () {
        const panel = $(this).closest('.tab-panel');

        const section = $(this).data('section');
        const tabId = panel.attr('id');

        if (tabId === 'tab-shells') {
            if (section === 'shells-edit' && !window.currentShellEdit) {
                return;
            }

            if (typeof activateSection === 'function') {
                activateSection(section);
            } else {
                panel.find('.sidebar-item').removeClass('active');
                panel.find('.sidebar-section, .content-section').removeClass('active').css('display', '');
                $(this).addClass('active');
                panel.find('#section-' + section).addClass('active');
            }

            saveToLocalStorage('next_housing_activeSection_shells', section);
            return;
        }

        panel.find('.sidebar-item').removeClass('active');
        panel.find('.sidebar-section, .content-section').removeClass('active').css('display', '');

        $(this).addClass('active');
        panel.find('#section-' + section).addClass('active');

        const sectionStorageMap = {
            'tab-settings': 'next_housing_activeSection_settings',
            'tab-agency': 'next_housing_activeSection_agency'
        };

        if (sectionStorageMap[tabId]) {
            saveToLocalStorage(sectionStorageMap[tabId], section);
        }

        if (panel.attr('id') === 'tab-settings') {

            if (section === 'settings-wardrobe') {
                if (typeof initializeSettingsWardrobe === 'function') initializeSettingsWardrobe();
            }
            if (section === 'settings-burglary') {
                if (typeof initializeSettingsBurglary === 'function') initializeSettingsBurglary();
            }

            if (typeof translateInterface === 'function') {
                translateInterface();
            }
        }

        if (panel.attr('id') === 'tab-agency') {

            if (section === 'agency-transaction') {
                setTimeout(function () {
                    $.post('https://next_housing/getCurrencySymbol', JSON.stringify({}), function (resp) {
                        try {
                            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                            if (data && data.symbol) {
                                $('#currency-symbol').val(data.symbol);
                            }
                        } catch { }
                    });
                    $.post('https://next_housing/getRentPaymentMode', JSON.stringify({}), function (resp) {
                        try {
                            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                            if (data && data.mode) {
                                $('#rent-payment-mode').val(data.mode);
                            }
                        } catch { }
                    });
                    $.post('https://next_housing/getRentPaymentInterval', JSON.stringify({}), function (resp) {
                        try {
                            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                            if (data && data.interval) {
                                $('#rent-payment-interval').val(data.interval);
                            }
                        } catch { }
                    });
                }, 50);
            }
        }
    });

    function nhDebounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    function saveMarkerSettings(changedFieldId) {
        const payload = {};
        const includeAll = !changedFieldId;

        if (includeAll || changedFieldId === 'sprites-enabled') {
            payload.spritesEnabled = $('#sprites-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'blips-enabled') {
            payload.blipsEnabled = $('#blips-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'occupied-blips-enabled') {
            payload.occupiedBlipsEnabled = $('#occupied-blips-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'market-blips-enabled') {
            payload.marketBlipsEnabled = $('#market-blips-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'blip-scale') {
            const scale = parseFloat($('#blip-scale').val());
            if (Number.isFinite(scale)) {
                payload.blipScale = scale;
            }
        }

        if (includeAll || changedFieldId === 'target-enabled') {
            payload.targetEnabled = $('#target-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'menu-emotes-enabled') {
            payload.menuEmotesEnabled = $('#menu-emotes-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'agency-emote-enabled') {
            payload.agencyEmoteEnabled = $('#agency-emote-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'agency-emote-customize') {
            payload.agencyEmoteCustomEnabled = $('#agency-emote-customize').is(':checked');
        }

        if (includeAll || changedFieldId === 'agency-emote-dict') {
            payload.agencyEmoteDict = $('#agency-emote-dict').val() || '';
        }

        if (includeAll || changedFieldId === 'agency-emote-name') {
            payload.agencyEmoteName = $('#agency-emote-name').val() || '';
        }

        if (includeAll || changedFieldId === 'agency-emote-prop') {
            payload.agencyEmoteProp = $('#agency-emote-prop').val() || '';
        }

        if (includeAll || changedFieldId === 'pap-emote-enabled') {
            payload.papEmoteEnabled = $('#pap-emote-enabled').is(':checked');
        }

        if (includeAll || changedFieldId === 'pap-emote-customize') {
            payload.papEmoteCustomEnabled = $('#pap-emote-customize').is(':checked');
        }

        if (includeAll || changedFieldId === 'pap-emote-dict') {
            payload.papEmoteDict = $('#pap-emote-dict').val() || '';
        }

        if (includeAll || changedFieldId === 'pap-emote-name') {
            payload.papEmoteName = $('#pap-emote-name').val() || '';
        }

        if (includeAll || changedFieldId === 'pap-emote-prop') {
            payload.papEmoteProp = $('#pap-emote-prop').val() || '';
        }

        if (includeAll || changedFieldId === 'interaction-system' || changedFieldId === 'target-enabled') {
            payload.interactionSystem = $('#interaction-system').val() || 'auto';
        }

        if (includeAll || changedFieldId === 'sprite-height-offset') {
            const offset = parseFloat($('#sprite-height-offset').val());
            if (Number.isFinite(offset)) {
                payload.spriteHeightOffset = offset;
            }
        }

        if (includeAll || changedFieldId === 'entrance-display-distance') {
            const distance = parseFloat($('#entrance-display-distance').val());
            if (Number.isFinite(distance)) {
                payload.entranceDisplayDistance = distance;
            }
        }

        if (includeAll || changedFieldId === 'chest-display-distance') {
            const distance = parseFloat($('#chest-display-distance').val());
            if (Number.isFinite(distance)) {
                payload.chestDisplayDistance = distance;
            }
        }

        if (Object.keys(payload).length === 0) {
            return false;
        }

        $.post('https://next_housing/saveMarkerSettings', JSON.stringify(payload));
        return true;
    }

    function responseWasSuccessful(resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && Object.prototype.hasOwnProperty.call(data, 'success')) {
                return data.success === true;
            }
        } catch {
        }
        return true;
    }

    function updateFurnitureBuyState() {
        const enabled = $('#decoration-enabled').is(':checked');
        const input = $('#furniture-buy-enabled');

        input.prop('disabled', !enabled);
        if (!enabled) {
            input.prop('checked', false);
        }
    }

    function updateFurnitureTabVisibility(enabled) {
        const tab = $(".tab-btn[data-tab='furniture']");
        const visible = enabled === true;

        if (!visible && tab.hasClass('active') && typeof activateTab === 'function') {
            activateTab('settings');
        }

        tab.toggle(visible);
        if (typeof window.updateDecorationZoneVisibility === 'function') {
            window.updateDecorationZoneVisibility();
        }
        if (typeof window.queueListModeButtonLayoutUpdate === 'function') {
            window.queueListModeButtonLayoutUpdate();
        }
    }

    function saveSingleSetting(fieldId) {
        switch (fieldId) {
            case 'language-select':
                $.post('https://next_housing/saveLanguage', JSON.stringify({ locale: $('#language-select').val() }));
                break;
            case 'sprites-enabled':
            case 'blips-enabled':
            case 'occupied-blips-enabled':
            case 'market-blips-enabled':
            case 'blip-scale':
            case 'target-enabled':
            case 'interaction-system':
            case 'menu-emotes-enabled':
            case 'agency-emote-enabled':
            case 'agency-emote-dict':
            case 'agency-emote-name':
            case 'agency-emote-prop':
            case 'pap-emote-enabled':
            case 'pap-emote-dict':
            case 'pap-emote-name':
            case 'pap-emote-prop':
            case 'sprite-height-offset':
            case 'entrance-display-distance':
            case 'chest-display-distance':
                saveMarkerSettings(fieldId);
                break;
            case 'house-preview-placeholders-enabled':
                (function () {
                    const enabled = $('#house-preview-placeholders-enabled').is(':checked');
                    $.post('https://next_housing/saveHousePreviewPlaceholdersEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            return;
                        }

                        if (typeof window.nhSetHousePreviewPlaceholdersSetting === 'function') {
                            window.nhSetHousePreviewPlaceholdersSetting(enabled, true);
                        }

                        if (typeof listModeActive !== 'undefined' && listModeActive && typeof renderManageHousesList === 'function') {
                            renderManageHousesList();
                        }
                    });
                })();
                break;
            case 'garage-enabled':
                (function () {
                    const enabled = $('#garage-enabled').is(':checked');
                    $.post('https://next_housing/saveGaragesEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            return;
                        }

                        if (typeof window.nhApplyGarageEnabledState === 'function') {
                            window.nhApplyGarageEnabledState(enabled, { syncToggle: true });
                        } else {
                            window.nhGaragesEnabled = enabled;
                            $('#garage-enabled').prop('checked', enabled);
                        }
                    });
                })();
                break;
            case 'garage-show-all-vehicles':
                if (window.nhGarageShowAllVehiclesAvailable === false) {
                    break;
                }
                $.post('https://next_housing/saveGarageShowAllVehicles', JSON.stringify({ enabled: $('#garage-show-all-vehicles').is(':checked') }));
                break;
            case 'stash-enabled':
                $.post('https://next_housing/saveStashesEnabled', JSON.stringify({ enabled: $('#stash-enabled').is(':checked') }));
                break;
            case 'stash-allow-visitor-burglary':
                $.post('https://next_housing/saveStashesAllowVisitorBurglary', JSON.stringify({ enabled: $('#stash-allow-visitor-burglary').is(':checked') }));
                break;
            case 'stash-system':
                $.post('https://next_housing/saveStashSystem', JSON.stringify({ system: $('#stash-system').val() }));
                break;
            case 'stash-custom-coords-enabled':
                (function () {
                    const enabled = $('#stash-custom-coords-enabled').is(':checked');
                    $.post('https://next_housing/saveStashCustomCoordsEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            return;
                        }

                        window.nhStashCustomCoordsEnabled = enabled;
                        if (typeof window.updateStashGlobalCoordsVisibility === 'function') {
                            window.updateStashGlobalCoordsVisibility();
                        }
                    });
                })();
                break;
            case 'stash-global-interior-select':
                if (typeof window.nhLoadSelectedStashInteriorCoords === 'function') {
                    window.nhLoadSelectedStashInteriorCoords();
                }
                break;
            case 'stash-global-x':
            case 'stash-global-y':
            case 'stash-global-z':
                if (typeof window.nhSaveSelectedStashInteriorCoords === 'function') {
                    window.nhSaveSelectedStashInteriorCoords();
                }
                break;
            case 'wardrobe-enabled':
                $.post('https://next_housing/saveWardrobeEnabled', JSON.stringify({ enabled: $('#wardrobe-enabled').is(':checked') }));
                break;
            case 'wardrobe-system':
                $.post('https://next_housing/saveWardrobeSystem', JSON.stringify({ system: $('#wardrobe-system').val() }));
                break;
            case 'wardrobe-custom-coords-enabled':
                (function () {
                    const enabled = $('#wardrobe-custom-coords-enabled').is(':checked');
                    $.post('https://next_housing/saveWardrobeCustomCoordsEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            return;
                        }

                        window.nhWardrobeCustomCoordsEnabled = enabled;
                        if (typeof window.updateWardrobeGlobalCoordsVisibility === 'function') {
                            window.updateWardrobeGlobalCoordsVisibility();
                        }
                    });
                })();
                break;
            case 'wardrobe-global-interior-select':
                if (typeof window.nhLoadSelectedWardrobeInteriorCoords === 'function') {
                    window.nhLoadSelectedWardrobeInteriorCoords();
                }
                break;
            case 'wardrobe-global-x':
            case 'wardrobe-global-y':
            case 'wardrobe-global-z':
                if (typeof window.nhSaveSelectedWardrobeInteriorCoords === 'function') {
                    window.nhSaveSelectedWardrobeInteriorCoords();
                }
                break;
            case 'custom-shells-enabled':
                $.post('https://next_housing/saveCustomShellsEnabled', JSON.stringify({ enabled: $('#custom-shells-enabled').is(':checked') }), function () {
                    updateCustomShellsTabVisibility();
                });
                break;
            case 'furniture-mode-enabled':
                (function () {
                    const enabled = $('#furniture-mode-enabled').is(':checked');
                    updateFurnitureTabVisibility(enabled);
                    $.post('https://next_housing/saveFurnitureModeEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            $('#furniture-mode-enabled').prop('checked', !enabled);
                            updateFurnitureTabVisibility(!enabled);
                        }
                    });
                })();
                break;
            case 'decoration-enabled':
                (function () {
                    const enabled = $('#decoration-enabled').is(':checked');
                    updateFurnitureBuyState();
                    $.post('https://next_housing/saveDecorationEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            $('#decoration-enabled').prop('checked', !enabled);
                            updateFurnitureBuyState();
                        }
                    });
                    if (!enabled) {
                        $.post('https://next_housing/saveFurnitureBuyEnabled', JSON.stringify({ enabled: false }));
                    }
                })();
                break;
            case 'furniture-buy-enabled':
                (function () {
                    const input = $('#furniture-buy-enabled');
                    const enabled = input.is(':checked');
                    $.post('https://next_housing/saveFurnitureBuyEnabled', JSON.stringify({ enabled: enabled }), function (resp) {
                        if (!responseWasSuccessful(resp)) {
                            input.prop('checked', !enabled);
                        }
                    });
                })();
                break;
            case 'burglary-enabled':
                $.post('https://next_housing/saveBurglaryEnabled', JSON.stringify({ enabled: $('#burglary-enabled').is(':checked') }));
                break;
            case 'burglary-minigame-enabled':
                $.post('https://next_housing/saveBurglaryMinigameEnabled', JSON.stringify({ enabled: $('#burglary-minigame-enabled').is(':checked') }));
                break;
            case 'burglary-minigame-difficulty':
                $.post('https://next_housing/saveBurglaryMinigameDifficulty', JSON.stringify({ difficulty: parseInt($('#burglary-minigame-difficulty').val(), 10) }));
                break;
            case 'burglary-standard-success-chance':
                $.post('https://next_housing/saveBurglaryStandardSuccessChance', JSON.stringify({ chance: parseInt($('#burglary-standard-success-chance').val(), 10) }));
                break;
            default:
                break;
        }
    }

    function autoSaveSettings(changedFieldId) {
        if (typeof changedFieldId === 'string' && changedFieldId.length > 0) {
            if (saveMarkerSettings(changedFieldId)) {
                return;
            }
            saveSingleSetting(changedFieldId);
            return;
        }

        
        saveSingleSetting('language-select');
        saveMarkerSettings();
        saveSingleSetting('house-preview-placeholders-enabled');
        saveSingleSetting('garage-enabled');
        saveSingleSetting('garage-show-all-vehicles');
        saveSingleSetting('stash-enabled');
        saveSingleSetting('stash-allow-visitor-burglary');
        saveSingleSetting('stash-system');
        saveSingleSetting('stash-custom-coords-enabled');
        saveSingleSetting('wardrobe-enabled');
        saveSingleSetting('wardrobe-system');
        saveSingleSetting('wardrobe-custom-coords-enabled');
        saveSingleSetting('custom-shells-enabled');
         saveSingleSetting('furniture-mode-enabled');
        saveSingleSetting('decoration-enabled');
        saveSingleSetting('furniture-buy-enabled');
        saveSingleSetting('burglary-enabled');
        saveSingleSetting('burglary-minigame-enabled');
        saveSingleSetting('burglary-minigame-difficulty');
        saveSingleSetting('burglary-standard-success-chance');
    }

    function autoSaveAgency() {
        const jobEnabled = $('#job-enabled').is(':checked');
        const jobCommand = $('#job-command').val().trim() || 'realestate';
        const jobName = $('#job-name').val().trim() || 'realestate';
        const directPurchaseEnabled = $('#direct-purchase-enabled').is(':checked');
        const treasuryWithdrawMinGrade = parseInt($('#treasury-withdraw-min-grade').val()) || 0;
        const symbolVal = $('#currency-symbol').val().trim() || '$';
        const rentPaymentMode = $('#rent-payment-mode').val() || 'hours';
        const rentPaymentInterval = parseInt($('#rent-payment-interval').val()) || 1;
        const papEnabled = $('#pap-enabled').is(':checked');
        const papAllowRent = $('#pap-allow-rent').is(':checked');
        const papCommand = $('#pap-command').val().trim() || 'classifieds';
        const papListingFee = parseInt($('#pap-listing-fee').val()) || 0;
        const papMaxListings = parseInt($('#pap-max-listings').val()) || 3;
        const papListingDuration = parseInt($('#pap-listing-duration').val()) || 14;

        $.post('https://next_housing/saveJobEnabled', JSON.stringify({ enabled: jobEnabled }));
        $.post('https://next_housing/saveJobCommand', JSON.stringify({ command: jobCommand }));
        $.post('https://next_housing/saveJobName', JSON.stringify({ jobName: jobName }));
        $.post('https://next_housing/saveDirectPurchaseEnabled', JSON.stringify({ enabled: directPurchaseEnabled }));
        $.post('https://next_housing/saveTreasuryWithdrawMinGrade', JSON.stringify({ minGrade: treasuryWithdrawMinGrade }));
        $.post('https://next_housing/saveCurrencySymbol', JSON.stringify({ symbol: symbolVal }), function () {
            loadCurrencySymbol();
        });
        $.post('https://next_housing/saveRentPaymentMode', JSON.stringify({ mode: rentPaymentMode }));
        $.post('https://next_housing/saveRentPaymentInterval', JSON.stringify({ interval: rentPaymentInterval }));
        $.post('https://next_housing/savePapSettings', JSON.stringify({
            enabled: papEnabled,
            allowRent: papAllowRent,
            command: papCommand,
            listingFee: papListingFee,
            maxListings: papMaxListings,
            listingDuration: papListingDuration
        }));
    }

    function autoSaveManage() {
        const houseid = $('#houseid').text();
        if (!houseid || houseid === '-') return;

        const currentInterior = $('#interior-change').val();
        if (window.initialValues && String(currentInterior) !== String(window.initialValues.interior)) {
            const currentHouseIsMlo = typeof window.isManageMloInterior === 'function'
                && window.isManageMloInterior(window.initialValues.interior);

            if (currentHouseIsMlo) {
                $('#interior-change').val(window.initialValues.interior);
                if (typeof window.syncCustomDropdown === 'function') {
                    window.syncCustomDropdown('interior-change');
                }
            } else {
                $.post('https://next_housing/interior', JSON.stringify({
                    id: houseid,
                    houseId: houseid,
                    interior: currentInterior
                }), function () {
                    if (window.initialValues) {
                        window.initialValues.interior = currentInterior;
                    }
                    window.initialInterior = currentInterior;
                    window.currentInterior = currentInterior;
                    const interiorName = getInteriorName(currentInterior);
                    $("#interiornow").text(interiorName);
                });
            }
        }

        const entranceX = $('#entrancex').val();
        const entranceY = $('#entrancey').val();
        const entranceZ = $('#entrancez').val();
        if (window.initialValues &&
            (entranceX !== window.initialValues.entranceX ||
                entranceY !== window.initialValues.entranceY ||
                entranceZ !== window.initialValues.entranceZ)) {

            if (entranceX && entranceY && entranceZ && entranceX.trim() !== '' && entranceY.trim() !== '' && entranceZ.trim() !== '') {
                $.post('https://next_housing/updateEntranceCoords', JSON.stringify({
                    id: houseid,
                    x: parseFloat(entranceX),
                    y: parseFloat(entranceY),
                    z: parseFloat(entranceZ)
                }), function (resp) {
                    try {
                        const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                        if (data && data.success && window.initialValues) {
                            window.initialValues.entranceX = parseFloat(entranceX).toFixed(2);
                            window.initialValues.entranceY = parseFloat(entranceY).toFixed(2);
                            window.initialValues.entranceZ = parseFloat(entranceZ).toFixed(2);
                        }
                    } catch { }
                });
            }
        }

        if (window.nhGaragesEnabled === true) {
            const garageX = $('#garagex-manage').val();
            const garageY = $('#garagey-manage').val();
            const garageZ = $('#garagez-manage').val();
            const garageH = $('#garageh-manage').val();
            if (window.initialValues &&
                (garageX !== window.initialValues.garageX ||
                    garageY !== window.initialValues.garageY ||
                    garageZ !== window.initialValues.garageZ ||
                    garageH !== window.initialValues.garageH)) {

                if (garageX && garageY && garageZ && garageX.trim() !== '' && garageY.trim() !== '' && garageZ.trim() !== '') {
                    $.post('https://next_housing/updateGarageCoords', JSON.stringify({
                        id: houseid,
                        x: parseFloat(garageX),
                        y: parseFloat(garageY),
                        z: parseFloat(garageZ),
                        h: garageH && garageH.trim() !== '' ? parseFloat(garageH) : 0.0
                    }), function (resp) {
                        try {
                            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                            if (data && data.success && window.initialValues) {
                                window.initialValues.garageX = parseFloat(garageX).toFixed(2);
                                window.initialValues.garageY = parseFloat(garageY).toFixed(2);
                                window.initialValues.garageZ = parseFloat(garageZ).toFixed(2);
                                window.initialValues.garageH = garageH && garageH.trim() !== '' ? parseFloat(garageH).toFixed(2) : '';
                            }
                        } catch { }
                    });
                }
            }
        }

    }

    const triggerAutoSaveSettings = nhDebounce(autoSaveSettings, 500);
    const triggerAutoSaveAgency = nhDebounce(autoSaveAgency, 500);
    const triggerAutoSaveManage = nhDebounce(autoSaveManage, 500);

    window.autoSaveSettings = autoSaveSettings;
    window.autoSaveAgency = autoSaveAgency;
    window.autoSaveManage = autoSaveManage;
    window.triggerAutoSaveSettings = triggerAutoSaveSettings;
    window.triggerAutoSaveAgency = triggerAutoSaveAgency;
    window.triggerAutoSaveManage = triggerAutoSaveManage;

    let settingsAutoSaveAttached = false;
    function attachSettingsAutoSave() {
        if (settingsAutoSaveAttached) return;
        $('#tab-settings input, #tab-settings select, #tab-furniture input, #tab-furniture select').on('change input', function (event) {
            const fieldId = this && this.id ? this.id : null;
            if (!fieldId) return;

            const isUserEvent = !!(event && event.originalEvent);

            if (window.__nhSettingsHydrating === true) {
                if (!isUserEvent) {
                    return;
                }

                
                window.__nhSettingsHydrating = false;
                if (window.__nhSettingsHydrationTimer) {
                    clearTimeout(window.__nhSettingsHydrationTimer);
                    window.__nhSettingsHydrationTimer = null;
                }
            }

            if (!isUserEvent) {
                return;
            }

            window.markSettingsFieldTouched(fieldId);

            if (fieldId === 'decoration-enabled') {
                updateFurnitureBuyState();
            }

            if (fieldId === 'agency-emote-customize'
                || fieldId === 'pap-emote-customize') {
                updateMenuEmoteSettingsVisibility();
            }

            if (fieldId === 'menu-emotes-enabled'
                || fieldId === 'agency-emote-enabled'
                || fieldId === 'pap-emote-enabled') {
                updateMenuEmoteSettingsVisibility();
            }

            const isSliderField = fieldId === 'sprite-height-offset'
                || fieldId === 'entrance-display-distance'
                || fieldId === 'chest-display-distance';

            if (event && event.type === 'input' && !isSliderField) {
                return;
            }

            triggerAutoSaveSettings(fieldId);
        });
        settingsAutoSaveAttached = true;
    }
    window.attachSettingsAutoSave = attachSettingsAutoSave;

    let agencyAutoSaveAttached = false;
    function attachAgencyAutoSave() {
        if (agencyAutoSaveAttached) return;
        $('#tab-agency input, #tab-agency select').on('change input', function () {
            triggerAutoSaveAgency();
        });
        agencyAutoSaveAttached = true;
    }
    window.attachAgencyAutoSave = attachAgencyAutoSave;

    let manageAutoSaveAttached = false;
    function attachManageAutoSave() {
        if (manageAutoSaveAttached) return;
        $('#tab-edit input, #tab-edit select').on('change input', function () {
            triggerAutoSaveManage();
        });
        manageAutoSaveAttached = true;
    }
    window.attachManageAutoSave = attachManageAutoSave;

    $(document).on('click', '.discord-link', function (e) {
        e.preventDefault();
        const url = $(this).attr('href');
        try {
            if (typeof window.invokeNative === 'function') {
                window.invokeNative('openUrl', url);
            } else {
                window.open(url, '_blank');
            }
        } catch {
            try { window.open(url, '_blank'); } catch { }
        }
        $.post('https://next_housing/notifyDiscordOpened', JSON.stringify({
            url: url
        }));
    });

    $(document).on('click', '.menu-emote-wiki-link', function (e) {
        e.preventDefault();
        const url = $(this).attr('href');
        try {
            if (typeof window.invokeNative === 'function') {
                window.invokeNative('openUrl', url);
            } else {
                window.open(url, '_blank');
            }
        } catch {
            try { window.open(url, '_blank'); } catch { }
        }
    });
});

let currentHelpMessages = null;
let currentHelpVisible = false;
let helpMessagesContainer = null;

function escapeHelpHtml(value) {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getHelpMessagesContainer() {
    if (!helpMessagesContainer) {
        helpMessagesContainer = document.getElementById('help-messages');
    }

    return helpMessagesContainer;
}

function buildHelpMessageHtml(msg, isFullWidth) {
    const safeKey = escapeHelpHtml(msg && msg.key);
    const safeText = escapeHelpHtml(msg && msg.text);
    const safeIcon = escapeHelpHtml(msg && msg.icon);
    const isPlain = msg && msg.plain === true;
    const isAnimated = msg && msg.animate === true;
    const helpId = escapeHelpHtml(`${msg && msg.key ? msg.key : ''}|${msg && msg.text ? msg.text : ''}`);
    const textContent = isFullWidth
        ? `<div class="help-text help-text-info">${safeText}</div>`
        : `<div class="help-text">${safeKey ? `<span class="help-key">${safeKey}</span> ` : ''}${safeText}</div>`;

    const messageHtml = `<div class="help-message${isFullWidth ? ' help-message-fullwidth' : ''}${isPlain ? ' help-message-plain' : ''}${isAnimated ? ' help-message-animated' : ''}" data-help-id="${helpId}">${
        safeIcon && !isFullWidth ? `<div class="help-icon">${safeIcon}</div>` : ''
    }${textContent}</div>`;

    return messageHtml;
}

function showHelpMessage(messages) {
    const messagesKey = JSON.stringify(messages);
    if (currentHelpVisible && currentHelpMessages === messagesKey) {
        return;
    }

    const container = getHelpMessagesContainer();
    if (!container) {
        return;
    }

    const previousPositions = new Map();
    if (currentHelpVisible) {
        const previousMessages = container.querySelectorAll('.help-message[data-help-id]');
        for (let i = 0; i < previousMessages.length; i++) {
            if (previousMessages[i].classList.contains('help-message-plain')) {
                continue;
            }

            previousPositions.set(previousMessages[i].dataset.helpId, previousMessages[i].getBoundingClientRect());
        }
    }

    currentHelpMessages = messagesKey;

    if (!messages || messages.length === 0) {
        container.innerHTML = '';
        container.classList.remove('is-visible');
        currentHelpVisible = false;
        return;
    }

    const normalMessages = [];
    const fullWidthMessages = [];

    for (let i = 0; i < messages.length; i++) {
        const msg = messages[i];
        if (msg && msg.fullWidth) {
            fullWidthMessages.push(msg);
        } else if (msg) {
            normalMessages.push(msg);
        }
    }

    let html = '<div class="help-message-stack">';

    if (normalMessages.length > 0) {
        html += '<div class="help-messages-row">';
        for (let i = 0; i < normalMessages.length; i++) {
            html += buildHelpMessageHtml(normalMessages[i], false);
        }
        html += '</div>';
    }

    for (let i = 0; i < fullWidthMessages.length; i++) {
        html += buildHelpMessageHtml(fullWidthMessages[i], true);
    }

    html += '</div>';

    container.innerHTML = html;
    container.classList.add('is-visible');
    currentHelpVisible = true;

    if (previousPositions.size > 0) {
        const nextMessages = container.querySelectorAll('.help-message[data-help-id]');
        for (let i = 0; i < nextMessages.length; i++) {
            const message = nextMessages[i];
            if (message.classList.contains('help-message-plain')) {
                continue;
            }

            const previous = previousPositions.get(message.dataset.helpId);
            if (!previous) {
                continue;
            }

            const current = message.getBoundingClientRect();
            const offsetX = previous.left - current.left;
            const offsetY = previous.top - current.top;
            if (offsetX === 0 && offsetY === 0) {
                continue;
            }

            message.style.transition = 'none';
            message.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            requestAnimationFrame(() => {
                message.style.transition = 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)';
                message.style.transform = '';
            });

            message.addEventListener('transitionend', () => {
                message.style.transition = '';
            }, { once: true });
        }
    }
}

function hideHelpMessages() {
    if (!currentHelpVisible) {
        currentHelpMessages = null;
        return;
    }

    const container = getHelpMessagesContainer();
    if (container) {
        container.classList.remove('is-visible');
    }

    currentHelpVisible = false;
    currentHelpMessages = null;
}

$(document).ready(function () {
    $('#manage-houses-loading').hide();
    $('#manage-houses-empty').hide();
    $('#entrancex, #entrancey, #entrancez, #garagex-manage, #garagey-manage, #garagez-manage, #garageh-manage').on('input change', function () {
        window.triggerAutoSaveManage();
    });

});

let listModeActive = false;
let allHousesData = [];

function getTranslation(key) {
    if (!window.translations) return '';
    return window.translations[key] || '';
}



