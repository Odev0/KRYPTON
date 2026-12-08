/*
  ------------------------------------------------------------------------------------------------
    Next Report - Modern Report System
  ------------------------------------------------------------------------------------------------
  _   _ ________   _________ _____ ____  _____  ______ 
 | \ | |  ____\ \ / /__   __/ ____/ __ \|  __ \|  ____|
 |  \| | |__   \ V /   | | | |   | |  | | |__) | |__   
 | . ` |  __|   > <    | | | |   | |  | |  _  /|  __|  
 | |\  | |____ / . \   | | | |___| |__| | | \ \| |____ 
 |_| \_|______/_/ \_\  |_|  \_____/\____/|_|  \_\______|                                                       
                                                        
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

const reportModalTranslate = (path, fallback) => {
    if (typeof tr === 'function') {
        const translated = tr(path);
        if (translated && translated !== path) return translated;
    }
    return fallback;
};

function escapeReportModalText(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

const ReportModalManager = window.ReportModalManager = {
    isOpen: false,
    currentConfig: null,

    init: function () {
        this.modal = document.getElementById('report-confirmation-modal');
        if (!this.modal) {
            console.error('[ReportModalManager] #report-confirmation-modal not found in DOM.');
            return;
        }

        this.content = this.modal.querySelector('.rm-content');
        this.subtitle = this.modal.querySelector('#report-modal-subtitle');
        this.hint = this.modal.querySelector('#report-modal-hint');
        this.body = this.modal.querySelector('.rm-body');
        this.footer = this.modal.querySelector('.rm-foot');
        this.closeButton = this.modal.querySelector('#report-modal-close');

        if (!this.content || !this.subtitle || !this.hint || !this.body || !this.footer || !this.closeButton) {
            console.error('[ReportModalManager] Confirmation modal markup is incomplete.');
            this.modal = null;
            return;
        }

        this.closeButton.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            this.close();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.isOpen) {
                event.preventDefault();
                event.stopPropagation();
                this.close();
            }
        });
    },

    shouldAutoAddMessageCancelButton: function () {
        const containerClass = this.currentConfig && this.currentConfig.containerClass
            ? String(this.currentConfig.containerClass)
            : '';
        if (!containerClass.split(/\s+/).includes('rm-confirm')) return false;
        if (!this.currentConfig || this.currentConfig.autoCancelButton !== true) return false;

        const buttons = Array.isArray(this.currentConfig.buttons) ? this.currentConfig.buttons : [];
        return !buttons.some((button) => {
            const id = String((button && button.id) || '');
            const label = String((button && button.text) || '');
            return /cancel|annul/i.test(id) || /cancel|annul/i.test(label);
        });
    },

    render: function (config, invokeOnOpen) {
        this.currentConfig = config || {};
        this.content.className = 'rm-content';
        if (this.currentConfig.containerClass) {
            this.content.classList.add(...String(this.currentConfig.containerClass).split(/\s+/).filter(Boolean));
        }

        this.subtitle.textContent = this.currentConfig.title || '';
        this.hint.textContent = this.currentConfig.hint || '/reports';
        this.body.innerHTML = this.currentConfig.bodyHTML || '';
        this.footer.className = 'rm-foot';
        this.footer.replaceChildren();

        const buttons = Array.isArray(this.currentConfig.buttons) ? this.currentConfig.buttons : [];
        if (buttons.length > 0) {
            this.footer.style.display = 'flex';
            buttons.forEach((buttonConfig, index) => {
                const button = document.createElement('button');
                button.id = buttonConfig.id || `report-modal-action-${index}`;
                button.className = buttonConfig.class || 'action-btn';
                button.textContent = buttonConfig.text == null ? '' : String(buttonConfig.text);
                if (typeof buttonConfig.onClick === 'function') {
                    button.addEventListener('click', (event) => buttonConfig.onClick(event, this));
                }
                this.footer.appendChild(button);
            });

            if (this.shouldAutoAddMessageCancelButton()) {
                const cancelButton = document.createElement('button');
                cancelButton.className = 'action-btn rm-cancel-btn';
                cancelButton.textContent = this.currentConfig.cancelText || reportModalTranslate('common.cancel', 'Cancel');
                cancelButton.addEventListener('click', () => this.close());
                this.footer.appendChild(cancelButton);
            }
        } else {
            this.footer.style.display = 'none';
        }

        if (!this.isOpen) {
            this.modal.classList.remove('hidden');
            this.isOpen = true;
        }

        if (invokeOnOpen && typeof this.currentConfig.onOpen === 'function') {
            this.currentConfig.onOpen(this.body, this);
        }
    },

    open: function (config) {
        if (!this.modal) this.init();
        if (!this.modal) return;
        this.render(config || {}, true);
    },

    close: function () {
        if (!this.isOpen) return;

        const config = this.currentConfig;
        if (config && typeof config.onClose === 'function') {
            config.onClose(this);
        }

        this.modal.classList.add('hidden');
        this.isOpen = false;

        setTimeout(() => {
            if (!this.isOpen) {
                this.body.replaceChildren();
                this.footer.replaceChildren();
                this.footer.style.display = '';
                this.subtitle.textContent = '';
                this.hint.textContent = '';
                this.currentConfig = null;
            }
        }, 300);
    }
};

ReportModalManager.init();

function formatReportModalMessage(message) {
    return escapeReportModalText(message == null ? '' : String(message)).replace(/\n/g, '<br>');
}

window.showReportConfirmModal = function (message, titleText, callback, options) {
    options = options || {};

    if (!window.ReportModalManager || typeof window.ReportModalManager.open !== 'function') {
        if (typeof callback === 'function') callback(false);
        console.warn('[ReportModalManager] Confirm requested before initialization.', message);
        return;
    }

    const resolvedTitle = titleText || reportModalTranslate('common.confirmation', 'Confirmation');
    const confirmText = options.confirmText || reportModalTranslate('common.confirm', 'Confirm');
    const containerClass = ['rm-confirm', options.containerClass].filter(Boolean).join(' ');
    let handled = false;

    window.ReportModalManager.open({
        title: resolvedTitle,
        containerClass,
        autoCancelButton: options.showCancel !== false,
        cancelText: options.cancelText || reportModalTranslate('common.cancel', 'Cancel'),
        bodyHTML: `
            <div class="rm-msg" style="text-align: center;">
                ${formatReportModalMessage(message || '')}
            </div>
        `,
        buttons: [
            {
                text: confirmText,
                class: options.buttonClass || 'action-btn',
                onClick: function () {
                    handled = true;
                    if (typeof callback === 'function') callback(true);
                    window.ReportModalManager.close();
                }
            }
        ],
        onClose: function () {
            if (!handled && typeof callback === 'function') callback(false);
        }
    });
};
