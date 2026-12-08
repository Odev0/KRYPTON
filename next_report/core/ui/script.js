/*
  ------------------------------------------------------------------------------------------------
    Next Report - Modern Report System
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
    Documentation: https://www.nextcorestudio.com/docs/next-report/
    Script Page: https://www.nextcorestudio.com/scripts/next-report/

--------------------------------------------------------------------------------------------------
*/

var app = document.getElementById('app');
var closeBtn = document.getElementById('closeBtn');
var minimizeBtn = document.getElementById('minimizeBtn');
var navCreate = document.getElementById('nav-create');
var navMyTickets = document.getElementById('nav-my-tickets');
var navAllTickets = document.getElementById('nav-all-tickets');
var navStaffChat = document.getElementById('nav-staff-chat');
var navExtended = document.getElementById('nav-extended');
var navStaffMode = document.getElementById('nav-staffmode');
var staffModeLabel = document.getElementById('staffmode-label');
var viewCreate = document.getElementById('view-create');
var viewList = document.getElementById('view-list');
var viewStaffChat = document.getElementById('view-staff-chat');
var viewExtended = document.getElementById('view-extended');
var headerSubtitle = document.querySelector('.header .subtitle');
var viewNode = document.getElementById('viewNode');
var headerLogo = document.getElementById('headerLogo');
var reportModalBrandTitle = document.getElementById('report-modal-brand-title');
var reportModalLogo = document.getElementById('report-modal-logo');

closeBtn.addEventListener('click', requestCloseUI);
minimizeBtn.addEventListener('click', window.nhToggleInterface);

let isUIOpen = false;
let debugEnabled = false;

function debugLog(message, details = null) {
    if (!debugEnabled) {
        return;
    }

    let suffix = '';
    if (details && typeof details === 'object') {
        try {
            suffix = ` ${JSON.stringify(details)}`;
        } catch (e) {
            suffix = ' {details_unserializable:true}';
        }
    }

    console.log(`[next_report][debug][nui] ${message}${suffix}`);
}

let currentReports = [];
let reportPagination = { offset: 0, limit: 50, hasMore: false };
let reportPageRequestPending = false;
let reportPageRequestNonce = 0;
let currentHudStats = null;
let activeReportId = null;
const reportDetailsCache = new Map();
let reportLoadRequestNonce = 0;
let pendingReportLoadRequestId = null;
let pendingReportLoadReportId = null;
let pendingOlderMessageRequestId = null;
let olderMessageRequestNonce = 0;
let pendingLocalMessage = false;
const pendingUploadResults = new Map();
const completedUploadResults = new Map();
const UPLOAD_RESULT_TIMEOUT_MS = 120000;
let myIdentifier = null;
let isUserMode = true;
let hasAdminPermissions = false;
let canManageGlobalSettings = false;
let screenshotUploadsAvailable = false;
let currentTranslations = {};

let lastUserView = null;
let lastUserReportId = null;
let lastAdminReportId = null;

let lastMessageCounts = {};
let currentLanguage = 'en';
let staffModeEnabled = true;
let extendedState = null;
let viewContext = {
    primaryLabel: '',
    secondaryLabel: ''
};
let contextReady = false;
let blankExtendedTitles = {
    user: false,
    admin: false
};
let extendedAutoSaveTimer = null;
let extendedPendingSavePayload = null;
let extendedSaveInFlight = false;
let extendedQueuedSavePayload = null;
let extendedLastSaveSentAt = 0;
let extendedBrandingSyncPending = false;
let extendedBrandingSyncTimeout = null;

const EXTENDED_AUTO_SAVE_DELAY = 1000;
const EXTENDED_MIN_SAVE_INTERVAL = 950;
const EXTENDED_BRANDING_SYNC_TIMEOUT = 8000;

let hudSettings = {
    showStatus: false,
    hudTheme: 'heritage',
    hudPos: { top: '30px', right: '30px', left: 'auto' }
};
let hudSettingsSaveTimer = null;
const HUD_SETTINGS_SAVE_DEBOUNCE_MS = 250;
let isEditMode = false;
let isHudDragging = false;
let hudDragOffset = { x: 0, y: 0 };

const RTL_LANGUAGES = new Set(['ar', 'fa', 'he', 'ur']);

function applyTextDirection(locale) {
    const normalizedLocale = String(locale || 'en').trim().toLowerCase();
    const language = normalizedLocale.split(/[-_]/)[0] || 'en';
    const isRtl = RTL_LANGUAGES.has(language);

    document.documentElement.lang = normalizedLocale || 'en';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('is-rtl', isRtl);
}

applyTextDirection(currentLanguage);


let customRules = [];


const listContainer = document.getElementById('ticket-list-container');
const toggleShowHud = document.getElementById('toggle-show-hud');
const selectHudTheme = document.getElementById('select-hud-theme');
const btnMoveHud = document.getElementById('btn-move-hud');
const btnResetHud = document.getElementById('btn-reset-hud');
const hudNode = document.getElementById('admin-hud');
const languageSelect = document.getElementById('language-select');
const languageSettingItem = languageSelect ? languageSelect.closest('.setting-item') : null;
const settingsGlobalNote = document.querySelector('#view-settings .settings-note');
const adminWebhookSetting = document.getElementById('admin-webhook-setting');
const adminGroupsSetting = document.getElementById('admin-groups-setting');
const adminKeybindModeSetting = document.getElementById('admin-keybind-mode-setting');
const adminKeybindOptionsGroup = document.getElementById('admin-keybind-options-group');
const toggleMenuKeybindsEnabled = document.getElementById('toggle-menu-keybinds-enabled');
const toggleMenuKeybindsAllowCommands = document.getElementById('toggle-menu-keybinds-allow-commands');
const discordWebhookInput = document.getElementById('discord-webhook-input');
const adminGroupsInput = document.getElementById('admin-groups-input');
const btnToggleWebhookVisibility = document.getElementById('btn-toggle-webhook-visibility');
const extendedSettingsGroup = document.getElementById('extended-settings-group');
const extendedUnavailable = document.getElementById('extended-unavailable');
const extendedSettingsForm = document.getElementById('extended-settings-form');
const extendedUpgradePanel = document.getElementById('extended-upgrade-panel');
const extendedUpgradeButton = document.getElementById('extended-upgrade-btn');
const extendedUpgradeNavStatus = document.getElementById('extended-upgrade-nav-status');
const extendedViewGrid = document.getElementById('extended-view-grid');
const extendedSidebarCard = document.querySelector('#view-extended .card-sidebar');
const extendedSidebarMenu = document.querySelector('#view-extended .sidebar-menu');
const extendedCommandsSettingsGroup = document.getElementById('extended-commands-settings-group');
const extendedCommandsUnavailable = document.getElementById('extended-commands-unavailable');
const extendedCommandsSettingsForm = document.getElementById('extended-commands-settings-form');
const extendedStaffSettingsGroup = document.getElementById('extended-staff-settings-group');
const extendedStaffUnavailable = document.getElementById('extended-staff-unavailable');
const extendedStaffSettingsForm = document.getElementById('extended-staff-settings-form');
const extendedReactionsSettingsGroup = document.getElementById('extended-reactions-settings-group');
const extendedReactionsUnavailable = document.getElementById('extended-reactions-unavailable');
const extendedReactionsSettingsForm = document.getElementById('extended-reactions-settings-form');
const extendedUserTitleInput = document.getElementById('extended-user-title');
const extendedAdminTitleInput = document.getElementById('extended-admin-title');
const extendedUserCommandInput = document.getElementById('extended-user-command');
const extendedAdminCommandInput = document.getElementById('extended-admin-command');
const extendedStaffModeAvailableInput = document.getElementById('extended-staff-mode-available');
const extendedReactionsAvailableInput = document.getElementById('extended-reactions-available');
const extendedReactionStyleInput = document.getElementById('extended-reaction-style');
const extendedLogoEnabledInput = document.getElementById('extended-logo-enabled');
const extendedLogoSettingsItem = document.getElementById('extended-logo-settings');
const extendedLogoUrlInput = document.getElementById('extended-logo-url');
const extendedLogoResetBtn = document.getElementById('extended-logo-reset-btn');
const extendedLogoPreview = document.getElementById('extended-logo-preview');
const extendedPersonalizationSettingsGroup = document.getElementById('extended-personalization-settings-group');
const extendedPersonalizationUnavailable = document.getElementById('extended-personalization-unavailable');
const extendedPersonalizationSettingsForm = document.getElementById('extended-personalization-settings-form');
const extendedBackgroundMonochromeInput = document.getElementById('extended-background-monochrome');
const extendedBackgroundTransparencyInput = document.getElementById('extended-background-transparency');
let currentDiscordWebhook = '';
let currentAdminGroups = [];
let currentMenuAccessSettings = {
    keybindsEnabled: false,
    allowCommandsWithKeys: false
};
let discordWebhookSaving = false;
let adminGroupsSaving = false;
let discordWebhookVisible = false;
let discordWebhookAutoSaveTimer = null;
let adminGroupsAutoSaveTimer = null;
const DISCORD_WEBHOOK_AUTO_SAVE_DELAY = 700;
const ADMIN_GROUPS_AUTO_SAVE_DELAY = 700;
const ADMIN_GROUPS_MAX_COUNT = 32;
const ADMIN_GROUP_MAX_LENGTH = 64;
const EXTENDED_PURCHASE_URL = 'https://www.nextcorestudio.com/scripts/next-report-extended/';
const REPORT_EXTENDED_RESOURCE = (typeof GetConvar === 'function')
    ? (GetConvar('next_report_extended_resource', 'next_report_extended') || 'next_report_extended')
    : 'next_report_extended';
let reportExtendedAssetsPromise = null;

function getExtendedPurchaseUrl() {
    const language = String(currentLanguage || 'en').toLowerCase().split(/[-_]/)[0];
    if (language === 'en') return EXTENDED_PURCHASE_URL;

    return `https://www.nextcorestudio.com/${language}/scripts/next-report-extended/`;
}

function loadReportExtendedAssets(resourceName, attempt = 0) {
    if (reportExtendedAssetsPromise) {
        return reportExtendedAssetsPromise;
    }

    const safeResourceName = typeof resourceName === 'string' && /^[a-zA-Z0-9_-]+$/.test(resourceName)
        ? resourceName
        : REPORT_EXTENDED_RESOURCE;
    const baseUrl = `https://cfx-nui-${safeResourceName}/core/ui/assets`;
    const assets = [];

    const loadStyle = (path) => new Promise((resolve, reject) => {
        const style = document.createElement('link');
        style.rel = 'stylesheet';
        style.href = `${baseUrl}/${path}`;
        style.onload = resolve;
        style.onerror = reject;
        assets.push(style);
        document.head.appendChild(style);
    });

    const loadScript = (path) => new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${baseUrl}/${path}`;
        script.onload = resolve;
        script.onerror = reject;
        assets.push(script);
        document.head.appendChild(script);
    });

    const styleReady = Promise.all([
        loadStyle('css/backgrounds.css'),
        loadStyle('css/voice.css')
    ]);
    const scriptReady = styleReady.then(() => Promise.all([
        loadScript('js/backgrounds.js'),
        loadScript('js/recorder.js').then(() => loadScript('js/voice.js'))
    ]));

    reportExtendedAssetsPromise = scriptReady.then(() => {
        if (typeof window.nreApplyExtendedBackground !== 'function'
            || typeof window.NextReportVoice !== 'object') {
            throw new Error('Extended UI assets unavailable');
        }
    }).catch(() => {
        assets.forEach((asset) => asset.remove());
        reportExtendedAssetsPromise = null;

        if (attempt >= 2) return null;

        return new Promise((resolve) => {
            setTimeout(() => resolve(loadReportExtendedAssets(safeResourceName, attempt + 1)), 150);
        });
    });

    return reportExtendedAssetsPromise;
}

window.nreWaitForExtendedAssets = function () {
    const state = window.nreExtendedState || {};

    if (state.available !== true) {
        return null;
    }

    return loadReportExtendedAssets(state.resource || REPORT_EXTENDED_RESOURCE);
};

const DISCORD_ALLOWED_WEBHOOK_HOSTS = new Set([
    'discord.com',
    'canary.discord.com',
    'ptb.discord.com',
    'discordapp.com',
    'canary.discordapp.com',
    'ptb.discordapp.com'
]);

function getLocaleCode() {
    const localeMap = {
        'fr': 'fr-FR',
        'en': 'en-US',
        'es': 'es-ES',
        'de': 'de-DE',
        'pt': 'pt-PT',
        'pt-br': 'pt-BR',
        'ru': 'ru-RU',
        'th': 'th-TH',
        'ja': 'ja-JP',
        'zh': 'zh-CN',
        'ar': 'ar-SA',
        'hi': 'hi-IN',
        'bn': 'bn-BD',
        'tr': 'tr-TR'
    };
    return localeMap[currentLanguage] || 'en-US';
}

function formatLocalizedTime(date) {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const hours24 = hours.toString().padStart(2, '0');
    const arabicDigits = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
    const bengaliDigits = '\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF';

    switch (currentLanguage) {
        case 'en': {
            const h12 = hours % 12 || 12;
            const ampm = hours >= 12 ? 'PM' : 'AM';
            return `${h12}:${minutes} ${ampm}`;
        }
        case 'fr':
            return `${hours}h${minutes === '00' ? '' : minutes}`;
        case 'de':
            return `${hours}:${minutes} Uhr`;
        case 'pt':
        case 'pt-br':
            return `${hours}h${minutes === '00' ? '' : minutes}`;
        case 'ja':
            return `${hours}\u6642${minutes === '00' ? '' : minutes + '\u5206'}`;
        case 'zh':
            return `${hours}\u70B9${minutes === '00' ? '' : minutes + '\u5206'}`;
        case 'ar': {
            const arHours = hours24.replace(/[0-9]/g, (d) => arabicDigits[d]);
            const arMinutes = minutes.replace(/[0-9]/g, (d) => arabicDigits[d]);
            return `${arHours}:${arMinutes}`;
        }
        case 'bn': {
            const bnHours = hours.toString().replace(/[0-9]/g, (d) => bengaliDigits[d]);
            const bnMinutes = minutes.replace(/[0-9]/g, (d) => bengaliDigits[d]);
            return `${bnHours}\u099F\u09BE${minutes === '00' ? '' : ' ' + bnMinutes + '\u09AE\u09BF'}`;
        }
        case 'hi':
            return `${hours} \u092C\u091C\u0947${minutes === '00' ? '' : ' ' + minutes + ' \u092E\u093F'}`;
        case 'ru':
        case 'es':
        case 'tr':
        default:
            return `${hours24}:${minutes}`;
    }
}

function sanitizeDiscordWebhookInput(rawWebhook, allowEmpty = true) {
    const raw = typeof rawWebhook === 'string' ? rawWebhook.trim() : '';
    if (!raw) {
        return allowEmpty ? '' : null;
    }

    if (raw.length > 512) {
        return null;
    }

    let parsed = null;
    try {
        parsed = new URL(raw);
    } catch (e) {
        return null;
    }

    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) {
        return null;
    }

    const host = parsed.hostname.toLowerCase();
    if (!DISCORD_ALLOWED_WEBHOOK_HOSTS.has(host)) {
        return null;
    }

    const match = parsed.pathname.match(/^\/api\/webhooks\/(\d+)\/([A-Za-z0-9._-]+)\/?$/);
    if (!match) {
        return null;
    }

    return `https://${host}/api/webhooks/${match[1]}/${match[2]}`;
}

function setDiscordWebhookVisible(visible) {
    discordWebhookVisible = visible === true;
    if (discordWebhookInput) {
        discordWebhookInput.type = discordWebhookVisible ? 'text' : 'password';
    }
    if (btnToggleWebhookVisibility) {
        const icon = btnToggleWebhookVisibility.querySelector('i');
        if (icon) {
            icon.className = discordWebhookVisible ? 'ph ph-eye-slash' : 'ph ph-eye';
        }
        const label = discordWebhookVisible
            ? tr('reports.webhook_btn_hide', 'Hide webhook')
            : tr('reports.webhook_btn_show', 'Show webhook');
        btnToggleWebhookVisibility.title = label;
    }
}

function setDiscordWebhookValue(value) {
    currentDiscordWebhook = typeof value === 'string' ? value : '';
    if (discordWebhookInput) {
        discordWebhookInput.value = currentDiscordWebhook;
    }
}

function getWebhookMessage(key) {
    if (key === 'invalid') return tr('reports.webhook_invalid', 'Invalid Discord webhook URL.');
    if (key === 'failed') return tr('reports.webhook_save_failed', 'Unable to save Discord webhook right now.');
    return '';
}

function applyDiscordWebhookFromSettings(settings) {
    const raw = settings && typeof settings.discord_webhook === 'string'
        ? settings.discord_webhook
        : '';
    const normalized = sanitizeDiscordWebhookInput(raw, true);
    setDiscordWebhookValue(normalized === null ? '' : normalized);
}

function setScreenshotUploadAvailability(available) {
    screenshotUploadsAvailable = available === true;

    const captureButton = document.getElementById('btn-take-screenshot');
    if (captureButton) {
        captureButton.classList.toggle('is-hidden', !screenshotUploadsAvailable);
    }

    const chatCaptureButton = document.getElementById('btn-chat-screenshot');
    if (chatCaptureButton) {
        const enabled = screenshotUploadsAvailable && canSendChat();
        chatCaptureButton.style.display = enabled ? 'inline-flex' : 'none';
        chatCaptureButton.disabled = !enabled;
    }
}

async function saveDiscordWebhookConfig(webhook) {
    const response = await fetch(`https://${GetParentResourceName()}/saveWebhookConfig`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhook })
    });

    if (!response.ok) {
        throw new Error('save_failed');
    }

    return response;
}

async function persistDiscordWebhook(options = {}) {
    if (!canManageGlobalSettings || isUserMode || !discordWebhookInput || discordWebhookSaving) {
        return;
    }

    const showInvalidError = options && options.showInvalidError === true;
    const rawWebhook = discordWebhookInput.value;
    const normalizedWebhook = sanitizeDiscordWebhookInput(rawWebhook, true);
    if (normalizedWebhook === null) {
        if (showInvalidError) {
            showNotification(getWebhookMessage('invalid'), 'error');
        }
        return;
    }

    if (normalizedWebhook === currentDiscordWebhook) {
        return;
    }

    discordWebhookSaving = true;
    try {
        await saveDiscordWebhookConfig(normalizedWebhook);
        setDiscordWebhookValue(normalizedWebhook);
    } catch (e) {
        showNotification(getWebhookMessage('failed'), 'error');
    } finally {
        discordWebhookSaving = false;
    }
}

function scheduleDiscordWebhookAutoSave() {
    if (discordWebhookAutoSaveTimer) {
        clearTimeout(discordWebhookAutoSaveTimer);
    }

    discordWebhookAutoSaveTimer = setTimeout(() => {
        discordWebhookAutoSaveTimer = null;
        persistDiscordWebhook();
    }, DISCORD_WEBHOOK_AUTO_SAVE_DELAY);
}

function normalizeAdminGroupName(value) {
    if (typeof value !== 'string') return '';
    let normalized = value.trim().toLowerCase();
    if (normalized.startsWith('group.')) {
        normalized = normalized.slice(6);
    }
    return normalized;
}

function parseAdminGroupsInput(rawValue) {
    const tokens = String(rawValue || '').split(/[,\n;\r]+/);
    const groups = [];
    const invalid = [];
    const seen = new Set();

    for (const token of tokens) {
        const trimmed = String(token || '').trim();
        if (!trimmed) continue;

        const normalized = normalizeAdminGroupName(trimmed);
        const isValid = normalized
            && normalized.length <= ADMIN_GROUP_MAX_LENGTH
            && /^[a-z0-9_.-]+$/.test(normalized);

        if (!isValid) {
            invalid.push(trimmed);
            continue;
        }

        if (!seen.has(normalized)) {
            seen.add(normalized);
            groups.push(normalized);
            if (groups.length >= ADMIN_GROUPS_MAX_COUNT) {
                break;
            }
        }
    }

    return { groups, invalid };
}

function formatAdminGroupsValue(groups) {
    if (!Array.isArray(groups) || groups.length === 0) return '';
    return groups.join(', ');
}

function setAdminGroupsValue(groups) {
    currentAdminGroups = Array.isArray(groups) ? groups.slice() : [];
    if (adminGroupsInput) {
        adminGroupsInput.value = formatAdminGroupsValue(currentAdminGroups);
    }
}

function applyAdminGroupsFromSettings(settings) {
    let incoming = settings ? settings.admin_groups : null;
    if (typeof incoming === 'string') {
        const trimmed = incoming.trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
            try {
                incoming = JSON.parse(trimmed);
            } catch (e) {
                incoming = trimmed;
            }
        }
    }

    if (Array.isArray(incoming)) {
        setAdminGroupsValue(parseAdminGroupsInput(incoming.join(',')).groups);
        return;
    }

    if (typeof incoming === 'string') {
        setAdminGroupsValue(parseAdminGroupsInput(incoming).groups);
        return;
    }

    setAdminGroupsValue([]);
}

