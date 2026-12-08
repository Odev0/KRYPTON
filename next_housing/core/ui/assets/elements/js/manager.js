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
let manageHousesRequestToken = 0;
let manageHousesLoadingInProgress = false;
let manageHousesActiveRequest = null;

function restoreSectionInPanel(panel, storageKey, fallbackCallback) {
    panel.find('.sidebar-item').removeClass('active');
    panel.find('.sidebar-section, .content-section').removeClass('active').css('display', '');

    const savedSection = getFromLocalStorage(storageKey);

    if (savedSection && panel.find(`#section-${savedSection}`).length > 0) {
        panel.find(`#section-${savedSection}`).addClass('active');
        panel.find(`.sidebar-item[data-section="${savedSection}"]`).addClass('active');
        return true;
    }

    if (fallbackCallback) {
        fallbackCallback(panel);
    }
    return false;
}

function activateFirstSection(panel) {
    const firstItem = panel.find('.sidebar-item').first();
    if (firstItem.length > 0) {
        firstItem.addClass('active');
        const firstSectionId = firstItem.data('section');
        if (firstSectionId) {
            const mappedSection = panel.find(`#section-${firstSectionId}`);
            if (mappedSection.length > 0) {
                mappedSection.addClass('active');
                return;
            }
        }
    }
    const firstSection = panel.find('.sidebar-section, .content-section').first();
    if (firstSection.length > 0) {
        firstSection.addClass('active');
    }
}

function activateSection(sectionId) {
    const section = $('#section-' + sectionId);
    if (!section.length) return;

    const panel = section.closest('.tab-panel');
    panel.find('.sidebar-item').removeClass('active');
    panel.find('.sidebar-section, .content-section').removeClass('active').css('display', '');

    panel.find(`.sidebar-item[data-section="${sectionId}"]`).addClass('active');
    section.addClass('active');

    const panelId = panel.attr('id');
    const sectionStorageMap = {
        'tab-create': 'next_housing_activeSection_create',
        'tab-shells': 'next_housing_activeSection_shells',
        'tab-settings': 'next_housing_activeSection_settings',
        'tab-agency': 'next_housing_activeSection_agency'
    };

    if (panelId && sectionStorageMap[panelId]) {
        saveToLocalStorage(sectionStorageMap[panelId], sectionId);
    }
}

function updateListModeButtonLayout() {
    const listModeBtn = $('#list-mode-btn');
    const tabBar = $('.tab-bar').first();

    if (listModeBtn.length === 0) {
        return;
    }

    listModeBtn.removeClass('compact');

    if (!listModeBtn.is(':visible') || tabBar.length === 0) {
        listModeBtn.removeAttr('title');
        return;
    }

    const label = ($('#list-mode-btn-text').text() || '').trim();
    if (label.length > 0) {
        listModeBtn.attr('title', label);
    } else {
        listModeBtn.removeAttr('title');
    }

    const tabBarElement = tabBar.get(0);
    if (!tabBarElement) {
        return;
    }

    if (tabBarElement.scrollWidth > tabBarElement.clientWidth + 1) {
        listModeBtn.addClass('compact');
    }
}

function queueListModeButtonLayoutUpdate() {
    if (window.__nhListModeLayoutFrame) {
        cancelAnimationFrame(window.__nhListModeLayoutFrame);
    }

    window.__nhListModeLayoutFrame = requestAnimationFrame(function () {
        window.__nhListModeLayoutFrame = null;
        updateListModeButtonLayout();
    });
}

window.updateListModeButtonLayout = updateListModeButtonLayout;
window.queueListModeButtonLayoutUpdate = queueListModeButtonLayoutUpdate;

$(window).on('resize', queueListModeButtonLayoutUpdate);



function activateTab(name) {
    const requestedTab = (name || 'edit').toString();
    const extendedTab = $(".tab-btn[data-tab='extended']");
    const extendedVisible = extendedTab.length > 0 && extendedTab.is(':visible');

    if (requestedTab === 'extended' && !extendedVisible) {
        name = 'edit';
    } else {
        name = requestedTab;
    }

    $(".tab-btn").removeClass('active');
    $(".tab-panel").removeClass('active');

    saveToLocalStorage('next_housing_activeTab', name);

    if (name === 'edit') {
        $('#list-mode-btn').show();
    } else {
        $('#list-mode-btn').hide();
    }

    if (typeof window.updateListModeButtonState === 'function') {
        window.updateListModeButtonState();
    }

    queueListModeButtonLayoutUpdate();

    if (name === 'edit') {
        $(".tab-btn[data-tab='edit']").addClass('active');
        $("#tab-edit").addClass('active');
        if (typeof hasManageHouseData === 'function' && hasManageHouseData()) {
            $("#delete-btn").css('display', 'inline-flex');
        }
        if (typeof window.nhApplyGarageEnabledState === 'function') {
            setTimeout(function () {
                window.nhApplyGarageEnabledState(window.nhGaragesEnabled === true, { syncToggle: false });
            }, 0);
        }
        setTimeout(function () {
            if (typeof window.attachManageAutoSave === 'function') {
                window.attachManageAutoSave();
            }
        }, 100);
    } else if (name === 'create') {
        $(".tab-btn[data-tab='create']").addClass('active');
        $("#tab-create").addClass('active');
        $("#delete-btn").hide();
        initializeSidebar();
    } else if (name === 'shells') {
        $(".tab-btn[data-tab='shells']").addClass('active');
        $("#tab-shells").addClass('active');
        initializeShellsSidebar();
    } else if (name === 'furniture') {
        $(".tab-btn[data-tab='furniture']").addClass('active');
        $("#tab-furniture").addClass('active');
        if (typeof translateInterface === 'function') {
            translateInterface();
        }
        setTimeout(function () {
            if (typeof window.attachSettingsAutoSave === 'function') {
                window.attachSettingsAutoSave();
            }
        }, 100);
    } else if (name === 'settings') {
        if (typeof window.resetSettingsInitState === 'function') {
            window.resetSettingsInitState();
        } else {
            window.__nhSettingsInitToken = (window.__nhSettingsInitToken || 0) + 1;
            window.__nhSettingsUserTouched = {};
        }

        if (typeof window.startSettingsHydration === 'function') {
            window.startSettingsHydration(2500);
        } else {
            window.__nhSettingsHydrating = true;
            setTimeout(function () {
                window.__nhSettingsHydrating = false;
            }, 2500);
        }

        $(".tab-btn[data-tab='settings']").addClass('active');
        $("#tab-settings").addClass('active');
        initializeSettingsSidebar();
        initializeSettingsLanguages();
        initializeSettingsMarkers();
        initializeSettingsHousePreviews();
        initializeSettingsGarage();
        initializeSettingsStash();
        initializeSettingsWardrobe();
        initializeSettingsInteriors();
        initializeSettingsBurglary();
        if (typeof translateInterface === 'function') {
            translateInterface();
        }
        setTimeout(function () {
            if (typeof window.attachSettingsAutoSave === 'function') {
                window.attachSettingsAutoSave();
            }
        }, 100);
    } else if (name === 'agency') {
        $(".tab-btn[data-tab='agency']").addClass('active');
        $("#tab-agency").addClass('active');
        initializeAgencySidebar();
        initializeAgencySettings();
        if (typeof translateInterface === 'function') {
            translateInterface();
        }
        loadCurrencySymbol();
        setTimeout(function () {
            if (typeof window.attachAgencyAutoSave === 'function') {
                window.attachAgencyAutoSave();
            }
        }, 100);
    } else if (name === 'extended') {
        $(".tab-btn[data-tab='extended']").addClass('active');
        $("#tab-extended").addClass('active');
        initializeExtendedSettings();
    }
}



function initializeSidebar() {
    const panel = $('#tab-create');
    restoreSectionInPanel(panel, 'next_housing_activeSection_create', activateFirstSection);
}

function initializeShellsSidebar() {
    const panel = $('#tab-shells');
    const savedSection = getFromLocalStorage('next_housing_activeSection_shells');
    const activeShellEditId = getStoredActiveShellEditId();

    panel.find('.sidebar-item').removeClass('active');
    panel.find('.content-section').removeClass('active').css('display', '');

    if (savedSection && panel.find(`#section-${savedSection}`).length > 0) {
        if (savedSection === 'shells-edit') {
            const targetShellId = Number(window.currentShellEdit) || Number(activeShellEditId) || null;
            const targetShell = targetShellId && Array.isArray(window.currentShells)
                ? window.currentShells.find(function (shell) {
                    return Number(shell && shell.id) === targetShellId;
                })
                : null;

            if (targetShell) {
                openShellEdit(targetShell);
                return;
            }
        }

        const sectionToRestore = savedSection === 'shells-edit'
            ? 'shells-list'
            : savedSection;
        activateSection(sectionToRestore);
        syncShellsSidebarSelection(sectionToRestore);
    } else {
        activateFirstSection(panel);
    }
}

function syncShellsSidebarSelection(sectionId) {
    const panel = $('#tab-shells');
    if (!panel.length) {
        return;
    }

    const listSections = ['shells-list', 'shells-mlo', 'shells-ipl'];
    if (listSections.includes(sectionId)) {
        window.nhShellEditListSection = sectionId;
    }

    const visibleSectionId = sectionId === 'shells-edit'
        ? (window.nhShellEditListSection || 'shells-list')
        : sectionId;
    panel.find('.sidebar-item').removeClass('active');
    panel.find(`.sidebar-item[data-section="${visibleSectionId}"]`).addClass('active');
}

function initializeAgencySidebar() {
    const panel = $('#tab-agency');
    restoreSectionInPanel(panel, 'next_housing_activeSection_agency', activateFirstSection);
}

function initializeSettingsSidebar() {
    const panel = $('#tab-settings');
    restoreSectionInPanel(panel, 'next_housing_activeSection_settings', activateFirstSection);
}

function getExtendedTranslation(key) {
    return getTranslation(key);
}

const EXTENDED_MENU_CONTEXTS = ['nh', 'agency', 'pap', 'garage', 'wardrobe'];
const EXTENDED_MENU_INPUTS = {
    nh: '#extended-script-title-nh',
    agency: '#extended-script-title-agency',
    pap: '#extended-script-title-pap',
    garage: '#extended-script-title-garage',
    wardrobe: '#extended-script-title-wardrobe'
};
const EXTENDED_DEFAULT_LOGO_SOURCE = 'https://www.junnho.com/assets/images/logoBlanc.png';
const EXTENDED_MAX_LOGO_SOURCE_LENGTH = 450000;
const EXTENDED_MAX_LOGO_URL_LENGTH = 2048;
const EXTENDED_MAX_LOGO_FILE_SIZE = 12 * 1024 * 1024;
const EXTENDED_MAX_LOGO_PIXELS = 20000000;
const EXTENDED_ALLOWED_LOGO_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function normalizeExtendedBool(value, fallback) {
    if (value === undefined || value === null) return fallback === true;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on') return true;
        if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off') return false;
    }
    return fallback === true;
}

function normalizeExtendedAgencyMapStyle(value, fallback) {
    const safeFallback = ['satellite', 'default', 'reliefs'].includes(fallback) ? fallback : 'satellite';
    return ['satellite', 'default', 'reliefs'].includes(value) ? value : safeFallback;
}

function normalizeExtendedLogoSource(value, fallback) {
    const fallbackSource = (typeof fallback === 'string' && fallback.trim() !== '')
        ? fallback.trim()
        : EXTENDED_DEFAULT_LOGO_SOURCE;
    if (typeof value !== 'string') {
        return fallbackSource;
    }

    const cleaned = value
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .trim();
    if (cleaned === '' || cleaned.length > EXTENDED_MAX_LOGO_SOURCE_LENGTH) {
        return fallbackSource;
    }

    const lowered = cleaned.toLowerCase();
    if (lowered.startsWith('https://') && cleaned.length <= EXTENDED_MAX_LOGO_URL_LENGTH) {
        return cleaned;
    }

    if (/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(cleaned)) {
        return cleaned;
    }

    return fallbackSource;
}

function isExtendedLogoDataUri(value) {
    return typeof value === 'string' && /^data:image\/(?:png|jpeg|webp);base64,/i.test(value);
}

function setExtendedLogoPreview(source, isEnabled) {
    const preview = $('#extended-logo-preview');
    if (!preview.length) return;

    if (isEnabled !== true) {
        preview.attr('src', '');
        preview.hide();
        return;
    }

    const resolved = normalizeExtendedLogoSource(source, EXTENDED_DEFAULT_LOGO_SOURCE);
    preview.attr('src', resolved);
    preview.show();
}

function applyExtendedLogoSourceToInputs(source) {
    const resolved = normalizeExtendedLogoSource(source, EXTENDED_DEFAULT_LOGO_SOURCE);
    const logoUrlInput = $('#extended-logo-url');
    const logoDataInput = $('#extended-logo-data');

    if (isExtendedLogoDataUri(resolved)) {
        logoDataInput.val(resolved);
        logoUrlInput.val('');
    } else if (resolved === EXTENDED_DEFAULT_LOGO_SOURCE) {
        logoDataInput.val('');
        logoUrlInput.val('');
    } else {
        logoDataInput.val('');
        logoUrlInput.val(resolved);
    }

    setExtendedLogoPreview(resolved, $('#extended-logo-enabled').is(':checked'));
}

function readExtendedLogoSourceFromInputs() {
    const logoData = ($('#extended-logo-data').val() || '').toString().trim();
    const logoUrl = ($('#extended-logo-url').val() || '').toString().trim();
    const candidate = logoData !== '' ? logoData : logoUrl;
    return normalizeExtendedLogoSource(candidate, EXTENDED_DEFAULT_LOGO_SOURCE);
}

function setExtendedLogoInputsEnabled(canEdit, logoEnabled) {
    const editable = canEdit === true && logoEnabled === true;
    const settings = $('#extended-logo-settings');
    if (settings.length) {
        settings.toggle(logoEnabled === true);
    }
    $('#extended-logo-url').prop('disabled', !editable);
    $('#extended-logo-upload-btn').prop('disabled', !editable);
    $('#extended-logo-reset-btn').prop('disabled', !editable);
}

function loadImageFile(file) {
    return new Promise(function (resolve, reject) {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        image.onload = function () {
            URL.revokeObjectURL(objectUrl);
            resolve(image);
        };
        image.onerror = function () {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('image_load_failed'));
        };
        image.src = objectUrl;
    });
}

function exportCanvasAsDataUrl(canvas, quality, maxDimension) {
    const width = canvas.width;
    const height = canvas.height;
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const resized = document.createElement('canvas');
    resized.width = targetWidth;
    resized.height = targetHeight;
    const resizedCtx = resized.getContext('2d');
    if (!resizedCtx) {
        throw new Error('canvas_context_unavailable');
    }
    resizedCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight);

    let dataUrl = resized.toDataURL('image/webp', quality);
    if (!/^data:image\/webp/i.test(dataUrl)) {
        dataUrl = resized.toDataURL('image/png');
    }

    return dataUrl;
}

function compressExtendedLogoFile(file) {
    return loadImageFile(file).then(function (image) {
        const sourceWidth = image.naturalWidth || image.width;
        const sourceHeight = image.naturalHeight || image.height;
        if (sourceWidth < 1 || sourceHeight < 1 || sourceWidth * sourceHeight > EXTENDED_MAX_LOGO_PIXELS) {
            throw new Error('image_dimensions_invalid');
        }

        const baseCanvas = document.createElement('canvas');
        baseCanvas.width = sourceWidth;
        baseCanvas.height = sourceHeight;
        const ctx = baseCanvas.getContext('2d');
        if (!ctx) {
            throw new Error('canvas_context_unavailable');
        }
        ctx.drawImage(image, 0, 0);

        const attempts = [
            { quality: 0.92, maxDimension: 512 },
            { quality: 0.88, maxDimension: 512 },
            { quality: 0.84, maxDimension: 460 },
            { quality: 0.8, maxDimension: 420 },
            { quality: 0.76, maxDimension: 384 }
        ];

        let candidate = '';
        for (let i = 0; i < attempts.length; i += 1) {
            const current = attempts[i];
            candidate = exportCanvasAsDataUrl(baseCanvas, current.quality, current.maxDimension);
            if (candidate.length <= EXTENDED_MAX_LOGO_SOURCE_LENGTH) {
                return candidate;
            }
        }

        return candidate;
    });
}

function refreshExtendedTranslations() {
    $('#extended-tab-label').text(getExtendedTranslation('extended_tab'));
    $('#tab-extended .sidebar-item[data-section="extended-branding"] span').text(
        getExtendedTranslation('extended_branding')
    );
    $('#tab-extended .sidebar-item[data-section="extended-personalization"] span').text(
        getExtendedTranslation('extended_personalization')
    );
    $('#section-extended-personalization h3').text(
        getExtendedTranslation('extended_personalization_title')
    );
    $('#section-extended-personalization [data-translate="extended_background_label"]').text(
        getExtendedTranslation('extended_background_label')
    );
    $('#section-extended-personalization [data-translate="extended_background_help"]').text(
        getExtendedTranslation('extended_background_help')
    );
    $('#section-extended-personalization [data-translate="extended_background_monochrome_label"]').text(
        getExtendedTranslation('extended_background_monochrome_label')
    );
    $('#section-extended-personalization [data-translate="extended_background_monochrome_help"]').text(
        getExtendedTranslation('extended_background_monochrome_help')
    );
    $('#section-extended-personalization [data-translate="extended_background_aurora"]').text(
        getExtendedTranslation('extended_background_aurora')
    );
    $('#section-extended-personalization [data-translate="extended_background_constellation"]').text(
        getExtendedTranslation('extended_background_constellation')
    );
    $('#section-extended-personalization [data-translate="extended_background_silk"]').text(
        getExtendedTranslation('extended_background_silk')
    );
    $('#section-extended-personalization [data-translate="extended_background_prism"]').text(
        getExtendedTranslation('extended_background_prism')
    );
    $('#section-extended-personalization [data-translate="extended_background_halo"]').text(
        getExtendedTranslation('extended_background_halo')
    );
    $('#section-extended-personalization [data-translate="extended_background_crystal"]').text(
        getExtendedTranslation('extended_background_crystal')
    );
    $('#section-extended-personalization [data-translate="extended_background_solar"]').text(
        getExtendedTranslation('extended_background_solar')
    );
    $('#section-extended-personalization [data-translate="extended_background_chrome"]').text(
        getExtendedTranslation('extended_background_chrome')
    );
    $('#section-extended-personalization [data-translate="extended_background_rain"]').text(
        getExtendedTranslation('extended_background_rain')
    );
    $('#section-extended-personalization [data-translate="extended_background_zen"]').text(
        getExtendedTranslation('extended_background_zen')
    );
    $('#tab-extended .sidebar-item[data-section="extended-maps"] span').text(
        getExtendedTranslation('extended_maps')
    );
    $('#tab-extended .sidebar-item[data-section="extended-commands"] span').text(
        getExtendedTranslation('extended_commands')
    );
    $('#section-extended-commands h3').text(
        getExtendedTranslation('extended_commands_title')
    );
    $('#section-extended-commands [data-translate="extended_admin_menu_command_label"]').text(
        getExtendedTranslation('extended_admin_menu_command_label')
    );
    $('#section-extended-commands [data-translate="extended_admin_menu_command_help"]').text(
        getExtendedTranslation('extended_admin_menu_command_help')
    );
    $('#section-extended-maps h3').text(getExtendedTranslation('extended_maps_title'));
    $('#section-extended-maps [data-translate="extended_manage_map_toggle_label"]').text(
        getExtendedTranslation('extended_manage_map_toggle_label')
    );
    $('#section-extended-maps [data-translate="extended_manage_map_toggle_help"]').text(
        getExtendedTranslation('extended_manage_map_toggle_help')
    );
    $('#section-extended-maps [data-translate="extended_manage_map_style_label"]').text(
        getExtendedTranslation('extended_manage_map_style_label')
    );
    $('#section-extended-maps [data-translate="extended_manage_map_style_help"]').text(
        getExtendedTranslation('extended_manage_map_style_help')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_toggle_label"]').text(
        getExtendedTranslation('extended_agency_map_toggle_label')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_toggle_help"]').text(
        getExtendedTranslation('extended_agency_map_toggle_help')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_style_label"]').text(
        getExtendedTranslation('extended_agency_map_style_label')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_style_help"]').text(
        getExtendedTranslation('extended_agency_map_style_help')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_default_view_label"]').text(
        getExtendedTranslation('extended_agency_map_default_view_label')
    );
    $('#section-extended-maps [data-translate="extended_agency_map_default_view_help"]').text(
        getExtendedTranslation('extended_agency_map_default_view_help')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_toggle_label"]').text(
        getExtendedTranslation('extended_pap_map_toggle_label')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_toggle_help"]').text(
        getExtendedTranslation('extended_pap_map_toggle_help')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_style_label"]').text(
        getExtendedTranslation('extended_pap_map_style_label')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_style_help"]').text(
        getExtendedTranslation('extended_pap_map_style_help')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_default_view_label"]').text(
        getExtendedTranslation('extended_pap_map_default_view_label')
    );
    $('#section-extended-maps [data-translate="extended_pap_map_default_view_help"]').text(
        getExtendedTranslation('extended_pap_map_default_view_help')
    );
    $('#extended-settings-title').text(getExtendedTranslation('extended_settings_title'));
    $('#extended-script-title-label').text(getExtendedTranslation('extended_script_title_label'));
    $('#extended-script-title-help').text(
        getExtendedTranslation('extended_script_title_help')
    );
    $('#extended-per-menu-toggle-label').text(
        getExtendedTranslation('extended_per_menu_toggle_label')
    );
    $('#extended-per-menu-toggle-help').text(
        getExtendedTranslation('extended_per_menu_toggle_help')
    );
    $('#extended-square-dot-toggle-label').text(
        getExtendedTranslation('extended_square_dot_toggle_label')
    );
    $('#extended-square-dot-toggle-help').text(
        getExtendedTranslation('extended_square_dot_toggle_help')
    );
    $('#extended-logo-toggle-label').text(
        getExtendedTranslation('extended_logo_toggle_label')
    );
    $('#extended-logo-toggle-help').text(
        getExtendedTranslation('extended_logo_toggle_help')
    );
    $('#extended-logo-url-label').text(
        getExtendedTranslation('extended_logo_url_label')
    );
    $('#extended-logo-url-help').text(
        getExtendedTranslation('extended_logo_url_help')
    );
    $('#extended-logo-upload-btn').text(
        getExtendedTranslation('extended_logo_upload_btn')
    );
    $('#extended-logo-reset-btn').text(
        getExtendedTranslation('extended_logo_reset_btn')
    );
    $('#extended-script-title-nh-label').text(
        getExtendedTranslation('extended_script_title_nh_label')
    );
    $('#extended-script-title-agency-label').text(
        getExtendedTranslation('extended_script_title_agency_label')
    );
    $('#extended-script-title-pap-label').text(
        getExtendedTranslation('extended_script_title_pap_label')
    );
    $('#extended-script-title-garage-label').text(
        getExtendedTranslation('extended_script_title_garage_label')
    );
    $('#extended-script-title-wardrobe-label').text(
        getExtendedTranslation('extended_script_title_wardrobe_label')
    );
}

function setExtendedStatus(message, statusType, options) {
    const opts = options || {};
    const status = $('#extended-title-status');
    if (!status.length) {
        if (opts.notify !== true || statusType !== 'error' || !message) return;

        const now = Date.now();
        const lastMessage = window.__nhExtendedLastErrorMessage || '';
        const lastAt = Number(window.__nhExtendedLastErrorAt) || 0;
        if (lastMessage === message && (now - lastAt) < 2500) {
            return;
        }

        window.__nhExtendedLastErrorMessage = message;
        window.__nhExtendedLastErrorAt = now;

        $.post('https://next_housing/notify', JSON.stringify({
            message: message,
            type: 'error',
            duration: 3000
        }));
        return;
    }

    status.text(message || '');
    status.removeClass('error success');

    if (!message) return;
    if (statusType === 'error') {
        status.addClass('error');
    } else if (statusType === 'success') {
        status.addClass('success');
    }
}

