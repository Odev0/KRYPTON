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
(function () {
    const definitions = Object.freeze({
        main: '#container',
        job: '#job-interface',
        pap: '#pap-interface',
        garage: '#garage-container',
        wardrobe: '#wardrobe-container',
        decoration: '#decoration-interface'
    });
    const sources = Object.freeze(Object.keys(definitions));
    const hint = document.getElementById('alt-mode-hint');
    const closing = new Set();
    let order = [];
    let active = null;
    let cursorEnabled = true;
    let lastSignature = '';
    let reconcileTimer = null;
    let pendingPreferred = null;
    let escapePressed = false;
    let escapeUnlockTimer = null;
    let inputFocused = false;
    let inputTimer = null;
    let transitionTimer = null;
    let transitionNode = null;

    function element(source) {
        return definitions[source] ? document.querySelector(definitions[source]) : null;
    }

    function sourceFrom(target) {
        if (typeof target === 'string') {
            if (definitions[target]) {
                return target;
            }
            return sources.find(function (source) {
                return definitions[source] === target;
            }) || null;
        }

        if (!target || typeof target.closest !== 'function') {
            return null;
        }

        const controlTarget = target.getAttribute && target.getAttribute('data-nh-target');
        if (controlTarget) {
            return sourceFrom(controlTarget);
        }

        return sources.find(function (source) {
            return !!target.closest(definitions[source]);
        }) || null;
    }

    function visible(source) {
        if (closing.has(source)) {
            return false;
        }

        const node = element(source);
        if (!node) {
            return false;
        }

        if (source === 'main' || source === 'wardrobe') {
            return node.classList.contains('show');
        }
        if (source === 'job' || source === 'pap') {
            return !node.classList.contains('hidden') && getComputedStyle(node).display !== 'none';
        }
        return getComputedStyle(node).display !== 'none';
    }

    function minimized(source) {
        const node = element(source);
        return !!node && node.classList.contains('nh-interface-minimized');
    }

    function updateHint() {
        if (hint) {
            hint.classList.toggle('alt-mode-active', !!active && visible(active) && !minimized(active) && !cursorEnabled);
        }
    }

    function holdSurface(node) {
        if (transitionTimer !== null) {
            clearTimeout(transitionTimer);
        }
        if (transitionNode && transitionNode !== node) {
            transitionNode.classList.remove('nh-interface-transitioning');
        }

        transitionNode = node;
        node.classList.add('nh-interface-transitioning');

        transitionTimer = setTimeout(function () {
            transitionTimer = null;
            if (transitionNode) {
                transitionNode.classList.remove('nh-interface-transitioning');
                transitionNode = null;
            }
            refreshSurface();
        }, 320);
    }

    function refreshSurface() {
        requestAnimationFrame(function () {
            window.dispatchEvent(new Event('resize'));
        });
    }

    function resourceName() {
        try {
            if (typeof GetParentResourceName === 'function') {
                return GetParentResourceName() || 'next_housing';
            }
        } catch (_) {
        }
        return 'next_housing';
    }

    function post(endpoint, data) {
        fetch('https://' + resourceName() + '/' + endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(data || {})
        }).catch(function () {
        });
    }

    function normalize(preferred) {
        const open = sources.filter(visible);
        order = order.filter(function (source) {
            return open.includes(source);
        });
        open.forEach(function (source) {
            if (!order.includes(source)) {
                order.push(source);
            }
        });

        if (preferred && open.includes(preferred)) {
            order = order.filter(function (source) {
                return source !== preferred;
            });
            order.push(preferred);
            active = preferred;
        }

        if (!active || !open.includes(active) || minimized(active)) {
            active = null;
            for (let index = order.length - 1; index >= 0; index -= 1) {
                if (!minimized(order[index])) {
                    active = order[index];
                    break;
                }
            }
            if (!active && order.length > 0) {
                active = order[order.length - 1];
            }
        }
    }

    function layout() {
        const reduced = order.filter(minimized);
        sources.forEach(function (source) {
            if (order.includes(source)) {
                return;
            }
            const node = element(source);
            if (!node) {
                return;
            }
            node.classList.remove('nh-interface-active');
            if (node.style.zIndex) {
                node.style.removeProperty('z-index');
            }
            if (node.style.getPropertyValue('--nh-minimized-offset')) {
                node.style.removeProperty('--nh-minimized-offset');
            }
        });
        order.forEach(function (source, index) {
            const node = element(source);
            if (!node) {
                return;
            }
            const zIndex = String(9000 + index);
            if (node.style.zIndex !== zIndex) {
                node.style.zIndex = zIndex;
            }
            node.classList.toggle('nh-interface-active', source === active);
            const reducedIndex = reduced.indexOf(source);
            if (reducedIndex >= 0) {
                const offset = String(reducedIndex * 84) + 'px';
                if (node.style.getPropertyValue('--nh-minimized-offset') !== offset) {
                    node.style.setProperty('--nh-minimized-offset', offset);
                }
            } else if (node.style.getPropertyValue('--nh-minimized-offset')) {
                node.style.removeProperty('--nh-minimized-offset');
            }
        });
    }

    function sync() {
        const windows = order.map(function (source) {
            return { source: source, minimized: minimized(source) };
        });
        const effectiveCursor = !!active && cursorEnabled;
        const state = { windows: windows, active: active, cursorEnabled: effectiveCursor };
        const signature = JSON.stringify(state);
        if (signature === lastSignature) {
            return;
        }
        lastSignature = signature;
        post('syncWindowState', state);
    }

    function reconcile(preferred, notify) {
        const previousActive = active;
        normalize(preferred);
        layout();
        updateHint();
        if (active === 'pap' && previousActive !== 'pap'
            && typeof window.nhActivatePapInterface === 'function') {
            window.nhActivatePapInterface();
        }
        if (notify !== false) {
            sync();
        }
    }

    function schedule(preferred) {
        if (preferred) {
            pendingPreferred = preferred;
        }
        if (reconcileTimer !== null) {
            clearTimeout(reconcileTimer);
        }
        reconcileTimer = setTimeout(function () {
            reconcileTimer = null;
            const nextPreferred = pendingPreferred;
            pendingPreferred = null;
            reconcile(nextPreferred, true);
        }, 0);
    }

    function activate(source) {
        if (!visible(source)) {
            return;
        }
        const nextCursorEnabled = minimized(source) ? cursorEnabled : true;
        if (active === source && order[order.length - 1] === source) {
            if (cursorEnabled !== nextCursorEnabled) {
                cursorEnabled = nextCursorEnabled;
                sync();
            }
            return;
        }
        cursorEnabled = nextCursorEnabled;
        reconcile(source, true);
    }

    function updateButton(source) {
        const node = element(source);
        const button = node && node.querySelector('.nh-minimize-btn');
        if (!button) {
            return;
        }
        const reduced = minimized(source);
        const glyph = button.querySelector('.nh-minimize-glyph');
        if (glyph) {
            glyph.className = reduced
                ? 'ph-bold ph-caret-up nh-minimize-glyph'
                : 'ph-bold ph-caret-down nh-minimize-glyph';
        }
        const label = reduced ? 'Restore' : 'Minimize';
        button.title = label;
    }

    function setMinimized(source, value, notify) {
        const node = element(source);
        if (!node) {
            return;
        }
        holdSurface(node);
        closing.delete(source);
        node.classList.remove('nh-interface-closing');
        node.classList.toggle('nh-interface-minimized', value === true);
        updateButton(source);
        if (value === true && active === source) {
            cursorEnabled = order.some(function (candidate) {
                return candidate !== source && visible(candidate) && !minimized(candidate);
            });
            active = null;
            reconcile(null, notify !== false);
        } else {
            if (value !== true) {
                cursorEnabled = true;
            }
            reconcile(value === true ? null : source, notify !== false);
        }
        refreshSurface();
    }

    function close(source) {
        if (!source || closing.has(source) || !visible(source)) {
            return;
        }
        closing.add(source);
        order = order.filter(function (candidate) {
            return candidate !== source;
        });
        if (active === source) {
            active = null;
        }
        reconcile(null, true);

        if (source === 'main') {
            return typeof window.CloseMenu === 'function' ? window.CloseMenu() : post('exit', {});
        }
        if (source === 'job') {
            return typeof window.closeInterface === 'function' ? window.closeInterface() : post('closeJobInterface', {});
        }
        if (source === 'pap') {
            return typeof window.hidePapInterface === 'function' ? window.hidePapInterface() : post('closePapInterface', {});
        }
        if (source === 'garage' && typeof window.CloseGarageMenu === 'function') {
            return window.CloseGarageMenu();
        }
        if (source === 'wardrobe' && typeof window.CloseWardrobe === 'function') {
            return window.CloseWardrobe();
        }
        if (source === 'decoration') {
            return post('decoration:close', {});
        }
    }

    function consume(event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }
    }

    function closeLayer() {
        const lightbox = document.getElementById('image-lightbox');
        if (lightbox && !lightbox.classList.contains('hidden')) {
            const button = lightbox.querySelector('.lightbox-close');
            button ? button.click() : lightbox.classList.add('hidden');
            return true;
        }
        if (window.ModalManager && window.ModalManager.isOpen) {
            window.ModalManager.close();
            return true;
        }
        if (active === 'job') {
            const contract = document.getElementById('player-contract-interface');
            if (contract && !contract.classList.contains('hidden')) {
                if (typeof declineContractOnClose === 'function') {
                    declineContractOnClose();
                }
                return true;
            }
        }
        if (active === 'pap') {
            const contract = document.getElementById('pap-contract-interface');
            if (contract && !contract.classList.contains('hidden')) {
                if (typeof papCloseContractModal === 'function') {
                    papCloseContractModal();
                }
                return true;
            }
            if (typeof papModalOpen === 'boolean' && papModalOpen) {
                if (typeof papCloseAllModals === 'function') {
                    papCloseAllModals();
                }
                return true;
            }
        }
        return false;
    }

    function handleMessage(event) {
        const data = event && event.data;
        if (!data || typeof data !== 'object') {
            return;
        }
        if (data.type === 'nhInterfaceInputMode') {
            cursorEnabled = data.cursorEnabled === true;
            updateHint();
            if (!cursorEnabled && document.activeElement
                && document.activeElement !== document.body
                && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur();
            }
            if (!cursorEnabled && typeof window.getSelection === 'function') {
                const selection = window.getSelection();
                if (selection && typeof selection.removeAllRanges === 'function') {
                    selection.removeAllRanges();
                }
            }
            sources.forEach(function (source) {
                const node = element(source);
                if (node) {
                    node.classList.toggle('nh-interface-gameplay', !cursorEnabled);
                }
            });
            return;
        }

        if (data.type === 'decorationPlacement') {
            cursorEnabled = data.active !== true;
            active = 'decoration';
            schedule('decoration');
            return;
        }

        const opened = data.type === 'openui' || data.type === 'reopen' ? 'main'
            : data.type === 'openJobInterface' || data.type === 'showJobInterface' ? 'job'
                : data.type === 'showPapInterface' || data.type === 'openPapInterface' ? 'pap'
                    : data.type === 'openGarage' ? 'garage'
                        : data.type === 'openWardrobe' ? 'wardrobe'
                            : data.type === 'openDecoration' ? 'decoration' : null;
        if (opened) {
            closing.delete(opened);
            cursorEnabled = true;
            active = opened;
            order = order.filter(function (source) {
                return source !== opened;
            });
            order.push(opened);
            schedule(opened);
            return;
        }

        const closed = data.type === 'close' ? 'main'
            : data.type === 'closeJobInterface' || data.type === 'hideJobInterface' ? 'job'
                : data.type === 'hidePapInterface' || data.type === 'closePapInterface' ? 'pap'
                    : data.type === 'closeDecoration' ? 'decoration' : null;
        if (closed) {
            closing.add(closed);
            schedule(null);
        }
    }

    window.nhControls = Object.freeze({
        getActiveInterface: function () {
            return active ? { definition: { source: active }, element: element(active) } : null;
        },
        restoreInterface: function (target) {
            const source = sourceFrom(target);
            if (source) {
                setMinimized(source, false, false);
            }
        },
        toggleInterface: function (event) {
            if (event) {
                consume(event);
            }
            const target = event && (event.currentTarget || event.target);
            const source = sourceFrom(target);
            if (source) {
                setMinimized(source, !minimized(source), true);
            }
        },
        setMinimized: function (target, value) {
            const source = sourceFrom(target);
            if (source) {
                setMinimized(source, value === true, true);
            }
        },
        activate: activate,
        close: close,
        reconcile: reconcile
    });

    window.nhToggleInterface = function (event) {
        window.nhControls.toggleInterface(event);
    };
    window.nhRestoreInterface = function (target) {
        window.nhControls.restoreInterface(target);
    };
    window.addEventListener('message', handleMessage);

    sources.forEach(function (source) {
        const node = element(source);
        if (node) {
            new MutationObserver(function () {
                schedule(null);
            }).observe(node, { attributes: true, attributeFilter: ['class', 'style'] });
        }
    });

    document.addEventListener('pointerdown', function (event) {
        const source = sourceFrom(event && event.target);
        if (source && visible(source)) {
            activate(source);
        }
    }, true);

    document.addEventListener('click', function (event) {
        const reduced = event && event.target && event.target.closest
            ? event.target.closest('.nh-interface-minimized') : null;
        if (reduced && !event.target.closest('button')) {
            const source = sourceFrom(reduced);
            if (source) {
                setMinimized(source, false, true);
            }
        }
    });

    document.addEventListener('keydown', function (event) {
        if (!event || (event.key !== 'Escape' && event.code !== 'Escape')) {
            return;
        }
        if (!active || !visible(active)) {
            return;
        }
        if (active === 'decoration' && element(active).classList.contains('decoration-placement-active')) {
            return;
        }
        consume(event);
        if (escapePressed || event.repeat) {
            return;
        }
        escapePressed = true;
        if (escapeUnlockTimer !== null) {
            clearTimeout(escapeUnlockTimer);
        }
        escapeUnlockTimer = setTimeout(function () {
            escapePressed = false;
            escapeUnlockTimer = null;
        }, 600);
        if (!closeLayer()) {
            close(active);
        }
    }, true);

    window.addEventListener('keyup', function (event) {
        if (event && (event.key === 'Escape' || event.code === 'Escape')) {
            escapePressed = false;
            if (escapeUnlockTimer !== null) {
                clearTimeout(escapeUnlockTimer);
                escapeUnlockTimer = null;
            }
        }
    }, true);
    window.addEventListener('blur', function () {
        escapePressed = false;
        if (escapeUnlockTimer !== null) {
            clearTimeout(escapeUnlockTimer);
            escapeUnlockTimer = null;
        }
    });

    document.addEventListener('keydown', function (event) {
        if (!event || (event.key !== 'Alt' && event.code !== 'AltLeft' && event.code !== 'AltRight')
            || event.repeat || !active || minimized(active)) {
            return;
        }
        consume(event);
        post('toggleInterfaceCursor', { source: active });
    }, true);

    function isInput(target) {
        return !!target && target.matches
            && target.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    }

    function syncInput() {
        const focused = isInput(document.activeElement);
        if (focused !== inputFocused) {
            inputFocused = focused;
            post('setInputFieldFocus', { focused: focused });
        }
    }

    document.addEventListener('focusin', syncInput, true);
    document.addEventListener('focusout', function () {
        if (inputTimer !== null) {
            clearTimeout(inputTimer);
        }
        inputTimer = setTimeout(function () {
            inputTimer = null;
            syncInput();
        }, 0);
    }, true);
    window.addEventListener('resize', function () {
        schedule(null);
    });

    reconcile(null, false);
})();