function getAdminGroupsMessage(key) {
    if (key === 'invalid') return tr('reports.admin_groups_invalid', 'One or more group names are invalid.');
    if (key === 'failed') return tr('reports.admin_groups_save_failed', 'Unable to save admin groups right now.');
    return '';
}

async function saveAdminGroupsConfig(groups) {
    const response = await fetch(`https://${GetParentResourceName()}/saveAdminGroups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groups })
    });

    if (!response.ok) {
        throw new Error('save_failed');
    }

    return response;
}

async function persistAdminGroups(options = {}) {
    if (!canManageGlobalSettings || isUserMode || !adminGroupsInput || adminGroupsSaving) {
        return;
    }

    const showInvalidError = options && options.showInvalidError === true;
    const parsed = parseAdminGroupsInput(adminGroupsInput.value);
    if (parsed.invalid.length > 0) {
        if (showInvalidError) {
            showNotification(getAdminGroupsMessage('invalid'), 'error');
        }
        return;
    }

    const nextValue = parsed.groups.join(',');
    const currentValue = currentAdminGroups.join(',');
    if (nextValue === currentValue) {
        return;
    }

    adminGroupsSaving = true;
    try {
        await saveAdminGroupsConfig(parsed.groups);
        setAdminGroupsValue(parsed.groups);
    } catch (e) {
        showNotification(getAdminGroupsMessage('failed'), 'error');
    } finally {
        adminGroupsSaving = false;
    }
}

function scheduleAdminGroupsAutoSave() {
    if (adminGroupsAutoSaveTimer) {
        clearTimeout(adminGroupsAutoSaveTimer);
    }

    adminGroupsAutoSaveTimer = setTimeout(() => {
        adminGroupsAutoSaveTimer = null;
        persistAdminGroups();
    }, ADMIN_GROUPS_AUTO_SAVE_DELAY);
}

function applyMenuAccessSettingsFromSettings(settings) {
    const source = settings && typeof settings === 'object' ? settings : null;
    if (!source) {
        refreshMenuAccessSettingsUI();
        return;
    }

    currentMenuAccessSettings = {
        keybindsEnabled: Object.prototype.hasOwnProperty.call(source, 'menu_keybinds_enabled')
            ? normalizeBoolean(source.menu_keybinds_enabled, currentMenuAccessSettings.keybindsEnabled)
            : currentMenuAccessSettings.keybindsEnabled,
        allowCommandsWithKeys: Object.prototype.hasOwnProperty.call(source, 'menu_keybinds_allow_commands')
            ? normalizeBoolean(source.menu_keybinds_allow_commands, currentMenuAccessSettings.allowCommandsWithKeys)
            : currentMenuAccessSettings.allowCommandsWithKeys
    };

    refreshMenuAccessSettingsUI();
}

function refreshMenuAccessSettingsUI() {
    const canShow = canManageGlobalSettings && !isUserMode;

    if (adminKeybindModeSetting) {
        adminKeybindModeSetting.style.display = canShow ? 'flex' : 'none';
    }

    if (toggleMenuKeybindsEnabled) {
        toggleMenuKeybindsEnabled.checked = currentMenuAccessSettings.keybindsEnabled === true;
    }

    if (toggleMenuKeybindsAllowCommands) {
        toggleMenuKeybindsAllowCommands.checked = currentMenuAccessSettings.allowCommandsWithKeys === true;
    }

    if (adminKeybindOptionsGroup) {
        adminKeybindOptionsGroup.style.display = canShow && currentMenuAccessSettings.keybindsEnabled === true
            ? 'flex'
            : 'none';
    }
}

async function persistMenuAccessSettings() {
    if (!canManageGlobalSettings || isUserMode) {
        return;
    }

    await fetch(`https://${GetParentResourceName()}/saveMenuAccessSettings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            keybindsEnabled: currentMenuAccessSettings.keybindsEnabled === true,
            allowCommandsWithKeys: currentMenuAccessSettings.allowCommandsWithKeys === true
        })
    });
}

function t(path, ...args) {
    if (!currentTranslations) return path;
    const val = path.split('.').reduce((prev, curr) => prev ? prev[curr] : null, currentTranslations);
    if (!val) return path;

    if (args.length > 0) {
        let formatted = val;
        for (const arg of args) {
            formatted = formatted.replace('%s', arg);
        }
        return formatted;
    }
    return val;
}
function tr(path, fallback, ...args) {
    const translated = t(path, ...args);
    if (!translated || translated === path) return fallback;
    return translated;
}

window.nextReportTranslate = tr;

function refreshHudTranslations() {
    document.querySelectorAll('#admin-hud [data-translate]').forEach((el) => {
        const key = el.getAttribute('data-translate');
        if (!key) return;
        el.innerText = t(key);
    });
}

function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

const DEFAULT_EXTENDED_STATE = {
    available: false,
    canCustomize: false,
    canEdit: false,
    resource: 'next_report_extended',
    maxLength: 48,
    commandMaxLength: 32,
    userMenuTitle: '',
    adminMenuTitle: '',
    logoEnabled: false,
    logoSource: '',
    userCommand: 'report',
    adminCommand: 'reports',
    backgroundStyle: 'aurora',
    backgroundMonochrome: false,
    backgroundTransparency: true,
    staffModeEnabled: true,
    staffModeAvailable: false,
    voiceAvailable: false,
    voiceMaxDurationMs: 60000,
    voiceMinDurationMs: 900,
    reactionsAvailable: false,
    reactionStyle: 'icon',
    reactionEmojis: [],
    reactionCatalog: {
        icon: [],
        fontawesome: [],
        fontawesome_regular: [],
        emoji: []
    }
};

const EXTENDED_DEFAULT_LOGO_SOURCE = 'https://www.junnho.com/assets/images/logoBlanc.png';
const EXTENDED_MAX_LOGO_SOURCE_LENGTH = 2048;
const EXTENDED_RESERVED_COMMANDS = {
    staffmode: true
};

function safeTrimString(value) {
    if (typeof value !== 'string') return '';
    return value.trim();
}

function escapeHtmlText(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


if (extendedUpgradeButton) {
    extendedUpgradeButton.addEventListener('click', () => {
        openExternalUrl(getExtendedPurchaseUrl());
    });
}

function normalizeBoolean(value, fallback = false) {
    if (value === undefined || value === null) {
        return fallback === true;
    }

    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;

    if (typeof value === 'string') {
        const lowered = value.toLowerCase();
        if (lowered === '1' || lowered === 'true' || lowered === 'yes' || lowered === 'on') return true;
        if (lowered === '0' || lowered === 'false' || lowered === 'no' || lowered === 'off') return false;
    }

    return fallback === true;
}

function normalizeBackgroundStyle(value, fallback = 'aurora') {
    const allowed = ['aurora', 'constellation', 'silk', 'prism', 'halo', 'crystal', 'solar', 'chrome', 'rain', 'zen'];
    return allowed.includes(value) ? value : (allowed.includes(fallback) ? fallback : 'aurora');
}

function sanitizeExtendedTitle(value, fallback) {
    const fallbackTitle = safeTrimString(typeof fallback === 'string' ? fallback : DEFAULT_EXTENDED_STATE.userMenuTitle) || DEFAULT_EXTENDED_STATE.userMenuTitle;
    const raw = safeTrimString(typeof value === 'string' ? value : '');
    if (!raw) return fallbackTitle;

    const maxLength = Number(extendedState && extendedState.maxLength ? extendedState.maxLength : DEFAULT_EXTENDED_STATE.maxLength) || DEFAULT_EXTENDED_STATE.maxLength;
    const cleaned = raw.replace(/[\x00-\x1F\x7F]/g, '').replace(/\s+/g, ' ').slice(0, maxLength).trim();
    return cleaned || fallbackTitle;
}

function normalizeCommandCandidate(value, maxLength) {
    let raw = safeTrimString(typeof value === 'string' ? value : '');
    raw = raw.replace(/[\x00-\x1F\x7F]/g, '');
    if (raw.startsWith('/')) {
        raw = raw.slice(1);
    }

    raw = raw.toLowerCase().trim();
    if (!raw) return '';

    const limit = Number(maxLength) || DEFAULT_EXTENDED_STATE.commandMaxLength;
    if (limit > 0 && raw.length > limit) {
        raw = raw.slice(0, limit);
    }

    return raw;
}

function sanitizeExtendedCommand(value, fallback, maxLength, defaultCommand) {
    const commandDefault = normalizeCommandCandidate(
        defaultCommand,
        maxLength
    ) || DEFAULT_EXTENDED_STATE.userCommand;
    const fallbackCommand = normalizeCommandCandidate(
        fallback,
        maxLength
    ) || commandDefault;

    const raw = normalizeCommandCandidate(value, maxLength);
    if (!raw) return commandDefault;
    if (!/^[a-z][a-z0-9_]*$/i.test(raw)) return fallbackCommand;
    if (EXTENDED_RESERVED_COMMANDS[raw]) return fallbackCommand;
    return raw;
}

function normalizeExtendedCommands(userCommand, adminCommand, fallbackUser, fallbackAdmin, maxLength) {
    let safeUser = sanitizeExtendedCommand(
        userCommand,
        fallbackUser || DEFAULT_EXTENDED_STATE.userCommand,
        maxLength,
        DEFAULT_EXTENDED_STATE.userCommand
    );
    let safeAdmin = sanitizeExtendedCommand(
        adminCommand,
        fallbackAdmin || DEFAULT_EXTENDED_STATE.adminCommand,
        maxLength,
        DEFAULT_EXTENDED_STATE.adminCommand
    );

    if (safeAdmin === safeUser) {
        safeAdmin = DEFAULT_EXTENDED_STATE.adminCommand;
        if (safeAdmin === safeUser) {
            safeAdmin = DEFAULT_EXTENDED_STATE.userCommand;
        }
    }

    if (safeAdmin === safeUser) {
        safeUser = DEFAULT_EXTENDED_STATE.userCommand;
        safeAdmin = DEFAULT_EXTENDED_STATE.adminCommand;
    }

    return { userCommand: safeUser, adminCommand: safeAdmin };
}

function sanitizeExtendedLogoSource(value, fallback) {
    const fallbackSource = safeTrimString(typeof fallback === 'string' ? fallback : '') || EXTENDED_DEFAULT_LOGO_SOURCE;
    if (typeof value !== 'string') {
        return fallbackSource;
    }

    const cleaned = value.replace(/[\x00-\x1F\x7F]/g, '').trim();
    if (!cleaned || cleaned.length > EXTENDED_MAX_LOGO_SOURCE_LENGTH) {
        return fallbackSource;
    }

    const lowered = cleaned.toLowerCase();
    if (lowered.startsWith('http://') || lowered.startsWith('https://')) {
        return cleaned;
    }

    return fallbackSource;
}

function setExtendedLogoPreview(source, isEnabled) {
    if (!extendedLogoPreview) return;

    if (isEnabled !== true) {
        extendedLogoPreview.src = '';
        extendedLogoPreview.style.display = 'none';
        return;
    }

    const resolved = sanitizeExtendedLogoSource(source, EXTENDED_DEFAULT_LOGO_SOURCE);
    extendedLogoPreview.src = resolved;
    extendedLogoPreview.style.display = 'block';
}

function applyExtendedLogoSourceToInputs(source) {
    const resolved = sanitizeExtendedLogoSource(source, EXTENDED_DEFAULT_LOGO_SOURCE);

    if (extendedLogoUrlInput) {
        extendedLogoUrlInput.value = resolved === EXTENDED_DEFAULT_LOGO_SOURCE ? '' : resolved;
    }

    const logoEnabled = extendedLogoEnabledInput && extendedLogoEnabledInput.checked === true;
    setExtendedLogoPreview(resolved, logoEnabled);
}

function readExtendedLogoSourceFromInputs() {
    const logoUrl = extendedLogoUrlInput ? safeTrimString(extendedLogoUrlInput.value) : '';
    return sanitizeExtendedLogoSource(logoUrl, EXTENDED_DEFAULT_LOGO_SOURCE);
}

function setExtendedLogoInputsEnabled(canEdit, logoEnabled) {
    const editable = canEdit === true && logoEnabled === true;

    if (extendedLogoSettingsItem) {
        extendedLogoSettingsItem.style.display = logoEnabled === true ? 'flex' : 'none';
    }

    if (extendedLogoUrlInput) {
        extendedLogoUrlInput.disabled = !editable;
    }
    if (extendedLogoResetBtn) {
        extendedLogoResetBtn.disabled = !editable;
    }
}

function normalizeExtendedState(payload) {
    const source = (payload && typeof payload === 'object') ? payload : {};
    const fallback = { ...DEFAULT_EXTENDED_STATE };
    const available = source.available === true;
    const canCustomize = available && normalizeBoolean(source.canCustomize, true);
    const canEdit = canCustomize && normalizeBoolean(source.canEdit, false);
    const maxLength = available ? (Number(source.maxLength) || fallback.maxLength) : fallback.maxLength;
    let commandMaxLength = Number(source.commandMaxLength);
    if (!available || !Number.isFinite(commandMaxLength) || commandMaxLength <= 0 || commandMaxLength > DEFAULT_EXTENDED_STATE.commandMaxLength) {
        commandMaxLength = fallback.commandMaxLength;
    } else {
        commandMaxLength = Math.floor(commandMaxLength);
    }
    const staffModeAvailable = available && normalizeBoolean(source.staffModeAvailable, false);
    const staffModeEnabled = staffModeAvailable
        ? normalizeBoolean(source.staffModeEnabled, true)
        : true;
    const reactionsAvailable = available && normalizeBoolean(source.reactionsAvailable, false);
    const voiceAvailable = available && normalizeBoolean(source.voiceAvailable, false);
    const voiceMaxDurationMs = voiceAvailable
        ? Math.min(60000, Math.max(1000, Number(source.voiceMaxDurationMs) || fallback.voiceMaxDurationMs))
        : fallback.voiceMaxDurationMs;
    const voiceMinDurationMs = voiceAvailable
        ? Math.min(voiceMaxDurationMs, Math.max(0, Number(source.voiceMinDurationMs) || fallback.voiceMinDurationMs))
        : fallback.voiceMinDurationMs;
    const reactionStyle = sanitizeReactionStyle(source.reactionStyle, fallback.reactionStyle);
    const reactionCatalog = available
        ? normalizeReactionCatalog(source.reactionCatalog)
        : normalizeReactionCatalog(fallback.reactionCatalog);
    let reactionEmojis = reactionsAvailable ? normalizeReactionValueList(source.reactionEmojis, reactionStyle, reactionCatalog) : [];
    if (reactionsAvailable && reactionEmojis.length === 0) {
        const fallbackValues = normalizeReactionList(source.reactionEmojis);
        reactionCatalog[reactionStyle] = fallbackValues;
        reactionEmojis = normalizeReactionValueList(source.reactionEmojis, reactionStyle, reactionCatalog);
    }
    const normalizedCommands = available
        ? normalizeExtendedCommands(
            source.userCommand,
            source.adminCommand,
            fallback.userCommand,
            fallback.adminCommand,
            commandMaxLength
        )
        : normalizeExtendedCommands(
            fallback.userCommand,
            fallback.adminCommand,
            fallback.userCommand,
            fallback.adminCommand,
            commandMaxLength
        );

    return {
        available: available,
        canCustomize: canCustomize,
        canEdit: canEdit,
        resource: available && typeof source.resource === 'string' && source.resource !== '' ? source.resource : fallback.resource,
        maxLength: maxLength,
        commandMaxLength: commandMaxLength,
        userMenuTitle: available
            ? sanitizeExtendedTitle(source.userMenuTitle, fallback.userMenuTitle)
            : fallback.userMenuTitle,
        adminMenuTitle: available
            ? sanitizeExtendedTitle(source.adminMenuTitle, fallback.adminMenuTitle)
            : fallback.adminMenuTitle,
        logoEnabled: available && normalizeBoolean(source.logoEnabled, false),
        logoSource: available
            ? sanitizeExtendedLogoSource(source.logoSource, fallback.logoSource)
            : sanitizeExtendedLogoSource(fallback.logoSource, EXTENDED_DEFAULT_LOGO_SOURCE),
        userCommand: normalizedCommands.userCommand,
        adminCommand: normalizedCommands.adminCommand,
        backgroundStyle: available
            ? normalizeBackgroundStyle(source.backgroundStyle, fallback.backgroundStyle)
            : fallback.backgroundStyle,
        backgroundMonochrome: available
            ? normalizeBoolean(source.backgroundMonochrome, fallback.backgroundMonochrome)
            : fallback.backgroundMonochrome,
        backgroundTransparency: available
            ? normalizeBoolean(source.backgroundTransparency, fallback.backgroundTransparency)
            : fallback.backgroundTransparency,
        staffModeEnabled: staffModeEnabled,
        staffModeAvailable: staffModeAvailable,
        voiceAvailable: voiceAvailable,
        voiceMaxDurationMs: voiceMaxDurationMs,
        voiceMinDurationMs: voiceMinDurationMs,
        reactionsAvailable: reactionsAvailable,
        reactionStyle: reactionStyle,
        reactionEmojis: reactionEmojis,
        reactionCatalog: reactionCatalog
    };
}

function composeViewFragment(label) {
    const sanitized = sanitizeExtendedTitle(label, '').toLocaleUpperCase();
    return escapeHtmlText(sanitized).replace(/\./g, '<span class="square-dot"></span>');
}

function syncViewContext(payload) {
    const source = (payload && typeof payload === 'object') ? payload : {};
    const primaryLabel = safeTrimString(typeof source.primaryLabel === 'string' ? source.primaryLabel : '');
    const secondaryLabel = safeTrimString(typeof source.secondaryLabel === 'string' ? source.secondaryLabel : '');

    if (!primaryLabel || !secondaryLabel) {
        return;
    }

    viewContext = {
        primaryLabel: primaryLabel,
        secondaryLabel: secondaryLabel
    };
    contextReady = true;
    refreshViewState();
    updateCommandHint();
}

function resolveViewLabel() {
    if (!contextReady) {
        return '';
    }

    return isUserMode ? viewContext.primaryLabel : viewContext.secondaryLabel;
}

function getActiveMenuCommand() {
    const state = normalizeExtendedState(extendedState);
    return isUserMode ? state.userCommand : state.adminCommand;
}

function canShowStaffModeButton() {
    const state = normalizeExtendedState(extendedState);
    return hasAdminPermissions
        && !isUserMode
        && state.available === true
        && state.staffModeAvailable === true;
}

function refreshViewState() {
    const state = normalizeExtendedState(extendedState);
    const activeLabel = resolveViewLabel();
    const protectedTitleMarkup = composeViewFragment(activeLabel);

    if (viewNode) {
        viewNode.innerHTML = protectedTitleMarkup;
    }

    if (reportModalBrandTitle) {
        reportModalBrandTitle.innerHTML = protectedTitleMarkup;
    }

    const brandLogos = [headerLogo, reportModalLogo].filter(Boolean);
    if (brandLogos.length === 0) return;

    const shouldShowLogo = state.available && state.logoEnabled && !!state.logoSource;
    if (!shouldShowLogo) {
        brandLogos.forEach((logo) => {
            logo.style.display = 'none';
            logo.src = '';
        });
        return;
    }

    brandLogos.forEach((logo) => {
        logo.onerror = () => {
            logo.style.display = 'none';
        };
        logo.src = state.logoSource;
        logo.style.display = 'block';
    });
}

function updateCommandHint() {
    const commandHint = document.querySelector('.command-hint');
    if (!commandHint) return;

    const activeCommand = getActiveMenuCommand();
    commandHint.removeAttribute('data-translate');
    const activeKey = isUserMode ? 'F9' : 'F10';

    if (currentMenuAccessSettings.keybindsEnabled === true) {
        commandHint.innerText = currentMenuAccessSettings.allowCommandsWithKeys === true
            ? `/${activeCommand} / ${activeKey}`
            : activeKey;
        return;
    }

    commandHint.innerText = `/${activeCommand}`;
}

function updateExtendedLogoSourceFieldState() {
    const logoEnabled = extendedLogoEnabledInput && extendedLogoEnabledInput.checked === true;
    const logoSource = readExtendedLogoSourceFromInputs();
    const state = normalizeExtendedState(extendedState);
    const canEdit = state.canEdit === true;
    setExtendedLogoInputsEnabled(canEdit, logoEnabled);
    setExtendedLogoPreview(logoSource, logoEnabled);

    if (extendedState && typeof extendedState === 'object') {
        extendedState.logoEnabled = logoEnabled;
        extendedState.logoSource = logoSource;
    }
    refreshViewState();
}

function syncExtendedUpgradeNavStatus(viewName = null) {
    if (!extendedUpgradeNavStatus) return;

    const state = normalizeExtendedState(extendedState);
    const isExtendedViewActive = viewName !== null
        ? viewName === 'extended'
        : !!(viewExtended && viewExtended.classList.contains('active'));
    const shouldShow = isExtendedViewActive
        && canManageGlobalSettings
        && !isUserMode
        && !(state.available === true && state.canCustomize === true);

    extendedUpgradeNavStatus.style.display = shouldShow ? 'inline-flex' : 'none';
}

function applyReportBackground(state) {
    const backgroundStyle = normalizeBackgroundStyle(state.backgroundStyle, 'aurora');
    const enabled = state.available === true;
    const apply = () => {
        if (typeof window.nreApplyExtendedBackground === 'function') {
            window.nreApplyExtendedBackground(
                backgroundStyle,
                enabled,
                state.backgroundMonochrome === true,
                state.backgroundTransparency !== false
            );
        } else {
            document.documentElement.classList.remove('nre-extended-background-pending');
        }
    };

    if (!enabled) {
        document.documentElement.classList.remove('nre-extended-background-pending');
        apply();
        return;
    }

    if (backgroundStyle !== 'aurora' && typeof window.nreApplyExtendedBackground !== 'function') {
        document.documentElement.classList.add('nre-extended-background-pending');
    } else if (backgroundStyle === 'aurora') {
        document.documentElement.classList.remove('nre-extended-background-pending');
    }

    if (typeof window.nreApplyExtendedBackground === 'function') {
        apply();
        return;
    }

    loadReportExtendedAssets(state.resource).then(apply);
}

function updateExtendedSettingsPanel() {
    const state = normalizeExtendedState(extendedState);
    const canEditResolved = state.canEdit === true;
    const canDisplayTab = canManageGlobalSettings && !isUserMode;

    if (navExtended) {
        navExtended.style.display = canDisplayTab ? 'flex' : 'none';
    }

    if (viewExtended && viewExtended.classList.contains('active') && !canDisplayTab) {
        switchView(hasAdminPermissions && !isUserMode ? 'settings' : 'my-tickets');
    }

    const shouldDisplay = canManageGlobalSettings && !isUserMode;
    const isAvailable = state.available === true && state.canCustomize === true;
    const shouldShowUpgrade = shouldDisplay && !isAvailable;

    syncExtendedUpgradeNavStatus();

    if (viewExtended && viewExtended.classList.contains('active')) {
        syncExtendedShellTheme('extended');
    }

    if (extendedUpgradePanel) {
        extendedUpgradePanel.style.display = shouldShowUpgrade ? 'flex' : 'none';
    }
    if (extendedViewGrid) {
        extendedViewGrid.classList.toggle('is-upgrade-view', shouldShowUpgrade);
    }
    if (extendedSidebarCard) {
        extendedSidebarCard.style.display = shouldShowUpgrade ? 'none' : 'flex';
    }
    if (extendedSidebarMenu) {
        extendedSidebarMenu.style.display = shouldShowUpgrade ? 'none' : 'flex';
    }
    document.querySelectorAll('#view-extended .content-section').forEach((section) => {
        section.style.display = shouldShowUpgrade ? 'none' : '';
    });

    if (extendedSettingsGroup) {
        extendedSettingsGroup.style.display = shouldDisplay ? 'flex' : 'none';
    }
    if (extendedCommandsSettingsGroup) {
        extendedCommandsSettingsGroup.style.display = shouldDisplay ? 'flex' : 'none';
    }
    if (extendedStaffSettingsGroup) {
        extendedStaffSettingsGroup.style.display = shouldDisplay ? 'flex' : 'none';
    }
    if (extendedReactionsSettingsGroup) {
        extendedReactionsSettingsGroup.style.display = shouldDisplay ? 'flex' : 'none';
    }
    if (extendedPersonalizationSettingsGroup) {
        extendedPersonalizationSettingsGroup.style.display = shouldDisplay ? 'flex' : 'none';
    }
    if (!shouldDisplay) return;

    if (extendedUnavailable) {
        extendedUnavailable.style.display = isAvailable ? 'none' : 'block';
    }
    if (extendedSettingsForm) {
        extendedSettingsForm.style.display = isAvailable ? 'flex' : 'none';
    }
    if (extendedCommandsUnavailable) {
        extendedCommandsUnavailable.style.display = isAvailable ? 'none' : 'block';
    }
    if (extendedCommandsSettingsForm) {
        extendedCommandsSettingsForm.style.display = isAvailable ? 'flex' : 'none';
    }
    if (extendedStaffUnavailable) {
        extendedStaffUnavailable.style.display = isAvailable ? 'none' : 'block';
    }
    if (extendedStaffSettingsForm) {
        extendedStaffSettingsForm.style.display = isAvailable ? 'flex' : 'none';
    }
    if (extendedReactionsUnavailable) {
        extendedReactionsUnavailable.style.display = isAvailable ? 'none' : 'block';
    }
    if (extendedReactionsSettingsForm) {
        extendedReactionsSettingsForm.style.display = isAvailable ? 'flex' : 'none';
    }
    if (extendedPersonalizationUnavailable) {
        extendedPersonalizationUnavailable.style.display = isAvailable ? 'none' : 'block';
    }
    if (extendedPersonalizationSettingsForm) {
        extendedPersonalizationSettingsForm.style.display = isAvailable ? 'flex' : 'none';
    }
    if (!isAvailable) return;

    if (extendedUserTitleInput) {
        extendedUserTitleInput.value = blankExtendedTitles.user ? '' : state.userMenuTitle;
        extendedUserTitleInput.maxLength = state.maxLength;
        extendedUserTitleInput.disabled = !canEditResolved;
    }
    if (extendedAdminTitleInput) {
        extendedAdminTitleInput.value = blankExtendedTitles.admin ? '' : state.adminMenuTitle;
        extendedAdminTitleInput.maxLength = state.maxLength;
        extendedAdminTitleInput.disabled = !canEditResolved;
    }
    if (extendedUserCommandInput) {
        extendedUserCommandInput.value = state.userCommand;
        extendedUserCommandInput.maxLength = state.commandMaxLength;
        extendedUserCommandInput.disabled = !canEditResolved;
    }
    if (extendedAdminCommandInput) {
        extendedAdminCommandInput.value = state.adminCommand;
        extendedAdminCommandInput.maxLength = state.commandMaxLength;
        extendedAdminCommandInput.disabled = !canEditResolved;
    }
    if (extendedStaffModeAvailableInput) {
        extendedStaffModeAvailableInput.checked = state.staffModeAvailable === true;
        extendedStaffModeAvailableInput.disabled = !canEditResolved;
    }
    if (extendedReactionsAvailableInput) {
        extendedReactionsAvailableInput.checked = state.reactionsAvailable === true;
        extendedReactionsAvailableInput.disabled = !canEditResolved;
    }
    if (extendedReactionStyleInput) {
        extendedReactionStyleInput.value = sanitizeReactionStyle(state.reactionStyle, REACTION_STYLE_ICON);
        extendedReactionStyleInput.disabled = !canEditResolved;
        if (typeof window.syncCustomDropdown === 'function') {
            window.syncCustomDropdown('extended-reaction-style');
        }
    }
    if (extendedLogoEnabledInput) {
        extendedLogoEnabledInput.checked = state.logoEnabled === true;
        extendedLogoEnabledInput.disabled = !canEditResolved;
    }
    const backgroundStyle = normalizeBackgroundStyle(state.backgroundStyle, 'aurora');
    document.querySelectorAll('input[name="extended-background-style"]').forEach((input) => {
        input.checked = input.value === backgroundStyle;
        input.disabled = !canEditResolved;
    });
    document.querySelectorAll('.ext-bg-card').forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.backgroundStyle === backgroundStyle);
    });
    if (extendedBackgroundMonochromeInput) {
        extendedBackgroundMonochromeInput.checked = state.backgroundMonochrome === true;
        extendedBackgroundMonochromeInput.disabled = !canEditResolved;
    }
    if (extendedBackgroundTransparencyInput) {
        extendedBackgroundTransparencyInput.checked = state.backgroundTransparency === true;
        extendedBackgroundTransparencyInput.disabled = !canEditResolved;
    }
    applyExtendedLogoSourceToInputs(state.logoSource);

    updateExtendedLogoSourceFieldState();
}

