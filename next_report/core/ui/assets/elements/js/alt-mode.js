(function () {
    const selector = '#app > .glass-panel';
    const app = document.getElementById('app');
    const panel = document.querySelector(selector);
    const minimizeButton = document.getElementById('minimizeBtn');
    let active = null;
    let cursorEnabled = true;
    let inputFocused = false;
    let inputTimer = null;
    let lastSignature = '';
    let transitionTimer = null;

    function post(endpoint, data) {
        if (typeof GetParentResourceName !== 'function') {
            return;
        }

        fetch('https://' + GetParentResourceName() + '/' + endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(data || {})
        }).catch(function () {
        });
    }

    function visible() {
        return !!panel && !!app && app.classList.contains('visible');
    }

    function minimized() {
        return !!panel && panel.classList.contains('nh-interface-minimized');
    }

    function updateHint() {
        if (app) {
            app.classList.toggle('alt-mode-active', !cursorEnabled && !minimized());
        }
    }

    function sourceFrom(target) {
        if (typeof target === 'string') {
            return target === 'main' || target === selector ? 'main' : null;
        }

        if (!target || typeof target.closest !== 'function') {
            return null;
        }

        const controlTarget = target.getAttribute && target.getAttribute('data-nh-target');
        if (controlTarget) {
            return sourceFrom(controlTarget);
        }

        return target.closest(selector) ? 'main' : null;
    }

    function consume(event) {
        if (!event) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }
    }

    function layout() {
        if (!panel) {
            return;
        }

        panel.classList.toggle('nh-interface-active', active === 'main');
        panel.style.zIndex = '9000';
        panel.style.setProperty('--nh-minimized-offset', '0px');
    }

    function refreshSurface() {
        requestAnimationFrame(function () {
            window.dispatchEvent(new Event('resize'));
        });
    }

    function holdSurface() {
        panel.classList.add('nh-interface-transitioning');
        if (transitionTimer !== null) {
            clearTimeout(transitionTimer);
        }
        transitionTimer = setTimeout(function () {
            transitionTimer = null;
            panel.classList.remove('nh-interface-transitioning');
            refreshSurface();
        }, 320);
    }

    function sync() {
        if (!panel) {
            return;
        }

        const state = {
            windows: [{ source: 'main', minimized: minimized() }],
            active: active,
            cursorEnabled: !!active && cursorEnabled
        };
        const signature = JSON.stringify(state);
        if (signature === lastSignature) {
            return;
        }

        lastSignature = signature;
        post('syncWindowState', state);
    }

    function updateButton() {
        if (!minimizeButton || !panel) {
            return;
        }

        const reduced = minimized();
        const glyph = minimizeButton.querySelector('.nh-minimize-glyph, .minimize-icon');
        if (glyph) {
            glyph.className = reduced
                ? 'ph-bold ph-caret-up nh-minimize-glyph'
                : 'ph-bold ph-caret-down nh-minimize-glyph';
        }
        minimizeButton.title = reduced
            ? window.nextReportTranslate?.('common.restore', 'Restore') || 'Restore'
            : window.nextReportTranslate?.('common.minimize', 'Minimize') || 'Minimize';
    }

    function setMinimized(value, notify) {
        if (!panel) {
            return;
        }

        const reduced = value === true;
        holdSurface();
        panel.classList.remove('nh-interface-closing');
        panel.classList.toggle('nh-interface-minimized', reduced);
        active = 'main';
        cursorEnabled = !reduced;
        updateHint();
        updateButton();
        layout();
        refreshSurface();

        if (reduced && typeof window.syncInputCaptureState === 'function') {
            window.syncInputCaptureState(false);
        }

        if (notify !== false) {
            sync();
        }
    }

    function toggle(event) {
        consume(event);
        const target = event && (event.currentTarget || event.target);
        if (!sourceFrom(target)) {
            return;
        }

        setMinimized(!minimized(), true);
    }

    function restore(target) {
        if (target && !sourceFrom(target)) {
            return;
        }

        setMinimized(false, false);
    }

    function handleInputMode(data) {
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
        if (panel) {
            panel.classList.toggle('nh-interface-gameplay', !cursorEnabled);
        }
    }

    function handleMessage(event) {
        const data = event && event.data;
        if (!data || typeof data !== 'object') {
            return;
        }

        if (data.type === 'nhInterfaceInputMode') {
            handleInputMode(data);
        }
    }

    function isInput(target) {
        return !!target && target.matches
            && target.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    }

    function blurControl(target) {
        if (target && target !== document.body && !isInput(target)
            && typeof target.blur === 'function') {
            target.blur();
        }
    }

    function syncInput() {
        const focused = isInput(document.activeElement);
        if (focused !== inputFocused) {
            inputFocused = focused;
            post('setInputFieldFocus', { focused: focused });
        }
    }

    window.nhControls = Object.freeze({
        getActiveInterface: function () {
            return active ? { definition: { source: active }, element: panel } : null;
        },
        restoreInterface: function (target) {
            restore(target);
        },
        toggleInterface: toggle,
        setMinimized: function (target, value) {
            if (arguments.length === 1) {
                setMinimized(target === true, true);
                return;
            }
            if (sourceFrom(target)) {
                setMinimized(value === true, true);
            }
        }
    });

    window.nhToggleInterface = toggle;
    window.nhRestoreInterface = restore;
    window.addEventListener('message', handleMessage);

    document.addEventListener('pointerdown', function (event) {
        if (sourceFrom(event && event.target) && visible()) {
            active = 'main';
            layout();
        }
    }, true);

    document.addEventListener('click', function (event) {
        const target = event && event.target;
        const reduced = target && typeof target.closest === 'function'
            ? target.closest('.nh-interface-minimized')
            : null;
        if (reduced && !(target && target.closest('button')) && sourceFrom(reduced)) {
            setMinimized(false, true);
        }

        setTimeout(function () {
            blurControl(document.activeElement);
        }, 0);
    });

    document.addEventListener('keydown', function (event) {
        if (!event || event.repeat || !active || minimized()
            || (event.key !== 'Alt' && event.code !== 'AltLeft' && event.code !== 'AltRight')) {
            return;
        }

        consume(event);
        post('toggleInterfaceCursor', { source: active });
    }, true);

    document.addEventListener('focusin', function (event) {
        if (!isInput(event && event.target)) {
            setTimeout(function () {
                blurControl(event && event.target);
            }, 0);
        }
        syncInput();
    }, true);
    document.addEventListener('focusout', function () {
        if (inputTimer !== null) {
            clearTimeout(inputTimer);
        }
        inputTimer = setTimeout(function () {
            inputTimer = null;
            syncInput();
        }, 0);
    }, true);

    updateButton();
    if (visible()) {
        active = 'main';
        layout();
    }
})();