function normalizeExtendedTitle(value) {
    const fallback = 'Next Housing';
    const trimmed = (value || '').toString().replace(/\s+/g, ' ').trim();
    return trimmed.length > 0 ? trimmed : fallback;
}

function normalizeExtendedMenuTitles(menuTitles, fallbackTitle) {
    const fallback = normalizeExtendedTitle(fallbackTitle || 'Next Housing');
    const normalized = {
        nh: fallback,
        agency: fallback,
        pap: fallback,
        garage: fallback,
        wardrobe: fallback
    };

    if (!menuTitles || typeof menuTitles !== 'object') {
        return normalized;
    }

    EXTENDED_MENU_CONTEXTS.forEach(function (context) {
        if (Object.prototype.hasOwnProperty.call(menuTitles, context)) {
            normalized[context] = normalizeExtendedTitle(menuTitles[context] || fallback);
        }
    });

    return normalized;
}

function cloneExtendedPayload(payload) {
    const source = payload || {};
    const title = normalizeExtendedTitle(source.title || 'Next Housing');
    return {
        title: title,
        perMenuEnabled: source.perMenuEnabled === true,
        squareDotEnabled: normalizeExtendedBool(source.squareDotEnabled, true),
        logoEnabled: normalizeExtendedBool(source.logoEnabled, true),
        agencyMapEnabled: normalizeExtendedBool(source.agencyMapEnabled, false),
        agencyMapStyle: normalizeExtendedAgencyMapStyle(source.agencyMapStyle, 'satellite'),
        agencyMapDefaultView: normalizeExtendedBool(source.agencyMapDefaultView, false),
        papMapEnabled: normalizeExtendedBool(source.papMapEnabled, false),
        papMapStyle: normalizeExtendedAgencyMapStyle(source.papMapStyle, 'satellite'),
        papMapDefaultView: normalizeExtendedBool(source.papMapDefaultView, false),
        manageMapEnabled: normalizeExtendedBool(source.manageMapEnabled, false),
        manageMapStyle: normalizeExtendedAgencyMapStyle(source.manageMapStyle, 'satellite'),
        backgroundStyle: normalizeExtendedBackgroundStyle(source.backgroundStyle, 'aurora'),
        backgroundMonochrome: normalizeExtendedBool(source.backgroundMonochrome, true),
        backgroundTransparency: normalizeExtendedBool(source.backgroundTransparency, false),
        logoSource: normalizeExtendedLogoSource(source.logoSource, EXTENDED_DEFAULT_LOGO_SOURCE),
        menuTitles: normalizeExtendedMenuTitles(source.menuTitles, title)
    };
}

function buildExtendedPayloadFromState(state) {
    const currentState = state || {};
    const title = normalizeExtendedTitle(currentState.title || 'Next Housing');
    return {
        title: title,
        perMenuEnabled: normalizeExtendedBool(currentState.perMenuEnabled, false),
        squareDotEnabled: normalizeExtendedBool(currentState.squareDotEnabled, true),
        logoEnabled: normalizeExtendedBool(currentState.logoEnabled, true),
        agencyMapEnabled: normalizeExtendedBool(currentState.agencyMapEnabled, false),
        agencyMapStyle: normalizeExtendedAgencyMapStyle(currentState.agencyMapStyle, 'satellite'),
        agencyMapDefaultView: normalizeExtendedBool(currentState.agencyMapDefaultView, false),
        papMapEnabled: normalizeExtendedBool(currentState.papMapEnabled, false),
        papMapStyle: normalizeExtendedAgencyMapStyle(currentState.papMapStyle, 'satellite'),
        papMapDefaultView: normalizeExtendedBool(currentState.papMapDefaultView, false),
        manageMapEnabled: normalizeExtendedBool(currentState.manageMapEnabled, false),
        manageMapStyle: normalizeExtendedAgencyMapStyle(currentState.manageMapStyle, 'satellite'),
        backgroundStyle: normalizeExtendedBackgroundStyle(currentState.backgroundStyle, 'aurora'),
        backgroundMonochrome: normalizeExtendedBool(currentState.backgroundMonochrome, true),
        backgroundTransparency: normalizeExtendedBool(currentState.backgroundTransparency, false),
        logoSource: normalizeExtendedLogoSource(currentState.logoSource, EXTENDED_DEFAULT_LOGO_SOURCE),
        menuTitles: normalizeExtendedMenuTitles(currentState.menuTitles, title)
    };
}

function readExtendedPayloadFromInputs() {
    const title = normalizeExtendedTitle($('#extended-script-title').val());
    const perMenuEnabled = $('#extended-per-menu-titles-enabled').is(':checked');
    const squareDotEnabled = $('#extended-square-dot-enabled').is(':checked');
    const logoEnabled = $('#extended-logo-enabled').is(':checked');
    const agencyMapEnabled = $('#extended-agency-map-enabled').is(':checked');
    const agencyMapStyle = normalizeExtendedAgencyMapStyle($('#extended-agency-map-style').val(), 'satellite');
    const agencyMapDefaultView = $('#extended-agency-map-default-view').is(':checked');
    const papMapEnabled = $('#extended-pap-map-enabled').is(':checked');
    const papMapStyle = normalizeExtendedAgencyMapStyle($('#extended-pap-map-style').val(), 'satellite');
    const papMapDefaultView = $('#extended-pap-map-default-view').is(':checked');
    const manageMapEnabled = $('#extended-manage-map-enabled').is(':checked');
    const manageMapStyle = normalizeExtendedAgencyMapStyle($('#extended-manage-map-style').val(), 'satellite');
    const backgroundStyle = normalizeExtendedBackgroundStyle($('input[name="extended-background-style"]:checked').val(), 'aurora');
    const backgroundMonochrome = $('#extended-background-monochrome').is(':checked');
    const backgroundTransparency = $('#extended-background-transparency').is(':checked');
    const logoSource = readExtendedLogoSourceFromInputs();
    const menuTitlesInput = {};

    EXTENDED_MENU_CONTEXTS.forEach(function (context) {
        const selector = EXTENDED_MENU_INPUTS[context];
        const input = $(selector);
        menuTitlesInput[context] = input.length ? input.val() : title;
    });

    return {
        title: title,
        perMenuEnabled: perMenuEnabled,
        squareDotEnabled: squareDotEnabled,
        logoEnabled: logoEnabled,
        agencyMapEnabled: agencyMapEnabled,
        agencyMapStyle: agencyMapStyle,
        agencyMapDefaultView: agencyMapDefaultView,
        papMapEnabled: papMapEnabled,
        papMapStyle: papMapStyle,
        papMapDefaultView: papMapDefaultView,
        manageMapEnabled: manageMapEnabled,
        manageMapStyle: manageMapStyle,
        backgroundStyle: backgroundStyle,
        backgroundMonochrome: backgroundMonochrome,
        backgroundTransparency: backgroundTransparency,
        logoSource: logoSource,
        menuTitles: normalizeExtendedMenuTitles(menuTitlesInput, title)
    };
}

function applyExtendedPayloadToInputs(payload, maxLength, isEditable) {
    const normalizedPayload = cloneExtendedPayload(payload);
    const allowEdit = isEditable === true;
    const perMenuEnabled = normalizedPayload.perMenuEnabled === true;
    const squareDotEnabled = normalizedPayload.squareDotEnabled === true;
    const logoEnabled = normalizedPayload.logoEnabled === true;
    const agencyMapEnabled = normalizedPayload.agencyMapEnabled === true;
    const agencyMapStyle = normalizedPayload.agencyMapStyle;
    const agencyMapDefaultView = normalizedPayload.agencyMapDefaultView === true;
    const papMapEnabled = normalizedPayload.papMapEnabled === true;
    const papMapStyle = normalizedPayload.papMapStyle;
    const papMapDefaultView = normalizedPayload.papMapDefaultView === true;
    const manageMapEnabled = normalizedPayload.manageMapEnabled === true;
    const manageMapStyle = normalizedPayload.manageMapStyle;
    const backgroundStyle = normalizedPayload.backgroundStyle;
    const backgroundMonochrome = normalizedPayload.backgroundMonochrome === true;
    const backgroundTransparency = normalizedPayload.backgroundTransparency === true;

    $('#extended-script-title').val(normalizedPayload.title);
    $('#extended-script-title').attr('maxlength', maxLength);
    $('#extended-script-title').prop('disabled', !allowEdit);

    $('#extended-per-menu-titles-enabled').prop('checked', perMenuEnabled);
    $('#extended-per-menu-titles-enabled').prop('disabled', !allowEdit);
    $('#extended-square-dot-enabled').prop('checked', squareDotEnabled);
    $('#extended-square-dot-enabled').prop('disabled', !allowEdit);
    $('#extended-logo-enabled').prop('checked', logoEnabled);
    $('#extended-logo-enabled').prop('disabled', !allowEdit);
    $('#extended-agency-map-enabled').prop('checked', agencyMapEnabled);
    $('#extended-agency-map-enabled').prop('disabled', !allowEdit);
    $('#extended-agency-map-style').val(agencyMapStyle);
    $('#extended-agency-map-style').prop('disabled', !allowEdit);
    $('#extended-agency-map-default-view').prop('checked', agencyMapDefaultView);
    $('#extended-agency-map-default-view').prop('disabled', !allowEdit);
    $('#extended-pap-map-enabled').prop('checked', papMapEnabled);
    $('#extended-pap-map-enabled').prop('disabled', !allowEdit);
    $('#extended-pap-map-style').val(papMapStyle);
    $('#extended-pap-map-style').prop('disabled', !allowEdit);
    $('#extended-pap-map-default-view').prop('checked', papMapDefaultView);
    $('#extended-pap-map-default-view').prop('disabled', !allowEdit);
    $('#extended-manage-map-enabled').prop('checked', manageMapEnabled);
    $('#extended-manage-map-enabled').prop('disabled', !allowEdit);
    $('#extended-manage-map-style').val(manageMapStyle);
    $('#extended-manage-map-style').prop('disabled', !allowEdit);
    $('input[name="extended-background-style"]').prop('checked', false).prop('disabled', !allowEdit);
    $(`input[name="extended-background-style"][value="${backgroundStyle}"]`).prop('checked', true);
    $('.extended-background-card').removeClass('is-selected');
    $(`.extended-background-card[data-background-style="${backgroundStyle}"]`).addClass('is-selected');
    $('#extended-background-monochrome').prop('checked', backgroundMonochrome).prop('disabled', !allowEdit);
    $('#extended-background-transparency').prop('checked', backgroundTransparency).prop('disabled', !allowEdit);
    applyExtendedLogoSourceToInputs(normalizedPayload.logoSource);
    setExtendedLogoInputsEnabled(allowEdit, logoEnabled);

    const menuFields = $('#extended-menu-titles-settings');
    if (menuFields.length) {
        menuFields.toggle(perMenuEnabled);
    }

    EXTENDED_MENU_CONTEXTS.forEach(function (context) {
        const selector = EXTENDED_MENU_INPUTS[context];
        const input = $(selector);
        if (!input.length) return;
        input.val(normalizedPayload.menuTitles[context]);
        input.attr('maxlength', maxLength);
        input.prop('disabled', !(allowEdit && perMenuEnabled));
    });
}

function extendedPayloadEquals(left, right) {
    const a = cloneExtendedPayload(left);
    const b = cloneExtendedPayload(right);
    if (a.title !== b.title) return false;
    if (a.perMenuEnabled !== b.perMenuEnabled) return false;
    if (a.squareDotEnabled !== b.squareDotEnabled) return false;
    if (a.logoEnabled !== b.logoEnabled) return false;
    if (a.agencyMapEnabled !== b.agencyMapEnabled) return false;
    if (a.agencyMapStyle !== b.agencyMapStyle) return false;
    if (a.agencyMapDefaultView !== b.agencyMapDefaultView) return false;
    if (a.papMapEnabled !== b.papMapEnabled) return false;
    if (a.papMapStyle !== b.papMapStyle) return false;
    if (a.papMapDefaultView !== b.papMapDefaultView) return false;
    if (a.manageMapEnabled !== b.manageMapEnabled) return false;
    if (a.manageMapStyle !== b.manageMapStyle) return false;
    if (a.backgroundStyle !== b.backgroundStyle) return false;
    if (a.backgroundMonochrome !== b.backgroundMonochrome) return false;
    if (a.backgroundTransparency !== b.backgroundTransparency) return false;
    if (a.logoSource !== b.logoSource) return false;

    for (let i = 0; i < EXTENDED_MENU_CONTEXTS.length; i += 1) {
        const context = EXTENDED_MENU_CONTEXTS[i];
        if ((a.menuTitles && a.menuTitles[context]) !== (b.menuTitles && b.menuTitles[context])) {
            return false;
        }
    }

    return true;
}

window.applyExtendedTabState = function (state) {
    const extState = state || {};
    const isAvailable = extState.available === true;
    const canEdit = extState.canEdit === true;
    const titleValue = normalizeExtendedTitle(extState.title || 'Next Housing');
    const perMenuEnabled = normalizeExtendedBool(extState.perMenuEnabled, false);
    const squareDotEnabled = normalizeExtendedBool(extState.squareDotEnabled, true);
    const logoEnabled = normalizeExtendedBool(extState.logoEnabled, true);
    const agencyMapEnabled = normalizeExtendedBool(extState.agencyMapEnabled, false);
    const agencyMapStyle = normalizeExtendedAgencyMapStyle(extState.agencyMapStyle, 'satellite');
    const agencyMapDefaultView = normalizeExtendedBool(extState.agencyMapDefaultView, false);
    const papMapEnabled = normalizeExtendedBool(extState.papMapEnabled, false);
    const papMapStyle = normalizeExtendedAgencyMapStyle(extState.papMapStyle, 'satellite');
    const papMapDefaultView = normalizeExtendedBool(extState.papMapDefaultView, false);
    const manageMapEnabled = normalizeExtendedBool(extState.manageMapEnabled, false);
    const manageMapStyle = normalizeExtendedAgencyMapStyle(extState.manageMapStyle, 'satellite');
    const backgroundStyle = normalizeExtendedBackgroundStyle(extState.backgroundStyle, 'aurora');
    const backgroundMonochrome = normalizeExtendedBool(extState.backgroundMonochrome, true);
    const backgroundTransparency = normalizeExtendedBool(extState.backgroundTransparency, false);
    const logoSource = normalizeExtendedLogoSource(extState.logoSource, EXTENDED_DEFAULT_LOGO_SOURCE);
    const normalizedMenuTitles = normalizeExtendedMenuTitles(extState.menuTitles, titleValue);
    const maxLength = Number.isFinite(Number(extState.maxLength)) ? Number(extState.maxLength) : 48;

    refreshExtendedTranslations();

    const tabButton = $(".tab-btn[data-tab='extended']");
    if (isAvailable) {
        tabButton.show();
    } else {
        tabButton.hide();
        if ($(".tab-btn.active").data('tab') === 'extended') {
            activateTab('edit');
        }
    }

    queueListModeButtonLayoutUpdate();

    applyExtendedPayloadToInputs({
        title: titleValue,
        perMenuEnabled: perMenuEnabled,
        squareDotEnabled: squareDotEnabled,
        logoEnabled: logoEnabled,
        agencyMapEnabled: agencyMapEnabled,
        agencyMapStyle: agencyMapStyle,
        agencyMapDefaultView: agencyMapDefaultView,
        papMapEnabled: papMapEnabled,
        papMapStyle: papMapStyle,
        papMapDefaultView: papMapDefaultView,
        manageMapEnabled: manageMapEnabled,
        manageMapStyle: manageMapStyle,
        backgroundStyle: backgroundStyle,
        backgroundMonochrome: backgroundMonochrome,
        backgroundTransparency: backgroundTransparency,
        logoSource: logoSource,
        menuTitles: normalizedMenuTitles
    }, maxLength, isAvailable && canEdit);

    if (!isAvailable) {
        setExtendedStatus(getExtendedTranslation('extended_status_not_detected'), 'error');
        return;
    }

    if (!canEdit) {
        setExtendedStatus(getExtendedTranslation('extended_status_profile_locked'), 'error');
        return;
    }

    setExtendedStatus(getExtendedTranslation('extended_status_enabled'), 'success');
};

function initializeExtendedSettings() {
    refreshExtendedTranslations();
    initializeExtendedCommands();

    if (typeof window.fetchExtendedState !== 'function') {
        window.applyExtendedTabState({
            available: false,
            canEdit: false,
            title: 'Next Housing',
            perMenuEnabled: false,
            squareDotEnabled: true,
            logoEnabled: false,
            agencyMapEnabled: false,
            agencyMapStyle: 'satellite',
            agencyMapDefaultView: false,
            papMapEnabled: false,
            papMapStyle: 'satellite',
            papMapDefaultView: false,
            manageMapEnabled: false,
            manageMapStyle: 'satellite',
            backgroundStyle: 'aurora',
            backgroundMonochrome: true,
            backgroundTransparency: false,
            logoSource: EXTENDED_DEFAULT_LOGO_SOURCE,
            menuTitles: normalizeExtendedMenuTitles({}, 'Next Housing'),
            maxLength: 48,
        });
        return;
    }

    setExtendedStatus(getExtendedTranslation('extended_status_loading'), '');
    window.fetchExtendedState(true).done(function (state) {
        window.applyExtendedTabState(state);
    });
}

window.saveExtendedScriptTitle = function (options) {
    const opts = options || {};
    const titleInput = $('#extended-script-title');
    if (!titleInput.length) return;

    const payloadToSave = readExtendedPayloadFromInputs();
    const currentState = window.nhExtendedState || {};
    const currentPayload = buildExtendedPayloadFromState(currentState);

    if (currentState.available !== true || currentState.canEdit !== true) {
        if (opts.refresh !== false && typeof window.fetchExtendedState === 'function') {
            window.fetchExtendedState(true).done(function (state) {
                if (state && state.available === true && state.canEdit === true) {
                    window.saveExtendedScriptTitle({
                        force: opts.force === true,
                        refresh: false,
                    });
                    return;
                }

                setExtendedStatus(
                    getExtendedTranslation('extended_status_update_blocked'),
                    'error',
                    { notify: true }
                );
            });
            return;
        }

        setExtendedStatus(
            getExtendedTranslation('extended_status_update_blocked'),
            'error',
            { notify: true }
        );
        return;
    }

    if (opts.force !== true && extendedPayloadEquals(payloadToSave, currentPayload)) {
        return;
    }

    applyExtendedPayloadToInputs(payloadToSave, Number(currentState.maxLength) || 48, true);

    if (window.__nhExtendedSaveInFlight === true) {
        window.__nhExtendedQueuedPayload = cloneExtendedPayload(payloadToSave);
        return;
    }

    window.__nhExtendedSaveInFlight = true;

    $.post('https://next_housing/saveExtendedScriptTitle', JSON.stringify({
        title: payloadToSave.title,
        perMenuEnabled: payloadToSave.perMenuEnabled,
        squareDotEnabled: payloadToSave.squareDotEnabled,
        logoEnabled: payloadToSave.logoEnabled,
        agencyMapEnabled: payloadToSave.agencyMapEnabled,
        agencyMapStyle: payloadToSave.agencyMapStyle,
        agencyMapDefaultView: payloadToSave.agencyMapDefaultView,
        papMapEnabled: payloadToSave.papMapEnabled,
        papMapStyle: payloadToSave.papMapStyle,
        papMapDefaultView: payloadToSave.papMapDefaultView,
        manageMapEnabled: payloadToSave.manageMapEnabled,
        manageMapStyle: payloadToSave.manageMapStyle,
        backgroundStyle: payloadToSave.backgroundStyle,
        backgroundMonochrome: payloadToSave.backgroundMonochrome,
        backgroundTransparency: payloadToSave.backgroundTransparency,
        logoSource: payloadToSave.logoSource,
        menuTitles: payloadToSave.menuTitles
    }), function (resp) {
        let data = null;
        try {
            data = typeof resp === 'string' ? JSON.parse(resp) : resp;
        } catch (_) {
            data = null;
        }

        if (!data || data.success !== true) {
            const latestPayload = readExtendedPayloadFromInputs();
            if (!extendedPayloadEquals(latestPayload, payloadToSave)) {
                window.__nhExtendedQueuedPayload = cloneExtendedPayload(latestPayload);
                return;
            }
            window.__nhExtendedPendingBackground = null;
            if (typeof window.fetchExtendedState === 'function') {
                window.fetchExtendedState(true).done(function (state) {
                    window.applyExtendedTabState(state);
                });
            }
            return;
        }

        const resolvedPayload = {
            title: normalizeExtendedTitle(data.title || payloadToSave.title),
            perMenuEnabled: (data.perMenuEnabled !== undefined)
                ? normalizeExtendedBool(data.perMenuEnabled, payloadToSave.perMenuEnabled)
                : payloadToSave.perMenuEnabled,
            squareDotEnabled: (data.squareDotEnabled !== undefined)
                ? normalizeExtendedBool(data.squareDotEnabled, payloadToSave.squareDotEnabled)
                : payloadToSave.squareDotEnabled,
            logoEnabled: (data.logoEnabled !== undefined)
                ? normalizeExtendedBool(data.logoEnabled, payloadToSave.logoEnabled)
                : payloadToSave.logoEnabled,
            agencyMapEnabled: (data.agencyMapEnabled !== undefined)
                ? normalizeExtendedBool(data.agencyMapEnabled, payloadToSave.agencyMapEnabled)
                : payloadToSave.agencyMapEnabled,
            agencyMapStyle: normalizeExtendedAgencyMapStyle(data.agencyMapStyle, payloadToSave.agencyMapStyle),
            agencyMapDefaultView: (data.agencyMapDefaultView !== undefined)
                ? normalizeExtendedBool(data.agencyMapDefaultView, payloadToSave.agencyMapDefaultView)
                : payloadToSave.agencyMapDefaultView,
            papMapEnabled: (data.papMapEnabled !== undefined)
                ? normalizeExtendedBool(data.papMapEnabled, payloadToSave.papMapEnabled)
                : payloadToSave.papMapEnabled,
            papMapStyle: normalizeExtendedAgencyMapStyle(data.papMapStyle, payloadToSave.papMapStyle),
            papMapDefaultView: (data.papMapDefaultView !== undefined)
                ? normalizeExtendedBool(data.papMapDefaultView, payloadToSave.papMapDefaultView)
                : payloadToSave.papMapDefaultView,
            manageMapEnabled: (data.manageMapEnabled !== undefined)
                ? normalizeExtendedBool(data.manageMapEnabled, payloadToSave.manageMapEnabled)
                : payloadToSave.manageMapEnabled,
            manageMapStyle: normalizeExtendedAgencyMapStyle(data.manageMapStyle, payloadToSave.manageMapStyle),
            backgroundStyle: normalizeExtendedBackgroundStyle(data.backgroundStyle, payloadToSave.backgroundStyle),
            backgroundMonochrome: (data.backgroundMonochrome !== undefined)
                ? normalizeExtendedBool(data.backgroundMonochrome, payloadToSave.backgroundMonochrome)
                : payloadToSave.backgroundMonochrome,
            backgroundTransparency: (data.backgroundTransparency !== undefined)
                ? normalizeExtendedBool(data.backgroundTransparency, payloadToSave.backgroundTransparency)
                : payloadToSave.backgroundTransparency,
            logoSource: normalizeExtendedLogoSource(
                data.logoSource || payloadToSave.logoSource,
                EXTENDED_DEFAULT_LOGO_SOURCE
            ),
            menuTitles: normalizeExtendedMenuTitles(data.menuTitles || payloadToSave.menuTitles, data.title || payloadToSave.title)
        };

        const latestPayload = readExtendedPayloadFromInputs();
        if (!extendedPayloadEquals(latestPayload, payloadToSave)) {
            window.__nhExtendedQueuedPayload = cloneExtendedPayload(latestPayload);
            return;
        }
        window.__nhExtendedPendingBackground = null;

        if (typeof window.applyExtendedStatePayload === 'function') {
            window.applyExtendedStatePayload({
                available: true,
                title: resolvedPayload.title,
                perMenuEnabled: resolvedPayload.perMenuEnabled,
                squareDotEnabled: resolvedPayload.squareDotEnabled,
                logoEnabled: resolvedPayload.logoEnabled,
                agencyMapEnabled: resolvedPayload.agencyMapEnabled,
                agencyMapStyle: resolvedPayload.agencyMapStyle,
                agencyMapDefaultView: resolvedPayload.agencyMapDefaultView,
                papMapEnabled: resolvedPayload.papMapEnabled,
                papMapStyle: resolvedPayload.papMapStyle,
                papMapDefaultView: resolvedPayload.papMapDefaultView,
                manageMapEnabled: resolvedPayload.manageMapEnabled,
                manageMapStyle: resolvedPayload.manageMapStyle,
                backgroundStyle: resolvedPayload.backgroundStyle,
                backgroundMonochrome: resolvedPayload.backgroundMonochrome,
                backgroundTransparency: resolvedPayload.backgroundTransparency,
                logoSource: resolvedPayload.logoSource,
                menuTitles: resolvedPayload.menuTitles,
                canCustomize: currentState.canCustomize === true,
                canEdit: currentState.canEdit === true,
                maxLength: Number(currentState.maxLength) || 48
            });
        }

        if (typeof window.fetchExtendedState === 'function') {
            window.fetchExtendedState(true).done(function (state) {
                if (!extendedPayloadEquals(readExtendedPayloadFromInputs(), resolvedPayload)) return;
                window.applyExtendedTabState(state);
            });
            return;
        }
    }).fail(function () {
        const latestPayload = readExtendedPayloadFromInputs();
        if (!extendedPayloadEquals(latestPayload, payloadToSave)) {
            window.__nhExtendedQueuedPayload = cloneExtendedPayload(latestPayload);
        } else {
            window.__nhExtendedPendingBackground = null;
        }
        setExtendedStatus(
            getExtendedTranslation('extended_status_network_error'),
            'error',
            { notify: true }
        );
    }).always(function () {
        window.__nhExtendedSaveInFlight = false;
        const queuedPayload = window.__nhExtendedQueuedPayload;
        window.__nhExtendedQueuedPayload = null;
        if (queuedPayload && typeof queuedPayload === 'object') {
            const normalizedQueued = cloneExtendedPayload(queuedPayload);
            applyExtendedPayloadToInputs(
                normalizedQueued,
                Number((window.nhExtendedState && window.nhExtendedState.maxLength) || 48) || 48,
                true
            );
            window.saveExtendedScriptTitle({ force: true });
        }
    });
};