function applyExtendedState(payload, options = {}) {
    const previous = normalizeExtendedState(extendedState);
    const incoming = normalizeExtendedState(payload);
    const pendingBackground = window.__nreExtendedPendingBackground;
    const keepStaffMode = options.preserveStaffMode === true && (!payload || payload.staffModeEnabled === undefined);
    const previousReactionStyle = sanitizeReactionStyle(previous.reactionStyle, REACTION_STYLE_ICON);
    const incomingReactionStyle = sanitizeReactionStyle(incoming.reactionStyle, REACTION_STYLE_ICON);

    if (incoming.available && pendingBackground && typeof pendingBackground === 'object') {
        const pendingStyle = normalizeBackgroundStyle(pendingBackground.backgroundStyle, incoming.backgroundStyle);
        const pendingMonochrome = normalizeBoolean(pendingBackground.backgroundMonochrome, incoming.backgroundMonochrome);
        const pendingTransparency = normalizeBoolean(pendingBackground.backgroundTransparency, incoming.backgroundTransparency);
        const isSaved = incoming.backgroundStyle === pendingStyle
            && incoming.backgroundMonochrome === pendingMonochrome
            && incoming.backgroundTransparency === pendingTransparency;

        if (isSaved) {
            window.__nreExtendedPendingBackground = null;
        } else {
            incoming.backgroundStyle = pendingStyle;
            incoming.backgroundMonochrome = pendingMonochrome;
            incoming.backgroundTransparency = pendingTransparency;
        }
    }

    if (keepStaffMode) {
        incoming.staffModeEnabled = previous.staffModeEnabled;
    }
    if (incoming.staffModeAvailable !== true) {
        incoming.staffModeEnabled = true;
    }
    if (previousReactionStyle !== incomingReactionStyle) {
        convertCurrentReportsReactionsForStyle(incomingReactionStyle);
    }

    extendedState = incoming;
    window.nreExtendedState = incoming;
    staffModeEnabled = incoming.staffModeEnabled === true;
    if (!canUseMessageReactions()) {
        openReactionPickerMessageKey = null;
    }

    refreshViewState();
    applyReportBackground(incoming);
    updateCommandHint();
    updateExtendedSettingsPanel();
    updateStaffModeButton();
    window.NextReportVoice?.updateButton();
    updateHUD();
}

function updateStaffModeButton() {
    if (!navStaffMode) return;

    const canShow = canShowStaffModeButton();
    navStaffMode.style.display = canShow ? 'flex' : 'none';
    if (!canShow) return;

    navStaffMode.classList.toggle('enabled', staffModeEnabled);

    if (staffModeLabel) {
        staffModeLabel.innerText = staffModeEnabled
            ? tr('reports.extended_staff_mode_on', 'Staff Mode: Enabled')
            : tr('reports.extended_staff_mode_off', 'Staff Mode: Disabled');
    }
}

function setStaffMode(enabled, syncWithGame = false, showFeedback = false) {
    if (syncWithGame && !canShowStaffModeButton()) {
        showNotification(tr('reports.extended_staff_mode_requires', 'Staff mode is available only with Next Report Extended.'), 'error');
        return;
    }

    staffModeEnabled = enabled === true;
    if (extendedState && typeof extendedState === 'object') {
        extendedState.staffModeEnabled = staffModeEnabled;
    }
    updateStaffModeButton();
    updateHUD();

    if (syncWithGame) {
        fetch(`https://${GetParentResourceName()}/setStaffMode`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ enabled: staffModeEnabled })
        });
    }

    if (showFeedback) {
        if (staffModeEnabled) {
            showNotification(tr('reports.extended_staff_mode_enabled', 'Staff Mode: Enabled'), 'success');
        } else {
            showNotification(tr('reports.extended_staff_mode_disabled', 'Staff Mode: Disabled'), 'info');
        }
    }
}

function resolveExtendedPayloadFromMessage(data) {
    if (data && Object.prototype.hasOwnProperty.call(data, 'extended')) {
        return data.extended;
    }

    return extendedState;
}

function resolveIncomingStaffMode(data) {
    if (data && typeof data.staffMode === 'boolean') {
        return data.staffMode;
    }

    const payload = resolveExtendedPayloadFromMessage(data);
    if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'staffModeEnabled')) {
        return normalizeBoolean(payload.staffModeEnabled, staffModeEnabled === true);
    }

    return staffModeEnabled === true;
}

function resolveCanManageGlobalFromPayload(data) {
    if (!data || typeof data !== 'object') {
        return hasAdminPermissions === true;
    }

    if (Object.prototype.hasOwnProperty.call(data, 'canManageGlobal')) {
        return data.canManageGlobal === true;
    }

    return data.isAdmin === true;
}

