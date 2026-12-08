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
    let activeSession = null;

    function getBurglaryTranslation(key) {
        return getTranslation(key);
    }

    function postResult(success, cancelled) {
        $.post('https://next_housing/burglaryMinigameResult', JSON.stringify({
            success: success === true,
            cancelled: cancelled === true
        }));
    }

    function removeInputListeners(session) {
        document.removeEventListener('mousedown', session.onMouseDown, true);
        document.removeEventListener('contextmenu', session.onContextMenu, true);
        document.removeEventListener('keydown', session.onKeyDown, true);
        document.removeEventListener('keyup', session.onKeyUp, true);
    }

    function removeSession(session) {
        if (!session) {
            return;
        }

        if (session.timer !== null) {
            clearTimeout(session.timer);
            session.timer = null;
        }

        if (session.feedbackTimer !== null) {
            clearTimeout(session.feedbackTimer);
            session.feedbackTimer = null;
        }

        if (session.animationFrame !== null) {
            cancelAnimationFrame(session.animationFrame);
            session.animationFrame = null;
        }

        removeInputListeners(session);

        if (session.root && session.root.parentNode) {
            session.root.parentNode.removeChild(session.root);
        }

        if (activeSession === session) {
            activeSession = null;
        }
    }

    function finishSession(session, success, cancelled) {
        if (!session || session.handled) {
            return;
        }

        session.handled = true;
        session.active = false;
        session.phase = 'finished';
        removeInputListeners(session);

        if (success === true) {
            session.root.classList.add('is-unlocked');
            postResult(true, false);
            session.timer = setTimeout(function () {
                removeSession(session);
            }, 420);
            return;
        }

        if (cancelled === true) {
            postResult(false, true);
            removeSession(session);
            return;
        }

        session.root.classList.add('is-missed');
        session.timer = setTimeout(function () {
            session.timer = null;
            postResult(false, false);
            removeSession(session);
        }, 220);
    }

    function createQteMarkup() {
        return `
            <div class="burglary-qte-circle" role="dialog">
                <svg class="burglary-qte-svg" viewBox="0 0 360 360">
                    <circle class="burglary-qte-disc" cx="180" cy="180" r="172"></circle>
                    <circle class="burglary-qte-outer-ring" cx="180" cy="180" r="142"></circle>
                    <circle class="burglary-qte-target" cx="180" cy="180" r="142"></circle>
                    <g class="burglary-qte-marker">
                        <line x1="180" y1="28" x2="180" y2="50"></line>
                    </g>
                </svg>
                <div class="burglary-qte-core">
                    <svg class="burglary-qte-keyhole" viewBox="0 0 80 180">
                        <defs>
                            <clipPath id="burglary-keyhole-clip">
                                <path d="M24 0H47V78L69 90V147H43V102H24V78Z M24 128H43V150L69 169V180H24Z"></path>
                            </clipPath>
                        </defs>
                        <path class="burglary-qte-keyhole-base" d="M24 0H47V78L69 90V147H43V102H24V78Z M24 128H43V150L69 169V180H24Z"></path>
                        <rect class="burglary-qte-keyhole-fill" x="0" y="180" width="80" height="0" clip-path="url(#burglary-keyhole-clip)"></rect>
                    </svg>
                </div>
                <div class="burglary-qte-steps">
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                    <span class="burglary-qte-step"></span>
                </div>
                <div class="burglary-qte-status"></div>
            </div>
        `;
    }

    function openBurglaryLockpick(data) {
        if (activeSession) {
            finishSession(activeSession, false, true);
        }

        if (data && data.translations && typeof data.translations === 'object') {
            window.translations = data.translations;
        }

        if (data && data.locale && typeof applyTextDirection === 'function') {
            applyTextDirection(data.locale);
        }

        const root = document.createElement('div');
        root.id = 'burglary-lockpick-root';
        root.innerHTML = createQteMarkup();
        document.body.appendChild(root);

        const target = root.querySelector('.burglary-qte-target');
        const marker = root.querySelector('.burglary-qte-marker');
        const keyholeFill = root.querySelector('.burglary-qte-keyhole-fill');
        const steps = Array.from(root.querySelectorAll('.burglary-qte-step'));
        const circle = root.querySelector('.burglary-qte-circle');
        const status = root.querySelector('.burglary-qte-status');
        status.textContent = getBurglaryTranslation('burglary_minigame_controls');
        const requestedDifficulty = Number(data && data.difficulty);
        const difficulty = Number.isFinite(requestedDifficulty)
            ? Math.max(1, Math.min(5, Math.floor(requestedDifficulty)))
            : 2;
        const session = {
            root: root,
            target: target,
            marker: marker,
            keyholeFill: keyholeFill,
            steps: steps,
            status: status,
            active: true,
            handled: false,
            phase: 'running',
            successCount: 0,
            successNeeded: 7,
            missCount: 0,
            maxMisses: 2,
            difficulty: difficulty,
            position: 0,
            direction: 1,
            targetStart: 0,
            targetWidth: 30,
            speed: 220,
            lastFrame: 0,
            attemptToken: data && data.attemptToken,
            stepToken: data && data.stepToken,
            inputPending: false,
            animationFrame: null,
            timer: null,
            feedbackTimer: null,
            onMouseDown: null,
            onContextMenu: null,
            onKeyDown: null,
            onKeyUp: null
        };

        const renderProgress = function () {
            const fillHeight = 180 * (session.successCount / session.successNeeded);
            const fillY = 180 - fillHeight;
            session.keyholeFill.setAttribute('y', `${fillY.toFixed(2)}`);
            session.keyholeFill.setAttribute('height', `${fillHeight.toFixed(2)}`);
            session.keyholeFill.style.setProperty('y', `${fillY.toFixed(2)}px`);
            session.keyholeFill.style.setProperty('height', `${fillHeight.toFixed(2)}px`);
            session.steps.forEach(function (step, index) {
                step.classList.toggle('is-complete', index < session.successCount);
                step.classList.toggle('is-current', index === session.successCount && session.successCount < session.successNeeded);
            });
        };

        const render = function () {
            session.marker.style.transform = `rotate(${session.position.toFixed(2)}deg)`;
        };

        const setRound = function (preserveMotion) {
            const round = session.successCount;
            const circumference = 2 * Math.PI * 142;
            if (!preserveMotion) {
                session.direction = Math.random() > 0.5 ? 1 : -1;
                session.position = session.direction === 1 ? 0 : 360;
            }
            const difficultyOffset = session.difficulty - 1;
            const difficultyWidthReductions = [0, 2, 6, 12, 14];
            const difficultySpeedOffsets = [0, 60, 95, 180, 205];
            const baseTargetWidth = session.difficulty <= 2 ? 34 : 30;
            const roundWidthReduction = session.difficulty <= 2 ? 2 : 3;
            session.targetWidth = Math.max(10, baseTargetWidth - (round * roundWidthReduction) - difficultyWidthReductions[difficultyOffset]);
            session.targetStart = Math.random() * 360;
            session.speed = 220 + (round * 35) + difficultySpeedOffsets[difficultyOffset];
            const targetLength = circumference * (session.targetWidth / 360);
            session.target.style.strokeDasharray = `${targetLength.toFixed(2)} ${(circumference - targetLength).toFixed(2)}`;
            session.target.setAttribute('transform', `rotate(${(session.targetStart - 90).toFixed(2)} 180 180)`);
                session.status.textContent = getBurglaryTranslation('burglary_minigame_controls');
            if (!preserveMotion) {
                root.classList.remove('is-success');
                root.classList.remove('is-pressing');
            }
            render();
        };

        const isInsideTarget = function () {
            const relativePosition = ((session.position - session.targetStart) % 360 + 360) % 360;
            return relativePosition <= session.targetWidth;
        };

        const normalizeResponse = function (response) {
            if (typeof response !== 'string') {
                return response;
            }

            try {
                return JSON.parse(response);
            } catch (_) {
                return null;
            }
        };

        const animate = function (timestamp) {
            if (!session.active || session.handled || session.phase !== 'running') {
                return;
            }

            if (session.lastFrame === 0) {
                session.lastFrame = timestamp;
            }

            const elapsed = Math.min(timestamp - session.lastFrame, 45);
            session.lastFrame = timestamp;
            session.position += session.direction * ((elapsed / 1000) * session.speed);

            if (session.position >= 360) {
                session.position -= 360;
            } else if (session.position < 0) {
                session.position += 360;
            }

            render();
            session.animationFrame = requestAnimationFrame(animate);
        };

        const press = function () {
            if (!session.active || session.handled || session.phase !== 'running' || session.inputPending) {
                return;
            }

            root.classList.add('is-pressing');

            if (!isInsideTarget()) {
                session.missCount += 1;
                if (session.missCount >= session.maxMisses) {
                    session.status.textContent = `${getBurglaryTranslation('burglary_minigame_missed')} ${session.missCount}/${session.maxMisses}`;
                    finishSession(session, false, false);
                    return;
                }

                if (session.feedbackTimer !== null) {
                    clearTimeout(session.feedbackTimer);
                    session.feedbackTimer = null;
                }
                root.classList.remove('is-success');
                root.classList.remove('is-pressing');
                root.classList.remove('is-missed');
                setRound(true);
                root.classList.add('is-missed');
                session.status.textContent = `${getBurglaryTranslation('burglary_minigame_missed')} ${session.missCount}/${session.maxMisses}`;
                session.feedbackTimer = setTimeout(function () {
                    session.feedbackTimer = null;
                    root.classList.remove('is-missed');
                    root.classList.remove('is-pressing');
                }, 180);
                return;
            }

            if (session.feedbackTimer !== null) {
                clearTimeout(session.feedbackTimer);
                session.feedbackTimer = null;
            }
            root.classList.remove('is-missed');
            if (typeof session.attemptToken === 'string'
                && session.attemptToken !== ''
                && typeof session.stepToken === 'string'
                && session.stepToken !== '') {
                session.inputPending = true;
                session.status.textContent = getBurglaryTranslation('burglary_minigame_validating');

                $.post('https://next_housing/burglaryMinigameStep', JSON.stringify({
                    attemptToken: session.attemptToken,
                    stepToken: session.stepToken,
                    step: session.successCount + 1
                }), function (response) {
                    session.inputPending = false;
                    if (!session.active || session.handled) {
                        return;
                    }

                    const payload = normalizeResponse(response);
                    if (!payload || payload.success !== true) {
                        if (payload && payload.reason === 'too_fast') {
                            session.status.textContent = getBurglaryTranslation('burglary_minigame_wait');
                            root.classList.remove('is-pressing');
                            setRound(true);
                            return;
                        }

                        finishSession(session, false, true);
                        return;
                    }

                    const previousSuccessCount = session.successCount;
                    const nextSuccessCount = Number(payload.successCount);
                    if (!Number.isInteger(nextSuccessCount) || nextSuccessCount !== previousSuccessCount + 1) {
                        finishSession(session, false, true);
                        return;
                    }

                    session.successCount = nextSuccessCount;
                    session.status.textContent = session.successCount >= session.successNeeded
                        ? getBurglaryTranslation('burglary_minigame_lock_open')
                        : getBurglaryTranslation('burglary_minigame_good_next_pin');
                    root.classList.add('is-success');
                    renderProgress();

                      if (payload.completed === true || session.successCount >= session.successNeeded) {
                        finishSession(session, true, false);
                        return;
                    }

                    if (typeof payload.stepToken !== 'string' || payload.stepToken === '') {
                        finishSession(session, false, true);
                        return;
                    }

                    session.stepToken = payload.stepToken;
                    setRound(true);
                    if (session.feedbackTimer !== null) {
                        clearTimeout(session.feedbackTimer);
                    }
                    session.feedbackTimer = setTimeout(function () {
                        session.feedbackTimer = null;
                        root.classList.remove('is-success');
                        root.classList.remove('is-pressing');
                    }, 180);
                }).fail(function () {
                    session.inputPending = false;
                    if (!session.active || session.handled) {
                        return;
                    }

                    finishSession(session, false, true);
                });
            } else {
                finishSession(session, false, true);
            }
        };

        session.onMouseDown = function (event) {
            if (event.button === 2) {
                event.preventDefault();
                event.stopPropagation();
                press();
            }
        };

        session.onContextMenu = function (event) {
            event.preventDefault();
            event.stopPropagation();
        };

        session.onKeyDown = function (event) {
            if (event.code === 'Space' || event.key === ' ') {
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) {
                    press();
                }
                return;
            }

            if (event.key === 'Escape' || event.key === 'Backspace') {
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) {
                    finishSession(session, false, true);
                }
            }
        };

        session.onKeyUp = function (event) {
            if (event.code === 'Space' || event.key === ' ' || event.key === 'Escape' || event.key === 'Backspace') {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        activeSession = session;
        renderProgress();
        setRound();
        session.animationFrame = requestAnimationFrame(animate);
        document.addEventListener('mousedown', session.onMouseDown, true);
        document.addEventListener('contextmenu', session.onContextMenu, true);
        document.addEventListener('keydown', session.onKeyDown, true);
        document.addEventListener('keyup', session.onKeyUp, true);
    }

    window.addEventListener('message', function (event) {
        if (!event.data) {
            return;
        }

        if (event.data.type === 'cancelBurglaryMinigame') {
            if (activeSession) {
                finishSession(activeSession, false, true);
            }
            return;
        }

        if (event.data.type === 'openBurglaryMinigame') {
            openBurglaryLockpick(event.data);
        }
    });
})();