function parseToggleValue(value, fallback) {
    if (value === undefined || value === null) return fallback;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on') return true;
        if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off') return false;
    }
    return fallback;
}

function getToggleEnabledFromResponse(resp, fallback) {
    let payload = resp;
    if (typeof payload === 'string') {
        try {
            payload = JSON.parse(payload);
        } catch (_) {
        }
    }

    if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'enabled')) {
        return parseToggleValue(payload.enabled, fallback);
    }

    return parseToggleValue(payload, fallback);
}

function initializeSettingsLanguages() {
    $.post('https://next_housing/getLanguage', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.locale) {
                $('#language-select').val(data.locale);
            }
        } catch { }
    });
}

function initializeExtendedCommands() {
    $.post('https://next_housing/getAdminMenuCommand', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            const available = data && data.available === true;
            const canEdit = available && data.canEdit === true;
            $('#extended-admin-menu-command')
                .val(data && data.command ? data.command : 'nexthousing')
                .prop('disabled', !canEdit);
        } catch (_) {
            $('#extended-admin-menu-command').val('nexthousing').prop('disabled', true);
        }
    });
}

$(document).on('change', '#extended-admin-menu-command', function () {
    const input = $(this);
    const command = input.val().trim();
    $.post('https://next_housing/saveAdminMenuCommand', JSON.stringify({ command: command }), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.success === true && data.command) {
                input.val(data.command);
                return;
            }
            initializeExtendedCommands();
        } catch (_) {
            initializeExtendedCommands();
        }
    }).fail(initializeExtendedCommands);
});

window.nhGaragesEnabled = (window.nhGaragesEnabled !== false);
window.nhGarageShowAllVehiclesAvailable = (window.nhGarageShowAllVehiclesAvailable !== false);

window.nhApplyGarageShowAllVehiclesAvailability = function (isAvailable) {
    const available = isAvailable === true;
    window.nhGarageShowAllVehiclesAvailable = available;

    const showAllSetting = $('#garage-show-all-vehicles-setting');
    if (showAllSetting.length) {
        showAllSetting.toggle(available);
    }

    if (!available) {
        $('#garage-show-all-vehicles').prop('checked', false);
    }

    $('#garage-show-all-vehicles').prop('disabled', !available || window.nhGaragesEnabled !== true);
};

window.nhApplyGarageEnabledState = function (enabled, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const normalizedEnabled = enabled !== false;
    window.nhGaragesEnabled = normalizedEnabled;

    if (opts.syncToggle !== false) {
        $('#garage-enabled').prop('checked', normalizedEnabled);
    }

    $('#garage-show-all-vehicles').prop('disabled', !normalizedEnabled || window.nhGarageShowAllVehiclesAvailable === false);

    const createSection = $('#garage-create-section');
    if (createSection.length) {
        createSection.toggle(normalizedEnabled);
    }
    $('#garagex, #garagey, #garagez, #garageh').prop('disabled', !normalizedEnabled);

    const entranceSection = $('#entrance-coords-section');
    if (entranceSection.length) {
        if (normalizedEnabled) {
            entranceSection.css({
                'grid-column': '',
                'width': ''
            });
        } else {
            entranceSection.css({
                'grid-column': '1 / -1',
                'width': '100%'
            });
        }
    }

    const manageSection = $('#garage-coords-section');
    if (manageSection.length) {
        manageSection.css('display', normalizedEnabled ? 'flex' : 'none');
    }
    $('#garagex-manage, #garagey-manage, #garagez-manage, #garageh-manage').prop('disabled', !normalizedEnabled);
};

function initializeSettingsGarage() {
    const initToken = window.__nhSettingsInitToken || 0;
    const initialSettings = window.__nhInitialSettings || {};
    const fieldId = 'garage-enabled';
    const canApplyField = function () {
        if (typeof window.isSettingsInitTokenCurrent === 'function' && !window.isSettingsInitTokenCurrent(initToken)) {
            return false;
        }
        if (typeof window.hasSettingsFieldBeenTouched === 'function' && window.hasSettingsFieldBeenTouched(fieldId)) {
            return false;
        }
        return true;
    };

    if (initialSettings.garagesEnabledLoaded === true && canApplyField()) {
        const enabledFromSnapshot = parseToggleValue(initialSettings.garagesEnabled, true);
        if (typeof window.nhApplyGarageEnabledState === 'function') {
            window.nhApplyGarageEnabledState(enabledFromSnapshot, { syncToggle: true });
        } else {
            $('#garage-enabled').prop('checked', enabledFromSnapshot);
            window.nhGaragesEnabled = enabledFromSnapshot;
        }
    }

    $.post('https://next_housing/getGaragesEnabled', JSON.stringify({}), function (resp) {
        if (!canApplyField()) {
            return;
        }

        let enabled = true;
        try {
            enabled = getToggleEnabledFromResponse(resp, true);
        } catch (_) {
            enabled = true;
        }

        if (typeof window.nhApplyGarageEnabledState === 'function') {
            window.nhApplyGarageEnabledState(enabled, { syncToggle: true });
        } else {
            $('#garage-enabled').prop('checked', enabled);
            window.nhGaragesEnabled = enabled;
        }
    });

    $.post('https://next_housing/getGarageSystem', JSON.stringify({}), function (resp) {
        let system = 'esx';
        try {
            const payload = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (payload && typeof payload.system === 'string') {
                system = payload.system.toLowerCase();
            }
        } catch (_) {
            system = 'esx';
        }

        const showAllAvailable = system === 'qbcore';
        if (typeof window.nhApplyGarageShowAllVehiclesAvailability === 'function') {
            window.nhApplyGarageShowAllVehiclesAvailability(showAllAvailable);
        }

        if (!showAllAvailable) {
            return;
        }

        $.post('https://next_housing/getGarageShowAllVehicles', JSON.stringify({}), function (showAllResp) {
            try {
                $('#garage-show-all-vehicles').prop('checked', getToggleEnabledFromResponse(showAllResp, true));
            } catch (_) {
                $('#garage-show-all-vehicles').prop('checked', true);
            }
        });
    });
}

window.nhStashCustomCoordsEnabled = window.nhStashCustomCoordsEnabled === true;
window.nhStashInteriorCoordsOverrides = window.nhStashInteriorCoordsOverrides || {};
window.nhStashInteriorOptionsHtmlCache = window.nhStashInteriorOptionsHtmlCache || null;
window.nhLastStashCoordsSaveErrorAt = Number(window.nhLastStashCoordsSaveErrorAt) || 0;
window.nhWardrobeCustomCoordsEnabled = window.nhWardrobeCustomCoordsEnabled === true;
window.nhWardrobeInteriorCoordsOverrides = window.nhWardrobeInteriorCoordsOverrides || {};
window.nhWardrobeInteriorOptionsHtmlCache = window.nhWardrobeInteriorOptionsHtmlCache || null;
window.nhLastWardrobeCoordsSaveErrorAt = Number(window.nhLastWardrobeCoordsSaveErrorAt) || 0;

function normalizeStashInteriorCoordsOverrides(rawOverrides) {
    const normalized = {};
    const source = rawOverrides && typeof rawOverrides === 'object' ? rawOverrides : {};

    Object.keys(source).forEach(function (interiorId) {
        const interiorNum = parseInt(interiorId, 10);
        const coords = source[interiorId];
        const x = coords && Number(coords.x);
        const y = coords && Number(coords.y);
        const z = coords && Number(coords.z);
        if (Number.isFinite(interiorNum) && Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
            normalized[String(interiorNum)] = { x: x, y: y, z: z };
        }
    });

    return normalized;
}

function refreshStashInteriorSelectDropdown() {
    if (typeof window.refreshCustomDropdown === 'function') {
        window.refreshCustomDropdown('stash-global-interior-select');
    }
    if (typeof window.syncCustomDropdown === 'function') {
        window.syncCustomDropdown('stash-global-interior-select');
    }
}

function notifyStashCoordsSaveError() {
    const now = Date.now();
    if ((now - window.nhLastStashCoordsSaveErrorAt) < 1500) {
        return;
    }

    window.nhLastStashCoordsSaveErrorAt = now;

    const message = getTranslation('stash_coords_save_error');

    $.post('https://next_housing/notify', JSON.stringify({
        message: message,
        type: 'error',
        duration: 3000
    }));
}

function cloneStashInteriorOptionsFromCreateForm() {
    const targetSelect = $('#stash-global-interior-select');
    if (!targetSelect.length) {
        return;
    }

    const sourceSelect = $('#interior-select');
    if (!sourceSelect.length) {
        return;
    }

    const sourceOptionsHtml = sourceSelect.html();
    const normalizedSourceOptionsHtml = (typeof sourceOptionsHtml === 'string')
        ? sourceOptionsHtml.trim()
        : '';
    const previousValue = (targetSelect.val() || '').toString().trim();
    let shouldRefreshDropdown = false;

    if (normalizedSourceOptionsHtml === '') {
        if (window.nhStashInteriorOptionsHtmlCache !== '' || targetSelect.find('option').length > 0) {
            targetSelect.empty();
            window.nhStashInteriorOptionsHtmlCache = '';
            shouldRefreshDropdown = true;
        }
        if (shouldRefreshDropdown) {
            refreshStashInteriorSelectDropdown();
        }
        return;
    }

    if (window.nhStashInteriorOptionsHtmlCache !== sourceOptionsHtml) {
        targetSelect.html(sourceOptionsHtml);
        window.nhStashInteriorOptionsHtmlCache = sourceOptionsHtml;
        shouldRefreshDropdown = true;
    }

    if (previousValue.length > 0 && targetSelect.find('option[value="' + previousValue + '"]').length > 0) {
        const currentValue = (targetSelect.val() || '').toString().trim();
        if (currentValue !== previousValue) {
            targetSelect.val(previousValue);
            shouldRefreshDropdown = true;
        }
    }

    if (!targetSelect.val()) {
        const firstOption = targetSelect.find('option').first();
        if (firstOption.length) {
            const firstValue = (firstOption.val() || '').toString().trim();
            const currentValue = (targetSelect.val() || '').toString().trim();
            if (currentValue !== firstValue) {
                targetSelect.val(firstOption.val());
                shouldRefreshDropdown = true;
            }
        }
    }

    if (shouldRefreshDropdown) {
        refreshStashInteriorSelectDropdown();
    }
}

function getSelectedStashInteriorId() {
    const interiorValue = ($('#stash-global-interior-select').val() || '').toString().trim();
    const interiorNum = parseInt(interiorValue, 10);
    if (!Number.isFinite(interiorNum)) {
        return null;
    }
    return String(interiorNum);
}

function loadSelectedStashInteriorCoords() {
    cloneStashInteriorOptionsFromCreateForm();

    const interiorId = getSelectedStashInteriorId();
    const coords = interiorId ? window.nhStashInteriorCoordsOverrides[interiorId] : null;
    if (coords && Number.isFinite(Number(coords.x)) && Number.isFinite(Number(coords.y)) && Number.isFinite(Number(coords.z))) {
        $('#stash-global-x').val(Number(coords.x).toFixed(2));
        $('#stash-global-y').val(Number(coords.y).toFixed(2));
        $('#stash-global-z').val(Number(coords.z).toFixed(2));
    } else {
        $('#stash-global-x').val('');
        $('#stash-global-y').val('');
        $('#stash-global-z').val('');
    }
}

function updateStashGlobalCoordsVisibility() {
    const section = $('#stash-global-coords-settings');
    if (!section.length) {
        return;
    }

    const enabled = window.nhStashCustomCoordsEnabled === true;
    section.toggle(enabled);
    $('#stash-global-interior-select, #stash-global-x, #stash-global-y, #stash-global-z').prop('disabled', !enabled);

    if (enabled) {
        loadSelectedStashInteriorCoords();
    }
}

window.updateStashGlobalCoordsVisibility = updateStashGlobalCoordsVisibility;
window.nhLoadSelectedStashInteriorCoords = loadSelectedStashInteriorCoords;

window.nhSaveSelectedStashInteriorCoords = function () {
    if (window.nhStashCustomCoordsEnabled !== true) {
        return;
    }

    const interiorId = getSelectedStashInteriorId();
    const rawX = ($('#stash-global-x').val() || '').toString().trim();
    const rawY = ($('#stash-global-y').val() || '').toString().trim();
    const rawZ = ($('#stash-global-z').val() || '').toString().trim();
    const hasFullOverride = rawX !== '' && rawY !== '' && rawZ !== '';
    const clearOverride = rawX === '' && rawY === '' && rawZ === '';
    if (!interiorId || (!clearOverride && !hasFullOverride)) {
        return;
    }

    const x = Number(rawX);
    const y = Number(rawY);
    const z = Number(rawZ);
    if (!clearOverride && (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z))) {
        return;
    }

    $.post('https://next_housing/saveStashInteriorCoords', JSON.stringify({
        interior: Number(interiorId),
        x: clearOverride ? null : x,
        y: clearOverride ? null : y,
        z: clearOverride ? null : z,
        clear: clearOverride
    }), function (resp) {
        try {
            const payload = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (!payload || payload.success !== true) {
                notifyStashCoordsSaveError();
                return;
            }

            const overrides = payload.overrides && typeof payload.overrides === 'object'
                ? payload.overrides
                : window.nhStashInteriorCoordsOverrides;
            window.nhStashInteriorCoordsOverrides = normalizeStashInteriorCoordsOverrides(overrides);
            loadSelectedStashInteriorCoords();
        } catch (_) {
            notifyStashCoordsSaveError();
        }
    }).fail(function () {
        notifyStashCoordsSaveError();
    });
};

function initializeSettingsStash() {
    cloneStashInteriorOptionsFromCreateForm();

    $.post('https://next_housing/getStashesEnabled', JSON.stringify({}), function (resp) {
        try {
            $('#stash-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#stash-enabled').prop('checked', true);
        }
    });

    $.post('https://next_housing/getStashesAllowVisitorBurglary', JSON.stringify({}), function (resp) {
        try {
            $('#stash-allow-visitor-burglary').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#stash-allow-visitor-burglary').prop('checked', true);
        }
    });

    $.post('https://next_housing/getStashSystem', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            const system = data && data.system ? data.system : (typeof resp === 'string' ? resp : 'auto');
            $('#stash-system').val(system);
        } catch (_) {
            $('#stash-system').val('auto');
        }
    });

    $.post('https://next_housing/getStashCustomCoordsEnabled', JSON.stringify({}), function (resp) {
        try {
            const enabled = getToggleEnabledFromResponse(resp, false);
            $('#stash-custom-coords-enabled').prop('checked', enabled);
            window.nhStashCustomCoordsEnabled = enabled;
        } catch (_) {
            $('#stash-custom-coords-enabled').prop('checked', false);
            window.nhStashCustomCoordsEnabled = false;
        }

        if (typeof window.updateStashGlobalCoordsVisibility === 'function') {
            window.updateStashGlobalCoordsVisibility();
        }
    });

    $.post('https://next_housing/getStashInteriorCoordsMap', JSON.stringify({}), function (resp) {
        try {
            const payload = typeof resp === 'string' ? JSON.parse(resp) : resp;
            const overrides = payload && payload.overrides && typeof payload.overrides === 'object'
                ? payload.overrides
                : (payload && typeof payload === 'object' ? payload : {});
            window.nhStashInteriorCoordsOverrides = normalizeStashInteriorCoordsOverrides(overrides);
        } catch (_) {
            window.nhStashInteriorCoordsOverrides = {};
        }

        loadSelectedStashInteriorCoords();
        if (typeof window.updateStashGlobalCoordsVisibility === 'function') {
            window.updateStashGlobalCoordsVisibility();
        }
    });
}

function normalizeWardrobeInteriorCoordsOverrides(rawOverrides) {
    const normalized = {};
    const source = rawOverrides && typeof rawOverrides === 'object' ? rawOverrides : {};

    Object.keys(source).forEach(function (interiorId) {
        const interiorNum = parseInt(interiorId, 10);
        const coords = source[interiorId];
        const x = coords && Number(coords.x);
        const y = coords && Number(coords.y);
        const z = coords && Number(coords.z);
        if (Number.isFinite(interiorNum) && Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
            normalized[String(interiorNum)] = { x: x, y: y, z: z };
        }
    });

    return normalized;
}

function refreshWardrobeInteriorSelectDropdown() {
    if (typeof window.refreshCustomDropdown === 'function') {
        window.refreshCustomDropdown('wardrobe-global-interior-select');
    }
    if (typeof window.syncCustomDropdown === 'function') {
        window.syncCustomDropdown('wardrobe-global-interior-select');
    }
}

function notifyWardrobeCoordsSaveError() {
    const now = Date.now();
    if ((now - window.nhLastWardrobeCoordsSaveErrorAt) < 1500) {
        return;
    }

    window.nhLastWardrobeCoordsSaveErrorAt = now;

    const message = getTranslation('wardrobe_coords_save_error');

    $.post('https://next_housing/notify', JSON.stringify({
        message: message,
        type: 'error',
        duration: 3000
    }));
}

function cloneWardrobeInteriorOptionsFromCreateForm() {
    const targetSelect = $('#wardrobe-global-interior-select');
    if (!targetSelect.length) {
        return;
    }

    const sourceSelect = $('#interior-select');
    if (!sourceSelect.length) {
        return;
    }

    const sourceOptionsHtml = sourceSelect.html();
    const normalizedSourceOptionsHtml = (typeof sourceOptionsHtml === 'string')
        ? sourceOptionsHtml.trim()
        : '';
    const previousValue = (targetSelect.val() || '').toString().trim();
    let shouldRefreshDropdown = false;

    if (normalizedSourceOptionsHtml === '') {
        if (window.nhWardrobeInteriorOptionsHtmlCache !== '' || targetSelect.find('option').length > 0) {
            targetSelect.empty();
            window.nhWardrobeInteriorOptionsHtmlCache = '';
            shouldRefreshDropdown = true;
        }
        if (shouldRefreshDropdown) {
            refreshWardrobeInteriorSelectDropdown();
        }
        return;
    }

    if (window.nhWardrobeInteriorOptionsHtmlCache !== sourceOptionsHtml) {
        targetSelect.html(sourceOptionsHtml);
        window.nhWardrobeInteriorOptionsHtmlCache = sourceOptionsHtml;
        shouldRefreshDropdown = true;
    }

    if (previousValue.length > 0 && targetSelect.find('option[value="' + previousValue + '"]').length > 0) {
        const currentValue = (targetSelect.val() || '').toString().trim();
        if (currentValue !== previousValue) {
            targetSelect.val(previousValue);
            shouldRefreshDropdown = true;
        }
    }

    if (!targetSelect.val()) {
        const firstOption = targetSelect.find('option').first();
        if (firstOption.length) {
            const firstValue = (firstOption.val() || '').toString().trim();
            const currentValue = (targetSelect.val() || '').toString().trim();
            if (currentValue !== firstValue) {
                targetSelect.val(firstOption.val());
                shouldRefreshDropdown = true;
            }
        }
    }

    if (shouldRefreshDropdown) {
        refreshWardrobeInteriorSelectDropdown();
    }
}

function getSelectedWardrobeInteriorId() {
    const interiorValue = ($('#wardrobe-global-interior-select').val() || '').toString().trim();
    const interiorNum = parseInt(interiorValue, 10);
    if (!Number.isFinite(interiorNum)) {
        return null;
    }
    return String(interiorNum);
}

function loadSelectedWardrobeInteriorCoords() {
    cloneWardrobeInteriorOptionsFromCreateForm();

    const interiorId = getSelectedWardrobeInteriorId();
    const coords = interiorId ? window.nhWardrobeInteriorCoordsOverrides[interiorId] : null;
    if (coords && Number.isFinite(Number(coords.x)) && Number.isFinite(Number(coords.y)) && Number.isFinite(Number(coords.z))) {
        $('#wardrobe-global-x').val(Number(coords.x).toFixed(2));
        $('#wardrobe-global-y').val(Number(coords.y).toFixed(2));
        $('#wardrobe-global-z').val(Number(coords.z).toFixed(2));
    } else {
        $('#wardrobe-global-x').val('');
        $('#wardrobe-global-y').val('');
        $('#wardrobe-global-z').val('');
    }
}

function updateWardrobeGlobalCoordsVisibility() {
    const section = $('#wardrobe-global-coords-settings');
    if (!section.length) {
        return;
    }

    const enabled = window.nhWardrobeCustomCoordsEnabled === true;
    section.toggle(enabled);
    $('#wardrobe-global-interior-select, #wardrobe-global-x, #wardrobe-global-y, #wardrobe-global-z').prop('disabled', !enabled);

    if (enabled) {
        loadSelectedWardrobeInteriorCoords();
    }
}

window.updateWardrobeGlobalCoordsVisibility = updateWardrobeGlobalCoordsVisibility;
window.nhLoadSelectedWardrobeInteriorCoords = loadSelectedWardrobeInteriorCoords;