window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') {
        return;
    }

    if (data.action === 'uploadAttachmentResult') {
        const pending = pendingUploadResults.get(data.requestId);
        const result = {
            url: typeof data.url === 'string' ? data.url : '',
            error: typeof data.error === 'string' ? data.error : 'upload_failed',
            timeout: data.timeout === true
        };

        if (!pending) {
            completedUploadResults.set(data.requestId, result);
            return;
        }

        clearTimeout(pending.timeout);
        pendingUploadResults.delete(data.requestId);
        pending.resolve(result);
        return;
    }

    if (data.action === 'voiceState') {
        window.NOS = window.NOS || {};
        window.NOS.state = {
            available: data.available === true,
            talking: data.talking === true,
            pttPressed: data.pttPressed === true,
            modeSetting: Number(data.modeSetting) || -1
        };

        const audioRecorder = window.NOS.sdk?.audioRecorder || window.NOS.components?.audioRecorder;
        if (audioRecorder && typeof audioRecorder.notifyVoiceStateChange === 'function') {
            audioRecorder.notifyVoiceStateChange(window.NOS.state);
        }
        return;
    }

    if (data.action === 'debugState') {
        debugEnabled = data.enabled === true;
        debugLog('debug state received', { enabled: debugEnabled });
        return;
    }

    if (data.action === 'reset') {
        isClosing = false;
        const background = document.getElementById('nui-background');
        if (background) background.style.display = 'none';
        document.documentElement.classList.remove('nre-extended-background-pending');
        app.classList.remove('visible');
        app.style.visibility = 'hidden';
        closeUI();
        return;
    }

    if (data.action === 'resetConversationScroll') {
        resetConversationScroll();
        return;
    }

    if (data.action === 'hudInit') {
        if (data.version) {
            const verEl = document.querySelector('.badge-version');
            if (verEl) verEl.innerText = 'v' + data.version;
        }

        if (data.currentLanguage) {
            currentLanguage = data.currentLanguage;
            applyTextDirection(currentLanguage);
        }

        if (data.translations) {
            currentTranslations = data.translations;
            refreshHudTranslations();
        }

        if (!isUIOpen) {
            isUserMode = data.isAdmin !== true;
            hasAdminPermissions = data.isAdmin === true;
            canManageGlobalSettings = resolveCanManageGlobalFromPayload(data);
        }
        syncViewContext(data.context);
        setScreenshotUploadAvailability(data.screenshotUploadsAvailable === true);
        if (!isUIOpen) {
            staffModeEnabled = resolveIncomingStaffMode(data);
        }

        applyHudStatsSnapshot(data.hudStats);
        if (data.hudSettings) {
            applyHudSettings(data.hudSettings);
        } else {
            updateHUD();
        }
    } else if (data.action === 'open') {
        isUIOpen = true;
        if (typeof window.nhRestoreInterface === 'function') {
            window.nhRestoreInterface();
        }

        if (data.version) {
            const verEl = document.querySelector('.badge-version');
            if (verEl) verEl.innerText = 'v' + data.version;
        }

        if (data.currentLanguage) {
            currentLanguage = data.currentLanguage;
            applyTextDirection(currentLanguage);
            const langSelect = document.getElementById("language-select");
            if (langSelect) {
                langSelect.value = data.currentLanguage;
                if (typeof window.syncCustomDropdown === 'function') {
                    window.syncCustomDropdown('language-select');
                }
            }
        }

        setDiscordWebhookVisible(false);
        setScreenshotUploadAvailability(data.screenshotUploadsAvailable === true);
        applyDiscordWebhookFromSettings(data.settings || null);
        applyAdminGroupsFromSettings(data.settings || null);
        applyMenuAccessSettingsFromSettings(data.settings || null);

        if (data.translations) {
            currentTranslations = data.translations;
            ApplyTranslations();
            updateStaffModeButton();
        }

        if (data.hudSettings) {
            applyHudSettings(data.hudSettings);
        }
        applyHudStatsSnapshot(data.hudStats);

        if (data.customRules) {
            try {
                customRules = (typeof data.customRules === 'string') ? JSON.parse(data.customRules) : data.customRules;
            } catch (e) {
                console.error("Failed to parse rules", e);
            }
        } else if (data.settings && data.settings.rules) {
            try {
                customRules = JSON.parse(data.settings.rules);
            } catch (e) {
                console.error("Failed to parse rules", e);
            }
        }
        renderGuidelines();

        activeReportId = null;
        pendingReportLoadRequestId = null;
        pendingReportLoadReportId = null;
        pendingOlderMessageRequestId = null;
        reportPageRequestPending = false;
        reportPagination = normalizeReportPagination(data.reportPagination);
        pendingLocalMessage = false;
        reportDetailsCache.clear();
        clearFailedMessageDrafts();
        openReactionPickerMessageKey = null;
        lastMessageCounts = {};
        currentStaffChatMessages = Array.isArray(data.staffChatMessages) ? data.staffChatMessages : [];
        renderStaffChatMessages();
        document.getElementById('chat-messages').innerHTML = `<div class="empty-state"><i class="ph ph-chats-teardrop empty-icon"></i><p data-translate="common.select_ticket_to_view">${t('common.select_ticket_to_view')}</p></div>`;
        document.getElementById('chat-input-area').style.display = 'none';
        document.getElementById('admin-actions-bar').style.display = 'none';

        const statusBar = document.getElementById('chat-status-bar');
        if (statusBar) {
            statusBar.classList.remove('visible');
            statusBar.innerHTML = '';
        }

        checkDraftExpiration();

        if (data.mode) {
            isUserMode = (data.mode === 'user');
        } else {
            isUserMode = data.isAdmin !== true;
        }
        hasAdminPermissions = data.isAdmin === true;
        canManageGlobalSettings = resolveCanManageGlobalFromPayload(data);
        myIdentifier = data.myIdentifier;
        setupMode(isUserMode);
        applyExtendedState(resolveExtendedPayloadFromMessage(data), { preserveStaffMode: true });
        syncViewContext(data.context);
        setStaffMode(resolveIncomingStaffMode(data), false, false);

        if (Array.isArray(data.reports)) {
            currentReports = data.reports.map((report) => normalizeReportPayload(report));
            renderTicketList();
            updateBadges();
        }

        if (isUserMode) {
            if (lastUserView) {
                switchView(lastUserView);
                if (lastUserView === 'my-tickets' && lastUserReportId && currentReports.some((report) => String(report.id) === String(lastUserReportId))) {
                    selectTicket(lastUserReportId, true);
                }
            } else {
                if (currentReports.length === 0) {
                    switchView('create');
                } else {
                    switchView('my-tickets');
                }
            }
        } else {
            switchView('all-tickets');
            if (lastAdminReportId && currentReports.some((report) => String(report.id) === String(lastAdminReportId))) {
                selectTicket(lastAdminReportId, true);
            }
        }

        const assetsReady = typeof window.nreWaitForExtendedAssets === 'function'
            ? window.nreWaitForExtendedAssets()
            : null;

        const background = document.getElementById('nui-background');
        if (background) background.style.display = 'block';
        app.classList.add('visible');
        if (typeof window.nreRefreshExtendedBackground === 'function') {
            window.nreRefreshExtendedBackground();
        }

        if (assetsReady && typeof assetsReady.then === 'function') {
            app.style.visibility = 'hidden';
            assetsReady.then(() => {
                if (app.classList.contains('visible')) app.style.visibility = '';
                if (app.classList.contains('visible')
                    && typeof window.nreRefreshExtendedBackground === 'function') {
                    window.nreRefreshExtendedBackground();
                }
            });
        } else {
            app.style.visibility = '';
        }

    } else if (data.action === 'close') {
        requestCloseUI();
    } else if (data.action === 'reportLoaded') {
        if (!data.requestId || data.requestId !== pendingReportLoadRequestId || !data.report) {
            return;
        }

        pendingReportLoadRequestId = null;
        pendingReportLoadReportId = null;

        const loadedReport = normalizeReportPayload(data.report);
        const report = currentReports.find((item) => String(item.id) === String(loadedReport.id));
        if (!report) {
            return;
        }

        Object.assign(report, loadedReport);
        cacheReportDetails(report);
        displayLoadedReport(report);
    } else if (data.action === 'reportPageLoaded') {
        if (!data.requestId || data.requestId !== pendingOlderMessageRequestId || !data.report) {
            return;
        }

        pendingOlderMessageRequestId = null;
        const loadedPage = normalizeReportPayload(data.report);
        const report = currentReports.find((item) => String(item.id) === String(loadedPage.id));
        if (!report || !reportHasLoadedMessages(report)) {
            return;
        }

        const currentContainer = document.getElementById(`chat-container-${report.id}`);
        const previousHeight = currentContainer?.scrollHeight || 0;
        const previousTop = currentContainer?.scrollTop || 0;
        if (!mergeOlderMessages(report, loadedPage)) {
            return;
        }

        cacheReportDetails(report);
        markLoadedReportAsRead(report);
        renderTicketList();
        updateBadges();
        renderChat(report);
        if (typeof updateAdminButtonsState === 'function') updateAdminButtonsState(report);
        requestAnimationFrame(() => {
            const container = document.getElementById(`chat-container-${report.id}`);
            if (container && previousHeight > 0) {
                const scrollTop = Math.max(
                    0,
                    previousTop + (container.scrollHeight - previousHeight)
                );
                container.scrollTop = scrollTop;
                container.dataset.programScrollTop = String(scrollTop);

                const scrollState = conversationScroll.get(container.dataset.scrollKey);
                if (scrollState) {
                    scrollState.top = scrollTop;
                    scrollState.bottom = false;
                }
            }
        });
    } else if (data.action === 'reportLoadFailed') {
        if (data.requestId === pendingOlderMessageRequestId) {
            pendingOlderMessageRequestId = null;
            showNotification(
                tr('report.load_failed', 'Unable to load older messages.'),
                'error'
            );
            return;
        }
        if (!data.requestId || data.requestId !== pendingReportLoadRequestId) {
            return;
        }

        pendingReportLoadRequestId = null;
        pendingReportLoadReportId = null;
        chatMessages.classList.remove('is-switching');
        showNotification(
            tr('report.load_failed', 'Unable to load the conversation.'),
            'error'
        );
    } else if (data.action === 'staffChatMessage') {
        if (hasAdminPermissions && !isUserMode) {
            appendStaffChatMessage(data.message);
        }
    } else if (data.action === 'messageSendResult') {
        handleMessageSendResult(data);
    } else if (data.action === 'receiveMessage') {
        if (data.reportId) {
            const report = currentReports.find((item) => String(item.id) === String(data.reportId));
            if (report) {
                const isLocalEcho = data.senderType === 'self';
                if (String(activeReportId ?? '') === String(data.reportId ?? '')) {
                    const hasMessagePayload = !!(data.message && typeof data.message === 'object');
                    const pendingTask = isLocalEcho && hasMessagePayload
                        ? findPendingMessageTask(data.reportId, data.message)
                        : null;
                    if (isLocalEcho) {
                        clearFailedMessageDraftForMessage(data.reportId, data.message);
                    }
                    const appended = appendIncomingMessageToReport(report, data.message);
                    if (appended || (isLocalEcho && hasMessagePayload)) {
                        pendingLocalMessage = true;
                        markLoadedReportAsRead(report);
                        cacheReportDetails(report, { allowUpdatedAtChange: true });
                        updateBadges();
                        renderTicketList();
                        renderChat(report, {
                            appendOnly: true,
                            liveIncoming: data.senderType !== 'self'
                        });
                        if (pendingTask) {
                            playOutgoingMessageEffect(pendingTask, data.message);
                        }
                    } else if (reportHasLoadedMessages(report) && hasMessagePayload) {
                        cacheReportDetails(report, { allowUpdatedAtChange: true });
                    } else {
                        requestReportDetails(data.reportId, { transition: true });
                    }
                } else if (reportHasLoadedMessages(report)) {
                    if (isLocalEcho) {
                        clearFailedMessageDraftForMessage(data.reportId, data.message);
                    }
                    const appended = appendIncomingMessageToReport(report, data.message);
                    if (appended) {
                        cacheReportDetails(report, { allowUpdatedAtChange: true });
                    } else if (data.message && typeof data.message === 'object') {
                        cacheReportDetails(report, { allowUpdatedAtChange: true });
                    }
                    if (!isLocalEcho) {
                        const role = isUserMode ? 'user' : 'admin';
                        report.options = report.options && typeof report.options === 'object' ? report.options : {};
                        report.options[`${role}_read`] = false;
                        report[`unread_${role}_count`] = Math.max(
                            1,
                            (Number(report[`unread_${role}_count`]) || 0) + 1
                        );
                    }

                    updateBadges();
                    renderTicketList();
                } else {
                    if (!isLocalEcho) {
                        const role = isUserMode ? 'user' : 'admin';
                        report.options = report.options && typeof report.options === 'object' ? report.options : {};
                        report.options[`${role}_read`] = false;
                        report[`unread_${role}_count`] = Math.max(
                            1,
                            (Number(report[`unread_${role}_count`]) || 0) + 1
                        );
                    }
                    updateBadges();
                    renderTicketList();
                }
            }
        }
    } else if (data.action === 'updateReports') {
        if (typeof window.nhRestoreInterface === 'function') {
            window.nhRestoreInterface();
        }

        if (data.mode) {
            isUserMode = (data.mode === 'user');
        } else if (Object.prototype.hasOwnProperty.call(data, 'isAdmin')) {
            isUserMode = data.isAdmin !== true;
        }
        if (Object.prototype.hasOwnProperty.call(data, 'isAdmin')) {
            hasAdminPermissions = data.isAdmin === true;
        }
        canManageGlobalSettings = resolveCanManageGlobalFromPayload(data);

        setScreenshotUploadAvailability(data.screenshotUploadsAvailable === true);
        applyDiscordWebhookFromSettings(data.settings || null);
        applyAdminGroupsFromSettings(data.settings || null);
        applyMenuAccessSettingsFromSettings(data.settings || null);
        setupMode(isUserMode);
        applyHudStatsSnapshot(data.hudStats);

        const hasIncomingExtended = data && Object.prototype.hasOwnProperty.call(data, 'extended');
        const shouldApplyExtendedState = !(extendedBrandingSyncPending && hasIncomingExtended);
        if (shouldApplyExtendedState) {
            applyExtendedState(resolveExtendedPayloadFromMessage(data), { preserveStaffMode: true });
        }
            syncViewContext(data.context);

        setStaffMode(resolveIncomingStaffMode(data), false, false);

        const previousActiveReport = activeReportId
            ? currentReports.find((item) => String(item.id) === String(activeReportId))
            : null;
        const preserveActiveLoadedMessages = !!(
            previousActiveReport
            && reportHasLoadedMessages(previousActiveReport)
        );

        const incomingReports = Array.isArray(data.reports) ? data.reports : [];
        const nextReports = incomingReports.map((report) => {
            const normalizedReport = mergeCachedReportDetails(normalizeReportPayload(report));
            if (
                preserveActiveLoadedMessages
                && String(normalizedReport.id) === String(activeReportId)
                && !reportHasLoadedMessages(normalizedReport)
            ) {
                normalizedReport.messages = previousActiveReport.messages;
                if (previousActiveReport.messagePagination !== undefined) {
                    normalizedReport.messagePagination = previousActiveReport.messagePagination;
                }
                if (previousActiveReport.coords !== undefined) normalizedReport.coords = previousActiveReport.coords;
                if (previousActiveReport.source !== undefined) normalizedReport.source = previousActiveReport.source;
                cacheReportDetails(normalizedReport);
            }
            return normalizedReport;
        });
        if (data.appendReports === true) {
            const byId = new Map(currentReports.map((report) => [String(report.id), report]));
            nextReports.forEach((report) => byId.set(String(report.id), report));
            currentReports = Array.from(byId.values());
        } else {
            currentReports = nextReports;
        }
        reportPagination = normalizeReportPagination(data.reportPagination, reportPagination);
        reportPageRequestPending = false;
        if (Array.isArray(data.staffChatMessages)) {
            currentStaffChatMessages = data.staffChatMessages;
            renderStaffChatMessages();
        } else if (isUserMode) {
            currentStaffChatMessages = [];
            renderStaffChatMessages();
        }
        pendingLocalMessage = false;
        if (data.myIdentifier) myIdentifier = data.myIdentifier;

        renderTicketList();
        updateBadges();
        updateHUD();
        if (activeReportId) {
            const report = currentReports.find((item) => String(item.id) === String(activeReportId));
            if (report) {
                updateAdminButtonsState(report);
                if (!reportHasLoadedMessages(report)) {
                    requestReportDetails(report.id, { transition: true });
                }
            } else {
                resetConversationSelection(activeReportId);
            }
        }

        if (isCreatingTicket) {
            isCreatingTicket = false;
            const newest = currentReports.reduce((prev, current) => (prev.id > current.id) ? prev : current, currentReports[0]);
            if (newest) {
                switchView('my-tickets');
                selectTicket(newest.id);
            }
        }
    } else if (data.action === 'reactionUpdated') {
        const safeReportId = Number(data.reportId) || 0;
        const safeMessageIndex = Number(data.messageIndex) || 0;
        if (safeReportId > 0 && safeMessageIndex > 0) {
            const changed = applyReactionUpdateToCurrentReports(
                safeReportId,
                safeMessageIndex,
                data.reactions
            );

            if (changed && Number(activeReportId) === safeReportId) {
                updateReactionDomForMessage(
                    safeReportId,
                    safeMessageIndex,
                    data.reactions
                );
            }
        }
    } else if (data.action === 'staffReactionUpdated') {
        if (applyReactionUpdateToStaffMessage(data.messageId, data.reactions)) {
            renderStaffChatMessages();
        }
    } else if (data.action === "updateTranslations") {
        if (data.currentLanguage) {
            currentLanguage = data.currentLanguage;
            applyTextDirection(currentLanguage);
        }
        if (data.translations) {
            currentTranslations = data.translations;
            ApplyTranslations();
            updateStaffModeButton();
        }
    } else if (data.action === 'init') {
        if (data.version) {
            const verEl = document.querySelector('.badge-version');
            if (verEl) verEl.innerText = 'v' + data.version;
        }

        if (data.currentLanguage) {
            currentLanguage = data.currentLanguage;
            applyTextDirection(currentLanguage);
            const langSelect = document.getElementById("language-select");
            if (langSelect) {
                langSelect.value = data.currentLanguage;
                if (typeof window.syncCustomDropdown === 'function') {
                    window.syncCustomDropdown('language-select');
                }
            }
        }
        if (data.translations) {
            currentTranslations = data.translations;
            ApplyTranslations();
            updateStaffModeButton();
        }

        if (data.hudSettings) {
            applyHudSettings(data.hudSettings);
        }
        applyHudStatsSnapshot(data.hudStats);
        applyAdminGroupsFromSettings(data.settings || null);
        applyMenuAccessSettingsFromSettings(data.settings || null);
        if (data.customRules) {
            try {
                customRules = (typeof data.customRules === 'string') ? JSON.parse(data.customRules) : data.customRules;
                renderGuidelines();
            } catch (e) {
                console.error("Failed to parse rules", e);
            }
        }

        isUserMode = data.isAdmin !== true;
        hasAdminPermissions = data.isAdmin === true;
        canManageGlobalSettings = resolveCanManageGlobalFromPayload(data);
        myIdentifier = data.myIdentifier;
        applyExtendedState(resolveExtendedPayloadFromMessage(data), { preserveStaffMode: true });
        syncViewContext(data.context);
        setStaffMode(resolveIncomingStaffMode(data), false, false);
        setupMode(isUserMode);

        if (data.reports) {
            currentReports = data.reports.map((report) => normalizeReportPayload(report));
            updateBadges();
            updateHUD();
        }
    } else if (data.action === 'notification') {
        showNotification(data.message, data.type || 'info');
    } else if (data.action === 'updateStaffMode') {
        if (typeof data.enabled === 'boolean') {
            setStaffMode(data.enabled, false, false);
        }
        syncViewContext(data.context);
    } else if (data.action === 'extendedUpdated') {
        clearExtendedBrandingSyncPending();
        applyExtendedState(resolveExtendedPayloadFromMessage(data), { preserveStaffMode: true });
        syncViewContext(data.context);
        setStaffMode(resolveIncomingStaffMode(data), false, false);
    } else if (data.action === 'extendedSaveResult') {
        clearExtendedBrandingSyncPending();
        if (data.success !== true) {
            window.__nreExtendedPendingBackground = null;
        }
        if (data.success !== true && typeof data.message === 'string' && data.message.trim() !== '') {
            const messageKey = data.message.trim();
            const message = messageKey.startsWith('extended_')
                ? tr(`reports.${messageKey}`, messageKey)
                : messageKey;
            showNotification(message, 'error');
        }
    } else if (data.action === 'updateStats') {
        if (data.stats) {
            applyHudStatsSnapshot(data.stats);
        }
        updateHUD();
    } else if (data.action === 'screenshotUploadAvailability') {
        setScreenshotUploadAvailability(data.enabled === true);
    }
});

function setupMode(isUser) {
    if (isUser) {
        navCreate.style.display = 'flex';
        navMyTickets.style.display = 'flex';
        navAllTickets.style.display = 'none';
        if (navStaffChat) navStaffChat.style.display = 'none';
        if (navExtended) navExtended.style.display = 'none';

        const navSettings = document.getElementById('nav-settings');
        if (navSettings) navSettings.style.display = 'none';

        const hud = document.getElementById('admin-hud');
        if (hud && !hasAdminPermissions) hud.style.display = 'none';

        if (languageSettingItem) languageSettingItem.style.display = 'none';
        if (settingsGlobalNote) settingsGlobalNote.style.display = 'none';

        const adminRulesSetting = document.getElementById('admin-rules-setting');
        if (adminRulesSetting) adminRulesSetting.style.display = 'none';

        if (adminWebhookSetting) adminWebhookSetting.style.display = 'none';
        if (adminGroupsSetting) adminGroupsSetting.style.display = 'none';

        if (headerSubtitle) {
            headerSubtitle.setAttribute('data-translate', 'common.subtitle_user');
            headerSubtitle.innerText = t('common.subtitle_user');
        }
    } else {
        navCreate.style.display = 'none';
        navMyTickets.style.display = 'none';
        navAllTickets.style.display = 'flex';
        if (navStaffChat) navStaffChat.style.display = hasAdminPermissions ? 'flex' : 'none';

        const navSettings = document.getElementById('nav-settings');
        if (navSettings) navSettings.style.display = hasAdminPermissions ? 'flex' : 'none';

        const hud = document.getElementById('admin-hud');
        if (hud) hud.style.display = 'none';

        if (languageSettingItem) languageSettingItem.style.display = canManageGlobalSettings ? 'flex' : 'none';
        if (settingsGlobalNote) settingsGlobalNote.style.display = canManageGlobalSettings ? 'block' : 'none';

        const adminRulesSetting = document.getElementById('admin-rules-setting');
        if (adminRulesSetting) adminRulesSetting.style.display = canManageGlobalSettings ? 'flex' : 'none';

        if (adminWebhookSetting) adminWebhookSetting.style.display = canManageGlobalSettings ? 'flex' : 'none';
        if (adminGroupsSetting) adminGroupsSetting.style.display = canManageGlobalSettings ? 'flex' : 'none';

        if (headerSubtitle) {
            headerSubtitle.setAttribute('data-translate', 'common.subtitle_management');
            headerSubtitle.innerText = t('common.subtitle_management');
        }
    }

    updateStaffModeButton();
    updateExtendedSettingsPanel();
    if (viewStaffChat && viewStaffChat.classList.contains('active') && (isUser || !hasAdminPermissions)) {
        switchView('all-tickets');
    }
    refreshViewState();
    refreshMenuAccessSettingsUI();
    setGifControl(isUser || canSendChat());

    updateCommandHint();
    updateHUD();

    ApplyTranslations();
}

document.querySelectorAll('.tab-btn').forEach(item => {
    item.addEventListener('click', () => {
        switchView(item.dataset.view);
    });
});

document.querySelectorAll('[data-admin-category]').forEach((item) => {
    item.addEventListener('click', () => {
        toggleAdminDrawer(item.dataset.adminCategory);
    });
});

document.querySelectorAll('[data-admin-drawer-close]').forEach((item) => {
    item.addEventListener('click', () => {
        toggleAdminDrawer(null);
    });
});

if (languageSelect) {
    languageSelect.addEventListener('change', (event) => {
        ChangeLanguage(event.currentTarget.value);
    });
}

if (navStaffMode) {
    navStaffMode.addEventListener('click', () => {
        if (!canShowStaffModeButton()) return;
        setStaffMode(!staffModeEnabled, true, true);
    });
}

document.querySelectorAll('#view-extended .sidebar-item').forEach((item) => {
    item.addEventListener('click', () => {
        if (!viewExtended || !viewExtended.classList.contains('active')) return;

        document.querySelectorAll('#view-extended .sidebar-item').forEach((el) => el.classList.remove('active'));
        item.classList.add('active');

        const section = item.getAttribute('data-section');
        const sectionId = section ? `section-${section}` : null;

        document.querySelectorAll('#view-extended .content-section').forEach((el) => el.classList.remove('active'));
        if (sectionId) {
            const target = document.getElementById(sectionId);
            if (target) target.classList.add('active');
        }
    });
});

function syncExtendedShellTheme(viewName) {
    if (!app) return;

    const state = normalizeExtendedState(extendedState);
    const isExtendedAvailable = state.available === true && state.canCustomize === true;
    const shouldUseExtendedShellTheme = viewName === 'extended'
        && canManageGlobalSettings
        && !isUserMode
        && navExtended
        && navExtended.style.display !== 'none'
        && !isExtendedAvailable;

    app.classList.toggle('ext-shell', shouldUseExtendedShellTheme);
}

function switchView(viewName) {
    if (viewStaffChat && viewStaffChat.classList.contains('active') && viewName !== 'staff-chat') {
        saveStaffChatScroll();
    }

    syncExtendedShellTheme(viewName);
    syncExtendedUpgradeNavStatus(viewName);

    if (isUserMode) {
        lastUserView = viewName;
    }

    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

    viewCreate.classList.remove('active');
    viewList.classList.remove('active');
    if (viewStaffChat) viewStaffChat.classList.remove('active');

    const viewSettings = document.getElementById('view-settings');
    if (viewSettings) viewSettings.classList.remove('active');
    if (viewExtended) viewExtended.classList.remove('active');

    if (viewName === 'create') {
        moveStaffChatComposer(false);
        navCreate.classList.add('active');
        viewCreate.classList.add('active');
        document.getElementById('create-form-card').style.display = 'flex';
    } else if (viewName === 'my-tickets') {
        moveStaffChatComposer(false);
        navMyTickets.classList.add('active');
        viewList.classList.add('active');
        renderTicketList();
    } else if (viewName === 'all-tickets') {
        moveStaffChatComposer(false);
        navAllTickets.classList.add('active');
        viewList.classList.add('active');
        renderTicketList();
    } else if (viewName === 'staff-chat') {
        if (!hasAdminPermissions || isUserMode || !navStaffChat || navStaffChat.style.display === 'none') return;
        navStaffChat.classList.add('active');
        if (viewStaffChat) viewStaffChat.classList.add('active');
        moveStaffChatComposer(true);
        renderStaffChatMessages();
    } else if (viewName === 'settings') {
        if (!hasAdminPermissions || isUserMode) return;
        moveStaffChatComposer(false);
        const navSettings = document.getElementById('nav-settings');
        if (navSettings) navSettings.classList.add('active');

        const viewSettings = document.getElementById('view-settings');
        if (viewSettings) viewSettings.classList.add('active');
    } else if (viewName === 'extended') {
        if (!navExtended || navExtended.style.display === 'none') return;
        if (!canManageGlobalSettings || isUserMode) return;

        moveStaffChatComposer(false);
        navExtended.classList.add('active');
        if (viewExtended) viewExtended.classList.add('active');
    }
}

function ChangeLanguage(lang) {
    if (!canManageGlobalSettings || isUserMode) {
        return;
    }
    currentLanguage = lang;
    applyTextDirection(currentLanguage);
    $.post(`https://${GetParentResourceName()}/changeLanguage`, JSON.stringify({ language: lang }));
}

function ApplyTranslations() {
    $('[data-translate]').each(function () {
        const key = $(this).data('translate');
        const translation = t(key);

        if (translation && translation !== key) {
            if ($(this).children().length > 0) {
                const children = $(this).children().detach();
                $(this).text(translation);
                $(this).append(" ");
                $(this).prepend(children);
            } else {
                $(this).text(translation);
            }
        }
    });

    $('[data-translate-placeholder]').each(function () {
        const key = $(this).data('translate-placeholder');
        const translation = t(key);
        if (translation && translation !== key) {
            $(this).attr('placeholder', translation);
        }
    });

    $('[data-translate-title]').each(function () {
        const key = $(this).data('translate-title');
        const translation = t(key);
        if (translation && translation !== key) {
            $(this).attr('title', translation);
        }
    });

    setDiscordWebhookVisible(discordWebhookVisible);

    if (typeof window.syncCustomDropdown === 'function') {
        window.syncCustomDropdown('language-select');
        window.syncCustomDropdown('select-hud-theme');
        window.syncCustomDropdown('extended-reaction-style');
    }
}

