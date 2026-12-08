(function () {
    const interfaceDefinitions = Object.freeze({
        main: Object.freeze({ selector: '#container', source: 'main' }),
        job: Object.freeze({ selector: '#job-interface', source: 'job' }),
        pap: Object.freeze({ selector: '#pap-interface', source: 'pap' })
    });
    const interfaceSources = Object.freeze(Object.keys(interfaceDefinitions));
    const interfaceSelectors = new Set(interfaceSources.map(function (source) {
        return interfaceDefinitions[source].selector;
    }));
    let keyboardNavigationLocked = false;
    let tabNavigationActive = false;
    let lastActiveSource = 'main';
    let inputFieldFocused = false;
    let inputFieldFocusTimer = null;

    function getInterfaceElement(definition) {
        return definition ? document.querySelector(definition.selector) : null;
    }

    function resolveDefinition(target) {
        const selector = typeof target === 'string'
            ? target
            : target && typeof target.getAttribute === 'function'
                ? target.getAttribute('data-nh-target')
                : null;

        if (!interfaceSelectors.has(selector)) {
            return null;
        }

        for (let index = 0; index < interfaceSources.length; index += 1) {
            const definition = interfaceDefinitions[interfaceSources[index]];
            if (definition.selector === selector) {
                return definition;
            }
        }

        return null;
    }

    function resolveInterface(target) {
        return getInterfaceElement(resolveDefinition(target));
    }

    function findInterfaceContext(target) {
        if (!target || typeof target.closest !== 'function') {
            return null;
        }

        for (let index = 0; index < interfaceSources.length; index += 1) {
            const definition = interfaceDefinitions[interfaceSources[index]];
            const element = target.closest(definition.selector);
            if (element) {
                return { definition: definition, element: element };
            }
        }

        return null;
    }

    function isInterfaceVisible(definition, element) {
        if (!definition || !element) {
            return false;
        }

        if (definition.source === 'main') {
            return element.classList.contains('show');
        }

        return !element.classList.contains('hidden');
    }

    function getVisibleInterfaceContexts() {
        const contexts = [];

        interfaceSources.forEach(function (source) {
            const definition = interfaceDefinitions[source];
            const element = getInterfaceElement(definition);
            if (isInterfaceVisible(definition, element)) {
                contexts.push({ definition: definition, element: element });
            }
        });

        return contexts;
    }

    function getActiveInterfaceContext() {
        const activeElement = document.activeElement;
        const focusedContext = findInterfaceContext(activeElement);
        if (focusedContext && isInterfaceVisible(focusedContext.definition, focusedContext.element)) {
            return focusedContext;
        }

        const lastDefinition = interfaceDefinitions[lastActiveSource];
        const lastElement = getInterfaceElement(lastDefinition);
        if (isInterfaceVisible(lastDefinition, lastElement)) {
            return { definition: lastDefinition, element: lastElement };
        }

        const visibleContexts = getVisibleInterfaceContexts();
        return visibleContexts.length > 0 ? visibleContexts[0] : null;
    }

    function markActiveSource(source) {
        if (interfaceDefinitions[source]) {
            lastActiveSource = source;
        }
    }

    function markActiveFromTarget(target) {
        const context = findInterfaceContext(target);
        if (context && isInterfaceVisible(context.definition, context.element)) {
            markActiveSource(context.definition.source);
        }
    }

    function clearGameplayFocus() {
        const activeElement = document.activeElement;
        if (activeElement && activeElement !== document.body && typeof activeElement.blur === 'function') {
            activeElement.blur();
        }
    }

    function resolveNavigableControl(target) {
        if (!target || typeof target.closest !== 'function') {
            return null;
        }

        const interfaceContext = findInterfaceContext(target);
        if (!interfaceContext) {
            return null;
        }

        return target.closest('button, a, [role="button"], [role="tab"], [role="menuitem"], summary');
    }

    function applyInputModeVisuals(minimized, cursorEnabled) {
        const gameplayMode = minimized !== true && cursorEnabled !== true;
        const wasKeyboardNavigationLocked = keyboardNavigationLocked;
        keyboardNavigationLocked = cursorEnabled !== true;

        if (keyboardNavigationLocked && !wasKeyboardNavigationLocked) {
            clearGameplayFocus();
        }

        interfaceSelectors.forEach(function (selector) {
            const interfaceElement = document.querySelector(selector);
            if (interfaceElement) {
                interfaceElement.classList.toggle('nh-interface-gameplay', gameplayMode);
            }
        });
    }

    function getResourceName() {
        try {
            if (typeof GetParentResourceName === 'function') {
                const resourceName = String(GetParentResourceName() || '').trim();
                if (resourceName !== '') {
                    return resourceName;
                }
            }
        } catch (_) {
        }

        return 'next_housing';
    }

    function postNui(endpoint, payload) {
        if (typeof fetch !== 'function') {
            return;
        }

        fetch('https://' + getResourceName() + '/' + endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8'
            },
            body: JSON.stringify(payload || {})
        }).catch(function () {
        });
    }

    function isInputField(target) {
        if (!target || typeof target.matches !== 'function') {
            return false;
        }

        return target.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    }

    function syncInputFieldFocus() {
        const focused = isInputField(document.activeElement);
        if (focused === inputFieldFocused) {
            return;
        }

        inputFieldFocused = focused;
        postNui('setInputFieldFocus', { focused: focused });
    }

    function scheduleInputFieldFocusSync() {
        if (inputFieldFocusTimer !== null) {
            window.clearTimeout(inputFieldFocusTimer);
        }

        inputFieldFocusTimer = window.setTimeout(function () {
            inputFieldFocusTimer = null;
            syncInputFieldFocus();
        }, 0);
    }

    function updateGameInput(minimized, interfaceElement) {
        const isMinimized = minimized === true;
        const context = findInterfaceContext(interfaceElement);
        applyInputModeVisuals(isMinimized, !isMinimized);

        postNui('setMinimizedInput', {
            minimized: isMinimized,
            source: context ? context.definition.source : undefined
        });
    }

    function toggleInterfaceCursor() {
        const activeContext = getActiveInterfaceContext();
        if (!activeContext) {
            return;
        }

        markActiveSource(activeContext.definition.source);
        postNui('toggleInterfaceCursor', {
            source: activeContext.definition.source
        });
    }

    function setMinimized(interfaceElement, minimized, animate, syncInput) {
        if (!interfaceElement) {
            return;
        }

        const context = findInterfaceContext(interfaceElement);
        if (!context) {
            return;
        }

        markActiveSource(context.definition.source);

        const isMinimized = minimized === true;
        const shouldAnimate = animate !== false;
        const transitionKey = '__nhMinimizeTransition';

        if (interfaceElement[transitionKey]) {
            interfaceElement[transitionKey].target.removeEventListener('transitionend', interfaceElement[transitionKey].handler);
            interfaceElement[transitionKey] = null;
        }

        interfaceElement.classList.remove('nh-interface-closing');

        if (!shouldAnimate || !isMinimized) {
            interfaceElement.classList.toggle('nh-interface-minimized', isMinimized);
        } else {
            interfaceElement.classList.remove('nh-interface-minimized');
            void interfaceElement.offsetWidth;
            interfaceElement.classList.add('nh-interface-closing');

            const transitionTarget = interfaceElement.id === 'job-interface'
                ? interfaceElement.querySelector('.job-container')
                : interfaceElement;

            if (!transitionTarget) {
                interfaceElement.classList.remove('nh-interface-closing');
                interfaceElement.classList.add('nh-interface-minimized');
            } else {
                const handler = function (event) {
                    if (event.target !== transitionTarget || event.propertyName !== 'height') {
                        return;
                    }

                    transitionTarget.removeEventListener('transitionend', handler);
                    interfaceElement.classList.remove('nh-interface-closing');
                    interfaceElement.classList.add('nh-interface-minimized');
                    interfaceElement[transitionKey] = null;
                };

                transitionTarget.addEventListener('transitionend', handler);
                interfaceElement[transitionKey] = { target: transitionTarget, handler: handler };
            }
        }

        if (syncInput !== false) {
            updateGameInput(isMinimized, interfaceElement);
        }

        const button = interfaceElement.querySelector('.nh-minimize-btn');
        if (!button) {
            return;
        }

        const glyph = button.querySelector('.nh-minimize-glyph');
        if (glyph) {
            glyph.className = 'ph-bold ph-corners-out nh-minimize-glyph';
        }

        const label = isMinimized ? 'Restore' : 'Minimize';
        button.title = label;

        if (isMinimized && document.activeElement === button) {
            button.blur();
        }
    }

    function isEscapeEvent(event) {
        return event && (event.key === 'Escape' || event.code === 'Escape');
    }

    function stopEscapeEvent(event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }
    }

    function closeMainInterface() {
        if (typeof window.CloseMenu === 'function') {
            window.CloseMenu();
            return;
        }

        postNui('exit', {});
        const mainInterface = getInterfaceElement(interfaceDefinitions.main);
        if (mainInterface) {
            mainInterface.classList.remove('show');
        }
        const background = document.getElementById('nui-background');
        if (background) {
            background.style.display = 'none';
        }
    }

    function closeJobInterface() {
        if (typeof window.closeInterface === 'function') {
            window.closeInterface();
            return;
        }

        postNui('closeJobInterface', {});
        const jobInterface = getInterfaceElement(interfaceDefinitions.job);
        if (jobInterface) {
            jobInterface.classList.add('hidden');
        }
    }

    function closePapInterface() {
        if (typeof window.hidePapInterface === 'function') {
            window.hidePapInterface();
            return;
        }

        postNui('closePapInterface', {});
        const papInterface = getInterfaceElement(interfaceDefinitions.pap);
        if (papInterface) {
            papInterface.classList.add('hidden');
        }
    }

    function handleEscape(event) {
        if (!isEscapeEvent(event)) {
            return;
        }

        const activeContext = getActiveInterfaceContext();
        if (!activeContext) {
            return;
        }

        const lightbox = document.getElementById('image-lightbox');
        if (lightbox && !lightbox.classList.contains('hidden')) {
            stopEscapeEvent(event);
            return;
        }

        if (window.ModalManager && window.ModalManager.isOpen) {
            stopEscapeEvent(event);
            window.ModalManager.close();
            return;
        }

        const source = activeContext.definition.source;

        if (source === 'main') {
            stopEscapeEvent(event);
            closeMainInterface();
            return;
        }

        if (source === 'job') {
            const playerContract = document.getElementById('player-contract-interface');
            if (playerContract && !playerContract.classList.contains('hidden')) {
                stopEscapeEvent(event);
                if (typeof declineContractOnClose === 'function') {
                    declineContractOnClose();
                }
                return;
            }

            if (typeof isModalOpen === 'boolean' && isModalOpen) {
                stopEscapeEvent(event);
                return;
            }

            stopEscapeEvent(event);
            closeJobInterface();
            return;
        }

        const houseDetails = document.getElementById('house-details-modal');
        if (houseDetails && !houseDetails.classList.contains('hidden')) {
            return;
        }

        const papContract = document.getElementById('pap-contract-interface');
        if (papContract && !papContract.classList.contains('hidden')) {
            stopEscapeEvent(event);
            if (typeof papCloseContractModal === 'function') {
                papCloseContractModal();
            }
            return;
        }

        if (typeof papModalOpen === 'boolean' && papModalOpen) {
            stopEscapeEvent(event);
            if (typeof papCloseAllModals === 'function') {
                papCloseAllModals();
            }
            return;
        }

        stopEscapeEvent(event);
        closePapInterface();
    }

    function handleInterfaceMessage(event) {
        const data = event && event.data;
        if (!data || typeof data !== 'object') {
            return;
        }

        if (data.type === 'nhInterfaceInputMode') {
            applyInputModeVisuals(data.minimized === true, data.cursorEnabled === true);
            return;
        }

        if (data.type === 'openui') {
            markActiveSource('main');
            return;
        }

        if (data.type === 'openJobInterface' || data.type === 'showJobInterface') {
            markActiveSource('job');
            return;
        }

        if (data.type === 'showPapInterface' || data.type === 'openPapInterface') {
            markActiveSource('pap');
            return;
        }

        if (data.type === 'closeJobInterface' || data.type === 'hideJobInterface') {
            if (lastActiveSource === 'job') {
                lastActiveSource = 'main';
            }
            return;
        }

        if (data.type === 'hidePapInterface' || data.type === 'closePapInterface') {
            if (lastActiveSource === 'pap') {
                lastActiveSource = 'main';
            }
            return;
        }

        if (data.type === 'close' && lastActiveSource === 'main') {
            lastActiveSource = 'job';
        }
    }

    window.nhControls = Object.freeze({
        getActiveInterface: getActiveInterfaceContext,
        restoreInterface: function (target) {
            setMinimized(resolveInterface(target), false, false, false);
        },
        toggleInterface: function (event) {
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }

            const button = event && event.currentTarget
                ? event.currentTarget
                : event && event.target && event.target.closest('.nh-minimize-btn');
            const interfaceElement = resolveInterface(button);
            if (!interfaceElement) {
                return;
            }

            setMinimized(interfaceElement, !interfaceElement.classList.contains('nh-interface-minimized'));
        },
        setMinimized: setMinimized
    });

    window.nhToggleInterface = function (event) {
        window.nhControls.toggleInterface(event);
    };

    window.nhRestoreInterface = function (target) {
        window.nhControls.restoreInterface(target);
    };

    window.addEventListener('message', handleInterfaceMessage);

    document.addEventListener('pointerdown', function (event) {
        markActiveFromTarget(event && event.target);
    }, true);

    document.addEventListener('keydown', function (event) {
        if (!event || (event.key !== 'Tab' && event.code !== 'Tab')) {
            return;
        }

        tabNavigationActive = true;
    }, true);

    document.addEventListener('keyup', function (event) {
        if (!event || (event.key !== 'Tab' && event.code !== 'Tab')) {
            return;
        }

        tabNavigationActive = false;
    }, true);

    document.addEventListener('focusin', function (event) {
        if (isInputField(event && event.target)) {
            syncInputFieldFocus();
        }

        if (!event || !keyboardNavigationLocked || !event.target || typeof event.target.closest !== 'function') {
            return;
        }

        const navigableControl = resolveNavigableControl(event.target);
        if (!navigableControl || tabNavigationActive) {
            return;
        }

        navigableControl.blur();
    }, true);

    document.addEventListener('focusout', function (event) {
        if (isInputField(event && event.target)) {
            scheduleInputFieldFocusSync();
        }
    }, true);

    document.addEventListener('keydown', function (event) {
        if (!event || (event.key !== ' ' && event.code !== 'Space')) {
            return;
        }

        const target = event.target;
        const minimizeButton = target && typeof target.closest === 'function'
            ? target.closest('.nh-minimize-btn')
            : null;
        const minimizedInterface = minimizeButton
            ? minimizeButton.closest('.nh-interface-minimized, .nh-interface-closing')
            : null;

        if (!minimizedInterface) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
    }, true);

    document.addEventListener('keydown', function (event) {
        if (!event || (event.key !== 'Alt' && event.code !== 'AltLeft' && event.code !== 'AltRight') || event.repeat) {
            return;
        }

        const activeContext = getActiveInterfaceContext();
        if (!activeContext || activeContext.element.classList.contains('nh-interface-minimized')
            || activeContext.element.classList.contains('nh-interface-closing')) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        toggleInterfaceCursor();
    }, true);

    document.addEventListener('keydown', handleEscape, false);

    document.addEventListener('click', function (event) {
        if (!event || !event.target || typeof event.target.closest !== 'function') {
            return;
        }

        const minimizedInterface = event.target.closest('.nh-interface-minimized');
        if (!minimizedInterface || event.target.closest('button')) {
            return;
        }

        setMinimized(minimizedInterface, false, true);
    });
})();