window.nhSaveSelectedWardrobeInteriorCoords = function () {
    if (window.nhWardrobeCustomCoordsEnabled !== true) {
        return;
    }

    const interiorId = getSelectedWardrobeInteriorId();
    const rawX = ($('#wardrobe-global-x').val() || '').toString().trim();
    const rawY = ($('#wardrobe-global-y').val() || '').toString().trim();
    const rawZ = ($('#wardrobe-global-z').val() || '').toString().trim();
    const hasFullOverride = rawX !== '' && rawY !== '' && rawZ !== '';
    const clearOverride = rawX === '' && rawY === '' && rawZ === '';
    if (!interiorId || (!clearOverride && !hasFullOverride)) {
        return;
    }

    const x = Number(rawX);
    const y = Number(rawY);
    const z = Number(rawZ);
    if (!clearOverride && (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z))) {
        return;
    }

    $.post('https://next_housing/saveWardrobeInteriorCoords', JSON.stringify({
        interior: Number(interiorId),
        x: clearOverride ? null : x,
        y: clearOverride ? null : y,
        z: clearOverride ? null : z,
        clear: clearOverride
    }), function (resp) {
        try {
            const payload = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (!payload || payload.success !== true) {
                notifyWardrobeCoordsSaveError();
                return;
            }

            const overrides = payload.overrides && typeof payload.overrides === 'object'
                ? payload.overrides
                : window.nhWardrobeInteriorCoordsOverrides;
            window.nhWardrobeInteriorCoordsOverrides = normalizeWardrobeInteriorCoordsOverrides(overrides);
            loadSelectedWardrobeInteriorCoords();
        } catch (_) {
            notifyWardrobeCoordsSaveError();
        }
    }).fail(function () {
        notifyWardrobeCoordsSaveError();
    });
};

function initializeSettingsInteriors() {
    const initToken = window.__nhSettingsInitToken || 0;
    const initialSettings = window.__nhInitialSettings || {};
    const fieldId = 'custom-shells-enabled';
    const customShellsToggle = $('#custom-shells-enabled');
    const canApplyField = function () {
        if (typeof window.isSettingsInitTokenCurrent === 'function' && !window.isSettingsInitTokenCurrent(initToken)) {
            return false;
        }
        if (typeof window.hasSettingsFieldBeenTouched === 'function' && window.hasSettingsFieldBeenTouched(fieldId)) {
            return false;
        }
        return true;
    };

    if (initialSettings.customInteriorsEnabledLoaded === true && canApplyField()) {
        customShellsToggle.prop('checked', parseToggleValue(initialSettings.customInteriorsEnabled, true));
        updateCustomShellsTabVisibility();
    }

    $.post('https://next_housing/getCustomShellsEnabled', JSON.stringify({}), function (resp) {
        if (!canApplyField()) {
            return;
        }

        customShellsToggle.prop('checked', getToggleEnabledFromResponse(resp, customShellsToggle.is(':checked')));
        updateCustomShellsTabVisibility();
    }).fail(function () {
        if (!canApplyField()) {
            return;
        }

        updateCustomShellsTabVisibility();
    });
}

function initializeSettingsBurglary() {
    const initToken = window.__nhSettingsInitToken || 0;
    const initialSettings = window.__nhInitialSettings || {};
    const difficultyFieldId = 'burglary-minigame-difficulty';
    const chanceFieldId = 'burglary-standard-success-chance';
    const lockpickingToggle = $('#burglary-minigame-enabled');
    const difficultySetting = $('.burglary-difficulty-setting');
    const chanceSetting = $('.burglary-chance-setting');
    const canApplyField = function (fieldId) {
        if (typeof window.isSettingsInitTokenCurrent === 'function' && !window.isSettingsInitTokenCurrent(initToken)) {
            return false;
        }
        if (typeof window.hasSettingsFieldBeenTouched === 'function' && window.hasSettingsFieldBeenTouched(fieldId)) {
            return false;
        }
        return true;
    };

    const clampDifficulty = function (value, fallback) {
        const parsed = parseInt(value, 10);
        if (!Number.isFinite(parsed)) {
            return fallback;
        }
        return Math.max(1, Math.min(5, parsed));
    };

    const clampChance = function (value, fallback) {
        const parsed = parseInt(value, 10);
        if (!Number.isFinite(parsed)) {
            return fallback;
        }
        return Math.max(0, Math.min(100, parsed));
    };

    const difficultyLabels = function () {
        const t = translations || {};
        return [
            t.burglary_difficulty_easy,
            t.burglary_difficulty_normal,
            t.burglary_difficulty_hard,
            t.burglary_difficulty_very_hard,
            t.burglary_difficulty_extreme
        ];
    };

    const updateDifficultyDisplay = function (value) {
        const difficulty = clampDifficulty(value, 2);
        const label = difficultyLabels()[difficulty - 1];
        const text = `${difficulty} · ${label}`;
        $('#burglary-minigame-difficulty-value').text(text);
    };

    const readDifficultyResponse = function (response, fallback) {
        let payload = response;
        if (typeof payload === 'string') {
            try {
                payload = JSON.parse(payload);
            } catch (_) {
                payload = null;
            }
        }
        return clampDifficulty(payload && payload.difficulty, fallback);
    };

    const updateChanceDisplay = function (value) {
        const chance = clampChance(value, 1);
        const text = `${chance}%`;
        $('#burglary-standard-success-chance-value').text(text);
    };

    const readChanceResponse = function (response, fallback) {
        let payload = response;
        if (typeof payload === 'string') {
            try {
                payload = JSON.parse(payload);
            } catch (_) {
                payload = null;
            }
        }
        return clampChance(payload && payload.chance, fallback);
    };

    const updateBurglaryOptionVisibility = function (enabled) {
        const lockpickingEnabled = typeof enabled === 'boolean' ? enabled : lockpickingToggle.is(':checked');
        difficultySetting.toggleClass('is-visible', lockpickingEnabled);
        chanceSetting.toggleClass('is-visible', !lockpickingEnabled);
    };

    window.updateBurglaryDifficultyDisplay = updateDifficultyDisplay;
    window.updateBurglaryChanceDisplay = updateChanceDisplay;
    window.updateBurglaryOptionVisibility = updateBurglaryOptionVisibility;
    window.updateBurglaryDifficultyVisibility = updateBurglaryOptionVisibility;

    if (initialSettings.burglaryMinigameEnabledLoaded === true && canApplyField('burglary-minigame-enabled')) {
        const enabledFromSnapshot = parseToggleValue(initialSettings.burglaryMinigameEnabled, true);
        lockpickingToggle.prop('checked', enabledFromSnapshot);
        updateBurglaryOptionVisibility(enabledFromSnapshot);
    } else {
        updateBurglaryOptionVisibility();
    }

    const currentDifficulty = clampDifficulty($('#burglary-minigame-difficulty').val(), 2);
    if (initialSettings.burglaryMinigameDifficultyLoaded === true && canApplyField(difficultyFieldId)) {
        const initialDifficulty = clampDifficulty(initialSettings.burglaryMinigameDifficulty, currentDifficulty);
        $('#burglary-minigame-difficulty').val(initialDifficulty);
        updateDifficultyDisplay(initialDifficulty);
    } else {
        updateDifficultyDisplay(currentDifficulty);
    }

    const currentChance = clampChance($('#burglary-standard-success-chance').val(), 1);
    if (initialSettings.burglaryStandardSuccessChanceLoaded === true && canApplyField(chanceFieldId)) {
        const initialChance = clampChance(initialSettings.burglaryStandardSuccessChance, currentChance);
        $('#burglary-standard-success-chance').val(initialChance);
        updateChanceDisplay(initialChance);
    } else {
        updateChanceDisplay(currentChance);
    }

    $.post('https://next_housing/getBurglaryEnabled', JSON.stringify({}), function (resp) {
        if (!canApplyField('burglary-enabled')) {
            return;
        }

        try {
            $('#burglary-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#burglary-enabled').prop('checked', true);
        }
    });

    $.post('https://next_housing/getBurglaryMinigameEnabled', JSON.stringify({}), function (resp) {
        if (!canApplyField('burglary-minigame-enabled')) {
            return;
        }

        try {
            const enabled = getToggleEnabledFromResponse(resp, true);
            lockpickingToggle.prop('checked', enabled);
            updateBurglaryOptionVisibility(enabled);
        } catch (_) {
            lockpickingToggle.prop('checked', true);
            updateBurglaryOptionVisibility(true);
        }
    });

    $.post('https://next_housing/getBurglaryMinigameDifficulty', JSON.stringify({}), function (resp) {
        if (!canApplyField(difficultyFieldId)) {
            return;
        }

        const difficulty = readDifficultyResponse(resp, currentDifficulty);
        $('#burglary-minigame-difficulty').val(difficulty);
        updateDifficultyDisplay(difficulty);
    });

    $.post('https://next_housing/getBurglaryStandardSuccessChance', JSON.stringify({}), function (resp) {
        if (!canApplyField(chanceFieldId)) {
            return;
        }

        const chance = readChanceResponse(resp, currentChance);
        $('#burglary-standard-success-chance').val(chance);
        updateChanceDisplay(chance);
    });

    $('#burglary-minigame-difficulty').off('input.nhBurglary').on('input.nhBurglary', function () {
        updateDifficultyDisplay($(this).val());
    });

    $('#burglary-standard-success-chance').off('input.nhBurglary').on('input.nhBurglary', function () {
        updateChanceDisplay($(this).val());
    });

    lockpickingToggle.off('change.nhBurglary').on('change.nhBurglary', function () {
        updateBurglaryOptionVisibility();
    });
}

function updateCustomShellsTabVisibility() {
    const isEnabled = $('#custom-shells-enabled').is(':checked');
    const shellsTab = $(".tab-btn[data-tab='shells']");
    if (isEnabled) {
        shellsTab.show();
    } else {
        shellsTab.hide();
        if (shellsTab.hasClass('active')) {
            activateTab('edit');
        }
    }
}

function initializeSettingsMarkers() {
    const initToken = window.__nhSettingsInitToken || 0;
    const initialSettings = window.__nhInitialSettings || {};
    const canApplyField = function (fieldId) {
        if (typeof window.isSettingsInitTokenCurrent === 'function' && !window.isSettingsInitTokenCurrent(initToken)) {
            return false;
        }
        if (typeof window.hasSettingsFieldBeenTouched === 'function' && window.hasSettingsFieldBeenTouched(fieldId)) {
            return false;
        }
        return true;
    };

    const toBool = function (value, fallback) {
        if (typeof value === 'boolean') return value;
        if (typeof value === 'number') return value === 1;
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on') return true;
            if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off') return false;
        }
        return fallback;
    };

    const toNumberValue = function (value, fallback) {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    const toBlipScale = function (value) {
        return Math.max(0.5, Math.min(1.5, toNumberValue(value, 0.8)));
    };

    const toInteractionSystem = function (value, fallback) {
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (normalized === 'auto' || normalized === 'ox_target' || normalized === 'qb-target') {
                return normalized;
            }
        }
        return fallback;
    };

    const updateInteractionSystemVisibility = function () {
        $('#interaction-system-setting').toggle($('#target-enabled').is(':checked'));
    };

    const updateBlipSubsettingsState = function () {
        const enabled = $('#blips-enabled').is(':checked');
        $('.blips-sub-setting').toggle(enabled);
        $('#occupied-blips-enabled, #market-blips-enabled, #blip-scale').prop('disabled', !enabled);
    };

    const applyBundle = function (bundle) {
        if (!bundle || typeof bundle !== 'object') return;

        const spritesEnabled = toBool(bundle.spritesEnabled, $('#sprites-enabled').is(':checked'));
        const blipsEnabled = toBool(bundle.blipsEnabled, $('#blips-enabled').is(':checked'));
        const occupiedBlipsEnabled = toBool(bundle.occupiedBlipsEnabled, $('#occupied-blips-enabled').is(':checked'));
        const marketBlipsEnabled = toBool(bundle.marketBlipsEnabled, $('#market-blips-enabled').is(':checked'));
        const blipScale = toBlipScale(bundle.blipScale);
        const interactionEnabled = toBool(bundle.targetEnabled, $('#target-enabled').is(':checked'));
        const interactionSystem = toInteractionSystem(
            bundle.interactionSystem,
            toInteractionSystem($('#interaction-system').val(), 'auto')
        );
        const spriteHeightOffset = toNumberValue(bundle.spriteHeightOffset, parseFloat($('#sprite-height-offset').val() || 1.0));
        const entranceDistance = toNumberValue(bundle.entranceDisplayDistance, parseFloat($('#entrance-display-distance').val() || 20.0));
        const chestDistance = toNumberValue(bundle.chestDisplayDistance, parseFloat($('#chest-display-distance').val() || 2.0));

        if (canApplyField('sprites-enabled')) {
            $('#sprites-enabled').prop('checked', spritesEnabled);
        }

        if (canApplyField('blips-enabled')) {
            $('#blips-enabled').prop('checked', blipsEnabled);
        }

        if (canApplyField('occupied-blips-enabled')) {
            $('#occupied-blips-enabled').prop('checked', occupiedBlipsEnabled);
        }

        if (canApplyField('market-blips-enabled')) {
            $('#market-blips-enabled').prop('checked', marketBlipsEnabled);
        }

        if (canApplyField('blip-scale')) {
            $('#blip-scale').val(blipScale);
            $('#blip-scale-value').text(blipScale.toFixed(1));
        }

        if (canApplyField('target-enabled')) {
            $('#target-enabled').prop('checked', interactionEnabled);
        }

        if (canApplyField('interaction-system')) {
            $('#interaction-system').val(interactionSystem);
        }

        updateInteractionSystemVisibility();

        if (canApplyField('sprite-height-offset')) {
            $('#sprite-height-offset').val(spriteHeightOffset);
            $('#sprite-height-offset-value').text(spriteHeightOffset.toFixed(1));
        }

        if (canApplyField('entrance-display-distance')) {
            $('#entrance-display-distance').val(entranceDistance);
            $('#entrance-display-distance-value').text(entranceDistance.toFixed(1));
        }

        if (canApplyField('chest-display-distance')) {
            $('#chest-display-distance').val(chestDistance);
            $('#chest-display-distance-value').text(chestDistance.toFixed(1));
        }

        updateBlipSubsettingsState();
    };

    if (translations && Object.keys(translations).length > 0) {
        $("#section-settings-markers .config-card:nth-child(3) .card-header h4").text(translations.sprite_height_offset);
        $("#section-settings-markers .config-card:nth-child(3) .card-content p").text(translations.sprite_height_offset_help);
        $("#section-settings-markers .config-card:nth-child(4) .card-header h4").text(translations.entrance_display_distance_label);
        $("#section-settings-markers .config-card:nth-child(4) .card-content p").text(translations.entrance_display_distance_hint);
        $("#section-settings-markers .config-card:nth-child(5) .card-header h4").text(translations.chest_display_distance_label);
        $("#section-settings-markers .config-card:nth-child(5) .card-content p").text(translations.chest_display_distance_hint);
    }

    if (initialSettings.spritesEnabledLoaded === true && canApplyField('sprites-enabled')) {
        $('#sprites-enabled').prop('checked', toBool(initialSettings.spritesEnabled, $('#sprites-enabled').is(':checked')));
    }
    if (initialSettings.blipsEnabledLoaded === true && canApplyField('blips-enabled')) {
        $('#blips-enabled').prop('checked', toBool(initialSettings.blipsEnabled, $('#blips-enabled').is(':checked')));
    }
    if (initialSettings.blipsEnabledLoaded === true && canApplyField('occupied-blips-enabled')) {
        $('#occupied-blips-enabled').prop('checked', toBool(initialSettings.occupiedBlipsEnabled, true));
    }
    if (initialSettings.blipsEnabledLoaded === true && canApplyField('market-blips-enabled')) {
        $('#market-blips-enabled').prop('checked', toBool(initialSettings.marketBlipsEnabled, true));
    }
    if (initialSettings.blipsEnabledLoaded === true && canApplyField('blip-scale')) {
        const initialBlipScale = toBlipScale(initialSettings.blipScale);
        $('#blip-scale').val(initialBlipScale);
        $('#blip-scale-value').text(initialBlipScale.toFixed(1));
    }
    if (initialSettings.targetEnabledLoaded === true && canApplyField('target-enabled')) {
        $('#target-enabled').prop('checked', toBool(initialSettings.targetEnabled, $('#target-enabled').is(':checked')));
    }
    const initialInteractionSystem = toInteractionSystem(
        initialSettings.interactionSystem,
        'auto'
    );
    if (initialSettings.interactionSystemLoaded === true && canApplyField('interaction-system')) {
        $('#interaction-system').val(initialInteractionSystem);
    }
    updateInteractionSystemVisibility();
    if (canApplyField('sprite-height-offset')) {
        const initialOffset = toNumberValue(initialSettings.spriteHeightOffset, parseFloat($('#sprite-height-offset').val() || 1.0));
        $('#sprite-height-offset').val(initialOffset);
        $('#sprite-height-offset-value').text(initialOffset.toFixed(1));
    }
    if (canApplyField('entrance-display-distance')) {
        const initialEntranceDistance = toNumberValue(initialSettings.entranceDisplayDistance, parseFloat($('#entrance-display-distance').val() || 20.0));
        $('#entrance-display-distance').val(initialEntranceDistance);
        $('#entrance-display-distance-value').text(initialEntranceDistance.toFixed(1));
    }
    if (canApplyField('chest-display-distance')) {
        const initialChestDistance = toNumberValue(initialSettings.chestDisplayDistance, parseFloat($('#chest-display-distance').val() || 2.0));
        $('#chest-display-distance').val(initialChestDistance);
        $('#chest-display-distance-value').text(initialChestDistance.toFixed(1));
    }

    const spritesFallback = toBool(initialSettings.spritesEnabled, true);
    const blipsFallback = toBool(initialSettings.blipsEnabled, true);
    const occupiedBlipsFallback = toBool(initialSettings.occupiedBlipsEnabled, true);
    const marketBlipsFallback = toBool(initialSettings.marketBlipsEnabled, true);
    const blipScaleFallback = toBlipScale(initialSettings.blipScale);
    const interactionEnabledFallback = toBool(initialSettings.targetEnabled, false);
    const interactionSystemFallback = initialInteractionSystem;
    const spriteOffsetFallback = toNumberValue(initialSettings.spriteHeightOffset, 1.0);
    const entranceDistanceFallback = toNumberValue(initialSettings.entranceDisplayDistance, 20.0);
    const chestDistanceFallback = toNumberValue(initialSettings.chestDisplayDistance, 2.0);

    $.post('https://next_housing/getMarkerSettingsBundle', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && typeof data === 'object') {
                applyBundle(data);
                return;
            }
        } catch (_) {
        }

        applyBundle({
            spritesEnabled: spritesFallback,
            blipsEnabled: blipsFallback,
            occupiedBlipsEnabled: occupiedBlipsFallback,
            marketBlipsEnabled: marketBlipsFallback,
            blipScale: blipScaleFallback,
            targetEnabled: interactionEnabledFallback,
            interactionSystem: interactionSystemFallback,
            spriteHeightOffset: spriteOffsetFallback,
            entranceDisplayDistance: entranceDistanceFallback,
            chestDisplayDistance: chestDistanceFallback,
        });
    });

    $('#target-enabled').off('change.nhMarkers').on('change.nhMarkers', function () {
        updateInteractionSystemVisibility();
    });
    updateInteractionSystemVisibility();

    $('#blips-enabled').off('change.nhBlips').on('change.nhBlips', function () {
        updateBlipSubsettingsState();
    });
    updateBlipSubsettingsState();

    $('#sprite-height-offset').off('input.nhMarkers').on('input.nhMarkers', function () {
        const value = parseFloat($(this).val());
        $('#sprite-height-offset-value').text(value.toFixed(1));
    });

    $('#blip-scale').off('input.nhMarkers').on('input.nhMarkers', function () {
        const value = parseFloat($(this).val());
        $('#blip-scale-value').text(value.toFixed(1));
    });

    $('#entrance-display-distance').off('input.nhMarkers').on('input.nhMarkers', function () {
        const value = parseFloat($(this).val());
        $('#entrance-display-distance-value').text(value.toFixed(1));
    });

    $('#chest-display-distance').off('input.nhMarkers').on('input.nhMarkers', function () {
        const value = parseFloat($(this).val());
        $('#chest-display-distance-value').text(value.toFixed(1));
    });
}

function initializeSettingsHousePreviews() {
    const fieldId = 'house-preview-placeholders-enabled';
    const initToken = window.__nhSettingsInitToken || 0;
    const initialSettings = window.__nhInitialSettings || {};
    const canApplyField = function () {
        if (typeof window.isSettingsInitTokenCurrent === 'function' && !window.isSettingsInitTokenCurrent(initToken)) {
            return false;
        }
        if (typeof window.hasSettingsFieldBeenTouched === 'function' && window.hasSettingsFieldBeenTouched(fieldId)) {
            return false;
        }
        return true;
    };

    if (initialSettings.housePreviewPlaceholdersEnabledLoaded === true && canApplyField()) {
        $('#house-preview-placeholders-enabled').prop(
            'checked',
            parseToggleValue(initialSettings.housePreviewPlaceholdersEnabled, true)
        );
    }

    $.post('https://next_housing/getHousePreviewPlaceholdersEnabled', JSON.stringify({}), function (resp) {
        if (!canApplyField()) {
            return;
        }

        try {
            $('#house-preview-placeholders-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#house-preview-placeholders-enabled').prop('checked', true);
        }
    });

}



function initializeAgencySettings() {
    $.post('https://next_housing/getJobEnabled', JSON.stringify({}), function (resp) {
        try {
            $('#job-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#job-enabled').prop('checked', true);
        }
    });

    $.post('https://next_housing/getJobCommand', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.command) {
                $('#job-command').val(data.command);
            } else {
                $('#job-command').val('realestate');
            }
        } catch (_) {
            $('#job-command').val('realestate');
        }
    });

    $.post('https://next_housing/getJobName', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.jobName) {
                $('#job-name').val(data.jobName);
            } else {
                $('#job-name').val('realestate');
            }
        } catch (_) {
            $('#job-name').val('realestate');
        }
    });

    $.post('https://next_housing/getDirectPurchaseEnabled', JSON.stringify({}), function (resp) {
        try {
            $('#direct-purchase-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#direct-purchase-enabled').prop('checked', true);
        }
    });

    $.post('https://next_housing/getTreasuryWithdrawMinGrade', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && typeof data.minGrade !== 'undefined') {
                $('#treasury-withdraw-min-grade').val(data.minGrade || 0);
            } else {
                $('#treasury-withdraw-min-grade').val(0);
            }
        } catch (_) {
            $('#treasury-withdraw-min-grade').val(0);
        }
    });

    $.post('https://next_housing/getCurrencySymbol', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.symbol) {
                currencySymbol = data.symbol;
                const symbolField = $('#currency-symbol');
                if (symbolField.length > 0) {
                    symbolField.val(data.symbol);
                } else {
                    setTimeout(function () {
                        $('#currency-symbol').val(data.symbol);
                    }, 100);
                }
            } else {
                $('#currency-symbol').val('$');
            }
        } catch (e) {
            $('#currency-symbol').val('$');
        }
    });

    $.post('https://next_housing/getRentPaymentMode', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.mode) {
                const modeField = $('#rent-payment-mode');
                if (modeField.length > 0) {
                    modeField.val(data.mode);
                } else {
                    setTimeout(function () {
                        $('#rent-payment-mode').val(data.mode);
                    }, 100);
                }
            } else {
                $('#rent-payment-mode').val('hours');
            }
        } catch (_) {
            $('#rent-payment-mode').val('hours');
        }
    });

    $.post('https://next_housing/getRentPaymentInterval', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.interval) {
                const intervalField = $('#rent-payment-interval');
                if (intervalField.length > 0) {
                    intervalField.val(data.interval);
                } else {
                    setTimeout(function () {
                        $('#rent-payment-interval').val(data.interval);
                    }, 100);
                }
            } else {
                $('#rent-payment-interval').val('1');
            }
        } catch (_) {
            $('#rent-payment-interval').val('1');
        }
    });

    $.post('https://next_housing/getPapSettings', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data) {
                const papEnabledBool = parseToggleValue(data.enabled, false);
                const papAllowRentBool = parseToggleValue(data.allowRent, false);
                $('#pap-enabled').prop('checked', papEnabledBool);
                $('#pap-allow-rent').prop('checked', papAllowRentBool);
                $('#pap-command').val(data.command || 'classifieds');
                $('#pap-listing-fee').val(data.listingFee || 0);
                $('#pap-max-listings').val((data.listingLimit !== undefined ? data.listingLimit : data.maxListings) || 3);
                $('#pap-listing-duration').val(data.listingDuration || 14);
            } else {
                $('#pap-enabled').prop('checked', false);
                $('#pap-allow-rent').prop('checked', false);
                $('#pap-command').val('classifieds');
                $('#pap-listing-fee').val(0);
                $('#pap-max-listings').val(3);
                $('#pap-listing-duration').val(14);
            }
        } catch (_) {
            $('#pap-enabled').prop('checked', false);
            $('#pap-allow-rent').prop('checked', false);
            $('#pap-command').val('classifieds');
            $('#pap-listing-fee').val(0);
            $('#pap-max-listings').val(3);
            $('#pap-listing-duration').val(14);
        }
    });
}