let isClosing = false;
let isCreatingTicket = false;
let isInputCaptureActive = false;

function isKeyboardCaptureElement(element) {
    if (!element || typeof element.matches !== 'function') return false;
    if (element.disabled === true || element.readOnly === true) return false;

    return element.matches('input, textarea, [contenteditable="true"]');
}

function syncInputCaptureState(active) {
    if (isInputCaptureActive === active) return;
    isInputCaptureActive = active === true;

    fetch(`https://${GetParentResourceName()}/setInputCapture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify({
            active: isInputCaptureActive === true
        })
    });
}

document.addEventListener('focusin', (event) => {
    if (isKeyboardCaptureElement(event.target)) {
        syncInputCaptureState(true);
    }
});

document.addEventListener('focusout', (event) => {
    if (!isKeyboardCaptureElement(event.target)) return;

    setTimeout(() => {
        syncInputCaptureState(isKeyboardCaptureElement(document.activeElement));
    }, 0);
});

const discordLink = document.querySelector('.discord-link');
if (discordLink) {
    discordLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.invokeNative('openUrl', 'https://discord.gg/DPQarEF65Y');
    });
}

if (btnToggleWebhookVisibility) {
    btnToggleWebhookVisibility.addEventListener('click', () => {
        setDiscordWebhookVisible(!discordWebhookVisible);
    });
}

if (discordWebhookInput) {
    discordWebhookInput.addEventListener('input', () => {
        scheduleDiscordWebhookAutoSave();
    });

    discordWebhookInput.addEventListener('blur', () => {
        if (discordWebhookAutoSaveTimer) {
            clearTimeout(discordWebhookAutoSaveTimer);
            discordWebhookAutoSaveTimer = null;
        }
        if (adminGroupsAutoSaveTimer) {
            clearTimeout(adminGroupsAutoSaveTimer);
            adminGroupsAutoSaveTimer = null;
        }
        persistDiscordWebhook({ showInvalidError: true });
    });

    discordWebhookInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            if (discordWebhookAutoSaveTimer) {
                clearTimeout(discordWebhookAutoSaveTimer);
                discordWebhookAutoSaveTimer = null;
            }
            persistDiscordWebhook({ showInvalidError: true });
        }
    });
}

if (adminGroupsInput) {
    adminGroupsInput.addEventListener('input', () => {
        scheduleAdminGroupsAutoSave();
    });

    adminGroupsInput.addEventListener('blur', () => {
        if (adminGroupsAutoSaveTimer) {
            clearTimeout(adminGroupsAutoSaveTimer);
            adminGroupsAutoSaveTimer = null;
        }
        persistAdminGroups({ showInvalidError: true });
    });

    adminGroupsInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            if (adminGroupsAutoSaveTimer) {
                clearTimeout(adminGroupsAutoSaveTimer);
                adminGroupsAutoSaveTimer = null;
            }
            persistAdminGroups({ showInvalidError: true });
        }
    });
}

if (toggleMenuKeybindsEnabled) {
    toggleMenuKeybindsEnabled.addEventListener('change', async () => {
        currentMenuAccessSettings.keybindsEnabled = toggleMenuKeybindsEnabled.checked === true;
        refreshMenuAccessSettingsUI();
        updateCommandHint();
        await persistMenuAccessSettings();
    });
}

if (toggleMenuKeybindsAllowCommands) {
    toggleMenuKeybindsAllowCommands.addEventListener('change', async () => {
        currentMenuAccessSettings.allowCommandsWithKeys = toggleMenuKeybindsAllowCommands.checked === true;
        refreshMenuAccessSettingsUI();
        updateCommandHint();
        await persistMenuAccessSettings();
    });
}

setDiscordWebhookVisible(false);


function requestCloseUI() {
    if (isClosing) return;
    isClosing = true;
    syncInputCaptureState(false);

    queueExtendedBrandingAutoSave({ immediate: true, force: false });
    $.post(`https://${GetParentResourceName()}/close`, JSON.stringify({
        staffMode: staffModeEnabled === true
    }));
    closeUI();

    setTimeout(() => { isClosing = false; }, 1000);
}

function closeUI() {
    saveStaffChatScroll();
    saveChatScroll();
    window.NextReportVoice?.destroy();
    try {
        if (window.ReportModalManager && typeof window.ReportModalManager.close === 'function') {
            window.ReportModalManager.close();
        }
        if (typeof window.nhRestoreInterface === 'function') {
            window.nhRestoreInterface();
        }
        const background = document.getElementById('nui-background');
        if (background) background.style.display = 'none';
        app.classList.remove('visible');
        app.style.visibility = '';
        isUIOpen = false;
        pendingReportLoadRequestId = null;
        pendingReportLoadReportId = null;
        pendingLocalMessage = false;
        reportDetailsCache.clear();
        clearFailedMessageDrafts();
        if (chatMessages) {
            chatMessages.innerHTML = '';
        }
        openReactionPickerMessageKey = null;
        pendingReactionToggles.clear();
        clearExtendedBrandingSyncPending();
        if (discordWebhookAutoSaveTimer) {
            clearTimeout(discordWebhookAutoSaveTimer);
            discordWebhookAutoSaveTimer = null;
        }


        const canvas = document.getElementById('screenshot-canvas');
        if (canvas) {
            canvas.style.display = 'none';
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
        }
        disposeScreenshotCapture();

        const statusBar = document.getElementById('chat-status-bar');
        if (statusBar) statusBar.classList.remove('visible');

    } catch (e) {
        const background = document.getElementById('nui-background');
        if (background) background.style.display = 'none';
        app.classList.remove('visible');
        app.style.visibility = '';
        const canvas = document.getElementById('screenshot-canvas');
        if (canvas) canvas.style.display = 'none';
    }
}

function showNotification(msg, type = 'info') {
    const message = String(msg == null ? '' : msg).trim();
    if (!message) return;

    const normalizedType = ['success', 'error', 'info', 'warning'].includes(type) ? type : 'info';
    void fetch(`https://${GetParentResourceName()}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify({ message, type: normalizedType })
    }).catch(() => {});
}

function showModal(title, message) {
    const modal = document.getElementById('custom-modal');
    const titleEl = document.getElementById('modal-title');
    const msgEl = document.getElementById('modal-msg');

    if (modal && titleEl && msgEl) {
        titleEl.innerText = title;
        msgEl.innerHTML = escapeHtmlText(String(message == null ? '' : message)).replace(/\n/g, '<br>');
        modal.classList.add('visible');
    }
}


function closeModal() {
    const modal = document.getElementById('custom-modal');
    if (modal) {
        modal.classList.remove('visible');
    }
}

const closeX = document.getElementById('modal-close-x');
if (closeX) closeX.onclick = closeModal;

const actionBtn = document.getElementById('modal-btn-action');
if (actionBtn) actionBtn.onclick = closeModal;

let draftData = {
    subject: '',
    message: '',
    attachment: null,
    lastUpdate: 0
};

const createAttachmentPreview = document.getElementById('create-attachment-preview');
const createAttachmentName = document.getElementById('create-attachment-name');
const createAttachmentRemove = document.getElementById('create-attachment-remove');

function updateCreateAttachmentPreview() {
    if (!createAttachmentPreview || !createAttachmentName) return;

    const attachment = isCaptureAttachment(draftData.attachment)
        ? draftData.attachment
        : null;

    if (!attachment) {
        createAttachmentPreview.hidden = true;
        createAttachmentName.textContent = '';
        return;
    }

    createAttachmentName.textContent = attachment.name || 'screenshot.jpg';
    createAttachmentPreview.hidden = false;
}

if (createAttachmentRemove) {
    createAttachmentRemove.addEventListener('click', () => {
        draftData.attachment = null;
        draftData.lastUpdate = Date.now();
        updateCreateAttachmentPreview();
    });
}

function saveDraft() {
    draftData.subject = document.getElementById('create-subject').value;
    draftData.message = document.getElementById('create-message').value;
    draftData.lastUpdate = Date.now();
}

function clearDraft() {
    draftData = {
        subject: '',
        message: '',
        attachment: null,
        lastUpdate: 0
    };
    document.getElementById('create-subject').value = '';
    document.getElementById('create-message').value = '';
    updateCreateAttachmentPreview();
}

function checkDraftExpiration() {
    const now = Date.now();
    if (draftData.lastUpdate > 0 && (now - draftData.lastUpdate > 300000)) {
        clearDraft();
    } else {
        document.getElementById('create-subject').value = draftData.subject;
        document.getElementById('create-message').value = draftData.message;
    }
}

document.getElementById('create-subject').addEventListener('input', saveDraft);
document.getElementById('create-message').addEventListener('input', saveDraft);

function clearCreateFieldValidation(event) {
    const field = event.currentTarget.closest('.form-input') || event.currentTarget;
    field.classList.remove('val-err');
}

document.getElementById('create-subject').addEventListener('input', clearCreateFieldValidation);
document.getElementById('create-message').addEventListener('input', clearCreateFieldValidation);

const defaultRules = [
    { title: "CHECK FIRST", desc: "Ensure your issue hasn't been answered in the FAQ or Discord." },
    { title: "PROOF REQUIRED", desc: "For player reports, you must provide video/image evidence." },
    { title: "WAIT TIME", desc: "Staff members are volunteers. Please be patient after submitting." },
    { title: "BE RESPECTFUL", desc: "Abusive language or spam will result in a ban from the support system." },
    { title: "PROVIDE DETAILS", desc: "Include relevant IDs, timestamps, and locations for faster help." }
];

const defaultCustomConfig = {
    rulesTitle: "GUIDELINES",
    rulesDesc: "Please follow these steps before submitting a ticket.",
    rules: defaultRules,
    commands: [
        { code: "/report" },
        { code: "/help" }
    ]
};

function isDefaultText(value, fallback) {
    if (typeof value !== 'string' || typeof fallback !== 'string' || !value || !fallback) return false;
    return value.trim().toLowerCase() === fallback.trim().toLowerCase();
}

function renderGuidelines() {
    const container = document.getElementById('guidelines-container');
    const titleEl = document.getElementById('guidelines-title-text');
    const descEl = document.getElementById('guidelines-desc-text');
    const commandsContainer = document.getElementById('commands-list-container');

    if (!container) return;

    container.innerHTML = '';
    if (commandsContainer) commandsContainer.innerHTML = '';

    let config = defaultCustomConfig;
    if (customRules) {
        if (Array.isArray(customRules)) {
            config = { ...defaultCustomConfig, rules: customRules };
        } else {
            config = { ...defaultCustomConfig, ...customRules };
        }
    }

    if (titleEl) {
        if (isDefaultText(config.rulesTitle, defaultCustomConfig.rulesTitle)) {
            titleEl.setAttribute('data-translate', 'report.guidelines_title');
            titleEl.innerText = t('report.guidelines_title');
        } else {
            titleEl.innerText = config.rulesTitle;
            titleEl.removeAttribute('data-translate');
        }
    }
    if (descEl) {
        if (isDefaultText(config.rulesDesc, defaultCustomConfig.rulesDesc)) {
            descEl.setAttribute('data-translate', 'report.guidelines_desc');
            descEl.innerText = t('report.guidelines_desc');
        } else {
            descEl.innerText = config.rulesDesc;
            descEl.removeAttribute('data-translate');
        }
    }

    const rulesToRender = Array.isArray(config.rules) && config.rules.length > 0
        ? config.rules
        : defaultRules;

    rulesToRender.forEach((rule, index) => {
        const safeRule = rule && typeof rule === 'object' ? rule : {};
        let titleText = typeof safeRule.title === 'string' ? safeRule.title : '';
        let descText = typeof safeRule.desc === 'string' ? safeRule.desc : '';

        const isLegacyDefault = (titleText === "No Spam" || titleText === "Be Respectful" || titleText === "Provide Info");
        const defaultRuleIndex = defaultRules.findIndex(r => isDefaultText(r.title, titleText) && isDefaultText(r.desc, descText));

        let translateKeyTitle = '';
        let translateKeyDesc = '';

        if (defaultRuleIndex !== -1) {
            translateKeyTitle = `report.guide_${defaultRuleIndex + 1}_title`;
            translateKeyDesc = `report.guide_${defaultRuleIndex + 1}_desc`;
            titleText = t(translateKeyTitle);
            descText = t(translateKeyDesc);
        } else if (isLegacyDefault) {
            const legacyIndex = (rule.title === "No Spam") ? 0 : (rule.title === "Be Respectful" ? 3 : 4);
            translateKeyTitle = `report.guide_${legacyIndex + 1}_title`;
            translateKeyDesc = `report.guide_${legacyIndex + 1}_desc`;
            titleText = t(translateKeyTitle);
            descText = t(translateKeyDesc);
        }

        let finalTitle = translateKeyTitle ? titleText : escapeHtmlText(titleText);
        let finalDesc = translateKeyDesc ? descText : escapeHtmlText(descText);

        let html = `
            <div class="guideline-box">
                <div class="guide-head">
                    <div class="guide-bullet"></div>
                    <span class="break-word" ${translateKeyTitle ? 'data-translate="' + translateKeyTitle + '"' : ''}>${finalTitle}</span>
                </div>
                <div class="guideline-text break-word" ${translateKeyDesc ? 'data-translate="' + translateKeyDesc + '"' : ''}>${finalDesc}</div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });

    if (commandsContainer && Array.isArray(config.commands)) {
        commandsContainer.innerHTML = '';
        config.commands.forEach(cmd => {
            const code = cmd && typeof cmd.code === 'string' ? cmd.code : '';
            let safeCode = escapeHtmlText(code);
            let html = `
             <div class="command-chip">
                ${safeCode}
             </div>`;
            commandsContainer.insertAdjacentHTML('beforeend', html);
        });
    }

    if (currentTranslations) ApplyTranslations();
}

const btnEditRules = document.getElementById('btn-edit-rules');
if (btnEditRules) {
    btnEditRules.addEventListener('click', () => {
        toggleRulesEditor();
    });
}

const btnResetRules = document.getElementById('btn-reset-rules');
if (btnResetRules) {
    btnResetRules.addEventListener('click', () => {
        if (confirm(t('common.confirm_reset') || 'Reset to default rules?')) {
            resetRules();
        }
    });
}

const btnSaveRules = document.getElementById('btn-save-rules');
if (btnSaveRules) {
    btnSaveRules.addEventListener('click', () => {
        saveRules();
    });
}

function toggleRulesEditor() {
    const editor = document.getElementById('rules-editor-inline');
    const btn = document.getElementById('btn-edit-rules');

    if (!editor) return;

    if (editor.style.display === 'none' || editor.style.display === '') {
        openRulesEditor();
        if (btn) btn.innerText = t('reports.btn_close_editor');
    } else {
        closeRulesEditor();
        if (btn) btn.innerText = t('reports.btn_edit_rules');
    }
}

function openRulesEditor() {
    const editor = document.getElementById('rules-editor-inline');
    if (editor) {
        editor.style.display = 'flex';

        let config = defaultCustomConfig;
        if (customRules) {
            if (Array.isArray(customRules)) {
                config = { ...defaultCustomConfig, rules: customRules };
            } else {
                config = { ...defaultCustomConfig, ...customRules };
            }
        }

        const titleInput = document.getElementById('edit-rules-title');
        const descInput = document.getElementById('edit-rules-desc');
        if (titleInput) {
            titleInput.value = isDefaultText(config.rulesTitle, defaultCustomConfig.rulesTitle) ? t('report.guidelines_title') : config.rulesTitle;
        }
        if (descInput) {
            descInput.value = isDefaultText(config.rulesDesc, defaultCustomConfig.rulesDesc) ? t('report.guidelines_desc') : config.rulesDesc;
        }

        renderRulesEditorList(config.rules);
        renderCommandsEditorList(config.commands);

        if (currentTranslations) ApplyTranslations();
    }
}

function closeRulesEditor() {
    const editor = document.getElementById('rules-editor-inline');
    if (editor) editor.style.display = 'none';

    const btn = document.getElementById('btn-edit-rules');
    if (btn) btn.innerText = t('reports.btn_edit_rules');
}

function renderCommandsEditorList(commands) {
    const list = document.getElementById('edit-commands-list');
    if (!list) return;
    list.innerHTML = '';

    const commandList = Array.isArray(commands) ? commands : [];

    commandList.forEach((cmd, index) => {
        const item = document.createElement('div');
        item.className = 'rule-item-edit cmd-edit-item';

        item.innerHTML = `
            <input type="text" class="form-input cmd-code cmd-edit-input" value="${escapeHtmlText(cmd && typeof cmd.code === 'string' ? cmd.code : '')}" placeholder="/command" maxlength="20">
            <button class="action-btn danger btn-delete-cmd cmd-edit-del" data-index="${index}"><i class="ph ph-trash"></i></button>
        `;
        list.appendChild(item);
    });

    list.querySelectorAll('.btn-delete-cmd').forEach(btn => {
        btn.onclick = function () {
            const idx = parseInt(this.getAttribute('data-index'));
            commandList.splice(idx, 1);
            renderCommandsEditorList(commandList);
        };
    });
}

function renderRulesEditorList(rules) {
    const list = document.getElementById('rules-list-container');
    if (!list) return;

    list.innerHTML = '';


    let rulesToRender = Array.isArray(rules) ? [...rules] : [];
    if (rulesToRender.length < 5) {
        for (let i = rulesToRender.length; i < 5; i++) {
            rulesToRender.push(defaultRules[i]);
        }
    }
    if (rulesToRender.length > 5) rulesToRender = rulesToRender.slice(0, 5);

    rulesToRender.forEach((rule, index) => {
        const safeRule = rule && typeof rule === 'object' ? rule : {};
        let titleVal = typeof safeRule.title === 'string' ? safeRule.title : '';
        let descVal = typeof safeRule.desc === 'string' ? safeRule.desc : '';

        const defaultRuleIndex = defaultRules.findIndex(r => isDefaultText(r.title, titleVal) && isDefaultText(r.desc, descVal));
        if (defaultRuleIndex !== -1) {
            titleVal = t(`report.guide_${defaultRuleIndex + 1}_title`);
            descVal = t(`report.guide_${defaultRuleIndex + 1}_desc`);
        }

        const item = document.createElement('div');
        item.className = 'rule-item-edit rules-item';

        item.innerHTML = `
            <div class="rules-item-head">
                <span class="rules-item-num">RULE #${index + 1}</span>
            </div>
            <input type="text" class="form-input rule-title" value="${escapeHtmlText(titleVal)}" placeholder="Rule Title" maxlength="30">
            <textarea class="form-input rule-desc" rows="2" placeholder="Rule Description" maxlength="120">${escapeHtmlText(descVal)}</textarea>
        `;
        list.appendChild(item);
    });
}

const btnAddCmd = document.getElementById('btn-add-command');
if (btnAddCmd) {
    btnAddCmd.addEventListener('click', () => {
        let currentCommands = [];
        document.querySelectorAll('#edit-commands-list .cmd-code').forEach(input => {
            currentCommands.push({ code: input.value });
        });

        currentCommands.push({ code: "" });
        renderCommandsEditorList(currentCommands);
    });
}

function saveRules() {
    if (!canManageGlobalSettings || isUserMode) return;

    const rulesContainer = document.getElementById('rules-list-container');
    const commandsContainer = document.getElementById('edit-commands-list');

    if (!rulesContainer || !commandsContainer) return;

    const newRules = [];
    rulesContainer.querySelectorAll('.rule-item-edit').forEach(item => {
        const title = item.querySelector('.rule-title').value;
        const desc = item.querySelector('.rule-desc').value;
        newRules.push({ title: title.trim(), desc: desc.trim() });
    });

    const newCommands = [];
    commandsContainer.querySelectorAll('.cmd-code').forEach(input => {
        if (input.value.trim() !== '') {
            newCommands.push({ code: input.value.trim() });
        }
    });

    const newTitle = document.getElementById('edit-rules-title').value;
    const newDesc = document.getElementById('edit-rules-desc').value;

    const newConfig = {
        rulesTitle: newTitle,
        rulesDesc: newDesc,
        rules: newRules,
        commands: newCommands
    };

    customRules = newConfig;

    fetch(`https://${GetParentResourceName()}/saveRules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customRules)
    });

    renderGuidelines();
    closeRulesEditor();

    showNotification(t('reports.rules_saved'), 'success');
}

function resetRules() {
    if (!canManageGlobalSettings || isUserMode) return;

    customRules = null;
    renderGuidelines();

    const editor = document.getElementById('rules-editor-inline');
    if (editor && editor.style.display === 'flex') {
        openRulesEditor();
    }

    fetch(`https://${GetParentResourceName()}/saveRules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(null)
    });

    showNotification(t('reports.rules_reset') || "Reset to default.", 'success');
}

