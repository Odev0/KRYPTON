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
let currentOutfits = [];
let savingOutfit = false;
let canRenameOutfits = true;

function normalizeOutfits(outfits) {
    if (Array.isArray(outfits)) return outfits;
    if (outfits && typeof outfits === 'object') return Object.values(outfits);
    return [];
}

function getOutfitId(outfit) {
    return outfit.nhId || outfit.outfitId || outfit.outfitid || outfit.id || 0;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showWardrobeOperationError() {
    const translations = window.translations || {};
    if (typeof window.showMultimodalAlert === 'function') {
        window.showMultimodalAlert(
            translations.wardrobe_outfit_operation_failed || 'Could not complete the outfit operation.',
            translations.job_error_error || translations.job_modal_info
        );
    }
}

window.addEventListener('message', (event) => {
    const data = event.data;

    if (data.translations) {
        window.translations = data.translations;
        translateWardrobe();
    }

    if (typeof data.canRename === 'boolean') {
        canRenameOutfits = data.canRename;
    }

    if (data.type === 'openWardrobe') {
        currentOutfits = normalizeOutfits(data.outfits);
        OpenWardrobeMenu();
    } else if (data.type === 'refreshWardrobe') {
        currentOutfits = normalizeOutfits(data.outfits);
        translateWardrobe();
        renderOutfits();
        renderManageList();
    } else if (data.type === 'languageChanged') {
        translateWardrobe();
        if ($("#wardrobe-container").is(":visible")) {
            renderOutfits();
            renderManageList();
        }
    }
});

function translateWardrobe() {
    const translations = window.translations || {};
    $("#wardrobe-container [data-translate]").each(function () {
        const key = $(this).attr('data-translate');
        if (translations[key]) {
            $(this).text(translations[key]);
        }
    });

    $("#wardrobe-container [data-translate-placeholder]").each(function () {
        const key = $(this).attr('data-translate-placeholder');
        if (translations[key]) {
            $(this).attr('placeholder', translations[key]);
        }
    });
}

function OpenWardrobeMenu() {
    translateWardrobe();
    $("#wardrobe-container").addClass('show');
    renderOutfits();
    renderManageList();
    switchWardrobeTab('outfits');
}

function CloseWardrobe() {
    $("#wardrobe-container").removeClass('show');
    $.post(`https://next_housing/closeWardrobe`, JSON.stringify({}));
}

function switchWardrobeTab(tabId) {
    $(".wardrobe-nav-item").removeClass('active');
    $(`.wardrobe-nav-item[data-wardrobe-tab="${tabId}"]`).addClass('active');

    $(".wardrobe-tab-panel").removeClass('active');
    $(`#wardrobe-tab-${tabId}`).addClass('active');
}

function getActiveWardrobeTab() {
    const tab = $(".wardrobe-nav-item.active").data('wardrobe-tab');
    return tab || 'outfits';
}

$(document).on('click', '.wardrobe-nav-item', function () {
    const tabId = $(this).data('wardrobe-tab');
    switchWardrobeTab(tabId);
});

$(document).on('click', '#wardrobe-refresh-btn', function () {
    const activeTab = getActiveWardrobeTab();
    $.post(`https://next_housing/refreshWardrobe`, JSON.stringify({}));
    switchWardrobeTab(activeTab);
});

$(document).on('click', '#wardrobe-outfits-list .outfit-card', function (e) {
    if ($(e.target).closest('.wardrobe-card-actions').length) return;
    const $card = $(this);
    const id = $card.data('outfitId');
    const name = $card.data('outfitName');
    if (id == null) return;
    ApplyOutfit(id, name);
});

$(document).on('click', '#wardrobe-manage-list .wardrobe-icon-btn', function (e) {
    e.preventDefault();
    const $btn = $(this);
    if ($btn.hasClass('is-disabled')) return;
    const action = $btn.data('action');
    const id = $btn.data('outfitId');
    const name = $btn.data('outfitName');
    if (!action || id == null) return;

    if (action === 'update') {
        UpdateOutfit(id, name);
    } else if (action === 'rename') {
        OpenRenameOutfit(id, name);
    } else if (action === 'delete') {
        DeleteOutfit(id, name);
    }
});

function renderOutfits() {
    const translations = window.translations || {};
    const list = $("#wardrobe-outfits-list");
    list.empty();

    if (!currentOutfits || currentOutfits.length === 0) {
        $("#wardrobe-outfits-empty").show();
        updateWardrobeCount();
        return;
    }

    $("#wardrobe-outfits-empty").hide();
    updateWardrobeCount();

    const sortedOutfits = sortOutfits(currentOutfits);
    sortedOutfits.forEach((outfit) => {
        const outfitName = outfit.outfitname || outfit.name || translations['wardrobe_no_name'];
        const outfitId = getOutfitId(outfit);
        const card = $(`
            <div class="outfit-card">
                <i class="ph ph-t-shirt"></i>
                <div class="outfit-info">
                    <h3></h3>
                </div>
                <div class="wardrobe-card-actions">
                    <i class="ph ph-caret-right" style="opacity: 0.3; font-size: 14px;"></i>
                </div>
            </div>
        `);
        card.data('outfitId', outfitId);
        card.data('outfitName', outfitName);
        card.find('h3').text(outfitName);
        list.append(card);
    });
}

function renderManageList() {
    const translations = window.translations || {};
    const list = $("#wardrobe-manage-list");
    list.empty();

    if (!currentOutfits || currentOutfits.length === 0) {
        const emptyMsg = translations['wardrobe_no_outfit_saved'];
        list.html(`<div class="wardrobe-empty-state"><p>${emptyMsg}</p></div>`);
        updateWardrobeCount();
        return;
    }

    updateWardrobeCount();
    const sortedOutfits = sortOutfits(currentOutfits);
    sortedOutfits.forEach((outfit) => {
        const outfitName = outfit.outfitname || outfit.name || translations['wardrobe_no_name'];
        const outfitId = getOutfitId(outfit);

        const isTemp = !!outfit.__temp;
        const updateTitle = translations['wardrobe_update_btn'];
        const deleteTitle = translations['wardrobe_delete_btn'];
        const tempTitle = translations['wardrobe_syncing'];
        const renameAction = canRenameOutfits
            ? `<button class="wardrobe-icon-btn rename" data-action="rename" title="${translations['wardrobe_rename_btn']}">
                    <i class="ph ph-pencil-simple"></i>
                    <span class="btn-text">${translations['wardrobe_rename_btn']}</span>
                </button>`
            : '';

        const actionsHtml = isTemp
            ? `
                <div class="wardrobe-card-actions">
                    <button class="wardrobe-icon-btn is-disabled" title="${tempTitle}" disabled>
                        <i class="ph ph-clock"></i>
                        <span class="btn-text">${tempTitle}</span>
                    </button>
                </div>
            `
            : `
                <div class="wardrobe-card-actions">
                    ${renameAction}
                    <button class="wardrobe-icon-btn update" data-action="update" title="${updateTitle}">
                        <i class="ph ph-arrows-clockwise"></i>
                        <span class="btn-text">${updateTitle}</span>
                    </button>
                    <button class="wardrobe-icon-btn delete" data-action="delete" title="${deleteTitle}">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            `;

        const card = $(`
            <div class="outfit-card">
                <i class="ph ph-user"></i>
                <div class="outfit-info">
                    <h3></h3>
                </div>
                ${actionsHtml}
            </div>
        `);
        card.data('outfitId', outfitId);
        card.data('outfitName', outfitName);
        card.find('h3').text(outfitName);
        if (!isTemp) {
            card.find('.wardrobe-icon-btn').data('outfitId', outfitId).data('outfitName', outfitName);
        }
        list.append(card);
    });
}

function ApplyOutfit(id, name) {
    $.post(`https://next_housing/applyOutfit`, JSON.stringify({
        id: id,
        name: name
    }));
    CloseWardrobe();
}

function SaveWardrobeOutfit() {
    const name = $("#wardrobe-new-name").val().trim();
    if (!name || savingOutfit) return;

    savingOutfit = true;
    $.post(`https://next_housing/saveOutfit`, JSON.stringify({
        name: name
    }), null, 'json').done((result) => {
        savingOutfit = false;
        if (!result || result.success !== true) {
            showWardrobeOperationError();
            return;
        }

        $("#wardrobe-new-name").val("");
        $.post(`https://next_housing/refreshWardrobe`, JSON.stringify({}));
    }).fail(() => {
        savingOutfit = false;
        showWardrobeOperationError();
    });
}

function UpdateOutfit(id, name) {
    $.post(`https://next_housing/updateOutfit`, JSON.stringify({
        id: id,
        name: name
    }), null, 'json').done((result) => {
        if (!result || result.success !== true) {
            $.post(`https://next_housing/refreshWardrobe`, JSON.stringify({}));
            showWardrobeOperationError();
            return;
        }

        CloseWardrobe();
    }).fail(showWardrobeOperationError);
}

function DeleteOutfit(id, name) {
    const translations = window.translations || {};
    const title = translations['wardrobe_delete_title'] || translations['job_modal_confirmation'];
    const body = translations['wardrobe_delete_confirm'] || translations['wardrobe_delete_click_to_delete'];
    const confirmText = translations['wardrobe_delete_btn'];

    if (window.ModalManager) {
        window.ModalManager.open({
            title: title,
            containerClass: 'multimodal-message-modal',
            autoCancelButton: true,
            bodyHTML: `
                <div class="pap-prompt-label" style="text-align: center; margin-bottom: 12px;">
                    ${escapeHtml(body)}
                </div>
            `,
            buttons: [
                {
                    text: confirmText,
                    class: 'pap-btn primary multimodal-action-btn',
                    onClick: function () {
                        window.ModalManager.close();
                        DeleteOutfitConfirmed(id, name);
                    }
                }
            ]
        });
        return;
    }

    window.showMultimodalConfirm(body, title, function (confirmed) {
        if (!confirmed) return;
        DeleteOutfitConfirmed(id, name);
    }, {
        confirmText: confirmText
    });
}

function DeleteOutfitConfirmed(id, name) {
    $.post(`https://next_housing/deleteOutfit`, JSON.stringify({
        id: id,
        name: name
    }), null, 'json').done((result) => {
        if (!result || result.success !== true) {
            showWardrobeOperationError();
            return;
        }

        currentOutfits = currentOutfits.filter(o => {
            return String(getOutfitId(o)) !== String(id);
        });
        renderOutfits();
        renderManageList();
    }).fail(showWardrobeOperationError);
}

function OpenRenameOutfit(id, currentName) {
    const translations = window.translations || {};
    const title = translations['wardrobe_rename_title'] || translations['wardrobe_rename_btn'];
    const placeholder = translations['wardrobe_rename_placeholder'];
    const confirmText = translations['wardrobe_rename_confirm'];
    const cancelText = translations['job_modal_cancel_btn'];
    const safeValue = escapeHtml(currentName);

    if (!window.ModalManager) {
        window.showMultimodalPrompt(translations['wardrobe_input_name_desc'], currentName || '', function (newName) {
            if (!newName) return;
            RenameOutfit(id, currentName, newName.trim());
        }, {
            title: title,
            placeholder: placeholder,
            confirmText: confirmText,
            cancelText: cancelText,
            maxLength: 20
        });
        return;
    }

    window.ModalManager.open({
        title: title,
        bodyHTML: `
            <div class="pap-prompt-label" style="text-align: center; margin-bottom: 12px;">
                ${translations['wardrobe_input_name_desc']}
            </div>
            <input type="text" id="wardrobe-rename-input" class="pap-form-input" value="${safeValue}" placeholder="${escapeHtml(placeholder)}" maxlength="20">
        `,
        buttons: [
            {
                text: cancelText,
                class: 'pap-btn secondary',
                onClick: function () {
                    window.ModalManager.close();
                }
            },
            {
                text: confirmText,
                class: 'pap-btn primary',
                onClick: function () {
                    const $input = $('#wardrobe-rename-input');
                    const newName = ($input.val() || '').trim();
                    if (!newName || newName === currentName) {
                        window.ModalManager.close();
                        return;
                    }
                    RenameOutfit(id, currentName, newName);
                    window.ModalManager.close();
                }
            }
        ],
        onOpen: function (body) {
            const $input = body.find('#wardrobe-rename-input');
            $input.focus();
            $input.select();
        }
    });
}

function RenameOutfit(id, oldName, newName) {
    if (!newName) return;
    $.post(`https://next_housing/renameOutfit`, JSON.stringify({
        id: id,
        name: oldName,
        newName: newName
    }), null, 'json').done((result) => {
        if (!result || result.success !== true) {
            $.post(`https://next_housing/refreshWardrobe`, JSON.stringify({}));
            showWardrobeOperationError();
            return;
        }

        $.post(`https://next_housing/refreshWardrobe`, JSON.stringify({}));
    }).fail(showWardrobeOperationError);
}

function sortOutfits(outfits) {
    const list = Array.isArray(outfits) ? [...outfits] : [];
    return list.reverse();
}

function updateWardrobeCount() {
    const count = Array.isArray(currentOutfits) ? currentOutfits.length : 0;
    const translations = window.translations || {};
    const label = translations.wardrobe_outfits_label;
    $("#wardrobe-outfit-count").text(`${count} ${label}`);
}