function initializeSettingsWardrobe() {
    if (typeof window.startSettingsHydration === 'function') {
        window.startSettingsHydration(1500);
    }

    cloneWardrobeInteriorOptionsFromCreateForm();

    $.post('https://next_housing/getWardrobeEnabled', JSON.stringify({}), function (resp) {
        try {
            $('#wardrobe-enabled').prop('checked', getToggleEnabledFromResponse(resp, true));
        } catch (_) {
            $('#wardrobe-enabled').prop('checked', false);
        }
    });

    $.post('https://next_housing/getWardrobeSystem', JSON.stringify({}), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            const system = data && data.system ? data.system : (typeof resp === 'string' ? resp : 'auto');
            $('#wardrobe-system').val(system);
        } catch (_) {
            $('#wardrobe-system').val('auto');
        }
    });

    $.post('https://next_housing/getWardrobeCustomCoordsEnabled', JSON.stringify({}), function (resp) {
        try {
            const enabled = getToggleEnabledFromResponse(resp, false);
            $('#wardrobe-custom-coords-enabled').prop('checked', enabled);
            window.nhWardrobeCustomCoordsEnabled = enabled;
        } catch (_) {
            $('#wardrobe-custom-coords-enabled').prop('checked', false);
            window.nhWardrobeCustomCoordsEnabled = false;
        }

        if (typeof window.updateWardrobeGlobalCoordsVisibility === 'function') {
            window.updateWardrobeGlobalCoordsVisibility();
        }
    });

    $.post('https://next_housing/getWardrobeInteriorCoordsMap', JSON.stringify({}), function (resp) {
        try {
            const payload = typeof resp === 'string' ? JSON.parse(resp) : resp;
            const overrides = payload && payload.overrides && typeof payload.overrides === 'object'
                ? payload.overrides
                : (payload && typeof payload === 'object' ? payload : {});
            window.nhWardrobeInteriorCoordsOverrides = normalizeWardrobeInteriorCoordsOverrides(overrides);
        } catch (_) {
            window.nhWardrobeInteriorCoordsOverrides = {};
        }

        loadSelectedWardrobeInteriorCoords();
        if (typeof window.updateWardrobeGlobalCoordsVisibility === 'function') {
            window.updateWardrobeGlobalCoordsVisibility();
        }
    });
}



window.scanTimeoutId = null;

$(document).on('click', '.tab-btn', function () {
    const t = $(this).data('tab');
    activateTab(t);
    if (t === 'edit') {
        if (typeof hasManageHouseData === 'function' && hasManageHouseData()) {
            return;
        }

        beginManageScan({
            keepCurrentInfo: true,
            suppressLoading: true,
            fallbackToEmpty: false
        });
    }
});

window.__nhExtendedAutoSaveTimer = null;

function queueExtendedAutoSave() {
    if (window.__nhExtendedAutoSaveTimer) {
        clearTimeout(window.__nhExtendedAutoSaveTimer);
    }

    window.__nhExtendedAutoSaveTimer = setTimeout(function () {
        window.__nhExtendedAutoSaveTimer = null;
        if (typeof window.saveExtendedScriptTitle === 'function') {
            window.saveExtendedScriptTitle();
        }
    }, 600);
}

const EXTENDED_AUTO_SAVE_SELECTOR = [
    '#extended-script-title',
    '#extended-script-title-nh',
    '#extended-script-title-agency',
    '#extended-script-title-pap',
    '#extended-script-title-garage',
    '#extended-script-title-wardrobe',
    '#extended-logo-url'
].join(', ');

$(document).on('keydown', EXTENDED_AUTO_SAVE_SELECTOR, function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (window.__nhExtendedAutoSaveTimer) {
        clearTimeout(window.__nhExtendedAutoSaveTimer);
        window.__nhExtendedAutoSaveTimer = null;
    }
    if (typeof window.saveExtendedScriptTitle === 'function') {
        window.saveExtendedScriptTitle({ force: true });
    }
});

$(document).on('input', EXTENDED_AUTO_SAVE_SELECTOR, function () {
    queueExtendedAutoSave();
});

$(document).on('blur', EXTENDED_AUTO_SAVE_SELECTOR, function () {
    if (window.__nhExtendedAutoSaveTimer) {
        clearTimeout(window.__nhExtendedAutoSaveTimer);
        window.__nhExtendedAutoSaveTimer = null;
    }
    if (typeof window.saveExtendedScriptTitle === 'function') {
        window.saveExtendedScriptTitle();
    }
});

$(document).on('change', '#extended-per-menu-titles-enabled', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-square-dot-enabled', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-logo-enabled', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', 'input[name="extended-background-style"]', function () {
    const currentState = window.nhExtendedState || {};
    if (currentState.available !== true || currentState.canEdit !== true) return;
    const style = normalizeExtendedBackgroundStyle($(this).val(), 'aurora');
    $('.extended-background-card').removeClass('is-selected');
    $(`.extended-background-card[data-background-style="${style}"]`).addClass('is-selected');
    window.__nhExtendedPendingBackground = {
        backgroundStyle: style,
        backgroundMonochrome: $('#extended-background-monochrome').is(':checked'),
        backgroundTransparency: $('#extended-background-transparency').is(':checked')
    };
    if (typeof window.nhApplyExtendedBackground === 'function') {
        window.nhApplyExtendedBackground(style, true, $('#extended-background-monochrome').is(':checked'), $('#extended-background-transparency').is(':checked'));
    }
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-background-monochrome', function () {
    const currentState = window.nhExtendedState || {};
    if (currentState.available !== true || currentState.canEdit !== true) return;
    const style = normalizeExtendedBackgroundStyle($('input[name="extended-background-style"]:checked').val(), 'aurora');
    window.__nhExtendedPendingBackground = {
        backgroundStyle: style,
        backgroundMonochrome: $(this).is(':checked'),
        backgroundTransparency: $('#extended-background-transparency').is(':checked')
    };
    if (typeof window.nhApplyExtendedBackground === 'function') {
        window.nhApplyExtendedBackground(style, true, $(this).is(':checked'), $('#extended-background-transparency').is(':checked'));
    }
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-background-transparency', function () {
    const currentState = window.nhExtendedState || {};
    if (currentState.available !== true || currentState.canEdit !== true) return;
    const style = normalizeExtendedBackgroundStyle($('input[name="extended-background-style"]:checked').val(), 'aurora');
    window.__nhExtendedPendingBackground = {
        backgroundStyle: style,
        backgroundMonochrome: $('#extended-background-monochrome').is(':checked'),
        backgroundTransparency: $(this).is(':checked')
    };
    if (typeof window.nhApplyExtendedBackground === 'function') {
        window.nhApplyExtendedBackground(style, true, $('#extended-background-monochrome').is(':checked'), $(this).is(':checked'));
    }
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-agency-map-enabled', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-agency-map-style', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-agency-map-default-view', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-pap-map-enabled', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-pap-map-style', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-pap-map-default-view', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('change', '#extended-manage-map-enabled, #extended-manage-map-style', function () {
    const currentState = window.nhExtendedState || {};
    const maxLength = Number(currentState.maxLength) || 48;
    const canEdit = currentState.available === true && currentState.canEdit === true;
    const currentPayload = readExtendedPayloadFromInputs();

    applyExtendedPayloadToInputs(currentPayload, maxLength, canEdit);
    queueExtendedAutoSave();
});

$(document).on('input', '#extended-logo-url', function () {
    $('#extended-logo-data').val('');
    setExtendedLogoPreview($(this).val(), $('#extended-logo-enabled').is(':checked'));
});

$(document).on('click', '#extended-logo-upload-btn', function () {
    if ($(this).prop('disabled')) return;
    const fileInput = $('#extended-logo-upload');
    if (!fileInput.length) return;
    fileInput.val('');
    fileInput.trigger('click');
});

$(document).on('change', '#extended-logo-upload', function () {
    const input = this;
    if (!input || !input.files || input.files.length === 0) return;

    const file = input.files[0];
    if (!EXTENDED_ALLOWED_LOGO_MIME_TYPES.has(file.type) || file.size > EXTENDED_MAX_LOGO_FILE_SIZE) {
        setExtendedStatus(
            getExtendedTranslation('extended_logo_upload_error'),
            'error',
            { notify: true }
        );
        input.value = '';
        return;
    }
    const uploadBtn = $('#extended-logo-upload-btn');
    const previousLabel = uploadBtn.text();
    uploadBtn.prop('disabled', true);
    uploadBtn.text(getExtendedTranslation('extended_logo_uploading'));

    compressExtendedLogoFile(file).then(function (dataUrl) {
        const normalizedDataUrl = normalizeExtendedLogoSource(dataUrl, EXTENDED_DEFAULT_LOGO_SOURCE);
        if (!isExtendedLogoDataUri(normalizedDataUrl)) {
            throw new Error('invalid_logo_data');
        }

        $('#extended-logo-data').val(normalizedDataUrl);
        $('#extended-logo-url').val('');
        setExtendedLogoPreview(normalizedDataUrl, $('#extended-logo-enabled').is(':checked'));
        queueExtendedAutoSave();
    }).catch(function () {
        setExtendedStatus(
            getExtendedTranslation('extended_logo_upload_error'),
            'error',
            { notify: true }
        );
    }).finally(function () {
        uploadBtn.prop('disabled', false);
        uploadBtn.text(previousLabel || getExtendedTranslation('extended_logo_upload_btn'));
        input.value = '';
    });
});

$(document).on('click', '#extended-logo-reset-btn', function () {
    if ($(this).prop('disabled')) return;
    $('#extended-logo-data').val('');
    $('#extended-logo-url').val('');
    setExtendedLogoPreview(EXTENDED_DEFAULT_LOGO_SOURCE, $('#extended-logo-enabled').is(':checked'));
    queueExtendedAutoSave();
});

$(document).on('click', '.sidebar-item[data-section="settings-wardrobe"]', function () {
    initializeSettingsWardrobe();
});

const ADMIN_SCROLL_CONTAINERS_SELECTOR = '#tab-edit .create-form, #tab-edit #houses-list-view .manage-houses-list-container, #tab-agency .card.card-content, #tab-settings .card.card-content, #tab-shells .card.card-content, #tab-create .card.card-content, #tab-extended .card.card-content, #tab-agency .card.card-sidebar .sidebar-menu, #tab-settings .card.card-sidebar .sidebar-menu, #tab-shells .card.card-sidebar .sidebar-menu, #tab-extended .card.card-sidebar .sidebar-menu';
const adminScrollVisibilityTimers = new WeakMap();
const adminLastScrollTop = new WeakMap();

function clearAdminContainerScrolling(element) {
    if (!element) {
        return;
    }

    const existingTimer = adminScrollVisibilityTimers.get(element);
    if (existingTimer) {
        clearTimeout(existingTimer);
        adminScrollVisibilityTimers.delete(element);
    }

    $(element).removeClass('is-scrolling');
}

function markAdminContainerScrolling(element) {
    if (!element) {
        return;
    }

    const maxScrollTop = Math.max(0, (element.scrollHeight || 0) - (element.clientHeight || 0));
    const scrollTop = Math.max(0, Math.min(element.scrollTop || 0, maxScrollTop));
    const previousTop = adminLastScrollTop.has(element) ? adminLastScrollTop.get(element) : null;
    adminLastScrollTop.set(element, scrollTop);

    if (maxScrollTop <= 0) {
        clearAdminContainerScrolling(element);
        return;
    }

    const atEdge = scrollTop <= 0 || scrollTop >= (maxScrollTop - 1);
    if (previousTop !== null && atEdge && Math.abs(scrollTop - previousTop) < 0.5) {
        clearAdminContainerScrolling(element);
        return;
    }

    const $element = $(element);
    $element.addClass('is-scrolling');

    const existingTimer = adminScrollVisibilityTimers.get(element);
    if (existingTimer) {
        clearTimeout(existingTimer);
    }

    const hideTimer = setTimeout(function () {
        $element.removeClass('is-scrolling');
        adminScrollVisibilityTimers.delete(element);
    }, 220);

    adminScrollVisibilityTimers.set(element, hideTimer);
}

function shouldBlockAdminEdgeWheel(element, deltaY) {
    if (!element || !Number.isFinite(deltaY) || deltaY === 0) {
        return false;
    }

    const maxScrollTop = Math.max(0, (element.scrollHeight || 0) - (element.clientHeight || 0));
    const scrollTop = Math.max(0, Math.min(element.scrollTop || 0, maxScrollTop));
    if (maxScrollTop <= 0) {
        return true;
    }

    const pushingUpAtTop = deltaY < 0 && scrollTop <= 0;
    const pushingDownAtBottom = deltaY > 0 && scrollTop >= (maxScrollTop - 1);
    return pushingUpAtTop || pushingDownAtBottom;
}

function bindAdminScrollVisibility() {
    $(ADMIN_SCROLL_CONTAINERS_SELECTOR).each(function () {
        if (this.dataset.scrollVisibilityBound === '1') return;
        this.dataset.scrollVisibilityBound = '1';
        this.classList.add('nh-scroll-managed');
        this.classList.add('admin-scroll');

        const element = this;
        adminLastScrollTop.set(element, element.scrollTop || 0);
        element.addEventListener('scroll', function () {
            markAdminContainerScrolling(element);
        }, { passive: true });
        element.addEventListener('mouseleave', function () {
            clearAdminContainerScrolling(element);
        }, { passive: true });
        element.addEventListener('touchend', function () {
            clearAdminContainerScrolling(element);
        }, { passive: true });
        element.addEventListener('wheel', function (event) {
            const deltaY = typeof event.deltaY === 'number' ? event.deltaY : 0;
            if (shouldBlockAdminEdgeWheel(element, deltaY)) {
                clearAdminContainerScrolling(element);
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            markAdminContainerScrolling(element);
        }, { passive: false });
    });
}

$(document).ready(function () {
    bindAdminScrollVisibility();
});

$(document).on(
    'wheel',
    ADMIN_SCROLL_CONTAINERS_SELECTOR,
    function (e) {
        e.stopPropagation();
    }
);

$(document).on(
    'wheel',
    '#tab-edit #houses-list-view .manage-houses-list-container',
    function (e) {
        e.stopPropagation();
    }
);

document.addEventListener('wheel', function (e) {
    if (!(e.target instanceof Element)) return;

    const input = e.target.closest('#money, #player');
    if (input) {
        e.preventDefault();
        input.blur();
        return;
    }

    const mainContent = e.target.closest('#tab-edit #houses-list-view .manage-list-main-content');
    if (!mainContent) return;

    const container = mainContent.querySelector('.manage-houses-list-container');
    if (!container || container.contains(e.target)) return;

    container.scrollTop += e.deltaY || 0;
    e.preventDefault();
    e.stopPropagation();
}, { passive: false });

$(document).on('keydown', '#money, #player', function (e) {
    if (e.key === '-' || e.key === '+' || e.key === '*' || e.key === '/' || e.key === '.' || e.key === ',' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
    }
});

$(document).on('input', '#money, #player', function () {
    const rawValue = String(this.value || '').trim();
    if (rawValue === '') {
        return;
    }

    const parsedValue = Number(rawValue);
    if (!Number.isFinite(parsedValue) || parsedValue < 1) {
        this.value = '1';
        return;
    }

    const normalizedValue = Math.floor(parsedValue);
    if (!Number.isInteger(parsedValue) || normalizedValue !== parsedValue) {
        this.value = String(Math.max(1, normalizedValue));
    }
});

$(document).on('click', '#btn-scan', function () {
    $.post('https://next_housing/scan', JSON.stringify({}))
});



function GetCoords() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "house" }))
}

function GetCoordsH() {
    if (window.nhGaragesEnabled !== true) {
        return;
    }
    $.post('https://next_housing/coords', JSON.stringify({ type: "garage" }))
}

function GetCoordsEntrance() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "entrance" }))
}

function GetCoordsGarageManage() {
    if (window.nhGaragesEnabled !== true) {
        return;
    }
    $.post('https://next_housing/coords', JSON.stringify({ type: "garage-manage" }))
}

function GetCoordsStashSettings() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "stash-settings" }))
}

function ResetStashSettingsCoords() {
    $('#stash-global-x').val('');
    $('#stash-global-y').val('');
    $('#stash-global-z').val('');
    if (typeof window.nhSaveSelectedStashInteriorCoords === 'function') {
        window.nhSaveSelectedStashInteriorCoords();
    }
}

function GetCoordsWardrobeSettings() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "wardrobe-settings" }))
}

function isFurnitureModeEnabled() {
    return $('#furniture-mode-enabled').is(':checked');
}

function updateDecorationZoneVisibility() {
    const enabled = isFurnitureModeEnabled();
    const createType = getSelectedShellType('#shell-type-create');
    const editType = getSelectedShellType('#shell-type-edit');

    $('#create-decoration-zone-section').toggle(enabled);
    $('#shell-create-decoration-zone-section').toggle(enabled && createType === 'mlo');
    $('#shell-edit-decoration-zone-section').toggle(enabled && editType === 'mlo');

    if (!enabled) {
        window.nhPendingDecorationZone = null;
        window.nhPendingDecorationShell = null;
    }
}

function ConfigureHouseDecorationZone() {
    window.nhPendingDecorationZone = null;
    window.nhPendingDecorationShell = null;
    if (!isFurnitureModeEnabled()) {
        return;
    }
    $.post('https://next_housing/startDecorationZone', JSON.stringify({ kind: 'exterior' }));
}

function ConfigureMloDecorationZone(isCreate) {
    if (!isFurnitureModeEnabled()) {
        return;
    }

    let houseId = null;
    if (!isCreate && typeof allHousesData !== 'undefined' && Array.isArray(allHousesData)) {
        const house = allHousesData.find(function (item) {
            return Number(item && item.interior) === Number(selectedShellInterior);
        });
        houseId = house && house.id ? house.id : null;
    }

    window.nhPendingDecorationZone = null;
    window.nhPendingDecorationShell = isCreate ? null : selectedShellInterior;
    $.post('https://next_housing/startDecorationZone', JSON.stringify({
        kind: 'mlo',
        houseId: houseId
    }));
}

window.addEventListener('message', function (event) {
    const data = event.data || {};
    if (data.type === 'closeAdminInterface') {
        $('#container').removeClass('show');
        $.post('https://next_housing/exit', JSON.stringify({}));
    } else if (data.type === 'decorationAdminZone') {
        window.nhPendingDecorationZone = data.zone || null;
    } else if (data.type === 'decorationAdminZoneSaved') {
        window.nhPendingDecorationZone = null;
        window.nhPendingDecorationShell = null;
    }
});

function ResetWardrobeSettingsCoords() {
    $('#wardrobe-global-x').val('');
    $('#wardrobe-global-y').val('');
    $('#wardrobe-global-z').val('');
    if (typeof window.nhSaveSelectedWardrobeInteriorCoords === 'function') {
        window.nhSaveSelectedWardrobeInteriorCoords();
    }
}



function Reset() {
    window.nhPendingDecorationZone = null;
    window.nhPendingDecorationShell = null;
    $('#statuschange').prop('checked', false);
    $('#player').val('');
    $('#money').val('');
    $('#housex').val('');
    $('#housey').val('');
    $('#housez').val('');
    $('#garagex').val('');
    $('#garagey').val('');
    $('#garagez').val('');
    $('#garageh').val('');
    $('#interior-select').val('1');
    $('#givebuilderkey').prop('checked', true);
    $('#belongstoagency').prop('checked', false);
    saveToLocalStorage('next_housing_createInteriorSelection', '1');

    StatusChange();
}

function withFreshCustomInteriorSelection(interiorId, excludedHouseId, onValid) {
    const continueWithValidatedSelection = function () {
        if (typeof window.nhValidateCustomInteriorSelection === 'function'
            && !window.nhValidateCustomInteriorSelection(interiorId, excludedHouseId)) {
            return;
        }

        if (typeof onValid === 'function') {
            onValid();
        }
    };

    if (typeof window.nhRefreshAllHousesData === 'function') {
        window.nhRefreshAllHousesData({
            force: true,
            rerenderShells: true,
            rerenderManageList: listModeActive === true
        }, continueWithValidatedSelection);
        return;
    }

    continueWithValidatedSelection();
}

function Finish() {
    const checked = $('#statuschange').is(':checked');
    const ID = $('#player').val();
    const money = $('#money').val();
    const parsedID = Number(ID);
    const parsedMoney = Number(money);
    const housex = $('#housex').val();
    const housey = $('#housey').val();
    const housez = $('#housez').val();

    const garagesEnabled = window.nhGaragesEnabled === true;
    const garagex = garagesEnabled ? $('#garagex').val() : '';
    const garagey = garagesEnabled ? $('#garagey').val() : '';
    const garagez = garagesEnabled ? $('#garagez').val() : '';
    const garageh = garagesEnabled ? $('#garageh').val() : '';

    const interior = $('#interior-select').val();
    const givebuilderkey = $('#givebuilderkey').is(':checked');
    const belongstoagency = $('#belongstoagency').is(':checked');

    if (!housex || !housey || !housez || housex.trim() === '' || housey.trim() === '' || housez.trim() === '') {
        $.post('https://next_housing/validationError', JSON.stringify({
            message: (translations && translations.house_coords_required) ? translations.house_coords_required : undefined
        }));
        return;
    }

    if (!checked && (!money || money.trim() === '' || !Number.isInteger(parsedMoney) || parsedMoney < 1)) {
        $.post('https://next_housing/validationError', JSON.stringify({
            message: (translations && translations.house_price_required) ? translations.house_price_required : undefined
        }));
        return;
    }

    if (checked && (!ID || ID.trim() === '' || !Number.isInteger(parsedID) || parsedID <= 0)) {
        $.post('https://next_housing/validationError', JSON.stringify({
            message: (translations && translations.player_id_invalid) ? translations.player_id_invalid : undefined
        }));
        return;
    }

    withFreshCustomInteriorSelection(interior, null, function () {
        const requestPayload = {
            isplayer: checked,
            player: checked ? parsedID : ID,
            money: checked ? 0 : parsedMoney,
            house: { x: housex, y: housey, z: housez },
            garage: { x: garagex, y: garagey, z: garagez, h: garageh },
            interior: interior,
            givebuilderkey: givebuilderkey,
            belongstoagency: belongstoagency,
            decorationZone: window.nhPendingDecorationZone && window.nhPendingDecorationZone.kind === 'exterior'
                ? window.nhPendingDecorationZone
                : null
        };

        $.post('https://next_housing/datas', JSON.stringify(requestPayload), function (response) {
            let result = response;

            if (typeof response === 'string') {
                try {
                    result = JSON.parse(response);
                } catch {
                    result = null;
                }
            }

            if (!result || result.success !== true) {
                return;
            }

            $("#container").removeClass('show');
            $("#preview-container").hide();
            $.post('https://next_housing/exit', JSON.stringify({}));

            $('#statuschange').prop('checked', false);
            $('#player').val('');
            $('#money').val('');
            $('#housex').val('');
            $('#housey').val('');
            $('#housez').val('');
            $('#garagex').val('');
            $('#garagey').val('');
            $('#garagez').val('');
            $('#garageh').val('');
            $('#interior-select').val('1');
            $('#givebuilderkey').prop('checked', true);
            $('#belongstoagency').prop('checked', false);
            saveToLocalStorage('next_housing_createInteriorSelection', '1');
            StatusChange();
        });
    });
}