function collectExtendedBrandingPayload() {
    const state = normalizeExtendedState(extendedState);
    const userMenuTitle = extendedUserTitleInput
        ? sanitizeExtendedTitle(extendedUserTitleInput.value, '')
        : state.userMenuTitle;
    const adminMenuTitle = extendedAdminTitleInput
        ? sanitizeExtendedTitle(extendedAdminTitleInput.value, '')
        : state.adminMenuTitle;

    if (extendedUserTitleInput) {
        blankExtendedTitles.user = userMenuTitle === '';
    }
    if (extendedAdminTitleInput) {
        blankExtendedTitles.admin = adminMenuTitle === '';
    }

    const normalizedCommands = normalizeExtendedCommands(
        extendedUserCommandInput ? extendedUserCommandInput.value : state.userCommand,
        extendedAdminCommandInput ? extendedAdminCommandInput.value : state.adminCommand,
        state.userCommand,
        state.adminCommand,
        state.commandMaxLength
    );
    const payload = {
        userMenuTitle: userMenuTitle,
        adminMenuTitle: adminMenuTitle,
        staffModeAvailable: extendedStaffModeAvailableInput
            ? extendedStaffModeAvailableInput.checked === true
            : state.staffModeAvailable === true,
        reactionsAvailable: extendedReactionsAvailableInput
            ? extendedReactionsAvailableInput.checked === true
            : state.reactionsAvailable === true,
        reactionStyle: extendedReactionStyleInput
            ? sanitizeReactionStyle(extendedReactionStyleInput.value, state.reactionStyle)
            : sanitizeReactionStyle(state.reactionStyle, REACTION_STYLE_ICON),
        backgroundStyle: normalizeBackgroundStyle(
            document.querySelector('input[name="extended-background-style"]:checked')?.value,
            state.backgroundStyle
        ),
        backgroundMonochrome: extendedBackgroundMonochromeInput
            ? extendedBackgroundMonochromeInput.checked === true
            : state.backgroundMonochrome === true,
        backgroundTransparency: extendedBackgroundTransparencyInput
            ? extendedBackgroundTransparencyInput.checked === true
            : state.backgroundTransparency === true,
        logoEnabled: extendedLogoEnabledInput ? extendedLogoEnabledInput.checked === true : state.logoEnabled === true,
        logoSource: readExtendedLogoSourceFromInputs(),
        userCommand: normalizedCommands.userCommand,
        adminCommand: normalizedCommands.adminCommand
    };

    if (!payload.logoEnabled) {
        payload.logoSource = state.logoSource;
    }

    return payload;
}

function buildExtendedPayloadFromState(statePayload) {
    const state = normalizeExtendedState(statePayload);
    return {
        userMenuTitle: sanitizeExtendedTitle(state.userMenuTitle, DEFAULT_EXTENDED_STATE.userMenuTitle),
        adminMenuTitle: sanitizeExtendedTitle(state.adminMenuTitle, DEFAULT_EXTENDED_STATE.adminMenuTitle),
        staffModeAvailable: state.staffModeAvailable === true,
        reactionsAvailable: state.reactionsAvailable === true,
        reactionStyle: sanitizeReactionStyle(state.reactionStyle, REACTION_STYLE_ICON),
        backgroundStyle: normalizeBackgroundStyle(state.backgroundStyle, 'aurora'),
        backgroundMonochrome: state.backgroundMonochrome === true,
        backgroundTransparency: state.backgroundTransparency === true,
        logoEnabled: state.logoEnabled === true,
        logoSource: sanitizeExtendedLogoSource(state.logoSource, DEFAULT_EXTENDED_STATE.logoSource),
        userCommand: sanitizeExtendedCommand(
            state.userCommand,
            DEFAULT_EXTENDED_STATE.userCommand,
            state.commandMaxLength,
            DEFAULT_EXTENDED_STATE.userCommand
        ),
        adminCommand: sanitizeExtendedCommand(
            state.adminCommand,
            DEFAULT_EXTENDED_STATE.adminCommand,
            state.commandMaxLength,
            DEFAULT_EXTENDED_STATE.adminCommand
        )
    };
}

function extendedBrandingPayloadEquals(a, b) {
    if (!a || !b) return false;
    return a.userMenuTitle === b.userMenuTitle
        && a.adminMenuTitle === b.adminMenuTitle
        && a.staffModeAvailable === b.staffModeAvailable
        && a.reactionsAvailable === b.reactionsAvailable
        && a.reactionStyle === b.reactionStyle
        && a.backgroundStyle === b.backgroundStyle
        && a.backgroundMonochrome === b.backgroundMonochrome
        && a.backgroundTransparency === b.backgroundTransparency
        && a.logoEnabled === b.logoEnabled
        && a.logoSource === b.logoSource
        && a.userCommand === b.userCommand
        && a.adminCommand === b.adminCommand;
}

function clearExtendedBrandingSyncPending() {
    extendedBrandingSyncPending = false;
    if (extendedBrandingSyncTimeout) {
        clearTimeout(extendedBrandingSyncTimeout);
        extendedBrandingSyncTimeout = null;
    }
}

function markExtendedBrandingSyncPending() {
    extendedBrandingSyncPending = true;
    if (extendedBrandingSyncTimeout) {
        clearTimeout(extendedBrandingSyncTimeout);
    }

    extendedBrandingSyncTimeout = setTimeout(() => {
        clearExtendedBrandingSyncPending();
    }, EXTENDED_BRANDING_SYNC_TIMEOUT);
}

function saveExtendedBranding(options = {}) {
    if (!canManageGlobalSettings || isUserMode) {
        extendedPendingSavePayload = null;
        return;
    }

    const opts = options && typeof options === 'object' ? options : {};
    const state = normalizeExtendedState(extendedState);
    const canEditResolved = state.canEdit === true;
    if (!state.available || !canEditResolved) {
        extendedPendingSavePayload = null;
        return;
    }

    const force = opts.force === true;
    const payload = extendedPendingSavePayload || collectExtendedBrandingPayload();
    const currentPayload = buildExtendedPayloadFromState(state);

    if (!force && extendedBrandingPayloadEquals(payload, currentPayload)) {
        extendedPendingSavePayload = null;
        return;
    }

    const elapsedSinceLastSave = Date.now() - extendedLastSaveSentAt;
    if (elapsedSinceLastSave < EXTENDED_MIN_SAVE_INTERVAL) {
        const retryDelay = Math.max(EXTENDED_MIN_SAVE_INTERVAL - elapsedSinceLastSave + 20, 40);
        if (extendedAutoSaveTimer) {
            clearTimeout(extendedAutoSaveTimer);
        }
        extendedAutoSaveTimer = setTimeout(() => {
            extendedAutoSaveTimer = null;
            saveExtendedBranding({ force: true });
        }, retryDelay);
        return;
    }

    if (extendedSaveInFlight) {
        extendedQueuedSavePayload = payload;
        return;
    }

    extendedSaveInFlight = true;
    extendedPendingSavePayload = null;
    extendedLastSaveSentAt = Date.now();
    markExtendedBrandingSyncPending();

    $.post(`https://${GetParentResourceName()}/saveExtendedBranding`, JSON.stringify(payload)).fail(() => {
        clearExtendedBrandingSyncPending();
        showNotification(tr('reports.extended_save_failed', 'Unable to save extended settings right now.'), 'error');
    }).always(() => {
        extendedSaveInFlight = false;

        if (!extendedQueuedSavePayload) {
            return;
        }

        const queuedPayload = extendedQueuedSavePayload;
        extendedQueuedSavePayload = null;

        const latestState = normalizeExtendedState(extendedState);
        const latestCurrentPayload = buildExtendedPayloadFromState(latestState);
        if (extendedBrandingPayloadEquals(queuedPayload, latestCurrentPayload)) {
            return;
        }

        extendedPendingSavePayload = queuedPayload;
        saveExtendedBranding({ force: true });
    });
}

function queueExtendedBrandingAutoSave(options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    const immediate = opts.immediate === true;
    const force = opts.force === true;

    extendedPendingSavePayload = collectExtendedBrandingPayload();

    if (extendedAutoSaveTimer) {
        clearTimeout(extendedAutoSaveTimer);
    }

    extendedAutoSaveTimer = setTimeout(() => {
        extendedAutoSaveTimer = null;
        saveExtendedBranding({ force });
    }, immediate ? 0 : EXTENDED_AUTO_SAVE_DELAY);
}

function bindExtendedTextAutoSave(input) {
    if (!input) return;

    input.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });

    input.addEventListener('input', () => {
        queueExtendedBrandingAutoSave();
    });

    input.addEventListener('blur', () => {
        queueExtendedBrandingAutoSave({ immediate: true });
    });
}