function StatusChange() {
    const checked = $('#statuschange').is(':checked');
    const assignHint = $('#assign-player-hint');
    if (checked) {
        $("#player2").show();
        $("#money2").hide();
        if (assignHint.length) assignHint.hide();
    } else {
        $("#player2").hide();
        $("#money2").show();
        if (assignHint.length) assignHint.show();
    }
}



function Preview() {
    const interiorVal = $('#interior-select').val();
    saveToLocalStorage('next_housing_createInteriorSelection', interiorVal || '1');
    const imageurl = getInteriorImageUrl(interiorVal);
    loadPreviewImage(imageurl);
}

function Preview2() {
    const interiorVal = $('#interior-change').val();
    const imageurl = getInteriorImageUrl(interiorVal);
    loadPreviewImage(imageurl);
}

window.restoreCreateInteriorSelection = function restoreCreateInteriorSelection() {
    const select = $('#interior-select');
    if (!select.length || typeof getFromLocalStorage !== 'function') {
        return;
    }

    const storedValue = ((getFromLocalStorage('next_housing_createInteriorSelection') || '').toString().trim());
    if (storedValue === '' || select.find('option[value="' + storedValue + '"]').length === 0) {
        return;
    }

    select.val(storedValue);

    if (typeof window.refreshCustomDropdown === 'function') {
        window.refreshCustomDropdown('interior-select');
    }

    if (typeof window.syncCustomDropdown === 'function') {
        window.syncCustomDropdown('interior-select');
    }

    Preview();
};

$(document).on('change', '#interior-select', function () {
    saveToLocalStorage('next_housing_createInteriorSelection', ($(this).val() || '1').toString());
});

function Close() {
    $("#preview-container").hide();
}

function CancelInteriorChange() {
    $("#preview-container").hide();
}

function InteriorChange() {
    $("#preview-container").hide();

    if (typeof window.isManageMloInterior === 'function'
        && window.isManageMloInterior(window.currentInterior)) {
        $('#interior-change').val(window.currentInterior);
        if (typeof window.syncCustomDropdown === 'function') {
            window.syncCustomDropdown('interior-change');
        }
        return;
    }

    const interior = $('#interior-change').val();
    const houseid = $('#houseid').text();

    withFreshCustomInteriorSelection(interior, houseid, function () {
        window.initialInterior = interior;
        window.currentInterior = interior;

        if (typeof window.updateManageEntranceVisibility === 'function') {
            window.updateManageEntranceVisibility(interior);
        }

        if (window.initialValues) {
            window.initialValues.interior = interior;
        }

        const interiorName = getInteriorName(interior);
        $("#interiornow").text(interiorName);

        $.post('https://next_housing/interior', JSON.stringify({
            id: houseid,
            houseId: houseid,
            interior: interior
        }));
    });
}



let savedMenuState = null;

function saveMenuState() {
    const isMenuVisible = $("#container").hasClass('show');
    if (isMenuVisible) {
        const activeTab = $(".tab-btn.active").data('tab') || 'edit';

        savedMenuState = {
            wasOpen: true,
            activeTab: activeTab
        };
    } else {
        savedMenuState = {
            wasOpen: false,
            activeTab: null
        };
    }
}

function restoreMenuState() {
    if (savedMenuState && savedMenuState.wasOpen) {
        setTimeout(function () {
            $("#nui-background").show();
            $("#container").addClass('show');
            activateTab(savedMenuState.activeTab);

            if (savedMenuState.activeTab === 'edit') {
                beginManageScan({
                    keepCurrentInfo: true,
                    suppressLoading: true,
                    fallbackToEmpty: false
                });
            }

            savedMenuState = null;
        }, 200);
    }
}

function launchInteriorVisit(interiorVal) {
    const interiorId = parseInt(interiorVal, 10);
    if (Number.isFinite(interiorId) && interiorId >= 1000 && Array.isArray(window.currentShells)) {
        const shell = window.currentShells.find(function (item) {
            return parseInt(item && item.interior, 10) === interiorId;
        });

        if (shell) {
            const shellPayload = {
                id: shell.id,
                interior: shell.interior,
                name: shell.name,
                type: shell.type || shell.shellType,
                shellType: shell.shellType || shell.type,
                model: shell.model,
                ipl: shell.ipl,
                identifier: shell.identifier || shell.assetName || shell.model || shell.ipl,
                baseCoords: shell.baseCoords || null,
                entry: shell.entry || null,
                visitCoords: shell.visitCoords || null,
                stash: shell.stash || null
            };
            const visitCoords = shell.visitCoords && Number.isFinite(parseFloat(shell.visitCoords.x)) &&
                Number.isFinite(parseFloat(shell.visitCoords.y)) && Number.isFinite(parseFloat(shell.visitCoords.z))
                ? {
                    x: parseFloat(shell.visitCoords.x),
                    y: parseFloat(shell.visitCoords.y),
                    z: parseFloat(shell.visitCoords.z),
                    h: Number.isFinite(parseFloat(shell.visitCoords.h)) ? parseFloat(shell.visitCoords.h) : undefined
                }
                : null;
            const baseCoords = shell.baseCoords && Number.isFinite(parseFloat(shell.baseCoords.x)) &&
                Number.isFinite(parseFloat(shell.baseCoords.y)) && Number.isFinite(parseFloat(shell.baseCoords.z))
                ? {
                    x: parseFloat(shell.baseCoords.x),
                    y: parseFloat(shell.baseCoords.y),
                    z: parseFloat(shell.baseCoords.z)
                }
                : null;
            const entryCoords = shell.entry && Number.isFinite(parseFloat(shell.entry.x)) &&
                Number.isFinite(parseFloat(shell.entry.y)) && Number.isFinite(parseFloat(shell.entry.z))
                ? {
                    x: parseFloat(shell.entry.x),
                    y: parseFloat(shell.entry.y),
                    z: parseFloat(shell.entry.z)
                }
                : null;

            if (!visitCoords) {
                const message = translations.visit_3d_not_available
                    ? translations.visit_3d_not_available
                    : "Ce bâtiment n'est pas disponible à la visite.";
                $.post('https://next_housing/notify', JSON.stringify({
                    message: message,
                    type: "error",
                    duration: 3000
                }));
                return;
            }

            saveMenuState();
            $.post('https://next_housing/exit', JSON.stringify({}));

            setTimeout(function () {
                $.post('https://next_housing/visitInterior', JSON.stringify({
                    interior: interiorId,
                    coords: visitCoords,
                    shell: shellPayload
                }));
            }, 200);
            return;
        }
    }

    const coords = getInteriorPreviewCoords(interiorVal);

    if (!coords) {
        const message = translations.visit_3d_not_available
            ? translations.visit_3d_not_available
            : "Ce bâtiment n'est pas disponible à la visite.";
        $.post('https://next_housing/notify', JSON.stringify({
            message: message,
            type: "error",
            duration: 3000
        }));
        return;
    }

    saveMenuState();
    $.post('https://next_housing/exit', JSON.stringify({}));

    setTimeout(function () {
        $.post('https://next_housing/visitInterior', JSON.stringify({
            interior: interiorVal,
            coords: coords
        }));
    }, 200);
}

function VisitInterior() {
    const interiorVal = $('#interior-change').val();
    launchInteriorVisit(interiorVal);
}

function VisitInteriorCreate() {
    const interiorVal = $('#interior-select').val();
    launchInteriorVisit(interiorVal);
}



function parseManageModalResponse(response, fallbackMessage) {
    let payload = response;
    if (typeof payload === 'string') {
        try {
            payload = JSON.parse(payload);
        } catch (_) {
            payload = null;
        }
    }

    if (payload && typeof payload === 'object') {
        if (Object.prototype.hasOwnProperty.call(payload, 'success')) {
            return payload;
        }

        if (Object.prototype.hasOwnProperty.call(payload, 'status')) {
            return {
                success: payload.status === true,
                message: payload.message
            };
        }
    }

    if (response === true || response === 'ok') {
        return { success: true };
    }

    return {
        success: false,
        message: fallbackMessage || (translations.update_error)
    };
}

function showManageModalMessage(message, title) {
    const resolvedMessage = message || (translations.update_error);
    const resolvedTitle = title || (translations.job_modal_error || translations.confirm);
    const safeMessage = $('<div>').text(resolvedMessage).html().replace(/\n/g, '<br>');

    window.ModalManager.open({
        title: resolvedTitle,
        stack: true,
        containerClass: 'multimodal-message-modal',
        bodyHTML: `
            <div class="pap-prompt-label" style="text-align: center;">
                ${safeMessage}
            </div>
        `,
        buttons: [
            {
                text: translations.job_modal_ok || translations.close,
                class: 'pap-btn primary multimodal-action-btn',
                onClick: function () {
                    window.ModalManager.close();
                }
            }
        ]
    });
}

function getManageCancelLabel() {
    return translations.cancel || translations.job_modal_cancel_btn;
}

function DeleteHouse() {
    const houseid = $('#houseid').text();

    window.ModalManager.open({
        title: translations.confirm,
        containerClass: 'multimodal-message-modal',
        autoCancelButton: true,
        bodyHTML: `
            <div class="pap-prompt-label" style="text-align: center;">
                ${translations.delete_confirm_msg}
            </div>
        `,
        buttons: [
            {
                text: translations.delete_yes,
                class: 'pap-btn danger multimodal-action-btn',
                onClick: function () {
                    $.post('https://next_housing/delete', JSON.stringify({
                        id: houseid
                    }));
                    window.ModalManager.close();
                    setTimeout(function () {
                        CloseMenu();
                    }, 100);
                }
            }
        ]
    });
}

function LockStatus() {
    const houseid = $('#houseid').text();
    if (!houseid) {
        return;
    }

    $.post('https://next_housing/lock', JSON.stringify({
        id: houseid
    }))
}

function EditOwner() {
    const houseid = $('#houseid').text();
    if (!houseid) {
        return;
    }

    window.currentEditOwnerHouseId = houseid;
    const ownerLabel = translations.new_owner_identifier;
    const ownerPlaceholder = translations.enter_identifier;
    const confirmLabel = translations.confirm;

    window.ModalManager.open({
        title: translations.edit_owner,
        containerClass: 'agency-contract-modal manage-edit-modal',
        integrateFooterInMainBlock: true,
        footerClass: 'agency-contract-footer',
        mainBlockHeader: {
            title: translations.edit_owner,
            target: '.manage-edit-main-block'
        },
        bodyHTML: `
            <div class="agency-modal-main-block agency-contract-create-modal manage-edit-main-block">
                <div class="pap-form-group agency-contract-field">
                    <label for="new-owner-identifier" class="pap-form-label">${ownerLabel}</label>
                    <input type="text" id="new-owner-identifier" class="pap-form-input agency-contract-control" placeholder="${ownerPlaceholder}" />
                </div>
            </div>
        `,
        buttons: [
            {
                text: getManageCancelLabel(),
                class: 'pap-btn secondary agency-contract-btn multimodal-action-btn',
                onClick: function () {
                    window.ModalManager.close();
                }
            },
            {
                text: confirmLabel,
                class: 'pap-btn secondary agency-contract-btn multimodal-action-btn',
                onClick: function () {
                    ConfirmEditOwner();
                }
            }
        ],
        onOpen: function ($modal) {
            const $identifierInput = $modal.find('#new-owner-identifier');
            $identifierInput.trigger('focus');
            $identifierInput.on('keydown', function (event) {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                ConfirmEditOwner();
            });
        },
        onClose: function () {
            window.currentEditOwnerHouseId = null;
        }
    });
}
function ConfirmEditOwner() {
    const houseid = window.currentEditOwnerHouseId;
    const $identifierInput = $('#new-owner-identifier');
    const newIdentifier = String($identifierInput.val() || '').trim();

    if (!houseid) {
        return;
    }

    if (!newIdentifier) {
        showManageModalMessage(
            translations.enter_identifier,
            translations.edit_owner
        );
        $identifierInput.trigger('focus');
        return;
    }

    $.post('https://next_housing/updateOwner', JSON.stringify({
        id: houseid,
        identifier: newIdentifier
    }), function (response) {
        const result = parseManageModalResponse(response, translations.owner_update_error);
        if (result.success === true) {
            window.ModalManager.close();
            return;
        }

        showManageModalMessage(
            result.message || (translations.owner_update_error),
            translations.edit_owner
        );
    }).fail(function () {
        showManageModalMessage(
            translations.owner_update_error,
            translations.edit_owner
        );
    });
}
function EditPrice() {
    const houseid = $('#houseid').text();
    if (!houseid) {
        return;
    }

    const currentPrice = $('#price_display').text().replace(/[^0-9]/g, '');
    window.currentEditPriceHouseId = houseid;
    const priceLabel = translations.new_price;
    const pricePlaceholder = translations.enter_price;
    const confirmLabel = translations.confirm;

    window.ModalManager.open({
        title: translations.edit_price,
        containerClass: 'agency-contract-modal manage-edit-modal',
        integrateFooterInMainBlock: true,
        footerClass: 'agency-contract-footer',
        mainBlockHeader: {
            title: translations.edit_price,
            target: '.manage-edit-main-block'
        },
        bodyHTML: `
            <div class="agency-modal-main-block agency-contract-create-modal manage-edit-main-block">
                <div class="pap-form-group agency-contract-field">
                    <label for="new-price" class="pap-form-label">${priceLabel}</label>
                    <input type="number" id="new-price" class="pap-form-input agency-contract-control" placeholder="${pricePlaceholder}" value="${currentPrice || ''}" min="0" />
                </div>
            </div>
        `,
        buttons: [
            {
                text: getManageCancelLabel(),
                class: 'pap-btn secondary agency-contract-btn multimodal-action-btn',
                onClick: function () {
                    window.ModalManager.close();
                }
            },
            {
                text: confirmLabel,
                class: 'pap-btn secondary agency-contract-btn multimodal-action-btn',
                onClick: function () {
                    ConfirmEditPrice();
                }
            }
        ],
        onOpen: function ($modal) {
            const $priceInput = $modal.find('#new-price');
            $priceInput.trigger('focus');
            $priceInput.on('keydown', function (event) {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                ConfirmEditPrice();
            });
        },
        onClose: function () {
            window.currentEditPriceHouseId = null;
        }
    });
}
function ConfirmEditPrice() {
    const houseid = window.currentEditPriceHouseId;
    const $priceInput = $('#new-price');
    const newPriceRaw = String($priceInput.val() || '').trim();
    const parsedPrice = Number(newPriceRaw);

    if (!houseid) {
        return;
    }

    if (!newPriceRaw || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
        showManageModalMessage(
            translations.job_error_invalid_price || translations.invalid_price || translations.house_price_required,
            translations.edit_price
        );
        $priceInput.trigger('focus');
        return;
    }

    $.post('https://next_housing/updatePrice', JSON.stringify({
        id: houseid,
        price: parsedPrice
    }), function (response) {
        const result = parseManageModalResponse(response, translations.update_error);
        if (result.success === true) {
            window.ModalManager.close();
            return;
        }

        showManageModalMessage(
            result.message || (translations.update_error),
            translations.edit_price
        );
    }).fail(function () {
        showManageModalMessage(
            translations.update_error,
            translations.edit_price
        );
    });
}

let resetMarketConfirmCallback = null;

function ResetHouseToMarket() {
    const houseid = parseInt($('#houseid').text(), 10);

    if (!houseid || Number.isNaN(houseid) || houseid <= 0) {
        return;
    }

    const confirmText = translations.reset_house_market_confirm;
    const confirmTitle = translations.confirm;

    window.ModalManager.open({
        title: confirmTitle,
        containerClass: 'multimodal-message-modal',
        autoCancelButton: true,
        bodyHTML: `
            <div class="pap-prompt-label" style="text-align: center;">${confirmText}</div>
        `,
        buttons: [
            {
                text: translations.confirm,
                class: 'pap-btn danger multimodal-action-btn',
                onClick: function () {
                    if (resetMarketConfirmCallback) {
                        resetMarketConfirmCallback(true);
                        resetMarketConfirmCallback = null;
                    }
                    window.ModalManager.close();
                }
            }
        ],
        onClose: function () {
            if (resetMarketConfirmCallback) {
                resetMarketConfirmCallback(false);
                resetMarketConfirmCallback = null;
            }
        }
    });

    resetMarketConfirmCallback = function (confirmed) {
        if (confirmed) {
            $.post('https://next_housing/resetHouseToMarket', JSON.stringify({
                id: houseid
            }), function (response) {
                let result = response;
                if (typeof response === 'string') {
                    try {
                        result = JSON.parse(response);
                    } catch (e) {
                        result = { success: false, message: translations.house_reset_error };
                    }
                }
                if (result && result.success) {
                } else if (result && result.message) {
                    window.showMultimodalAlert(result.message, translations.job_error_error || translations.job_modal_info);
                }
            }).fail(function (xhr, status, error) {
                window.showMultimodalAlert(translations.house_reset_error, translations.job_error_error || translations.job_modal_info);
            });
        }
    };
}



function ResetChanges() {
    if (!window.initialValues) {
        return;
    }

    $('#interior-change').val(window.initialValues.interior);
    window.currentInterior = window.initialValues.interior;
    if (typeof window.updateManageEntranceVisibility === 'function') {
        window.updateManageEntranceVisibility(window.currentInterior);
    }
    const interiorName = getInteriorName(window.initialValues.interior);
    $("#interiornow").text(interiorName);

    $("#entrancex").val(window.initialValues.entranceX || '');
    $("#entrancey").val(window.initialValues.entranceY || '');
    $("#entrancez").val(window.initialValues.entranceZ || '');

    $("#garagex-manage").val(window.initialValues.garageX || '');
    $("#garagey-manage").val(window.initialValues.garageY || '');
    $("#garagez-manage").val(window.initialValues.garageZ || '');
    $("#garageh-manage").val(window.initialValues.garageH || '');

    if (typeof window.triggerAutoSaveManage === 'function') {
        window.triggerAutoSaveManage();
    }
}


$(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
    }
});



function loadAllHouses() {
    const loading = $('#manage-houses-loading');
    const emptyState = $('#manage-houses-empty');
    const housesList = $('#manage-houses-list');
    const requestToken = ++manageHousesRequestToken;
    const hadExistingData = typeof allHousesData !== 'undefined'
        && Array.isArray(allHousesData)
        && allHousesData.length > 0;

    if (typeof allHousesData === 'undefined') {
        allHousesData = [];
    }

    if (manageHousesActiveRequest && typeof manageHousesActiveRequest.abort === 'function') {
        try {
            manageHousesActiveRequest.abort();
        } catch (_) {
        }
    }

    if (hadExistingData) {
        loading.hide();
        emptyState.hide();
        housesList.show();
    } else {
        loading.show();
        emptyState.hide();
        housesList.hide();
        housesList.empty();
    }

    manageHousesLoadingInProgress = true;

    if (typeof refreshHousePreviewPlaceholdersSetting === 'function') {
        refreshHousePreviewPlaceholdersSetting(function (changed) {
            if (changed && typeof listModeActive !== 'undefined' && listModeActive && typeof renderManageHousesList === 'function') {
                renderManageHousesList();
            }
        });
    }

    manageHousesActiveRequest = $.post('https://next_housing/getAllHouses', JSON.stringify({}), function (resp) {
        if (requestToken !== manageHousesRequestToken) {
            return;
        }

        manageHousesActiveRequest = null;

        try {
            if (!resp) {
                manageHousesLoadingInProgress = false;
                loading.hide();
                if (!hadExistingData) {
                    allHousesData = [];
                }
                renderManageHousesList();
                return;
            }

            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            allHousesData = Array.isArray(data)
                ? data.map(function (house) {
                    return normalizeManageHouseRecord(house);
                })
                : [];
            if (Array.isArray(currentShells) && typeof window.renderShells === 'function') {
                window.renderShells();
            }
            manageHousesLoadingInProgress = false;
            loading.hide();
            renderManageHousesList();
        } catch (e) {
            manageHousesLoadingInProgress = false;
            if (!hadExistingData) {
                allHousesData = [];
            }
            if (Array.isArray(currentShells) && typeof window.renderShells === 'function') {
                window.renderShells();
            }
            loading.hide();
            renderManageHousesList();
        }
    }).fail(function (xhr, status, error) {
        if (requestToken !== manageHousesRequestToken || status === 'abort') {
            return;
        }

        manageHousesActiveRequest = null;
        manageHousesLoadingInProgress = false;
        if (!hadExistingData) {
            allHousesData = [];
        }
        if (Array.isArray(currentShells) && typeof window.renderShells === 'function') {
            window.renderShells();
        }
        loading.hide();
        renderManageHousesList();
    });
}

window.cancelManageHousesPendingRequest = function () {
    if (manageHousesActiveRequest && typeof manageHousesActiveRequest.abort === 'function') {
        try {
            manageHousesActiveRequest.abort();
        } catch (_) {
        }
    }

    if (manageHousesLoadingInProgress === true || manageHousesActiveRequest) {
        manageHousesRequestToken += 1;
    }

    manageHousesActiveRequest = null;
    manageHousesLoadingInProgress = false;
    $('#manage-houses-loading').hide();
};

function getManageHouseValue(house, keys, fallbackValue) {
    if (!house || !Array.isArray(keys)) {
        return fallbackValue;
    }

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (house[key] !== undefined && house[key] !== null) {
            return house[key];
        }
    }

    return fallbackValue;
}

function normalizeManageHouseImages(imagesValue) {
    if (Array.isArray(imagesValue)) {
        return imagesValue.filter(function (image) {
            return typeof image === 'string' && image.trim() !== '';
        });
    }

    if (typeof imagesValue === 'string') {
        const trimmedValue = imagesValue.trim();
        if (trimmedValue === '') {
            return [];
        }

        try {
            const decodedImages = JSON.parse(trimmedValue);
            if (Array.isArray(decodedImages)) {
                return decodedImages.filter(function (image) {
                    return typeof image === 'string' && image.trim() !== '';
                });
            }
        } catch (_) {
        }

        return [trimmedValue];
    }

    return [];
}

function normalizeManageHouseRecord(house) {
    const sourceHouse = house && typeof house === 'object' ? house : {};
    const normalizedHouse = Object.assign({}, sourceHouse);
    const normalizedImages = normalizeManageHouseImages(sourceHouse.images);
    const lockedValue = getManageHouseValue(sourceHouse, ['locked', 'isLocked', 'is_locked'], false);
    const buyableValue = getManageHouseValue(sourceHouse, ['buyable', 'isBuyable', 'is_buyable'], false);
    const agencyValue = getManageHouseValue(sourceHouse, ['belongs_to_agency', 'belongsToAgency'], false);

    normalizedHouse.bidentifier = getManageHouseValue(sourceHouse, ['bidentifier', 'builderIdentifier'], '');
    normalizedHouse.bname = getManageHouseValue(sourceHouse, ['bname', 'builderName'], '');
    normalizedHouse.oidentifier = getManageHouseValue(sourceHouse, ['oidentifier', 'ownerIdentifier'], null);
    normalizedHouse.oname = getManageHouseValue(sourceHouse, ['oname', 'ownerName'], null);
    normalizedHouse.hcoords = getManageHouseValue(sourceHouse, ['hcoords', 'coords', 'house_coords'], { x: 0, y: 0, z: 0 });
    normalizedHouse.gcoords = getManageHouseValue(sourceHouse, ['gcoords', 'garageCoords', 'garage_coords'], { x: 0, y: 0, z: 0 });
    normalizedHouse.scoords = getManageHouseValue(sourceHouse, ['scoords', 'stashCoords', 'stash_coords'], null);
    normalizedHouse.locked = lockedValue === true || lockedValue === 1;
    normalizedHouse.buyable = buyableValue === true || buyableValue === 1;
    normalizedHouse.belongs_to_agency = agencyValue === true || agencyValue === 1;
    normalizedHouse.images = normalizedImages;

    return normalizedHouse;
}

window.normalizeManageHouseRecord = normalizeManageHouseRecord;

function showManageHouseInfo(house) {
    house = normalizeManageHouseRecord(house);

    const houseData = {
        id: house.id,
        name: house.name || null,
        builderIdentifier: house.bidentifier || "",
        builderName: house.bname || getTranslation('job_modal_unknown'),
        ownerIdentifier: house.oidentifier || null,
        ownerName: house.oname || null,
        coords: house.hcoords || { x: 0, y: 0, z: 0 },
        garageCoords: house.gcoords || { x: 0, y: 0, z: 0 },
        stashCoords: house.scoords || null,
        zoneName: house.zoneName || getTranslation('job_house_unknown_zone'),
        hasGarage: !!(house.gcoords && house.gcoords.x && house.gcoords.y),
        interior: house.interior || 1,
        isLocked: house.locked || false,
        isBuyable: house.buyable || false,
        price: house.price || 0,
        status: house.oidentifier ? getTranslation('job_house_sold') : getTranslation('job_house_available'),
        images: house.images || [],
        canManageMedia: true,
        isReadOnly: false,
        belongsToAgency: house.belongs_to_agency === true || house.belongs_to_agency === 1,
        canRent: house.canRent === true,
        canBuy: house.canBuy === true || !house.oidentifier
    };

    if (typeof showHouseDetails === 'function') {
        showHouseDetails(houseData);
    } else {
        const houseNumber = getTranslation('job_house_number');
        const houseTypeLabel = getTranslation('job_house_type');
        const ownerLabel = getTranslation('job_modal_owner');
        const priceLabel = getTranslation('job_house_price');
        const noneText = getTranslation('job_modal_no');
        const notDefinedText = getTranslation('job_house_not_defined');

        window.showMultimodalAlert(
            houseNumber + house.id + '\n' +
            houseTypeLabel + ': ' + getHouseTypeFromInterior(house.interior) + '\n' +
            ownerLabel + ': ' + (house.oname || noneText) + '\n' +
            priceLabel + ': ' + (house.price ? formatPrice(house.price) : notDefinedText),
            translations.job_modal_info
        );
    }
}

function teleportToHouse(house) {
    house = normalizeManageHouseRecord(house);

    const getErrorMsg = function () {
        return getTranslation('invalid_coords_house');
    };

    if (!house || !house.id) {

        window.showMultimodalAlert(getErrorMsg(), translations.job_error_error || translations.job_modal_info);
        return;
    }

    if (!house.hcoords) {
        window.showMultimodalAlert(getErrorMsg(), translations.job_error_error || translations.job_modal_info);
        return;
    }

    const x = parseFloat(house.hcoords.x);
    const y = parseFloat(house.hcoords.y);
    const z = parseFloat(house.hcoords.z) || 0;

    if (isNaN(x) || isNaN(y) || !isFinite(x) || !isFinite(y)) {
        window.showMultimodalAlert(getErrorMsg(), translations.job_error_error || translations.job_modal_info);
        return;
    }

    $.post('https://next_housing/teleportToHouse', JSON.stringify({
        houseId: house.id,
        x: x,
        y: y,
        z: z
    })).fail(function () {

    });
}



window.addEventListener('message', function (event) {
    if (event.data.type === 'housesUpdated') {
        if (window.nhManageSkipNextReloadUntil && Date.now() < window.nhManageSkipNextReloadUntil) {
            return;
        }

        if (typeof window.nhRefreshAllHousesData === 'function') {
            window.nhRefreshAllHousesData({
                force: true,
                rerenderShells: true,
                rerenderManageList: listModeActive === true
            });
            return;
        }

        if (listModeActive) {
            loadAllHouses();
        }
    }
});

window.addEventListener('message', function (event) {
    if (event.data.type === "showJobInterface") {
    } else if (event.data.type === "hideJobInterface" || event.data.type === "closeJobInterface") {
    }
});


window.currentShellEdit = null;
const SHELL_EDIT_DRAFT_STORAGE_PREFIX = 'nh_shell_edit_draft_';
const SHELL_EDIT_ACTIVE_STORAGE_KEY = 'next_housing_activeShellEditId';
window.nhShellListRestoreState = null;
window.nhShellEditDraftHydrating = false;

function getShellEditDraftStorageKey(shellId) {
    const normalizedId = Number(shellId);
    if (!Number.isFinite(normalizedId) || normalizedId <= 0) {
        return null;
    }

    return SHELL_EDIT_DRAFT_STORAGE_PREFIX + String(normalizedId);
}

function readShellEditDraft(shellId) {
    const storageKey = getShellEditDraftStorageKey(shellId);
    if (!storageKey) {
        return null;
    }

    const rawValue = getFromLocalStorage(storageKey);
    if (!rawValue || typeof rawValue !== 'string') {
        return null;
    }

    try {
        const parsed = JSON.parse(rawValue);
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
        return null;
    }
}

function clearShellEditDraft(shellId) {
    const storageKey = getShellEditDraftStorageKey(shellId);
    if (!storageKey) {
        return;
    }

    removeFromLocalStorage(storageKey);
}

function getStoredActiveShellEditId() {
    const rawValue = getFromLocalStorage(SHELL_EDIT_ACTIVE_STORAGE_KEY);
    const numericId = Number(rawValue);
    if (!Number.isFinite(numericId) || numericId <= 0) {
        return null;
    }

    return numericId;
}

function setStoredActiveShellEditId(shellId) {
    const numericId = Number(shellId);
    if (!Number.isFinite(numericId) || numericId <= 0) {
        removeFromLocalStorage(SHELL_EDIT_ACTIVE_STORAGE_KEY);
        return;
    }

    saveToLocalStorage(SHELL_EDIT_ACTIVE_STORAGE_KEY, String(numericId));
}

function requestShellListRestore(interiorId, options) {
    const numericInteriorId = Number(interiorId);
    if (!Number.isFinite(numericInteriorId) || numericInteriorId <= 0) {
        return;
    }

    const existingState = window.nhShellListRestoreState && typeof window.nhShellListRestoreState === 'object'
        ? window.nhShellListRestoreState
        : null;
    const nextOptions = options && typeof options === 'object' ? options : {};
    const keepExistingScroll = nextOptions.preserveExistingScroll === true
        && existingState
        && Number.isFinite(Number(existingState.scrollTop));

    window.nhShellListRestoreState = {
        interiorId: numericInteriorId,
        scrollTop: keepExistingScroll
            ? Number(existingState.scrollTop)
            : (Number.isFinite(Number(nextOptions.scrollTop)) ? Number(nextOptions.scrollTop) : null),
        align: (nextOptions.align || (existingState && existingState.align) || 'nearest').toString(),
        forceScrollIntoView: nextOptions.forceScrollIntoView === true
    };
}

function captureShellListRestore(interiorId) {
    const container = $('#tab-shells .card.card-content');
    requestShellListRestore(interiorId, {
        scrollTop: container.length ? container.scrollTop() : 0,
        align: 'nearest'
    });
}

function applyShellListRestore() {
    const restoreState = window.nhShellListRestoreState;
    if (!restoreState || typeof restoreState !== 'object') {
        return;
    }

    const container = $('#tab-shells .card.card-content');
    if (!container.length) {
        return;
    }

    const containerElement = container[0];
    if (!containerElement) {
        return;
    }

    const targetInteriorId = Number(restoreState.interiorId);
    const targetCard = Number.isFinite(targetInteriorId)
        ? container.find('.shell-card[data-shell-interior="' + targetInteriorId + '"]').first()
        : $();

    if (Number.isFinite(Number(restoreState.scrollTop))) {
        container.scrollTop(Number(restoreState.scrollTop));
    }

    container.find('.shell-card').removeClass('selected');
    if (targetCard.length) {
        selectedShellInterior = targetInteriorId;
        targetCard.addClass('selected');

        const cardElement = targetCard[0];
        const containerRect = containerElement.getBoundingClientRect();
        const cardRect = cardElement.getBoundingClientRect();
        const isVisible = cardRect.top >= containerRect.top && cardRect.bottom <= containerRect.bottom;

        if (!isVisible || restoreState.forceScrollIntoView === true) {
            cardElement.scrollIntoView({
                block: restoreState.align === 'center' ? 'center' : 'nearest',
                inline: 'nearest',
                behavior: 'auto'
            });
        }
    }

    window.nhShellListRestoreState = null;
}

window.requestShellListRestore = requestShellListRestore;
window.captureShellListRestore = captureShellListRestore;
window.applyShellListRestore = applyShellListRestore;

function getShellDraftInputValue(selector) {
    const input = $(selector);
    if (!input.length) {
        return '';
    }

    const value = input.val();
    return value == null ? '' : value.toString();
}

function normalizeShellModelIdentifierValue(rawValue) {
    const trimmed = (rawValue || '').toString().trim();
    if (trimmed === '') {
        return '';
    }

    const basename = trimmed.split(/[\\/]/).pop().trim();
    const normalized = basename.replace(/\.[a-z0-9]{2,10}$/i, '');
    return normalized !== '' ? normalized : basename;
}

function normalizeShellIdentifierInput(inputSelector, typeSelector) {
    const input = $(inputSelector);
    if (!input.length) {
        return '';
    }

    const rawValue = input.val();
    const trimmed = rawValue == null ? '' : rawValue.toString().trim();
    const type = getSelectedShellType(typeSelector);
    const normalizedValue = type === 'object'
        ? normalizeShellModelIdentifierValue(trimmed)
        : trimmed;

    if (normalizedValue !== trimmed) {
        input.val(normalizedValue);
    }

    return normalizedValue;
}

function collectShellEditDraftFromForm() {
    if (!window.currentShellEdit) {
        return null;
    }

    const draftType = getSelectedShellType('#shell-type-edit');
    const rawIdentifier = getShellDraftInputValue('#shell-identifier-edit');
    const normalizedIdentifier = draftType === 'object'
        ? normalizeShellModelIdentifierValue(rawIdentifier)
        : rawIdentifier;

    return {
        name: getShellDraftInputValue('#shell-name-edit'),
        type: draftType,
        identifier: normalizedIdentifier,
        baseCoords: {
            x: getShellDraftInputValue('#shell-base-x-edit'),
            y: getShellDraftInputValue('#shell-base-y-edit'),
            z: getShellDraftInputValue('#shell-base-z-edit')
        },
        entry: {
            x: getShellDraftInputValue('#shell-entry-x-edit'),
            y: getShellDraftInputValue('#shell-entry-y-edit'),
            z: getShellDraftInputValue('#shell-entry-z-edit')
        },
        visitCoords: {
            x: getShellDraftInputValue('#shell-visit-x-edit'),
            y: getShellDraftInputValue('#shell-visit-y-edit'),
            z: getShellDraftInputValue('#shell-visit-z-edit'),
            h: getShellDraftInputValue('#shell-visit-h-edit')
        },
        stash: {
            x: getShellDraftInputValue('#shell-stash-x-edit'),
            y: getShellDraftInputValue('#shell-stash-y-edit'),
            z: getShellDraftInputValue('#shell-stash-z-edit')
        },
        wardrobe: {
            x: getShellDraftInputValue('#shell-wardrobe-x-edit'),
            y: getShellDraftInputValue('#shell-wardrobe-y-edit'),
            z: getShellDraftInputValue('#shell-wardrobe-z-edit')
        },
        markerHeightOffset: getShellDraftInputValue('#shell-marker-height-offset-edit'),
        listing: {
            assignToPlayer: $('#shell-mlo-assign').is(':checked'),
            player: getShellDraftInputValue('#shell-mlo-player'),
            price: getShellDraftInputValue('#shell-mlo-price'),
            garage: {
                x: getShellDraftInputValue('#shell-mlo-garage-x'),
                y: getShellDraftInputValue('#shell-mlo-garage-y'),
                z: getShellDraftInputValue('#shell-mlo-garage-z'),
                h: getShellDraftInputValue('#shell-mlo-garage-h')
            },
            givebuilderkey: $('#shell-mlo-givebuilderkey').is(':checked'),
            belongstoagency: $('#shell-mlo-belongstoagency').is(':checked')
        }
    };
}

function persistShellEditDraft(shellId, draft) {
    const storageKey = getShellEditDraftStorageKey(shellId);
    if (!storageKey || !draft || typeof draft !== 'object') {
        return;
    }

    saveToLocalStorage(storageKey, JSON.stringify(draft));
}

function saveCurrentShellEditDraft() {
    if (window.nhShellEditDraftHydrating === true || !window.currentShellEdit) {
        return;
    }

    const draft = collectShellEditDraftFromForm();
    if (!draft) {
        return;
    }

    persistShellEditDraft(window.currentShellEdit, draft);
}

function fillShellDraftCoords(xSelector, ySelector, zSelector, coords, draftCoords, hSelector) {
    if (draftCoords && typeof draftCoords === 'object') {
        $(xSelector).val(draftCoords.x != null ? draftCoords.x : '');
        $(ySelector).val(draftCoords.y != null ? draftCoords.y : '');
        $(zSelector).val(draftCoords.z != null ? draftCoords.z : '');
        if (hSelector) {
            $(hSelector).val(draftCoords.h != null ? draftCoords.h : '');
        }
        return;
    }

    if (coords) {
        $(xSelector).val(coords.x);
        $(ySelector).val(coords.y);
        $(zSelector).val(coords.z);
        if (hSelector) {
            $(hSelector).val(coords.h != null ? coords.h : '');
        }
        return;
    }

    $(xSelector).val('');
    $(ySelector).val('');
    $(zSelector).val('');
    if (hSelector) {
        $(hSelector).val('');
    }
}

window.clearShellEditDraft = clearShellEditDraft;
window.saveCurrentShellEditDraft = saveCurrentShellEditDraft;

function ShellGetBaseCoordsCreate() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-base-create" }));
}

function ShellGetBaseCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-base-edit" }));
}

function ShellGetEntryCoordsCreate() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-entry-create" }));
}

function ShellGetEntryCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-entry-edit" }));
}

function ShellGetVisitCoordsCreate() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-visit-create" }));
}

function ShellGetVisitCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-visit-edit" }));
}

function ShellGetStashCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-stash-edit" }));
}

function ShellGetWardrobeCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-wardrobe-edit" }));
}

function ShellGetMloGarageCoordsEdit() {
    $.post('https://next_housing/coords', JSON.stringify({ type: "shell-mlo-garage-edit" }));
}

function MloAssignmentChange() {
    const assigned = $('#shell-mlo-assign').is(':checked');
    $('#shell-mlo-player-section').toggle(assigned);
    $('#shell-mlo-price-section').toggle(!assigned);
    $('#shell-mlo-publish-btn .btn-text').text(
        getTranslation('save')
    );
}

function StartShellDoorlockEdit() {
    const shellId = Number(window.currentShellEdit);
    const shells = Array.isArray(window.currentShells)
        ? window.currentShells
        : (typeof currentShells !== 'undefined' && Array.isArray(currentShells) ? currentShells : []);

    if (!Number.isFinite(shellId) || shells.length === 0) {
        window.showMultimodalAlert(
            getTranslation(
                'doorlock_configuration_required'
            ),
            translations.job_error_error || translations.job_modal_info
        );
        return;
    }

    const shell = shells.find(function (item) {
        return Number(item && item.id) === shellId;
    });
    const interiorId = Number(shell && shell.interior);
    if (!shell || !Number.isFinite(interiorId)) {
        window.showMultimodalAlert(
            getTranslation('doorlock_invalid_interior'),
            translations.job_error_error || translations.job_modal_info
        );
        return;
    }

    const shellPayload = {
        id: shell.id,
        interior: shell.interior,
        name: shell.name,
        type: shell.type || shell.shellType,
        shellType: shell.shellType || shell.type,
        model: shell.model,
        ipl: shell.ipl,
        identifier: shell.identifier || shell.assetName || shell.model || shell.ipl,
        baseCoords: shell.baseCoords || null,
        entry: shell.entry || null,
        visitCoords: shell.visitCoords || null,
        stash: shell.stash || null,
        wardrobe: shell.wardrobe || null
    };

    $.post('https://next_housing/startDoorlockMode', JSON.stringify({
        interior: interiorId,
        shell: shellPayload
    }), function (resp) {
        let data = resp;
        try {
            data = typeof resp === 'string' ? JSON.parse(resp) : resp;
        } catch {
            data = null;
        }

        if (!data || data.success !== true) {
            const responseError = data && data.message;
            const errorKey = responseError === 'doorlock_setup_failed'
                ? 'doorlock_configuration_required'
                : (responseError || 'doorlock_configuration_required');
            window.showMultimodalAlert(
                getTranslation(
                    errorKey,
                    getTranslation('doorlock_configuration_required')
                ),
                translations.job_error_error || translations.job_modal_info
            );
        }
    });
}

function getSelectedShellType(selector) {
    const value = ($(selector).val() || '').toString().trim().toLowerCase();
    if (value === 'ipl' || value === 'mlo') {
        return value;
    }
    return 'object';
}

function syncShellTypeToggle(selector) {
    const targetId = String(selector || '').replace(/^#/, '');
    if (targetId === '') {
        return;
    }

    const activeValue = getSelectedShellType('#' + targetId);
    $('.shell-type-option[data-target="' + targetId + '"]').each(function () {
        const buttonValue = ($(this).data('value') || '').toString().trim().toLowerCase();
        $(this).toggleClass('active', buttonValue === activeValue);
    });
}

function setShellTypeValue(selector, value, options) {
    const normalizedValue = (value || '').toString().trim().toLowerCase();
    const finalValue = (normalizedValue === 'ipl' || normalizedValue === 'mlo') ? normalizedValue : 'object';
    const input = $(selector);
    if (!input.length) {
        return;
    }

    input.val(finalValue);
    syncShellTypeToggle(selector);

    if (!options || options.triggerChange !== false) {
        input.trigger('change');
    }
}

function getShellBaseCoordsLabel(type) {
    if (type === 'ipl') {
        return getTranslation('shell_ipl_coords_label');
    }

    return getTranslation('shell_mlo_coords_label');
}

function getShellEditTypeDescription(type) {
    if (type === 'ipl') {
        return getTranslation('shell_type_ipl_desc_edit');
    }

    if (type === 'mlo') {
        return getTranslation('shell_type_mlo_desc_edit');
    }

    return getTranslation('shell_type_object_desc_edit');
}

function updateShellCreateFormState() {
    const type = getSelectedShellType('#shell-type-create');
    const identifierSection = $('#shell-identifier-create').closest('.setting-item');
    const identifierLabel = $('#shell-identifier-create-label');
    const identifierInput = $('#shell-identifier-create');
    const identifierHelp = $('#shell-identifier-create-help');
    const typeDesc = $('#shell-type-create-desc');
    const baseSection = $('#shell-create-base-section');
    const baseLabel = $('#shell-create-base-label');
    const decorationZoneSection = $('#shell-create-decoration-zone-section');

    baseSection.css('display', type === 'object' ? 'none' : 'flex');
    decorationZoneSection.toggle(type === 'mlo' && isFurnitureModeEnabled());

    if (typeDesc.length) {
        typeDesc.text(getShellEditTypeDescription(type));
    }

    if (type === 'object') {
        identifierSection.show();
        identifierLabel.text(getTranslation('shell_model_name_label'));
        identifierInput.attr('placeholder', getTranslation('shell_model_identifier_placeholder'));
        identifierHelp.text(getTranslation('shell_model_name_help'));
        return;
    }

    if (type === 'ipl') {
        identifierSection.show();
        identifierLabel.text(getTranslation('shell_ipl_name_label'));
        identifierInput.attr('placeholder', getTranslation('shell_ipl_identifier_placeholder'));
        identifierHelp.text(getTranslation('shell_ipl_name_help_create'));
        baseLabel.text(getShellBaseCoordsLabel('ipl'));
        return;
    }

    identifierSection.hide();
    identifierInput.val('');
    identifierLabel.text(getTranslation('shell_model_name_label'));
    identifierInput.attr('placeholder', getTranslation('shell_model_identifier_placeholder'));
    identifierHelp.text(getTranslation('shell_mlo_coords_help_create'));
    baseLabel.text(getShellBaseCoordsLabel('mlo'));
}

function updateShellEditFormState() {
    const type = getSelectedShellType('#shell-type-edit');
    const identifierSection = $('#shell-identifier-edit').closest('.setting-item');
    const identifierLabel = $('#shell-identifier-edit-label');
    const identifierInput = $('#shell-identifier-edit');
    const identifierHelp = $('#shell-identifier-edit-help');
    const baseSection = $('#shell-edit-base-section');
    const baseLabel = $('#shell-edit-base-label');
    const typeDesc = $('#shell-type-edit-desc');
    const doorlockSection = $('#shell-edit-doorlock-section');
    const listingSection = $('#shell-edit-listing-section');
    const garageSection = $('#shell-mlo-garage-section');
    const publishButton = $('#shell-mlo-publish-btn');
    const saveButton = $('#shells-save-edit-btn');
    const entrySection = $('#shell-edit-entry-section');
    const decorationZoneSection = $('#shell-edit-decoration-zone-section');

    baseSection.css('display', type === 'object' ? 'none' : 'flex');

    saveButton.toggle(type !== 'mlo');
    $('#section-shells-edit').toggleClass('mlo-editing', type === 'mlo');
    doorlockSection.toggle(type === 'mlo');
    listingSection.css('display', type === 'mlo' ? 'contents' : 'none');
    garageSection.css('display', type === 'mlo' ? 'flex' : 'none');
    publishButton.toggle(type === 'mlo');
    entrySection.toggle(type !== 'mlo');
    decorationZoneSection.toggle(type === 'mlo' && isFurnitureModeEnabled());
    MloAssignmentChange();

    if (typeDesc.length) {
        typeDesc.text(getShellEditTypeDescription(type));
    }

    if (type === 'object') {
        identifierSection.show();
        identifierLabel.text(getTranslation('shell_model_name_label'));
        identifierInput.attr('placeholder', getTranslation('shell_model_identifier_placeholder'));
        identifierHelp.text(getTranslation('shell_model_name_help'));
        return;
    }

    if (type === 'ipl') {
        identifierSection.show();
        identifierLabel.text(getTranslation('shell_ipl_name_label'));
        identifierInput.attr('placeholder', getTranslation('shell_ipl_identifier_placeholder'));
        identifierHelp.text(getTranslation('shell_ipl_name_help_edit'));
        baseLabel.text(getShellBaseCoordsLabel('ipl'));
        return;
    }

    identifierSection.hide();
    identifierInput.val('');
    identifierLabel.text(getTranslation('shell_model_name_label'));
    identifierInput.attr('placeholder', getTranslation('shell_model_identifier_placeholder'));
    identifierHelp.text(getTranslation('shell_mlo_coords_help_edit'));
    baseLabel.text(getShellBaseCoordsLabel('mlo'));
}

function parseCoordsTriplet(rawValue) {
    const raw = (rawValue || '').toString().trim();
    if (raw === '') {
        return null;
    }

    const compact = raw
        .replace(/vector[234]\s*\(/gi, '')
        .replace(/[()\[\]{}]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const matches = compact.match(/-?\d+(?:\.\d+)?/g);
    if (!matches || matches.length < 3) {
        return null;
    }

    const x = parseFloat(matches[0]);
    const y = parseFloat(matches[1]);
    const z = parseFloat(matches[2]);

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        return null;
    }

    const coords = { x: x, y: y, z: z };
    if (matches.length >= 4) {
        const h = parseFloat(matches[3]);
        if (Number.isFinite(h)) {
            coords.h = h;
        }
    }

    return coords;
}

function fillCoordsInputs(xSelector, ySelector, zSelector, coords, hSelector) {
    if (!coords) {
        return;
    }

    $(xSelector).val(coords.x);
    $(ySelector).val(coords.y);
    $(zSelector).val(coords.z);
    if (hSelector && coords.h != null) {
        $(hSelector).val(coords.h);
    }
}

function parseShellCoords(xSelector, ySelector, zSelector, hSelector) {
    const xRaw = ($(xSelector).val() || '').toString().trim();
    const yRaw = ($(ySelector).val() || '').toString().trim();
    const zRaw = ($(zSelector).val() || '').toString().trim();
    const hRaw = hSelector ? ($(hSelector).val() || '').toString().trim() : '';

    if (xRaw === '' && yRaw === '' && zRaw === '' && hRaw === '') {
        return null;
    }

    const combinedCoords = parseCoordsTriplet(xRaw) || parseCoordsTriplet(yRaw) || parseCoordsTriplet(zRaw);
    if (combinedCoords) {
        if (hRaw !== '' && combinedCoords.h == null) {
            const parsedH = parseFloat(hRaw);
            if (!Number.isFinite(parsedH)) {
                return false;
            }
            combinedCoords.h = parsedH;
        }

        fillCoordsInputs(xSelector, ySelector, zSelector, combinedCoords, hSelector);
        return combinedCoords;
    }

    const x = parseFloat(xRaw);
    const y = parseFloat(yRaw);
    const z = parseFloat(zRaw);

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        return false;
    }

    const coords = { x: x, y: y, z: z };
    if (hRaw !== '') {
        const h = parseFloat(hRaw);
        if (!Number.isFinite(h)) {
            return false;
        }
        coords.h = h;
    }

    return coords;
}

function clearShellCoords(xSelector, ySelector, zSelector, hSelector) {
    $(xSelector).val('');
    $(ySelector).val('');
    $(zSelector).val('');
    if (hSelector) {
        $(hSelector).val('');
    }
}

function getShellCoordsObject(shell, keys) {
    if (!shell || !Array.isArray(keys)) {
        return null;
    }

    for (let i = 0; i < keys.length; i += 1) {
        const candidate = shell[keys[i]];
        if (!candidate || typeof candidate !== 'object') {
            continue;
        }

        const x = parseFloat(candidate.x);
        const y = parseFloat(candidate.y);
        const z = parseFloat(candidate.z);
        if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
            const coords = { x: x, y: y, z: z };
            const h = parseFloat(candidate.h);
            if (Number.isFinite(h)) {
                coords.h = h;
            }
            return coords;
        }
    }

    return null;
}