if (extendedLogoEnabledInput) {
    extendedLogoEnabledInput.addEventListener('change', () => {
        updateExtendedLogoSourceFieldState();
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

if (extendedStaffModeAvailableInput) {
    extendedStaffModeAvailableInput.addEventListener('change', () => {
        const staffModeFeatureAvailable = extendedStaffModeAvailableInput.checked === true;
        if (extendedState && typeof extendedState === 'object') {
            extendedState.staffModeAvailable = staffModeFeatureAvailable;
            if (!staffModeFeatureAvailable) {
                extendedState.staffModeEnabled = true;
            }
        }

        if (!staffModeFeatureAvailable) {
            setStaffMode(true, false, false);
        } else {
            updateStaffModeButton();
            updateHUD();
        }

        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

if (extendedReactionsAvailableInput) {
    extendedReactionsAvailableInput.addEventListener('change', () => {
        const reactionsFeatureAvailable = extendedReactionsAvailableInput.checked === true;

        if (extendedState && typeof extendedState === 'object') {
            extendedState.reactionsAvailable = reactionsFeatureAvailable;
            const style = sanitizeReactionStyle(extendedState.reactionStyle, REACTION_STYLE_ICON);
            extendedState.reactionEmojis = reactionsFeatureAvailable
                ? normalizeReactionValueList(extendedState.reactionEmojis, style, extendedState.reactionCatalog)
                : [];
        }

        closeReactionPicker();
        if (Number(activeReportId) > 0) {
            const activeReport = currentReports.find((report) => Number(report.id) === Number(activeReportId));
            if (activeReport) {
                renderChat(activeReport);
            }
        }

        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

if (extendedReactionStyleInput) {
    extendedReactionStyleInput.addEventListener('change', () => {
        const selectedStyle = sanitizeReactionStyle(extendedReactionStyleInput.value, REACTION_STYLE_ICON);
        extendedReactionStyleInput.value = selectedStyle;

        if (extendedState && typeof extendedState === 'object') {
            extendedState.reactionStyle = selectedStyle;
            extendedState.reactionEmojis = extendedState.reactionsAvailable === true
                ? normalizeReactionValueList(extendedState.reactionEmojis, selectedStyle, extendedState.reactionCatalog)
                : [];
        }
        convertCurrentReportsReactionsForStyle(selectedStyle);

        closeReactionPicker();
        if (Number(activeReportId) > 0) {
            const activeReport = currentReports.find((report) => Number(report.id) === Number(activeReportId));
            if (activeReport) {
                renderChat(activeReport);
            }
        }

        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

document.querySelectorAll('input[name="extended-background-style"]').forEach((input) => {
    input.addEventListener('change', () => {
        const style = normalizeBackgroundStyle(input.value, 'aurora');
        document.querySelectorAll('.ext-bg-card').forEach((card) => {
            card.classList.toggle('is-selected', card.dataset.backgroundStyle === style);
        });

        const currentState = normalizeExtendedState(extendedState);
        window.__nreExtendedPendingBackground = {
            backgroundStyle: style,
            backgroundMonochrome: currentState.backgroundMonochrome,
            backgroundTransparency: currentState.backgroundTransparency
        };
        if (extendedState && typeof extendedState === 'object') {
            extendedState.backgroundStyle = style;
        }
        applyReportBackground({
            ...currentState,
            backgroundStyle: style
        });
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
});

if (extendedBackgroundMonochromeInput) {
    extendedBackgroundMonochromeInput.addEventListener('change', () => {
        const currentState = normalizeExtendedState(extendedState);
        window.__nreExtendedPendingBackground = {
            backgroundStyle: currentState.backgroundStyle,
            backgroundMonochrome: extendedBackgroundMonochromeInput.checked === true,
            backgroundTransparency: currentState.backgroundTransparency
        };
        if (extendedState && typeof extendedState === 'object') {
            extendedState.backgroundMonochrome = extendedBackgroundMonochromeInput.checked === true;
        }
        applyReportBackground({
            ...currentState,
            backgroundMonochrome: extendedBackgroundMonochromeInput.checked === true
        });
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

if (extendedBackgroundTransparencyInput) {
    extendedBackgroundTransparencyInput.addEventListener('change', () => {
        const currentState = normalizeExtendedState(extendedState);
        window.__nreExtendedPendingBackground = {
            backgroundStyle: currentState.backgroundStyle,
            backgroundMonochrome: currentState.backgroundMonochrome,
            backgroundTransparency: extendedBackgroundTransparencyInput.checked === true
        };
        if (extendedState && typeof extendedState === 'object') {
            extendedState.backgroundTransparency = extendedBackgroundTransparencyInput.checked === true;
        }
        applyReportBackground({
            ...currentState,
            backgroundTransparency: extendedBackgroundTransparencyInput.checked === true
        });
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

if (extendedLogoUrlInput) {
    extendedLogoUrlInput.addEventListener('input', () => {
        updateExtendedLogoSourceFieldState();
    });
}

if (extendedLogoResetBtn) {
    extendedLogoResetBtn.addEventListener('click', () => {
        if (extendedLogoResetBtn.disabled) return;
        if (extendedLogoUrlInput) {
            extendedLogoUrlInput.value = '';
        }

        updateExtendedLogoSourceFieldState();
        queueExtendedBrandingAutoSave({ immediate: true, force: true });
    });
}

bindExtendedTextAutoSave(extendedUserTitleInput);
bindExtendedTextAutoSave(extendedAdminTitleInput);
bindExtendedTextAutoSave(extendedUserCommandInput);
bindExtendedTextAutoSave(extendedAdminCommandInput);
bindExtendedTextAutoSave(extendedLogoUrlInput);


document.getElementById('btn-take-screenshot').addEventListener('click', () => {
    captureGameScreen();
});

let screenshotRenderer, screenshotCamera, screenshotScene, screenshotTexture, screenshotRenderTarget;
let screenshotMaterial, screenshotGeometry, screenshotQuad;
let screenshotInitialized = false;
let screenshotCaptureBusy = false;
let screenshotAnimating = false;
let threeLibraryLoadPromise = null;
let screenshotThree = null;
const SCREENSHOT_CAPTURE_ATTEMPTS = 3;
const SCREENSHOT_CAPTURE_INITIAL_FRAME_WAIT = 2;

function ensureThreeLibraryLoaded() {
    if (screenshotThree && typeof screenshotThree.CfxTexture === 'function') {
        debugLog('capture three ready', {
            cfxTexture: true
        });
        return Promise.resolve(true);
    }

    if (typeof THREE !== 'undefined' && THREE && typeof THREE.CfxTexture === 'function') {
        screenshotThree = THREE;
        debugLog('capture three ready', {
            cfxTexture: true
        });
        return Promise.resolve(true);
    }

    if (threeLibraryLoadPromise) {
        return threeLibraryLoadPromise;
    }

    threeLibraryLoadPromise = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'libs/three.min.js';
        script.async = true;
        script.dataset.nextReportThree = 'true';
        script.onload = () => {
            const loaded = typeof window.THREE !== 'undefined'
                && !!window.THREE
                && typeof window.THREE.CfxTexture === 'function';
            if (loaded) {
                screenshotThree = window.THREE;
            }
            debugLog('capture three loaded', {
                loaded,
                cfxTexture: loaded
            });
            resolve(loaded);
        };
        script.onerror = () => {
            script.remove();
            debugLog('capture three load failed', { src: script.src });
            resolve(false);
        };
        document.head.appendChild(script);
    }).finally(() => {
        threeLibraryLoadPromise = null;
    });

    return threeLibraryLoadPromise;
}

function disposeScreenshotCapture() {
    if (screenshotRenderTarget && typeof screenshotRenderTarget.dispose === 'function') {
        screenshotRenderTarget.dispose();
    }

    if (screenshotMaterial && typeof screenshotMaterial.dispose === 'function') {
        screenshotMaterial.dispose();
    }

    if (screenshotGeometry && typeof screenshotGeometry.dispose === 'function') {
        screenshotGeometry.dispose();
    }

    if (screenshotTexture && typeof screenshotTexture.dispose === 'function') {
        screenshotTexture.dispose();
    }

    if (screenshotScene && screenshotQuad && typeof screenshotScene.remove === 'function') {
        screenshotScene.remove(screenshotQuad);
    }

    if (screenshotRenderer) {
        screenshotRenderer.dispose();
    }

    screenshotRenderer = null;
    screenshotCamera = null;
    screenshotScene = null;
    screenshotTexture = null;
    screenshotRenderTarget = null;
    screenshotMaterial = null;
    screenshotGeometry = null;
    screenshotQuad = null;
    screenshotInitialized = false;
}


function initScreenshotCapture() {
    if (screenshotInitialized) return true;
    if (!screenshotThree) {
        debugLog('capture init unavailable', { reason: 'three_missing' });
        return false;
    }
    if (typeof screenshotThree.CfxTexture !== 'function') {
        debugLog('capture init unavailable', { reason: 'cfx_texture_missing' });
        return false;
    }

    try {
        const canvas = document.getElementById('screenshot-canvas');
        const { width, height } = getScreenshotCaptureSize();

        debugLog('capture init start', {
            canvas: !!canvas,
            width,
            height
        });

        screenshotRenderer = new screenshotThree.WebGLRenderer({
            canvas: canvas,
            preserveDrawingBuffer: true,
            alpha: true,
            antialias: false,
            powerPreference: 'high-performance'
        });
        screenshotRenderer.setPixelRatio(1);
        screenshotRenderer.setSize(width, height, false);
        screenshotRenderer.autoClear = false;

        screenshotCamera = new screenshotThree.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        screenshotScene = new screenshotThree.Scene();

        screenshotTexture = new screenshotThree.CfxTexture();
        screenshotTexture.needsUpdate = true;

        screenshotMaterial = new screenshotThree.ShaderMaterial({
            uniforms: { tDiffuse: { value: screenshotTexture } },
            vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}',
            fragmentShader: 'varying vec2 vUv;uniform sampler2D tDiffuse;void main(){gl_FragColor=texture2D(tDiffuse,vUv);}',
            depthWrite: false
        });

        screenshotGeometry = screenshotThree.PlaneBufferGeometry
            ? new screenshotThree.PlaneBufferGeometry(2, 2)
            : new screenshotThree.PlaneGeometry(2, 2);
        screenshotQuad = new screenshotThree.Mesh(screenshotGeometry, screenshotMaterial);
        screenshotScene.add(screenshotQuad);

        screenshotRenderTarget = new screenshotThree.WebGLRenderTarget(width, height, {
            minFilter: screenshotThree.LinearFilter,
            magFilter: screenshotThree.LinearFilter,
            format: screenshotThree.RGBAFormat,
            type: screenshotThree.UnsignedByteType
        });

        screenshotInitialized = true;
        debugLog('capture init ready', { width, height });
        return true;
    } catch (e) {
        debugLog('capture init failed', {
            message: e && e.message ? e.message : 'unknown'
        });
        disposeScreenshotCapture();
        return false;
    }
}

function getScreenshotCaptureSize() {
    const sourceWidth = Math.max(1, window.innerWidth || 1);
    const sourceHeight = Math.max(1, window.innerHeight || 1);
    const scale = Math.min(
        1,
        SCREENSHOT_MAX_WIDTH / sourceWidth,
        SCREENSHOT_MAX_HEIGHT / sourceHeight
    );

    return {
        width: Math.max(1, Math.round(sourceWidth * scale)),
        height: Math.max(1, Math.round(sourceHeight * scale))
    };
}

function ensureScreenshotCaptureSize() {
    if (!screenshotRenderer || !screenshotRenderTarget) {
        return;
    }

    const { width, height } = getScreenshotCaptureSize();
    if (screenshotRenderTarget.width === width && screenshotRenderTarget.height === height) {
        return;
    }

    screenshotRenderer.setSize(width, height, false);
    screenshotRenderTarget.setSize(width, height);
}

function waitForAnimationFrames(frameCount = 1) {
    if (typeof requestAnimationFrame !== 'function') {
        return Promise.resolve();
    }

    const targetFrames = Math.max(1, Number(frameCount) || 1);
    return new Promise((resolve) => {
        let currentFrame = 0;
        const step = () => {
            if (currentFrame >= targetFrames) {
                resolve();
                return;
            }

            currentFrame += 1;
            requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    });
}

function isBlackFrameBuffer(buffer) {
    if (!(buffer instanceof Uint8Array) || buffer.length === 0) {
        return true;
    }

    const pixelCount = Math.floor(buffer.length / 4);
    if (pixelCount <= 0) {
        return true;
    }

    const sampleCount = Math.min(pixelCount, 5000);
    const step = Math.max(1, Math.floor(pixelCount / sampleCount));
    for (let pixel = 0; pixel < pixelCount; pixel += step) {
        const offset = pixel * 4;
        if (
            buffer[offset] !== 0 ||
            buffer[offset + 1] !== 0 ||
            buffer[offset + 2] !== 0 ||
            buffer[offset + 3] !== 0
        ) {
            return false;
        }
    }

    return true;
}

function readScreenshotFrame() {
    ensureScreenshotCaptureSize();

    const width = screenshotRenderTarget.width;
    const height = screenshotRenderTarget.height;
    const buffer = new Uint8Array(width * height * 4);

    if (screenshotTexture) {
        screenshotTexture.needsUpdate = true;
    }

    screenshotRenderer.render(screenshotScene, screenshotCamera, screenshotRenderTarget, true);

    if (typeof screenshotRenderer.readRenderTargetPixels !== 'function') {
        throw new Error('capture_context_unavailable');
    }

    screenshotRenderer.readRenderTargetPixels(
        screenshotRenderTarget,
        0,
        0,
        width,
        height,
        buffer
    );
    screenshotRenderer.setRenderTarget(null);

    return {
        width,
        height,
        buffer
    };
}

async function frameToCanvas(frame) {
    const { width, height, buffer } = frame || {};
    if (!width || !height || !(buffer instanceof Uint8Array)) {
        throw new Error('capture_frame_invalid');
    }

    const screenshotCanvas = document.createElement('canvas');
    screenshotCanvas.width = width;
    screenshotCanvas.height = height;
    const screenshotCtx = screenshotCanvas.getContext('2d');
    if (!screenshotCtx) {
        throw new Error('capture_canvas_unavailable');
    }

    const imageData = screenshotCtx.createImageData(width, height);
    const rowSize = width * 4;
    const rowsPerChunk = 128;

    for (let y = 0; y < height; y += 1) {
        const srcRow = (height - y - 1) * rowSize;
        const dstRow = y * rowSize;
        imageData.data.set(buffer.subarray(srcRow, srcRow + rowSize), dstRow);

        if ((y + 1) % rowsPerChunk === 0 && y + 1 < height) {
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
    }

    screenshotCtx.putImageData(imageData, 0, 0);
    return screenshotCanvas;
}

async function captureFrameWithRetry() {
    let lastFrame = null;

    for (let attempt = 1; attempt <= SCREENSHOT_CAPTURE_ATTEMPTS; attempt += 1) {
        const waitFrames = attempt === 1 ? SCREENSHOT_CAPTURE_INITIAL_FRAME_WAIT : 1;
        await waitForAnimationFrames(waitFrames);

        if (!isUIOpen || !screenshotRenderer || !screenshotRenderTarget) {
            return null;
        }

        const frame = readScreenshotFrame();
        lastFrame = frame;
        if (!isBlackFrameBuffer(frame.buffer)) {
            return frame;
        }
    }

    return lastFrame;
}



function captureGameScreen(isChat = false) {
    if (!screenshotUploadsAvailable || screenshotCaptureBusy || (isChat && !canSendChat())) {
        debugLog('capture skipped', {
            isChat,
            uploadsAvailable: screenshotUploadsAvailable,
            captureBusy: screenshotCaptureBusy
        });
        return;
    }


    screenshotCaptureBusy = true;
    debugLog('capture started', {
        isChat,
        viewportWidth: window.innerWidth || 0,
        viewportHeight: window.innerHeight || 0
    });

    (async () => {
        try {
            const threeLoaded = await ensureThreeLibraryLoaded();
            const captureReady = threeLoaded && initScreenshotCapture();
            debugLog('capture availability', {
                threeLoaded,
                captureReady,
                threeAvailable: !!screenshotThree,
                cfxTexture: !!screenshotThree && typeof screenshotThree.CfxTexture === 'function'
            });
            if (!captureReady) {
                throw new Error('capture_unavailable');
            }

            if (!isUIOpen || !screenshotRenderer || !screenshotRenderTarget) {
                return;
            }

            const frame = await captureFrameWithRetry();
            if (!frame || isBlackFrameBuffer(frame.buffer)) {
                throw new Error('capture_black_frame');
            }

            const screenshotCanvas = await frameToCanvas(frame);

            const screenshotTimestamp = Date.now();
            const optimizedScreenshot = await compressCanvasToJpeg(screenshotCanvas);
            if (!optimizedScreenshot.dataUrl) {
                throw new Error('capture_compression_failed');
            }

            const screenshotDataUrl = optimizedScreenshot.dataUrl;
            const screenshotMime = 'image/jpeg';
            assertDataUrlWithinDiscordLimit(screenshotDataUrl);

            debugLog('capture encoded', {
                width: frame.width,
                height: frame.height,
                mime: screenshotMime,
                base64Length: screenshotDataUrl.length,
                estimatedBinaryBytes: estimateDataUrlBytes(screenshotDataUrl),
                quality: optimizedScreenshot.quality
            });

            const screenshotName = normalizeAttachmentFilename(`screenshot_${screenshotTimestamp}.jpg`, screenshotMime);

            if (isChat) {
                chatAttachment = {
                    name: screenshotName,
                    type: screenshotMime,
                    dataBase64: screenshotDataUrl,
                    source: 'capture'
                };
                updateChatAttachmentPreview();
            } else {
                draftData.attachment = {
                    name: screenshotName,
                    type: screenshotMime,
                    dataBase64: screenshotDataUrl,
                    source: 'capture'
                };
                draftData.lastUpdate = Date.now();
                updateCreateAttachmentPreview();
            }
            showNotification(t('report.screenshot_success') || 'Capture ajoutee', 'success');
        } catch (e) {
            debugLog('capture failed', {
                isChat,
                message: e && e.message ? e.message : 'unknown'
            });
            showNotification(getAttachmentBuildErrorMessage(e), 'error');
        } finally {
            screenshotCaptureBusy = false;
        }
    })();
}

if (document.getElementById('ticket-search-input')) {
    const searchHandler = debounce((e) => {
        currentSearchQuery = e.target.value.trim();
        renderTicketList();

        if (activeReportId) {
            const report = currentReports.find((item) => String(item.id) === String(activeReportId));
            if (report && reportHasLoadedMessages(report)) {
                renderChat(report);
            }
        }
    }, 300);

    document.getElementById('ticket-search-input').addEventListener('input', searchHandler);
}

window.uploadedImagesCache = {};
const uploadedImagesCacheOrder = [];

function rememberUploadedImage(url, dataBase64) {
    if (!url || !dataBase64 || !window.uploadedImagesCache) return;
    if (estimateDataUrlBytes(dataBase64) > UPLOADED_IMAGE_CACHE_MAX_BYTES) return;

    if (window.uploadedImagesCache[url]) {
        const existingIndex = uploadedImagesCacheOrder.indexOf(url);
        if (existingIndex > -1) {
            uploadedImagesCacheOrder.splice(existingIndex, 1);
        }
    }

    window.uploadedImagesCache[url] = dataBase64;
    uploadedImagesCacheOrder.push(url);

    while (uploadedImagesCacheOrder.length > UPLOADED_IMAGES_CACHE_MAX_ENTRIES) {
        const oldestUrl = uploadedImagesCacheOrder.shift();
        if (oldestUrl) {
            delete window.uploadedImagesCache[oldestUrl];
        }
    }
}

async function postNuiUpload(endpoint, payload) {
    const response = await fetch(`https://${GetParentResourceName()}/${endpoint}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=UTF-8'
        },
        body: JSON.stringify(payload)
    });

    if (endpoint !== 'uploadAttachment') {
        return response;
    }

    const responseText = await response.text();
    let result = null;
    try {
        result = JSON.parse(responseText);
    } catch (e) {
        return {
            ok: response.ok,
            status: response.status,
            text: async () => responseText
        };
    }

    if (!result || result.queued !== true || typeof result.requestId !== 'string') {
        return {
            ok: response.ok,
            status: response.status,
            text: async () => JSON.stringify(result || {})
        };
    }

    const completedResult = completedUploadResults.get(result.requestId);
    if (completedResult) {
        completedUploadResults.delete(result.requestId);
        return {
            ok: true,
            status: 200,
            text: async () => JSON.stringify(completedResult)
        };
    }

    const uploadResult = await new Promise((resolve) => {
        const timeout = setTimeout(() => {
            pendingUploadResults.delete(result.requestId);
            resolve({
                url: '',
                error: 'timeout',
                timeout: true
            });
        }, UPLOAD_RESULT_TIMEOUT_MS);

        pendingUploadResults.set(result.requestId, {
            resolve,
            timeout
        });
    });

    return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(uploadResult)
    };
}

async function parseUploadAttachmentResponse(response) {
    if (!response || !response.ok) {
        const status = response && typeof response.status === 'number' ? response.status : 'unknown';
        debugLog('NUI upload response failed', { status });
        console.error(`Upload request failed with status ${status}`);
        return {
            url: '',
            error: `http_status_${status}`,
            timeout: false
        };
    }

    const responseText = await response.text();
    debugLog('NUI upload response received', {
        status: response.status,
        responseBytes: responseText.length
    });
    if (!responseText) {
        debugLog('NUI upload response empty', { status: response.status });
        console.error('Upload request returned an empty response body.');
        return {
            url: '',
            error: 'empty_response',
            timeout: false
        };
    }

    let json = null;
    try {
        json = JSON.parse(responseText);
    } catch (e) {
        debugLog('NUI upload response invalid JSON', {
            status: response.status,
            responseBytes: responseText.length
        });
        console.error('Upload request returned invalid JSON.');
        return {
            url: '',
            error: 'invalid_json',
            timeout: false
        };
    }

    const uploadedUrl = json && typeof json.url === 'string' ? json.url.trim() : '';
    const errorCode = json && typeof json.error === 'string' ? json.error.trim() : '';
    const timedOut = json && json.timeout === true;
    debugLog('NUI upload response parsed', {
        status: response.status,
        hasUrl: uploadedUrl !== '',
        error: errorCode || null,
        timedOut
    });
    if (!uploadedUrl) {
        if (timedOut) {
            console.error('Upload request timed out.');
        } else if (errorCode) {
            console.error(`Upload error: ${errorCode}`);
        } else {
            console.error('Upload did not return an attachment URL.');
        }
        return {
            url: '',
            error: errorCode || 'missing_url',
            timeout: timedOut
        };
    }

    return {
        url: uploadedUrl,
        error: errorCode,
        timeout: timedOut
    };
}

async function uploadToDiscord(dataBase64, progressCallback, filename = 'image.jpg', uploadContext = null) {
    if (!dataBase64) {
        debugLog('NUI upload rejected: missing payload', { filename });
        return {
            url: '',
            error: 'missing_payload',
            timeout: false
        };
    }

    try {
        const safeFilename = (typeof filename === 'string' && filename.trim() !== '') ? filename.trim() : 'image.jpg';
        debugLog('NUI upload started', {
            filename: safeFilename,
            base64Length: dataBase64.length,
            estimatedBinaryBytes: estimateDataUrlBytes(dataBase64)
        });
        const response = await postNuiUpload('uploadAttachment', {
            dataBase64: dataBase64,
            filename: safeFilename,
            uploadContext
        });
        const result = await parseUploadAttachmentResponse(response);
        debugLog('NUI upload completed', {
            filename: safeFilename,
            hasUrl: Boolean(result && result.url),
            error: result && result.error ? result.error : null,
            timedOut: result && result.timeout === true
        });

        const uploadedUrl = result && typeof result.url === 'string' ? result.url : '';
        if (!uploadedUrl) {
            return result || {
                url: '',
                error: 'upload_failed',
                timeout: false
            };
        }

        if (progressCallback) progressCallback(100);
        rememberUploadedImage(uploadedUrl, dataBase64);
        return {
            url: uploadedUrl,
            error: '',
            timeout: false
        };
    } catch (e) {
        debugLog('NUI upload exception', {
            filename,
            message: e && e.message ? e.message : 'unknown'
        });
        console.error('Upload proxy request failed:', e);
        return {
            url: '',
            error: 'client_exception',
            timeout: false
        };
    }
}

document.getElementById('submit-ticket').addEventListener('click', async () => {
    const subjectInput = document.getElementById('create-subject');
    const messageInput = document.getElementById('create-message');

    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    const subjectField = subjectInput.closest('.form-input') || subjectInput;
    const messageField = messageInput.closest('.form-input') || messageInput;
    subjectField.classList.remove('val-err');
    messageField.classList.remove('val-err');

    let isValid = true;
    if (subject.length < 3) {
        subjectField.classList.add('val-err');
        isValid = false;
        showNotification(t('report.error_subject_length') || 'Sujet trop court', 'error');
    }
    if (message.length < 5) {
        messageField.classList.add('val-err');
        if (isValid) showNotification(t('report.error_message_length') || 'Message trop court', 'error');
        isValid = false;
    }

    if (!isValid) {
        const activeElement = document.activeElement;
        if (activeElement === subjectInput || activeElement === messageInput) {
            activeElement.blur();
        }
        return;
    }

    const btn = document.getElementById('submit-ticket');
    if (btn.disabled) return;
    btn.disabled = true;
    const btnLabel = btn.querySelector('span[data-translate]');
    const setButtonLabel = (text) => {
        if (btnLabel) {
            btnLabel.innerText = text;
        } else {
            btn.innerText = text;
        }
    };
    const originalText = t('report.btn_submit') || 'ENVOYER LE TICKET';

    setButtonLabel(t('report.btn_sending') || 'Envoi en cours...');

    let attachmentData = null;
    let attachmentName = null;
    let attachmentType = null;
    let attachmentSource = null;
    if (draftData.attachment) {
        attachmentData = draftData.attachment.dataBase64;
        attachmentName = draftData.attachment.name;
        attachmentType = draftData.attachment.type;
        attachmentSource = draftData.attachment.source;
    }

    try {
        let payload = {
            title: subject,
            message: message,
            attachmentName: attachmentName,
            attachmentType: attachmentType
        };

        if (attachmentData) {
            if (attachmentSource !== 'capture') {
                throw createUploadFailureError({ error: 'capture_only' });
            }
            const uploadResult = await uploadToDiscord(attachmentData, (percent) => {
                setButtonLabel((t('report.btn_sending') || 'Envoi...') + ` (${percent}%)`);
            }, attachmentName || 'image.jpg', { kind: 'create' });
            if (!uploadResult || !uploadResult.url) {
                throw createUploadFailureError(uploadResult);
            }
            payload.attachmentUrl = uploadResult.url;
        }

        await fetch(`https://${GetParentResourceName()}/createReport`, {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        isCreatingTicket = true;

        setButtonLabel(t('report.btn_sent') || 'Envoye !');

        subjectInput.value = '';
        messageInput.value = '';
        clearDraft();

        setTimeout(() => {
            setButtonLabel(originalText);
            btn.disabled = false;
        }, 1500);

    } catch (e) {
        if (e && e.isUploadFailure) {
            showNotification(getUploadErrorMessage(e.message, e.timeout === true), 'error');
        } else {
            showNotification(t('report.error_send_failed') || 'Erreur lors de l\'envoi', 'error');
        }
        setButtonLabel(t('report.btn_error') || 'Erreur');

        setTimeout(() => {
            setButtonLabel(originalText);
            btn.disabled = false;
        }, 2000);
    }
});


function requestMoreReports() {
    if (reportPageRequestPending || !reportPagination.hasMore) {
        return;
    }

    reportPageRequestPending = true;
    const requestNonce = ++reportPageRequestNonce;
    fetch(`https://${GetParentResourceName()}/loadMoreReports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify({ offset: reportPagination.offset + reportPagination.limit })
    }).then((response) => response.json()).then((result) => {
        if (!result || result.ok !== true) {
            reportPageRequestPending = false;
            renderTicketList();
        }
    }).catch(() => {
        reportPageRequestPending = false;
        renderTicketList();
    });

    window.setTimeout(() => {
        if (reportPageRequestPending && reportPageRequestNonce === requestNonce) {
            reportPageRequestPending = false;
            renderTicketList();
        }
    }, 5000);
}

function appendReportPageButton() {
    if (!reportPagination.hasMore) {
        return;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'action-btn report-load-more';
    button.textContent = reportPageRequestPending
        ? tr('common.loading', 'Loading...')
        : tr('common.load_more', 'Load more');
    button.disabled = reportPageRequestPending;
    button.onclick = requestMoreReports;
    listContainer.appendChild(button);
}

function renderTicketList() {
    listContainer.innerHTML = '';

    let filtered = currentReports.filter(r => {
        if (!currentSearchQuery) return true;
        const q = currentSearchQuery.toLowerCase();

        if (r.id.toString().includes(q)) return true;
        if (r.author_name && String(r.author_name).toLowerCase().includes(q)) return true;

        let msgs = r.messages;
        if (typeof msgs === 'string') {
            try { msgs = JSON.parse(msgs); } catch (e) { msgs = []; }
        }
        if (Array.isArray(msgs)) {
            const foundMsg = msgs.some(m => m.content && m.content.toLowerCase().includes(q));
            if (foundMsg) return true;
        }

        return false;
    });

    const sorted = [...filtered].sort((a, b) => b.id - a.id);

    if (sorted.length === 0) {
        listContainer.innerHTML = `<div class="empty-tkt-list">${t('common.no_tickets')}</div>`;
        appendReportPageButton();
        return;
    }

    sorted.forEach(report => {
        const el = document.createElement('div');
        const isActive = String(activeReportId ?? '') === String(report.id ?? '');
        el.className = `ticket-card ${isActive ? 'active' : ''}`;
        const reportId = Number(report.id) || 0;
        const normalizedStatus = ['open', 'inprogress', 'closed'].includes(report.status) ? report.status : 'open';
        const safeAuthorName = escapeHtmlText(report.author_name || 'Unknown');
        const statusText = t('status.' + normalizedStatus) || normalizedStatus.toUpperCase();
        const safeStatusText = escapeHtmlText(statusText);

        const unread = getReportUnreadCount(report) > 0;

        el.innerHTML = `
            <div class="ticket-info">
                <div class="tkt-head-row">
                    <span class="ticket-author">${unread ? '<span class="tkt-unread"></span>' : ''}${safeAuthorName}</span>
                    <div class="status-badge status-${normalizedStatus}">${safeStatusText}</div>
                </div>
                <div class="ticket-meta-row">
                    <span class="ticket-id">#${reportId}</span>
                    <span class="ticket-date">${(() => {
                const date = new Date(report.updated_at);
                const now = new Date();
                const isToday = date.getDate() === now.getDate() &&
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear();
                return isToday ? formatLocalizedTime(date) : date.toLocaleDateString(getLocaleCode());
            })()}</span>
                </div>
            </div>
        `;
        el.onclick = () => selectTicket(report.id);
        listContainer.appendChild(el);
    });

    appendReportPageButton();

    updateHUD();
}

function normalizeReportPayload(report) {
    if (!report || typeof report !== 'object') {
        return report;
    }

    try {
        report.options = (typeof report.options === 'string') ? JSON.parse(report.options) : report.options;
    } catch (e) {
        report.options = {};
    }

    try {
        report.claimed_by = (
            typeof report.claimed_by === 'string' && report.claimed_by.startsWith('[')
        ) ? JSON.parse(report.claimed_by) : (report.claimed_by ? [report.claimed_by] : []);
    } catch (e) {
        report.claimed_by = [];
    }

    if (!Array.isArray(report.claimed_by)) {
        report.claimed_by = [];
    }

    return report;
}

function normalizeReportPagination(value, fallback = null) {
    const source = value && typeof value === 'object' ? value : fallback;
    if (!source || typeof source !== 'object') {
        return { offset: 0, limit: 50, hasMore: false };
    }

    return {
        offset: Math.max(0, Number(source.offset) || 0),
        limit: Math.max(1, Number(source.limit) || 50),
        hasMore: source.hasMore === true
    };
}

function reportHasLoadedMessages(report) {
    return !!(
        report
        && Object.prototype.hasOwnProperty.call(report, 'messages')
        && (Array.isArray(report.messages) || typeof report.messages === 'string')
    );
}

function cacheReportDetails(report, options = {}) {
    if (!report || report.id == null || !reportHasLoadedMessages(report)) {
        return;
    }

    const cacheKey = String(report.id);
    const previousCache = reportDetailsCache.get(cacheKey);
    const allowUpdatedAtChange = options.allowUpdatedAtChange === true
        || (options.allowUpdatedAtChange !== false && previousCache?.allowUpdatedAtChange === true);

    reportDetailsCache.set(cacheKey, {
        updatedAt: report.updated_at,
        messages: report.messages,
        messagePagination: report.messagePagination,
        coords: report.coords,
        source: report.source,
        allowUpdatedAtChange
    });
}

function mergeCachedReportDetails(report) {
    if (!report || report.id == null) {
        return report;
    }

    const key = String(report.id);
    const cached = reportDetailsCache.get(key);
    if (!cached) {
        return report;
    }

    if (String(cached.updatedAt ?? '') !== String(report.updated_at ?? '')) {
        if (cached.allowUpdatedAtChange === true) {
            report.messages = cached.messages;
            if (cached.messagePagination !== undefined) report.messagePagination = cached.messagePagination;
            if (cached.coords !== undefined) report.coords = cached.coords;
            if (cached.source !== undefined) report.source = cached.source;
            cached.updatedAt = report.updated_at;
            cached.allowUpdatedAtChange = false;
            reportDetailsCache.set(key, cached);
            return report;
        }

        reportDetailsCache.delete(key);
        return report;
    }

    report.messages = cached.messages;
    if (cached.messagePagination !== undefined) report.messagePagination = cached.messagePagination;
    if (cached.coords !== undefined) report.coords = cached.coords;
    if (cached.source !== undefined) report.source = cached.source;
    cached.allowUpdatedAtChange = false;
    reportDetailsCache.set(key, cached);
    return report;
}

function getReportUnreadCount(report) {
    if (!report || typeof report !== 'object') {
        return 0;
    }

    const role = isUserMode ? 'user' : 'admin';
    const count = Number(report[`unread_${role}_count`]);
    if (Number.isFinite(count) && count >= 0) {
        return Math.floor(count);
    }

    const options = report.options && typeof report.options === 'object' ? report.options : null;
    return options && options[`${role}_read`] === false ? 1 : 0;
}

function updateBadges() {
    const count = currentReports.reduce(
        (total, report) => total + (getReportUnreadCount(report) > 0 ? 1 : 0),
        0
    );

    const badge = isUserMode ? document.getElementById('badge-my-tickets') : document.getElementById('badge-all-tickets');
    if (count > 0) {
        const displayCount = count > 9 ? '9+' : count.toString();
        if (badge.innerText !== displayCount) {
            badge.innerText = displayCount;
            badge.style.display = 'inline-block';
            badge.classList.remove('pulse');
            void badge.offsetWidth;
            badge.classList.add('pulse');
        }
    } else {
        badge.style.display = 'none';
        badge.innerText = '0';
    }
}

function updateHUD() {
    if (!hasAdminPermissions || !staffModeEnabled) return;

    let total = 0;
    let inProgress = 0;
    let waiting = 0;

    if (currentHudStats && typeof currentHudStats === 'object') {
        total = Math.max(0, Number(currentHudStats.total) || 0);
        inProgress = Math.max(0, Number(currentHudStats.inProgress) || 0);
        waiting = Math.max(0, Number(currentHudStats.waiting) || 0);
    } else {
        total = currentReports.length;
        currentReports.forEach(r => {
            if (r.status === 'open') {
                waiting++;
            } else if (r.status === 'inprogress') {
                inProgress++;
            }
        });
    }

    const elTotal = document.getElementById('hud-val-total');
    const elInProgress = document.getElementById('hud-val-inprogress');
    const elWaiting = document.getElementById('hud-val-waiting');

    if (elTotal) elTotal.innerText = total;
    if (elInProgress) elInProgress.innerText = inProgress;
    if (elWaiting) elWaiting.innerText = waiting;
}

function applyHudStatsSnapshot(stats) {
    if (!stats || typeof stats !== 'object') {
        currentHudStats = null;
        return;
    }

    currentHudStats = {
        total: Math.max(0, Number(stats.total) || 0),
        inProgress: Math.max(0, Number(stats.inProgress) || 0),
        waiting: Math.max(0, Number(stats.waiting) || 0)
    };
}




function applyHudSettings(settings) {
    if (!settings) return;
    hudSettings = { ...hudSettings, ...settings };

    if (toggleShowHud) toggleShowHud.checked = hudSettings.showStatus;
    if (selectHudTheme) {
        selectHudTheme.value = hudSettings.hudTheme;
        if (typeof window.syncCustomDropdown === 'function') {
            window.syncCustomDropdown('select-hud-theme');
        }
    }

    if (hudNode && hudSettings.hudPos) {
        hudNode.style.top = hudSettings.hudPos.top;
        hudNode.style.left = hudSettings.hudPos.left;
        hudNode.style.right = hudSettings.hudPos.right;
    }

    updateHUD();
}

function saveHudSettings() {
    if (hudSettingsSaveTimer) {
        clearTimeout(hudSettingsSaveTimer);
    }

    hudSettingsSaveTimer = setTimeout(() => {
        hudSettingsSaveTimer = null;
        fetch(`https://${GetParentResourceName()}/saveHudSettings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ settings: hudSettings })
        });
    }, HUD_SETTINGS_SAVE_DEBOUNCE_MS);
}

if (toggleShowHud) {
    toggleShowHud.checked = hudSettings.showStatus;

    toggleShowHud.onchange = () => {
        hudSettings.showStatus = toggleShowHud.checked;
        updateHUD();
        saveHudSettings();
    };
}

if (selectHudTheme) {
    selectHudTheme.onchange = () => {
        hudSettings.hudTheme = selectHudTheme.value;
        updateHUD();
        saveHudSettings();
    };
}

if (btnResetHud) {
    btnResetHud.onclick = () => {
        hudSettings.hudPos = { top: '30px', right: '30px', left: 'auto' };
        if (hudNode) {
            hudNode.style.top = '30px';
            hudNode.style.right = '30px';
            hudNode.style.left = 'auto';
        }
        saveHudSettings();
    };
}

if (btnMoveHud) {
    btnMoveHud.onclick = () => {
        if (!hasAdminPermissions || !staffModeEnabled) {
            isEditMode = false;
            btnMoveHud.textContent = t('reports.btn_move_hud');
            btnMoveHud.classList.remove('primary');
            if (hudNode) hudNode.classList.remove('editing');
            updateHUD();
            return;
        }

        isEditMode = !isEditMode;
        if (isEditMode) {
            btnMoveHud.textContent = t('reports.btn_save_hud_position');
            btnMoveHud.classList.add('primary');
            if (hudNode) hudNode.classList.add('editing');

            if (hudNode) hudNode.style.display = 'flex';
        } else {
            btnMoveHud.textContent = t('reports.btn_move_hud');
            btnMoveHud.classList.remove('primary');
            if (hudNode) hudNode.classList.remove('editing');

            if (hudNode) {
                const style = window.getComputedStyle(hudNode);
                hudSettings.hudPos = {
                    top: style.top,
                    left: style.left,
                    right: style.right
                };
            }
            saveHudSettings();
            updateHUD();
        }
    };
}

if (hudNode) {
    hudNode.addEventListener('mousedown', (e) => {
        if (!isEditMode) return;
        isHudDragging = true;
        hudDragOffset.x = e.clientX - hudNode.offsetLeft;
        hudDragOffset.y = e.clientY - hudNode.offsetTop;
    });
}

document.addEventListener('mousemove', (e) => {
    if (!isHudDragging || !hudNode) return;
    e.preventDefault();
    hudNode.style.left = (e.clientX - hudDragOffset.x) + 'px';
    hudNode.style.top = (e.clientY - hudDragOffset.y) + 'px';
    hudNode.style.right = 'auto';
});

document.addEventListener('mouseup', () => {
    isHudDragging = false;
});

const originalUpdateHUD = updateHUD;
updateHUD = function () {
    if (!hasAdminPermissions || !staffModeEnabled) {
        if (isEditMode) {
            isEditMode = false;
            if (btnMoveHud) {
                btnMoveHud.textContent = t('reports.btn_move_hud');
                btnMoveHud.classList.remove('primary');
            }
            if (hudNode) hudNode.classList.remove('editing');
        }
        if (hudNode) hudNode.style.display = 'none';
        return;
    }

    if (!hudSettings.showStatus && !isEditMode) {
        if (hudNode) hudNode.style.display = 'none';
        return;
    }

    if (hudNode) {
        hudNode.style.display = 'flex';
        hudNode.classList.remove('theme-modern', 'theme-heritage');
        hudNode.classList.add(`theme-${hudSettings.hudTheme}`);
    }

    originalUpdateHUD();
};

function appendIncomingMessageToReport(report, rawMessage) {
    if (!report || !reportHasLoadedMessages(report) || !rawMessage || typeof rawMessage !== 'object') {
        return false;
    }

    const messages = decodeReportMessagesPayload(report.messages);
    if (!Array.isArray(messages)) {
        return false;
    }

    const incomingMessage = {
        id: typeof rawMessage.id === 'string' && rawMessage.id.length <= 128 ? rawMessage.id : '',
        sender: typeof rawMessage.sender === 'string' ? rawMessage.sender : '',
        content: typeof rawMessage.content === 'string' ? rawMessage.content : '',
        attachments: Array.isArray(rawMessage.attachments) ? rawMessage.attachments : [],
        voice: rawMessage.voice && typeof rawMessage.voice === 'object' ? rawMessage.voice : null,
        type: rawMessage.type === 'admin' ? 'admin' : 'user',
        time: Number.isFinite(Number(rawMessage.time)) ? Number(rawMessage.time) : Math.floor(Date.now() / 1000),
        read: rawMessage.read === true
    };

    const duplicate = messages.some((message) => {
        if (!message || typeof message !== 'object') return false;

        const existingMessageId = typeof message.id === 'string' ? message.id : '';
        if (incomingMessage.id || existingMessageId) {
            return incomingMessage.id !== '' && existingMessageId === incomingMessage.id;
        }

        return message.sender === incomingMessage.sender
            && message.type === incomingMessage.type
            && Number(message.time) === incomingMessage.time
            && message.content === incomingMessage.content;
    });
    if (duplicate) {
        return false;
    }

    messages.push(incomingMessage);
    report.messages = messages;
    return true;
}

function markLoadedReportAsRead(report) {
    if (!report) return;

    let messages = decodeReportMessagesPayload(report.messages);
    let changed = false;
    const readType = isUserMode ? 'user' : 'admin';
    const readKey = `${readType}_read`;
    const unreadCountKey = `unread_${readType}_count`;

    messages.forEach((message) => {
        const shouldMarkRead = isUserMode ? message.type === 'admin' : message.type === 'user';
        if (shouldMarkRead && message.read === false) {
            message.read = true;
            changed = true;
        }
    });

    report.messages = messages;
    report.options = report.options && typeof report.options === 'object' ? report.options : {};
    if (report.options[readKey] === false) {
        report.options[readKey] = true;
        changed = true;
    }
    report[unreadCountKey] = 0;

    if (changed) {
        fetch(`https://${GetParentResourceName()}/markRead`, {
            method: 'POST',
            body: JSON.stringify({ reportId: report.id, type: readType })
        });
    }
}

function displayLoadedReport(report) {
    if (!report || String(activeReportId ?? '') !== String(report.id ?? '')) {
        return;
    }

    markLoadedReportAsRead(report);
    pendingLocalMessage = false;
    cacheReportDetails(report);
    updateBadges();
    renderTicketList();
    const existingContainer = document.getElementById(`chat-container-${report.id}`);
    const hasRenderedMessageCount = Object.prototype.hasOwnProperty.call(lastMessageCounts, report.id);
    const canAppendFromExistingContainer = !!(existingContainer && hasRenderedMessageCount);
    renderChat(report, {
        appendOnly: canAppendFromExistingContainer,
        allowHiddenAppend: canAppendFromExistingContainer
    });
    if (typeof updateAdminButtonsState === 'function') updateAdminButtonsState(report);
}

function mergeOlderMessages(report, page) {
    if (!report || !page || !reportHasLoadedMessages(page)) {
        return false;
    }

    const currentMessages = decodeReportMessagesPayload(report.messages);
    const olderMessages = decodeReportMessagesPayload(page.messages);
    const knownIds = new Set(currentMessages.map((message) => String(message?.id || '')).filter(Boolean));
    const merged = olderMessages.filter((message) => {
        const id = String(message?.id || '');
        return !id || !knownIds.has(id);
    });

    report.messages = [...merged, ...currentMessages].sort((left, right) => {
        const leftIndex = Number(left?.reactionIndex) || 0;
        const rightIndex = Number(right?.reactionIndex) || 0;
        if (leftIndex && rightIndex && leftIndex !== rightIndex) {
            return leftIndex - rightIndex;
        }
        return (Number(left?.time) || 0) - (Number(right?.time) || 0);
    });
    report.messagePagination = normalizeReportPagination(page.messagePagination, report.messagePagination);
    return true;
}

function requestReportDetails(reportId, options = {}) {
    const safeReportId = Number(reportId);
    if (!Number.isSafeInteger(safeReportId) || safeReportId <= 0) {
        return;
    }

    if (pendingReportLoadRequestId && Number(pendingReportLoadReportId) === safeReportId) {
        return;
    }

    const requestId = `report_${++reportLoadRequestNonce}_${safeReportId}`;
    pendingReportLoadRequestId = requestId;
    pendingReportLoadReportId = safeReportId;

    if (options.transition !== false) {
        beginConversationSwitch();
    }

    fetch(`https://${GetParentResourceName()}/loadReport`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify({ reportId: safeReportId, requestId })
    }).then((response) => response.json()).then((result) => {
        if (!result || result.ok !== true) {
            if (pendingReportLoadRequestId !== requestId) return;
            pendingReportLoadRequestId = null;
            pendingReportLoadReportId = null;
            chatMessages.classList.remove('is-switching');
            showNotification(
                tr('report.load_failed', 'Unable to load the conversation.'),
                'error'
            );
        }
    }).catch(() => {
        if (pendingReportLoadRequestId !== requestId) return;
        pendingReportLoadRequestId = null;
        pendingReportLoadReportId = null;
        chatMessages.classList.remove('is-switching');
        showNotification(
            tr('report.load_failed', 'Unable to load the conversation.'),
            'error'
        );
    });
}

function requestOlderMessages(reportId) {
    const report = currentReports.find((item) => String(item.id) === String(reportId));
    const pagination = report?.messagePagination;
    if (!report || !pagination?.hasMore || pendingOlderMessageRequestId) {
        return;
    }

    const requestId = `older_${++olderMessageRequestNonce}_${report.id}`;
    pendingOlderMessageRequestId = requestId;
    fetch(`https://${GetParentResourceName()}/loadOlderMessages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify({
            reportId: Number(report.id),
            offset: pagination.offset + pagination.limit,
            requestId
        })
    }).then((response) => response.json()).then((result) => {
        if (!result || result.ok !== true) {
            if (pendingOlderMessageRequestId === requestId) {
                pendingOlderMessageRequestId = null;
            }
        }
    }).catch(() => {
        if (pendingOlderMessageRequestId === requestId) {
            pendingOlderMessageRequestId = null;
        }
    });
}

window.requestOlderMessages = requestOlderMessages;

function selectTicket(id, auto = false) {
    const isDifferentConversation = String(activeReportId ?? '') !== String(id ?? '');
    if (isDifferentConversation) {
        beginConversationSwitch();
    }

    activeReportId = id;
    openReactionPickerMessageKey = null;

    if (isUserMode) {
        lastUserReportId = id;
    } else {
        lastAdminReportId = id;
    }

    renderTicketList();

    const report = currentReports.find(r => String(r.id) === String(id));
    if (!report) {
        return;
    }

    updateAdminButtonsState(report);
    if (reportHasLoadedMessages(report)) {
        displayLoadedReport(report);
    } else {
        requestReportDetails(report.id, { transition: false });
    }
}

function updateChatStatusBar(lastMsg, isMe) {
    const bar = document.getElementById('chat-status-bar');
    if (!bar) return;

    if (!isMe) {
        bar.classList.remove('visible');
        bar.style.display = 'none';
        bar.replaceChildren();
        return;
    }

    const read = Boolean(lastMsg.read);
    const statusKey = isUserMode
        ? (read ? 'report.status_read' : 'report.status_sent')
        : (read ? 'reports.status_read' : 'reports.status_sent');

    bar.className = `chat-status-bar chat-status-layout visible ${read ? 'read' : 'sent'}`;
    bar.style.display = 'flex';
    bar.replaceChildren(document.createTextNode(t(statusKey)));

    const icon = document.createElement('i');
    icon.className = 'ph ph-check';
    bar.appendChild(icon);
}

function formatTime(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp * 1000);
    return formatLocalizedTime(date);
}

function getDateLabel(timestamp) {
    if (!timestamp) return "";

    const date = new Date(timestamp * 1000);
    const now = new Date();

    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    const todayDate = new Date(now);
    todayDate.setHours(0, 0, 0, 0);

    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    yesterdayDate.setHours(0, 0, 0, 0);

    if (d.getTime() === todayDate.getTime()) return t('common.today');
    if (d.getTime() === yesterdayDate.getTime()) return t('common.yesterday');

    return date.toLocaleDateString(getLocaleCode());
}

function getMessageDayKey(timestamp) {
    const numericTimestamp = Number(timestamp);
    if (!Number.isFinite(numericTimestamp)) {
        return '';
    }

    const date = new Date(numericTimestamp * 1000);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}



function toggleAdminDrawer(category) {
    const groups = document.querySelectorAll('.actions-group');
    const catItems = document.querySelectorAll('.admin-cat-item');
    const managementGroup = document.querySelector('.mgmt-group');

    catItems.forEach(item => {
        const cat = item.dataset.category;
        if (cat === category) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    const targetGroupName = category === 'teleport' ? 'tp' : category;
    const activeGroup = document.querySelector(`.actions-group.${targetGroupName}-group`);
    const isAlreadyActive = activeGroup && activeGroup.classList.contains('active');

    groups.forEach(g => g.classList.remove('active'));

    if (!category || isAlreadyActive) {
        managementGroup.classList.add('active');
        catItems.forEach(item => item.classList.remove('active'));
        return;
    }

    if (activeGroup) {
        activeGroup.classList.add('active');
    } else {
        managementGroup.classList.add('active');
    }
}

function performAdminAction(action, requiresPlayer = false) {
    if (!activeReportId) return;
    const report = currentReports.find((item) => String(item.id) === String(activeReportId));
    if (!report) return;

    if (requiresPlayer && !report.source) {
        const btn = document.getElementById('btn-' + action);
        if (btn) {
            const originalColor = btn.style.borderColor;
            btn.style.borderColor = '#ff4444';
            setTimeout(() => btn.style.borderColor = originalColor, 1000);
        }
        return;
    }

    if (action === 'claim') {
        const wasClaimedByMe = Array.isArray(report.claimed_by)
            && report.claimed_by.some((identifier) => String(identifier) === String(myIdentifier));
        applyOptimisticClaimState(report);
        refreshActiveReportUi(report);
        setGifControl(!wasClaimedByMe);
    } else if (action === 'delete') {
        currentReports = currentReports.filter(
            (item) => String(item.id) !== String(report.id)
        );
        resetConversationSelection(report.id);
    }

    let value = true;
    if (action === 'freeze') {
        const btn = document.getElementById('btn-freeze');
        if (btn && btn.classList.contains('active-state')) {
            value = false;
            btn.classList.remove('active-state');
            btn.innerHTML = '<i class="ph ph-snowflake"></i> ' + t('reports.action_freeze');
        } else if (btn) {
            value = true;
            btn.classList.add('active-state');
            btn.innerHTML = '<i class="ph ph-prohibit"></i> ' + t('reports.action_unfreeze');
        }
    }

    fetch(`https://${GetParentResourceName()}/adminAction`, {
        method: 'POST',
        body: JSON.stringify({
            action: action,
            reportId: report.id,
            targetId: report.source,
            value: value
        })
    });
}

function requestAdminAction(action, requiresPlayer = false) {
    if (!activeReportId) return;

    const report = currentReports.find((item) => String(item.id) === String(activeReportId));
    if (!report) return;

    if (requiresPlayer && !report.source) {
        performAdminAction(action, requiresPlayer);
        return;
    }

    if (action !== 'kick' && action !== 'delete') {
        performAdminAction(action, requiresPlayer);
        return;
    }

    const isKick = action === 'kick';
    const message = isKick
        ? tr('reports.confirm_kick_player', 'Kick this player from the session?')
        : tr('reports.confirm_delete_conversation', 'Delete this conversation? This action cannot be undone.');

    window.showReportConfirmModal(
        message,
        tr('common.confirmation', 'Confirmation'),
        (confirmed) => {
            if (confirmed) performAdminAction(action, requiresPlayer);
        },
        {
            confirmText: isKick
                ? tr('reports.action_kick', 'Expulser')
                : tr('reports.action_delete', 'Supprimer'),
            cancelText: tr('common.cancel', 'Cancel')
        }
    );
}

function bindAction(id, action, reqPlayer) {
    const el = document.getElementById(id);
    if (el) el.onclick = () => requestAdminAction(action, reqPlayer);
}

setTimeout(() => {
    bindAction('btn-goto', 'goto', true);
    bindAction('btn-bring', 'bring', true);
    bindAction('btn-goto-ticket', 'goto_ticket', false);

    bindAction('btn-revive', 'revive', true);
    bindAction('btn-heal', 'heal', true);
    bindAction('btn-freeze', 'freeze', true);

    bindAction('btn-kick', 'kick', true);

    bindAction('btn-claim', 'claim', false);
    bindAction('btn-delete-ticket', 'delete', false);
}, 500);