function parseShellMarkerHeightOffset(selector) {
    const rawValue = ($(selector).val() || '').toString().trim();
    if (rawValue === '') {
        return null;
    }

    const numericValue = Number(rawValue);
    if (!Number.isFinite(numericValue)) {
        return false;
    }

    return numericValue;
}

function bindCoordsPasteAutofill() {
    if (window.coordsPasteAutofillBound) {
        return;
    }

    window.coordsPasteAutofillBound = true;

    $(document).on('paste', '.coords-inputs .coord-input', function (event) {
        const clipboardText = event.originalEvent && event.originalEvent.clipboardData
            ? event.originalEvent.clipboardData.getData('text')
            : '';
        const coords = parseCoordsTriplet(clipboardText);

        if (!coords) {
            return;
        }

        const inputs = $(this).closest('.coords-inputs').find('.coord-input').slice(0, 4);
        if (inputs.length < 3) {
            return;
        }

        event.preventDefault();
        $(inputs[0]).val(coords.x);
        $(inputs[1]).val(coords.y);
        $(inputs[2]).val(coords.z);
        if (inputs.length >= 4 && coords.h != null) {
            $(inputs[3]).val(coords.h);
        }
        $(inputs[Math.min(inputs.length, 4) - 1]).trigger('input');
    });

    $(document).on('input', '.coords-inputs .coord-input', function () {
        const coords = parseCoordsTriplet($(this).val());
        if (!coords) {
            return;
        }

        const inputs = $(this).closest('.coords-inputs').find('.coord-input').slice(0, 4);
        if (inputs.length < 3) {
            return;
        }

        if (inputs[0] === this) {
            $(inputs[0]).val(coords.x);
            $(inputs[1]).val(coords.y);
            $(inputs[2]).val(coords.z);
            if (inputs.length >= 4 && coords.h != null) {
                $(inputs[3]).val(coords.h);
            }
            return;
        }

        $(inputs[0]).val(coords.x);
        $(inputs[1]).val(coords.y);
        $(inputs[2]).val(coords.z);
        if (inputs.length >= 4 && coords.h != null) {
            $(inputs[3]).val(coords.h);
        }
    });
}

function bindShellIdentifierNormalization() {
    if (window.shellIdentifierNormalizationBound) {
        return;
    }

    window.shellIdentifierNormalizationBound = true;

    const getTypeSelectorForInput = function (inputId) {
        return inputId === 'shell-identifier-create' ? '#shell-type-create' : '#shell-type-edit';
    };

    $(document).on('blur change', '#shell-identifier-create, #shell-identifier-edit', function () {
        const inputId = (this && this.id) ? this.id : '';
        if (inputId === '') {
            return;
        }

        normalizeShellIdentifierInput('#' + inputId, getTypeSelectorForInput(inputId));
    });

    $(document).on('paste', '#shell-identifier-create, #shell-identifier-edit', function () {
        const inputId = (this && this.id) ? this.id : '';
        if (inputId === '') {
            return;
        }

        const selector = '#' + inputId;
        const typeSelector = getTypeSelectorForInput(inputId);
        setTimeout(function () {
            normalizeShellIdentifierInput(selector, typeSelector);
        }, 0);
    });
}

bindCoordsPasteAutofill();
bindShellIdentifierNormalization();
$(document).on('input change', [
    '#shell-name-edit',
    '#shell-type-edit',
    '#shell-identifier-edit',
    '#shell-base-x-edit',
    '#shell-base-y-edit',
    '#shell-base-z-edit',
    '#shell-entry-x-edit',
    '#shell-entry-y-edit',
    '#shell-entry-z-edit',
    '#shell-visit-x-edit',
    '#shell-visit-y-edit',
    '#shell-visit-z-edit',
    '#shell-visit-h-edit',
    '#shell-stash-x-edit',
    '#shell-stash-y-edit',
    '#shell-stash-z-edit',
    '#shell-wardrobe-x-edit',
    '#shell-wardrobe-y-edit',
    '#shell-wardrobe-z-edit',
    '#shell-marker-height-offset-edit',
    '#shell-mlo-assign',
    '#shell-mlo-player',
    '#shell-mlo-price',
    '#shell-mlo-garage-x',
    '#shell-mlo-garage-y',
    '#shell-mlo-garage-z',
    '#shell-mlo-garage-h',
    '#shell-mlo-givebuilderkey',
    '#shell-mlo-belongstoagency'
].join(', '), function () {
    saveCurrentShellEditDraft();
});
$(document).on('change', '#shell-type-create', updateShellCreateFormState);
$(document).on('change', '#shell-type-edit', updateShellEditFormState);
$(document).on('click', '.shell-type-option', function () {
    const target = ($(this).data('target') || '').toString().trim();
    if (target === '') {
        return;
    }

    const value = ($(this).data('value') || '').toString().trim().toLowerCase();
    setShellTypeValue('#' + target, value);
});

function getShellRequestErrorMessage(message, fallbackKey) {
    const fallback = getTranslation(fallbackKey);
    if (!message || typeof message !== 'string') {
        return fallback;
    }

    const genericCodes = [
        'invalid_shell_name',
        'shell_model_required',
        'shell_ipl_required',
        'shell_base_coords_required',
        'shell_entry_required',
        'invalid_shell_id',
        'shell_not_found',
        'no_permission'
    ];

    if (genericCodes.includes(message)) {
        return fallback;
    }

    return message;
}

function CreateShell() {
    const name = ($('#shell-name-create').val() || '').toString().trim();
    const type = getSelectedShellType('#shell-type-create');
    const identifier = normalizeShellIdentifierInput('#shell-identifier-create', '#shell-type-create');
    const baseCoords = parseShellCoords('#shell-base-x-create', '#shell-base-y-create', '#shell-base-z-create');
    const visitCoords = parseShellCoords('#shell-visit-x-create', '#shell-visit-y-create', '#shell-visit-z-create', '#shell-visit-h-create');
    const markerHeightOffset = parseShellMarkerHeightOffset('#shell-marker-height-offset-create');

    if (baseCoords === false || visitCoords === false || markerHeightOffset === false) {
        window.showMultimodalAlert(getTranslation('fill_all_fields'), translations.job_error_error || translations.job_modal_info);
        return;
    }

    if (name === '' || (type !== 'mlo' && identifier === '')) {
        window.showMultimodalAlert(getTranslation('fill_all_fields'), translations.job_error_error || translations.job_modal_info);
        return;
    }

    if ((type === 'mlo' || type === 'ipl') && !baseCoords) {
        window.showMultimodalAlert(getTranslation('fill_all_fields'), translations.job_error_error || translations.job_modal_info);
        return;
    }

    $.post('https://next_housing/createShell', JSON.stringify({
        name: name,
        type: type,
        identifier: identifier,
        baseCoords: type !== 'object' ? baseCoords : null,
        visitCoords: visitCoords,
        markerHeightOffset: markerHeightOffset
    }), function (resp) {
        try {
            const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
            if (data && data.success) {
                if (Array.isArray(data.shells)) {
                    currentShells = data.shells || [];
                    window.currentShells = currentShells;
                    if (typeof renderShells === 'function') {
                        renderShells();
                    }
                }

                if (window.nhPendingDecorationZone && window.nhPendingDecorationZone.kind === 'mlo') {
                    window.nhPendingDecorationShell = data.interiorId;
                }

                const createdShell = Array.isArray(data.shells)
                    ? data.shells.find(function (shell) {
                        return String(shell.interior) === String(data.interiorId);
                    })
                    : null;

                $('#shell-name-create').val('');
                setShellTypeValue('#shell-type-create', 'object', { triggerChange: false });
                $('#shell-identifier-create').val('');
                clearShellCoords('#shell-base-x-create', '#shell-base-y-create', '#shell-base-z-create');
                clearShellCoords('#shell-visit-x-create', '#shell-visit-y-create', '#shell-visit-z-create', '#shell-visit-h-create');
                $('#shell-marker-height-offset-create').val('');
                updateShellCreateFormState();

                if (typeof activateTab === 'function') {
                    activateTab('shells');
                } else if (typeof initializeShellsSidebar === 'function') {
                    initializeShellsSidebar();
                }

                if (createdShell && typeof window.requestShellListRestore === 'function') {
                    window.requestShellListRestore(createdShell.interior, {
                        align: 'center',
                        forceScrollIntoView: true
                    });
                }
                const createdSection = createdShell && typeof window.getShellListSection === 'function'
                    ? window.getShellListSection(createdShell)
                    : 'shells-list';
                if (typeof activateSection === 'function') activateSection(createdSection);
                if (typeof syncShellsSidebarSelection === 'function') syncShellsSidebarSelection(createdSection);
                if (typeof window.applyShellListRestore === 'function') window.applyShellListRestore();
            } else {
                window.showMultimodalAlert(
                    getShellRequestErrorMessage(data && data.message, 'error_creating_shell'),
                    translations.job_error_error || translations.job_modal_info
                );
            }
        } catch { }
    });
}

updateShellCreateFormState();
updateShellEditFormState();
updateDecorationZoneVisibility();
syncShellTypeToggle('#shell-type-create');
syncShellTypeToggle('#shell-type-edit');

function openShellEdit(shell) {
    if (!shell) return;
    const activeListSection = $('#tab-shells .content-section.active');
    if (activeListSection.length && activeListSection.attr('id') !== 'section-shells-edit' && typeof window.captureShellListRestore === 'function') {
        window.captureShellListRestore(shell.interior);
    }

    window.currentShellEdit = shell.id;
    selectedShellInterior = shell.interior;
    window.nhShellEditListSection = typeof window.getShellListSection === 'function'
        ? window.getShellListSection(shell)
        : 'shells-list';
    setStoredActiveShellEditId(shell.id);
    const shellType = (shell.type || (shell.model ? 'object' : (shell.ipl ? 'ipl' : 'mlo')) || '').toString().trim().toLowerCase();
    const baseCoords = getShellCoordsObject(shell, ['baseCoords', 'base']);
    const entryCoords = getShellCoordsObject(shell, ['entry', 'entryCoords', 'entrance']);
    const visitCoords = getShellCoordsObject(shell, ['visitCoords', 'previewCoords', 'visit', 'preview']);
    const stashCoords = getShellCoordsObject(shell, ['stash', 'stashCoords']);
    const wardrobeCoords = getShellCoordsObject(shell, ['wardrobe', 'wardrobeCoords']);
    const markerHeightOffset = shell.markerHeightOffset;
    const draft = readShellEditDraft(shell.id);
    const listing = draft && draft.listing ? draft.listing : (shell.listing || {});
    const linkedHouse = typeof allHousesData !== 'undefined' && Array.isArray(allHousesData)
        ? allHousesData.find(function (house) {
            return Number(house && house.interior) === Number(shell.interior);
        })
        : null;

    window.nhShellEditDraftHydrating = true;

    $('#shell-name-edit').val(draft && draft.name != null ? draft.name : (shell.name || ''));
    setShellTypeValue('#shell-type-edit', (draft && draft.type) ? draft.type : (shellType || 'mlo'), { triggerChange: false });
    $('#shell-identifier-edit').val(
        draft && draft.identifier != null
            ? draft.identifier
            : (shell.identifier || shell.templateKey || shell.model || shell.ipl || '')
    );
    updateShellEditFormState();
    normalizeShellIdentifierInput('#shell-identifier-edit', '#shell-type-edit');

    fillShellDraftCoords('#shell-base-x-edit', '#shell-base-y-edit', '#shell-base-z-edit', baseCoords, draft && draft.baseCoords);
    fillShellDraftCoords('#shell-entry-x-edit', '#shell-entry-y-edit', '#shell-entry-z-edit', entryCoords, draft && draft.entry);
    fillShellDraftCoords('#shell-visit-x-edit', '#shell-visit-y-edit', '#shell-visit-z-edit', visitCoords, draft && draft.visitCoords, '#shell-visit-h-edit');
    fillShellDraftCoords('#shell-stash-x-edit', '#shell-stash-y-edit', '#shell-stash-z-edit', stashCoords, draft && draft.stash);
    fillShellDraftCoords('#shell-wardrobe-x-edit', '#shell-wardrobe-y-edit', '#shell-wardrobe-z-edit', wardrobeCoords, draft && draft.wardrobe);
    $('#shell-mlo-assign').prop('checked', listing.assignToPlayer === true);
    $('#shell-mlo-player').val(listing.player != null ? listing.player : '');
    const listingPrice = linkedHouse && linkedHouse.price != null
        ? linkedHouse.price
        : listing.price;
    $('#shell-mlo-price').val(listingPrice != null ? listingPrice : '');
    fillShellDraftCoords(
        '#shell-mlo-garage-x',
        '#shell-mlo-garage-y',
        '#shell-mlo-garage-z',
        getShellCoordsObject(listing, ['garage']),
        draft && draft.listing ? getShellCoordsObject(listing, ['garage']) : null,
        '#shell-mlo-garage-h'
    );
    $('#shell-mlo-givebuilderkey').prop('checked', listing.givebuilderkey !== false);
    $('#shell-mlo-belongstoagency').prop('checked', listing.belongstoagency === true);
    MloAssignmentChange();

    $('#shell-marker-height-offset-edit').val(
        draft && draft.markerHeightOffset != null
            ? draft.markerHeightOffset
            : (markerHeightOffset != null && Number.isFinite(Number(markerHeightOffset)) ? Number(markerHeightOffset) : '')
    );

    window.nhShellEditDraftHydrating = false;

    if (typeof activateSection === 'function') {
        activateSection('shells-edit');
        syncShellsSidebarSelection('shells-edit');
    }
}

function CancelShellEdit(preserveDraft) {
    if (preserveDraft !== false) {
        saveCurrentShellEditDraft();
    }

    const restoreInteriorId = selectedShellInterior;
    if (restoreInteriorId && typeof window.requestShellListRestore === 'function') {
        window.requestShellListRestore(restoreInteriorId, {
            preserveExistingScroll: true,
            align: 'nearest'
        });
    }

    window.currentShellEdit = null;
    selectedShellInterior = null;
    removeFromLocalStorage(SHELL_EDIT_ACTIVE_STORAGE_KEY);

    const returnSection = window.nhShellEditListSection || 'shells-list';

    if (typeof activateSection === 'function') {
        activateSection(returnSection);
        syncShellsSidebarSelection(returnSection);
    }

    if (typeof window.applyShellListRestore === 'function') {
        window.applyShellListRestore();
    }
}

function SaveShellEdit(publish) {
    if (!window.currentShellEdit) return;

    const name = ($('#shell-name-edit').val() || '').toString().trim();
    const type = getSelectedShellType('#shell-type-edit');
    const identifier = normalizeShellIdentifierInput('#shell-identifier-edit', '#shell-type-edit');
    const baseCoords = parseShellCoords('#shell-base-x-edit', '#shell-base-y-edit', '#shell-base-z-edit');
    let entry = parseShellCoords('#shell-entry-x-edit', '#shell-entry-y-edit', '#shell-entry-z-edit');
    const visitCoords = parseShellCoords('#shell-visit-x-edit', '#shell-visit-y-edit', '#shell-visit-z-edit', '#shell-visit-h-edit');
    const stash = parseShellCoords('#shell-stash-x-edit', '#shell-stash-y-edit', '#shell-stash-z-edit');
    const wardrobe = parseShellCoords('#shell-wardrobe-x-edit', '#shell-wardrobe-y-edit', '#shell-wardrobe-z-edit');
    const garage = parseShellCoords('#shell-mlo-garage-x', '#shell-mlo-garage-y', '#shell-mlo-garage-z', '#shell-mlo-garage-h');
    const markerHeightOffset = parseShellMarkerHeightOffset('#shell-marker-height-offset-edit');
    const isMloPublish = publish === true && type === 'mlo';

    if (isMloPublish) {
        if (name === '') {
            window.showMultimodalAlert(getTranslation('shell_mlo_name_required'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (baseCoords === null) {
            window.showMultimodalAlert(getTranslation('shell_mlo_base_coords_required'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (baseCoords === false) {
            window.showMultimodalAlert(getTranslation('shell_mlo_base_coords_invalid'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (stash === null) {
            window.showMultimodalAlert(getTranslation('shell_mlo_stash_coords_required'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (stash === false) {
            window.showMultimodalAlert(getTranslation('shell_mlo_stash_coords_invalid'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (wardrobe === null) {
            window.showMultimodalAlert(getTranslation('shell_mlo_wardrobe_coords_required'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (wardrobe === false) {
            window.showMultimodalAlert(getTranslation('shell_mlo_wardrobe_coords_invalid'), translations.job_error_error || translations.job_modal_info);
            return;
        }
    }

    if (baseCoords === false || entry === false || visitCoords === false || stash === false || wardrobe === false || garage === false || markerHeightOffset === false) {
        window.showMultimodalAlert(getTranslation('fill_all_fields'), translations.job_error_error || translations.job_modal_info);
        return;
    }

    if (name === '' || (type !== 'mlo' && identifier === '') || (type === 'ipl' && !entry)) {
        window.showMultimodalAlert(getTranslation('fill_all_fields'), translations.job_error_error || translations.job_modal_info);
        return;
    }

    const assignToPlayer = $('#shell-mlo-assign').is(':checked');
    const player = String($('#shell-mlo-player').val() || '').trim();
    const price = Number($('#shell-mlo-price').val());
    const usePrice = !assignToPlayer;
    if (isMloPublish) {
        if (assignToPlayer && player === '') {
            window.showMultimodalAlert(getTranslation('player_id_invalid'), translations.job_error_error || translations.job_modal_info);
            return;
        }

        if (usePrice && (!Number.isInteger(price) || price < 1)) {
            window.showMultimodalAlert(getTranslation('shell_mlo_price_required'), translations.job_error_error || translations.job_modal_info);
            return;
        }
    }

    const currentShell = Array.isArray(window.currentShells)
        ? window.currentShells.find(function (shell) {
            return Number(shell && shell.id) === Number(window.currentShellEdit);
        })
        : null;
    const shouldConfirmFirstPublish = publish === true
        && type === 'mlo'
        && currentShell
        && !window.isCustomShellConfigured(currentShell)
        && stash
        && wardrobe
        && !assignToPlayer
        && Number.isInteger(price)
        && price >= 1;

    const shellEditId = window.currentShellEdit;
    const shellEditInteriorId = selectedShellInterior;
    const save = function () {
        $.post('https://next_housing/updateShell', JSON.stringify({
            id: shellEditId,
            name: name,
            type: type,
            identifier: identifier,
            baseCoords: type !== 'object' ? baseCoords : null,
            entry: entry,
            visitCoords: visitCoords,
            stash: stash,
            wardrobe: wardrobe,
            markerHeightOffset: markerHeightOffset,
            publish: publish === true,
            listing: type === 'mlo' ? {
                assignToPlayer: assignToPlayer,
                player: assignToPlayer ? player : null,
                price: usePrice ? price : null,
                garage: garage,
                givebuilderkey: $('#shell-mlo-givebuilderkey').is(':checked'),
                belongstoagency: $('#shell-mlo-belongstoagency').is(':checked'),
                decorationZone: window.nhPendingDecorationZone
                    && window.nhPendingDecorationZone.kind === 'mlo'
                    && (!window.nhPendingDecorationShell
                        || Number(window.nhPendingDecorationShell) === Number(shellEditInteriorId))
                    ? window.nhPendingDecorationZone
                    : null
            } : null
        }), function (resp) {
            try {
                const data = typeof resp === 'string' ? JSON.parse(resp) : resp;
                if (data && data.success) {
                    if (Array.isArray(data.shells)) {
                        currentShells = data.shells || [];
                        window.currentShells = currentShells;
                        if (typeof renderShells === 'function') {
                            renderShells();
                        }
                    }
                    if (shellEditInteriorId && typeof window.requestShellListRestore === 'function') {
                        window.requestShellListRestore(shellEditInteriorId, {
                            preserveExistingScroll: true,
                            align: 'nearest'
                        });
                    }
                    clearShellEditDraft(shellEditId);
                    CancelShellEdit(false);
                    if (typeof initializeShellsSidebar === 'function') initializeShellsSidebar();
                } else {
                    window.showMultimodalAlert(
                        getShellRequestErrorMessage(data && data.message, 'error_updating_shell'),
                        translations.job_error_error || translations.job_modal_info
                    );
                }
            } catch { }
        });
    };

    if (shouldConfirmFirstPublish) {
        window.showMultimodalConfirm(
            getTranslation('shell_mlo_first_publish_confirm'),
            getTranslation('job_modal_confirmation'),
            function (confirmed) {
                if (confirmed) {
                    save();
                }
            },
            { stack: true }
        );
        return;
    }

    save();
}

function PublishMlo() {
    SaveShellEdit(true);
}



