let currentStaffChatMessages = [];
let chatAttachment = null;
let currentSearchQuery = '';

const REACTION_STYLE_ICON = 'icon';
const REACTION_STYLE_FONTAWESOME = 'fontawesome';
const REACTION_STYLE_FONTAWESOME_REGULAR = 'fontawesome_regular';
const REACTION_STYLE_EMOJI = 'emoji';
const REACTION_STYLE_ORDER = [
    REACTION_STYLE_ICON,
    REACTION_STYLE_FONTAWESOME,
    REACTION_STYLE_FONTAWESOME_REGULAR,
    REACTION_STYLE_EMOJI
];
const REACTION_CATALOG_MAX_ITEMS = 32;
const REACTION_VALUE_MAX_LENGTH = 48;
const REACTION_HEART_TEXT = '\u2764';
const REACTION_HEART_EMOJI = '\u2764\uFE0F';
const MAX_ATTACHMENT_FILE_SIZE = 5 * 1024 * 1024;
const ATTACHMENT_COMPRESS_START_QUALITY = 0.84;
const ATTACHMENT_COMPRESS_MIN_QUALITY = 0.78;
const ATTACHMENT_COMPRESS_QUALITY_STEP = 0.04;
const ATTACHMENT_TARGET_BASE64_LENGTH = 1700000;
const SCREENSHOT_MAX_WIDTH = 1920;
const SCREENSHOT_MAX_HEIGHT = 1080;
const UPLOADED_IMAGES_CACHE_MAX_ENTRIES = 24;
const UPLOADED_IMAGE_CACHE_MAX_BYTES = 1024 * 1024;

let openReactionPickerMessageKey = null;
const pendingReactionToggles = new Set();

function renderStaffChatMessages(options = {}) {
    const messagesContainer = document.getElementById('staff-chat-messages');
    if (!messagesContainer) return;

    messagesContainer.dataset.scrollKey = STAFF_CHAT_SCROLL_KEY;
    trackChatScroll(messagesContainer);
    saveStaffChatScroll();

    const scrollState = conversationScroll.get(STAFF_CHAT_SCROLL_KEY) || { top: 0, bottom: true };
    conversationScroll.set(STAFF_CHAT_SCROLL_KEY, scrollState);
    const liveMessageId = Number(options.liveMessageId) || 0;
    if (currentStaffChatMessages.length === 0) {
        messagesContainer.innerHTML = `<div class="empty-state"><i class="ph ph-chats-teardrop empty-icon"></i><p>${escapeHtmlText(tr('common.no_messages', 'No messages yet.'))}</p></div>`;
        return;
    }

    const normalizedState = normalizeExtendedState(extendedState);
    const reactionsEnabled = normalizedState.available === true && normalizedState.reactionsAvailable === true;
    const reactionStyle = sanitizeReactionStyle(normalizedState.reactionStyle, REACTION_STYLE_ICON);
    const reactionEmojis = reactionsEnabled
        ? normalizeReactionValueList(
            normalizedState.reactionEmojis,
            reactionStyle,
            normalizedState.reactionCatalog
        )
        : [];

    messagesContainer.innerHTML = '';
    let lastDayKey = null;

    currentStaffChatMessages.forEach((message) => {
        const content = buildChatMessageHtml(message.content || '', {
            attachments: message.attachments,
            voice: message.voice,
            useUploadedImageCache: true
        });
        if (!content) return;

        const dayKey = getMessageDayKey(message.time);
        const dayLabel = getDateLabel(message.time);
        if (dayLabel && dayKey !== lastDayKey) {
            const separator = document.createElement('div');
            separator.className = 'conv-separator';
            separator.innerText = dayLabel;
            messagesContainer.appendChild(separator);
            lastDayKey = dayKey;
        }

        const messageId = Number(message.id) || 0;
        const isOwn = myIdentifier && message.sender === myIdentifier;
        const messageContainer = document.createElement('div');
        const messageLine = document.createElement('div');
        const bubbleWrap = document.createElement('div');
        const bubbleAnchor = document.createElement('div');
        const bubble = document.createElement('div');
        const author = isOwn
            ? escapeHtmlText(t('common.me'))
            : escapeHtmlText(message.senderName || message.sender || tr('common.staff', 'Staff'));
        const hasAnyPreview = /chat-link-prev/i.test(content);
        const hasRichPreview = /chat-link-prev youtube/i.test(content);
        const pickerKey = getStaffReactionPickerKey(messageId);
        const isReactionPickerOpen = messageId > 0 && openReactionPickerMessageKey === pickerKey;

        messageContainer.className = `bub-wrap ${isOwn ? 'me' : 'them'}`;
        messageLine.className = `message-line ${isOwn ? 'me' : 'them'}`;
        messageLine.dataset.messageTime = String(message.time ?? '');
        if (messageId > 0) {
            messageLine.dataset.messageId = String(messageId);
        }
        if (isReactionPickerOpen) {
            messageLine.classList.add('reaction-open');
        }
        if (liveMessageId > 0 && messageId === liveMessageId) {
            messageLine.classList.add('live-incoming');
        }

        bubbleWrap.className = `chat-bub-wrap ${isOwn ? 'me' : 'them'}`;
        bubbleAnchor.className = `chat-bub-anchor ${isOwn ? 'me' : 'them'}`;
        bubble.className = `chat-bubble ${isOwn ? 'me' : 'them'}${currentStaffChatMessages.length < 5 ? ' pop-in' : ''}`;

        const normalizedMessageReactions = normalizeMessageReactions(message.reactions, reactionEmojis);
        const sortedReactionEntries = Object.entries(normalizedMessageReactions).sort((a, b) => {
            const indexA = reactionEmojis.indexOf(a[0]);
            const indexB = reactionEmojis.indexOf(b[0]);
            return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
        });

        if (reactionsEnabled && messageId > 0) {
            const launchBtn = document.createElement('button');
            launchBtn.type = 'button';
            launchBtn.className = `rct-launch${isReactionPickerOpen ? ' active' : ''}`;
            launchBtn.dataset.action = 'toggle-reaction-picker';
            launchBtn.dataset.chat = 'staff';
            launchBtn.dataset.messageId = String(messageId);
            launchBtn.title = tr('reports.reaction_add', 'Add a reaction');
            launchBtn.innerHTML = '<i class="ph ph-smiley"></i>';
            bubbleAnchor.appendChild(launchBtn);

            const picker = document.createElement('div');
            picker.className = `reaction-picker${isReactionPickerOpen ? ' open' : ''}`;
            reactionEmojis.forEach((emojiValue) => {
                const emojiBtn = document.createElement('button');
                emojiBtn.type = 'button';
                emojiBtn.className = 'react-emoji-btn';
                emojiBtn.dataset.action = 'pick-reaction';
                emojiBtn.dataset.chat = 'staff';
                emojiBtn.dataset.messageId = String(messageId);
                emojiBtn.dataset.emoji = emojiValue;
                emojiBtn.innerHTML = renderReactionGlyph(emojiValue, reactionStyle);
                if (isStaffReactionTogglePending(messageId, emojiValue)) {
                    emojiBtn.classList.add('pending');
                    emojiBtn.disabled = true;
                }
                picker.appendChild(emojiBtn);
            });
            bubbleAnchor.appendChild(picker);
        }

        bubble.innerHTML = `<div class="msg-author"><span>${author}</span><span class="msg-time">${escapeHtmlText(formatTime(message.time))}</span></div>${content}`;
        if (hasAnyPreview) {
            bubbleWrap.classList.add('has-link-prev');
            bubbleAnchor.classList.add('has-link-prev');
            bubble.classList.add('has-link-prev');
        }
        if (hasRichPreview) {
            bubbleWrap.classList.add('has-rich-prev');
            bubbleAnchor.classList.add('has-rich-prev');
            bubble.classList.add('has-rich-prev');
        }

        bubbleAnchor.appendChild(bubble);
        bubbleWrap.appendChild(bubbleAnchor);
        messageLine.appendChild(bubbleWrap);
        messageContainer.appendChild(messageLine);

        if (reactionsEnabled && messageId > 0 && sortedReactionEntries.length > 0) {
            const reactionList = document.createElement('div');
            reactionList.className = `reaction-list ${isOwn ? 'me' : 'them'}`;
            sortedReactionEntries.forEach(([emojiValue, reactionState]) => {
                const reactionPill = document.createElement('button');
                reactionPill.type = 'button';
                reactionPill.className = `reaction-pill ${reactionState.reacted === true ? 'active' : ''}`;
                reactionPill.dataset.action = 'pick-reaction';
                reactionPill.dataset.chat = 'staff';
                reactionPill.dataset.messageId = String(messageId);
                reactionPill.dataset.emoji = emojiValue;
                reactionPill.innerHTML = `<span class="rct-pill-emoji">${renderReactionGlyph(emojiValue, reactionStyle)}</span><span class="rct-pill-count">${reactionState.count}</span>`;
                if (isStaffReactionTogglePending(messageId, emojiValue)) {
                    reactionPill.classList.add('pending');
                    reactionPill.disabled = true;
                }
                reactionList.appendChild(reactionPill);
            });
            messageContainer.appendChild(reactionList);
        }

        messagesContainer.appendChild(messageContainer);

        if (liveMessageId > 0 && messageId === liveMessageId) {
            requestAnimationFrame(() => {
                if (!messageLine.isConnected) return;
                setTimeout(() => messageLine.classList.remove('live-incoming'), 1000);
            });
        }
    });

    hydrateLinkPreviews(messagesContainer, () => {
        positionStaffChat(messagesContainer);
    });
    positionStaffChat(messagesContainer);
    window.NextReportVoice?.bindPlayers(messagesContainer);
    syncReactionPickerUI();
}

function appendStaffChatMessage(message) {
    if (!message || typeof message !== 'object' || typeof message.content !== 'string') {
        return;
    }

    const messageId = String(message.id || '');
    if (messageId && currentStaffChatMessages.some((item) => String(item.id || '') === messageId)) {
        return;
    }

    currentStaffChatMessages.push(message);
    if (currentStaffChatMessages.length > 200) {
        currentStaffChatMessages.shift();
    }
    renderStaffChatMessages({ liveMessageId: message.id });
}

function moveStaffChatComposer(active) {
    const inputArea = document.getElementById('chat-input-area');
    const gifPicker = document.getElementById('gif-picker');
    const chatCard = document.querySelector('.chat-card');
    const staffChatCard = document.querySelector('.staff-chat-card');
    if (!inputArea || !gifPicker || !chatCard || !staffChatCard) return;

    const pickerClose = gifPicker.querySelector('[data-action="nr-gif-close"]');
    if (pickerClose) pickerClose.click();

    if (active) {
        chatAttachment = null;
        updateChatAttachmentPreview();
        staffChatCard.appendChild(inputArea);
        staffChatCard.appendChild(gifPicker);
        inputArea.classList.remove('is-hidden');
        inputArea.style.display = 'flex';
        const input = document.getElementById('chat-input');
        const sendButton = document.getElementById('chat-send');
        if (input) {
            input.disabled = false;
            input.maxLength = 2000;
            input.placeholder = t('common.type_message_placeholder') || 'Type a message...';
        }
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.style.display = 'block';
        }
        setGifControl(true);

        [
            document.getElementById('btn-chat-gif'),
            document.getElementById('btn-chat-screenshot'),
            document.getElementById('btn-chat-voice'),
            document.getElementById('btn-send-chat-attachment')
        ].forEach((control) => {
            if (control) control.disabled = false;
        });

        const captureButton = document.getElementById('btn-chat-screenshot');
        if (captureButton) {
            captureButton.style.display = screenshotUploadsAvailable ? 'inline-flex' : 'none';
        }
        window.NextReportVoice?.updateButton();
        return;
    }

    chatCard.appendChild(inputArea);
    chatCard.appendChild(gifPicker);
    const input = document.getElementById('chat-input');
    if (input) input.maxLength = 6000;
    if (!activeReportId) inputArea.style.display = 'none';
    const report = currentReports.find((item) => String(item.id) === String(activeReportId));
    setGifControl(isUserMode || canReply(report));
    window.NextReportVoice?.updateButton();
}

function setGifControl(enabled) {
    const gifButton = document.getElementById('btn-chat-gif');
    const placeholder = document.getElementById('chat-gif-placeholder');

    if (gifButton) {
        gifButton.disabled = !enabled;
        gifButton.style.display = enabled ? 'inline-flex' : 'none';
    }

    if (placeholder) {
        placeholder.classList.toggle('is-hidden', enabled);
        placeholder.style.display = enabled ? 'none' : 'inline-flex';
    }
}

let staffChatSending = false;

async function sendStaffChatMessage() {
    const input = document.getElementById('chat-input');
    const sendButton = document.getElementById('chat-send');
    if (!input || !hasAdminPermissions || isUserMode || staffChatSending) return;

    const content = input.value.trim().slice(0, 2000);
    const attachment = chatAttachment;
    if (!content && !attachment) return;

    staffChatSending = true;
    if (sendButton) sendButton.disabled = true;

    try {
        const payload = { content };
        const voice = window.NextReportVoice?.serializeAttachment?.(attachment) || null;
        if (voice) {
            payload.voice = voice;
        } else if (attachment && attachment.source === 'gif') {
            payload.gifUrl = attachment.url;
            payload.gifType = attachment.type === 'sticker' ? 'sticker' : 'gif';
            payload.gifTitle = attachment.title || attachment.name;
        } else if (attachment) {
            if (!isCaptureAttachment(attachment)) {
                showNotification(getUploadErrorMessage('capture_only'), 'error');
                return;
            }

            const uploadResult = await uploadToDiscord(
                attachment.dataBase64,
                null,
                attachment.name || 'image.jpg',
                { kind: 'staff' }
            );
            if (!uploadResult || !uploadResult.url) {
                showNotification(getUploadErrorMessage(uploadResult && uploadResult.error), 'error');
                return;
            }

            payload.attachmentUrl = uploadResult.url;
            payload.attachmentName = attachment.name;
            payload.attachmentType = attachment.type;
        }

        await fetch(`https://${GetParentResourceName()}/sendStaffMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(payload)
        });

        if (input.value.trim() === content) {
            input.value = '';
            input.style.height = 'auto';
        }
        if (chatAttachment === attachment) {
            chatAttachment = null;
            updateChatAttachmentPreview();
        }
        input.focus();
    } catch (error) {
        showNotification(getSendErrorMessage('send_failed'), 'error');
    } finally {
        staffChatSending = false;
        if (sendButton) sendButton.disabled = false;
    }
}

function sanitizeChatImageSource(value) {
    const raw = safeTrimString(value);
    if (!raw) return '';

    const lowered = raw.toLowerCase();
    if (lowered.startsWith('https://') || lowered.startsWith('http://')) {
        return raw;
    }

    if (lowered.startsWith('data:image/')) {
        return raw;
    }

    return '';
}

function estimateDataUrlBytes(dataUrl) {
    if (typeof dataUrl !== 'string') return 0;
    const marker = ';base64,';
    const markerIndex = dataUrl.indexOf(marker);
    if (markerIndex < 0) return 0;

    const payload = dataUrl.slice(markerIndex + marker.length);
    if (!payload) return 0;

    let padding = 0;
    if (payload.endsWith('==')) {
        padding = 2;
    } else if (payload.endsWith('=')) {
        padding = 1;
    }

    return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
}

function isDataUrlWithinDiscordLimit(dataUrl) {
    const bytes = estimateDataUrlBytes(dataUrl);
    return bytes > 0 && bytes <= MAX_ATTACHMENT_FILE_SIZE;
}

function assertDataUrlWithinDiscordLimit(dataUrl) {
    if (!isDataUrlWithinDiscordLimit(dataUrl)) {
        throw new Error('attachment_too_large');
    }
}

function normalizeAttachmentFilename(filename, mime) {
    const raw = safeTrimString(filename) || 'image';
    const stem = raw.replace(/\.[^./\\]+$/, '') || 'image';
    const normalizedMime = String(mime || '').toLowerCase();

    const extensionByMime = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    };

    const extension = extensionByMime[normalizedMime];
    if (!extension) return raw;
    return `${stem}.${extension}`;
}

function buildAttachmentQualitySteps(maxQuality, minQuality) {
    const steps = [];
    const normalizedMaxQuality = Math.min(0.95, Math.max(0.20, Number(maxQuality) || 0.84));
    const normalizedMinQuality = Math.min(
        normalizedMaxQuality,
        Math.max(0.20, Number(minQuality) || 0.78)
    );

    for (
        let quality = normalizedMaxQuality;
        quality > normalizedMinQuality + 0.001;
        quality -= ATTACHMENT_COMPRESS_QUALITY_STEP
    ) {
        steps.push(Number(quality.toFixed(2)));
    }

    steps.push(Number(normalizedMinQuality.toFixed(2)));
    return Array.from(new Set(steps));
}

function getDataUrlBase64Length(dataUrl) {
    if (typeof dataUrl !== 'string') return 0;
    const markerIndex = dataUrl.indexOf(';base64,');
    if (markerIndex < 0) return 0;
    return dataUrl.length - markerIndex - ';base64,'.length;
}

function canvasToDataUrl(sourceCanvas, mime, quality) {
    if (!sourceCanvas) {
        return Promise.resolve('');
    }

    if (typeof sourceCanvas.toBlob !== 'function' || typeof FileReader !== 'function') {
        try {
            return Promise.resolve(sourceCanvas.toDataURL(mime, quality));
        } catch (e) {
            return Promise.resolve('');
        }
    }

    return new Promise((resolve) => {
        try {
            sourceCanvas.toBlob((blob) => {
                if (!blob) {
                    resolve('');
                    return;
                }

                const reader = new FileReader();
                reader.onloadend = () => {
                    resolve(typeof reader.result === 'string' ? reader.result : '');
                };
                reader.onerror = () => resolve('');
                reader.readAsDataURL(blob);
            }, mime, quality);
        } catch (e) {
            resolve('');
        }
    });
}

async function compressCanvasToJpeg(sourceCanvas) {
    if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) {
        return { dataUrl: '', mime: 'image/jpeg' };
    }

    let bestResult = null;
    const qualitySteps = buildAttachmentQualitySteps(
        ATTACHMENT_COMPRESS_START_QUALITY,
        ATTACHMENT_COMPRESS_MIN_QUALITY
    );

    for (const quality of qualitySteps) {
        const dataUrl = await canvasToDataUrl(sourceCanvas, 'image/jpeg', quality);

        const base64Length = getDataUrlBase64Length(dataUrl);
        if (base64Length <= 0) continue;

        const candidate = {
            dataUrl,
            mime: 'image/jpeg',
            base64Length,
            quality
        };

        if (!bestResult || candidate.base64Length < bestResult.base64Length) {
            bestResult = candidate;
        }

        if (candidate.base64Length <= ATTACHMENT_TARGET_BASE64_LENGTH) {
            return candidate;
        }
    }

    return bestResult || { dataUrl: '', mime: 'image/jpeg' };
}

function getAttachmentBuildErrorMessage(error) {
    const errorCode = error && typeof error.message === 'string' ? error.message : '';
    if (errorCode === 'attachment_too_large' || errorCode === 'payload_too_large') {
        return tr(
            'report.attachment_too_large_discord_limit',
            'Image is too large for Discord (max 5 MB).'
        );
    }

    return tr(
        'report.attachment_processing_failed',
        'Unable to prepare the image.'
    );
}

function getUploadErrorMessage(errorCode, timedOut) {
    if (timedOut) {
        return tr(
            'report.upload_timeout',
            'Image upload timed out. Please try again.'
        );
    }

    switch (String(errorCode || '')) {
        case 'attachment_too_large':
        case 'payload_too_large':
        case 'discord_payload_too_large':
            return tr(
                'report.attachment_too_large_discord_limit',
                'Image is too large for Discord (max 5 MB).'
            );
        case 'webhook_not_configured':
            return tr(
                'report.upload_webhook_missing',
                'Discord webhook is not configured on the server.'
            );
        case 'discord_webhook_not_found':
        case 'discord_webhook_rejected':
            return tr(
                'report.upload_webhook_invalid',
                'Discord webhook is invalid or rejected.'
            );
        case 'rate_limited':
        case 'upload_busy':
        case 'discord_rate_limited':
            return tr(
                'report.upload_rate_limited',
                'Discord is temporarily rate limiting uploads. Try again in a few seconds.'
            );
        case 'discord_request_timeout':
        case 'discord_connection_reset':
        case 'discord_dns_failed':
        case 'discord_request_failed':
        case 'discord_server_error':
        case 'server_exception':
            return tr(
                'report.upload_transport_failed',
                'Image transfer failed. Please try again.'
            );
        case 'unsupported_attachment_type':
            return tr(
                'report.unsupported_attachment_type',
                'Only image files are allowed.'
            );
        case 'capture_only':
            return tr('report.capture_only', 'Only screenshots taken with Capture are allowed.');
        default:
            return tr('report.error_upload_failed', 'Unable to upload image.');
    }
}

function createUploadFailureError(result) {
    const error = new Error(result && typeof result.error === 'string' && result.error ? result.error : 'attachment_upload_failed');
    error.isUploadFailure = true;
    error.timeout = !!(result && result.timeout === true);
    return error;
}

function isCaptureAttachment(attachment) {
    return !!(
        attachment
        && attachment.source === 'capture'
        && typeof attachment.dataBase64 === 'string'
        && attachment.dataBase64 !== ''
    );
}

const CHAT_URL_REGEX = /(https?:\/\/[^\s<>"']+)/gi;
const CHAT_IMAGE_URL_REGEX = /\.(?:png|jpe?g|gif|webp)(?:[?#].*)?$/i;
const YOUTUBE_VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const LINK_PREVIEW_FETCH_TIMEOUT_MS = 4500;
const LINK_PREVIEW_CACHE_TTL_MS = 10 * 60 * 1000;
const LINK_PREVIEW_CACHE_MAX_ENTRIES = 300;
const linkPreviewMetadataCache = new Map();
const linkPreviewMetadataPending = new Map();

function sanitizeExternalUrl(value) {
    const raw = safeTrimString(value);
    if (!raw) return '';
    if (!/^https?:\/\//i.test(raw)) return '';

    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return '';
        }
        return parsed.toString();
    } catch (e) {
        return '';
    }
}

function splitTrailingUrlPunctuation(candidate) {
    let url = String(candidate == null ? '' : candidate);
    let trailing = '';

    while (url.length > 0 && /[.,!?;:]/.test(url[url.length - 1])) {
        trailing = url[url.length - 1] + trailing;
        url = url.slice(0, -1);
    }

    let trimPairChar = true;
    while (trimPairChar && url.length > 0) {
        trimPairChar = false;
        const lastChar = url[url.length - 1];
        let openChar = '';
        if (lastChar === ')') openChar = '(';
        if (lastChar === ']') openChar = '[';
        if (lastChar === '}') openChar = '{';
        if (!openChar) break;

        const escapedOpen = openChar.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const escapedClose = lastChar.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const openCount = (url.match(new RegExp(escapedOpen, 'g')) || []).length;
        const closeCount = (url.match(new RegExp(escapedClose, 'g')) || []).length;
        if (closeCount > openCount) {
            trailing = lastChar + trailing;
            url = url.slice(0, -1);
            trimPairChar = true;
        }
    }

    return { url, trailing };
}

function isChatImageUrl(value) {
    const safeUrl = sanitizeExternalUrl(value);
    if (!safeUrl) return false;
    return CHAT_IMAGE_URL_REGEX.test(safeUrl);
}

function normalizeYoutubeVideoId(value) {
    const candidate = safeTrimString(value).split(/[?&#]/)[0];
    return YOUTUBE_VIDEO_ID_REGEX.test(candidate) ? candidate : '';
}

function extractYouTubeVideoId(value) {
    const safeUrl = sanitizeExternalUrl(value);
    if (!safeUrl) return '';

    try {
        const parsed = new URL(safeUrl);
        const hostnameRaw = parsed.hostname.toLowerCase();
        const hostname = hostnameRaw.startsWith('www.') ? hostnameRaw.slice(4) : hostnameRaw;
        let candidate = '';

        if (hostname === 'youtu.be') {
            const shortParts = parsed.pathname.split('/').filter(Boolean);
            candidate = shortParts.length > 0 ? shortParts[0] : '';
        } else if (
            hostname === 'youtube.com' ||
            hostname === 'm.youtube.com' ||
            hostname === 'music.youtube.com' ||
            hostname === 'youtube-nocookie.com'
        ) {
            if (parsed.pathname === '/watch') {
                candidate = parsed.searchParams.get('v') || '';
            } else if (parsed.pathname.startsWith('/shorts/')) {
                candidate = parsed.pathname.split('/')[2] || '';
            } else if (parsed.pathname.startsWith('/embed/')) {
                candidate = parsed.pathname.split('/')[2] || '';
            } else if (parsed.pathname.startsWith('/live/')) {
                candidate = parsed.pathname.split('/')[2] || '';
            }
        }

        return normalizeYoutubeVideoId(candidate);
    } catch (e) {
        return '';
    }
}

function buildGenericLinkPreviewMarkup(safeUrl) {
    let hostLabel = safeUrl;
    let compactUrl = safeUrl;

    try {
        const parsed = new URL(safeUrl);
        hostLabel = parsed.hostname.replace(/^www\./i, '');
        const compactPath = `${parsed.pathname || ''}${parsed.search || ''}${parsed.hash || ''}`;
        compactUrl = `${hostLabel}${compactPath}`;
    } catch (e) {
    }

    if (compactUrl.length > 90) {
        compactUrl = `${compactUrl.slice(0, 87)}...`;
    }

    const escapedHref = escapeHtmlText(safeUrl);
    const escapedHost = escapeHtmlText(hostLabel);
    const escapedCompact = escapeHtmlText(compactUrl);

    return `<div class="chat-link-prev">
            <a class="chat-link chat-link-card" href="${escapedHref}" target="_blank" rel="noopener noreferrer" data-preview-url="${escapedHref}">
                <span class="chat-link-hero">
                    <img class="chat-link-thumb" alt="" loading="lazy">
                </span>
                <span class="chat-link-body">
                    <span class="chat-link-ico"><i class="ph ph-link-simple"></i></span>
                    <span class="chat-link-meta">
                        <span class="chat-link-host">${escapedHost}</span>
                        <span class="chat-link-url">${escapedCompact}</span>
                        <span class="chat-link-desc"></span>
                    </span>
                </span>
            </a>
        </div>`;
}

function buildYouTubePreviewMarkup(safeUrl, videoId) {
    const safeVideoId = normalizeYoutubeVideoId(videoId);
    if (!safeVideoId) {
        return buildGenericLinkPreviewMarkup(safeUrl);
    }

    const embedUrl = `https://www.youtube-nocookie.com/embed/${safeVideoId}`;
    const escapedHref = escapeHtmlText(safeUrl);
    const escapedEmbed = escapeHtmlText(embedUrl);

    return `<div class="chat-link-prev youtube">
            <div class="chat-yt-wrap">
                <iframe class="chat-yt" src="${escapedEmbed}" title="YouTube video preview" loading="lazy"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen></iframe>
            </div>
            <a class="chat-link chat-link-foot" href="${escapedHref}" target="_blank" rel="noopener noreferrer">
                <i class="ph ph-play-circle"></i><span>YouTube</span>
            </a>
        </div>`;
}

function buildImageLinkPreviewMarkup(safeUrl, imageSource) {
    const safeImageSource = sanitizeChatImageSource(imageSource);
    if (!safeImageSource) {
        return '';
    }

    const escapedHref = escapeHtmlText(safeUrl);
    const escapedImageSource = escapeHtmlText(safeImageSource);

    return `<a class="chat-link-prev img-link-prev" href="${escapedHref}" target="_blank" rel="noopener noreferrer">
            <img src="${escapedImageSource}" class="chat-image" alt="">
        </a>`;
}

function buildChatLinkPreviewMarkup(safeUrl) {
    const videoId = extractYouTubeVideoId(safeUrl);
    if (videoId) {
        return buildYouTubePreviewMarkup(safeUrl, videoId);
    }
    return buildGenericLinkPreviewMarkup(safeUrl);
}

function sanitizeAttachmentMime(value) {
    const raw = safeTrimString(value).toLowerCase();
    return /^image\/[a-z0-9.+-]+$/i.test(raw) ? raw : '';
}

function normalizeMessageAttachments(rawAttachments) {
    if (!Array.isArray(rawAttachments)) {
        return [];
    }

    const normalized = [];
    const seen = new Set();
    rawAttachments.forEach((entry) => {
        if (!entry || typeof entry !== 'object') return;
        const url = sanitizeExternalUrl(entry.url || entry.attachmentUrl || '');
        if (!url || seen.has(url)) return;

        seen.add(url);
        normalized.push({
            url,
            name: safeTrimString(entry.name || entry.filename || ''),
            mime: sanitizeAttachmentMime(entry.mime || entry.type || '')
        });
    });

    return normalized;
}

function getAttachmentDisplayName(attachment) {
    if (attachment && attachment.name) {
        return attachment.name;
    }

    try {
        const parsed = new URL(attachment && attachment.url ? attachment.url : '');
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts.length > 0) {
            return decodeURIComponent(parts[parts.length - 1]);
        }
    } catch (e) {
    }

    return 'Attachment';
}

function isRenderableImageAttachment(attachment) {
    if (!attachment || !attachment.url) return false;
    if (attachment.mime.startsWith('image/')) {
        return true;
    }
    return isChatImageUrl(attachment.url);
}

function buildMessageAttachmentMarkup(rawAttachments, options = {}) {
    const attachments = normalizeMessageAttachments(rawAttachments);
    if (attachments.length === 0) {
        return {
            markup: '',
            renderedImage: false,
            preferredImageUsed: false
        };
    }

    const preferredImageData = sanitizeChatImageSource(options.preferredImageData || '');
    const useUploadedImageCache = options.useUploadedImageCache !== false;
    let preferredImageUsed = false;
    let renderedImage = false;
    const parts = [];

    attachments.forEach((attachment) => {
        const safeUrl = attachment.url;
        const displayName = escapeHtmlText(getAttachmentDisplayName(attachment));

        if (isRenderableImageAttachment(attachment)) {
            let imageSource = '';
            if (preferredImageData && !preferredImageUsed) {
                imageSource = preferredImageData;
                preferredImageUsed = true;
            } else if (
                useUploadedImageCache &&
                window.uploadedImagesCache &&
                window.uploadedImagesCache[safeUrl]
            ) {
                imageSource = sanitizeChatImageSource(window.uploadedImagesCache[safeUrl]);
            } else {
                imageSource = sanitizeChatImageSource(safeUrl);
            }

            if (imageSource) {
                parts.push(`<br><img src="${escapeHtmlText(imageSource)}" class="chat-image" alt="${displayName}"><br>`);
                renderedImage = true;
                return;
            }
        }

        parts.push(`<br><a class="chat-link chat-link-inl" href="${escapeHtmlText(safeUrl)}" target="_blank" rel="noopener noreferrer">${displayName}</a><br>`);
    });

    return {
        markup: parts.join(''),
        renderedImage,
        preferredImageUsed
    };
}

function buildChatMessageHtml(rawContent, options = {}) {
    const normalized = String(rawContent == null ? '' : rawContent).replace(/\r\n/g, '\n');
    const parts = [];
    const previews = [];
    const seenPreviews = new Set();
    const normalizedAttachments = normalizeMessageAttachments(options.attachments);
    const preferredImageData = sanitizeChatImageSource(options.preferredImageData || '');
    const useUploadedImageCache = options.useUploadedImageCache !== false;
    let preferredImageUsed = false;
    let renderedImage = false;
    let cursor = 0;

    CHAT_URL_REGEX.lastIndex = 0;
    let match = CHAT_URL_REGEX.exec(normalized);

    while (match) {
        const fullMatch = match[0];
        const startIndex = match.index;
        const before = normalized.slice(cursor, startIndex);
        if (before) {
            parts.push(escapeHtmlText(before).replace(/\n/g, '<br>'));
        }

        const splitUrl = splitTrailingUrlPunctuation(fullMatch);
        const safeUrl = sanitizeExternalUrl(splitUrl.url);

        if (!safeUrl) {
            parts.push(escapeHtmlText(fullMatch));
        } else {
            const escapedHref = escapeHtmlText(safeUrl);
            const escapedLabel = escapeHtmlText(splitUrl.url);

            if (isChatImageUrl(safeUrl)) {
                parts.push(`<a class="chat-link chat-link-inl" href="${escapedHref}" target="_blank" rel="noopener noreferrer">${escapedLabel}</a>`);

                let imageSource = '';
                if (preferredImageData && !preferredImageUsed) {
                    imageSource = preferredImageData;
                    preferredImageUsed = true;
                } else if (
                    useUploadedImageCache &&
                    window.uploadedImagesCache &&
                    window.uploadedImagesCache[safeUrl]
                ) {
                    imageSource = sanitizeChatImageSource(window.uploadedImagesCache[safeUrl]);
                } else {
                    imageSource = sanitizeChatImageSource(safeUrl);
                }

                if (imageSource) {
                    const previewKey = `image:${safeUrl.toLowerCase()}`;
                    if (!seenPreviews.has(previewKey)) {
                        const previewMarkup = buildImageLinkPreviewMarkup(safeUrl, imageSource);
                        if (previewMarkup) {
                            previews.push(previewMarkup);
                            seenPreviews.add(previewKey);
                        }
                    }
                    renderedImage = true;
                }
            } else {
                parts.push(`<a class="chat-link chat-link-inl" href="${escapedHref}" target="_blank" rel="noopener noreferrer">${escapedLabel}</a>`);

                const previewKey = safeUrl.toLowerCase();
                if (!seenPreviews.has(previewKey)) {
                    const previewMarkup = buildChatLinkPreviewMarkup(safeUrl);
                    if (previewMarkup) {
                        previews.push(previewMarkup);
                        seenPreviews.add(previewKey);
                    }
                }
            }

            if (splitUrl.trailing) {
                parts.push(escapeHtmlText(splitUrl.trailing));
            }
        }

        cursor = startIndex + fullMatch.length;
        match = CHAT_URL_REGEX.exec(normalized);
    }

    const tail = normalized.slice(cursor);
    if (tail) {
        parts.push(escapeHtmlText(tail).replace(/\n/g, '<br>'));
    }

    const attachmentMarkup = buildMessageAttachmentMarkup(normalizedAttachments, {
        preferredImageData: preferredImageUsed ? '' : preferredImageData,
        useUploadedImageCache
    });
    if (attachmentMarkup.markup) {
        parts.push(attachmentMarkup.markup);
        renderedImage = renderedImage || attachmentMarkup.renderedImage;
        preferredImageUsed = preferredImageUsed || attachmentMarkup.preferredImageUsed;
    }

    if (preferredImageData && !preferredImageUsed && !renderedImage) {
        parts.push(`<br><img src="${escapeHtmlText(preferredImageData)}" class="chat-image"><br>`);
    }

    const voiceMarkup = typeof window.NextReportVoice?.renderMessage === 'function'
        ? window.NextReportVoice.renderMessage(options.voice)
        : '';
    if (voiceMarkup) {
        parts.push(voiceMarkup);
    }

    if (previews.length > 0) {
        parts.push(`<div class="chat-links">${previews.join('')}</div>`);
    }

    return parts.join('');
}

function withTimeout(promise, timeoutMs) {
    return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => reject(new Error('timeout')), timeoutMs);
        promise.then(
            (value) => {
                clearTimeout(timeoutId);
                resolve(value);
            },
            (error) => {
                clearTimeout(timeoutId);
                reject(error);
            }
        );
    });
}

function getCachedLinkPreviewMetadata(url) {
    const cached = linkPreviewMetadataCache.get(url);
    if (!cached || typeof cached !== 'object') return undefined;

    if (typeof cached.expiresAt !== 'number' || cached.expiresAt <= Date.now()) {
        linkPreviewMetadataCache.delete(url);
        return undefined;
    }

    return cached.value;
}

function setCachedLinkPreviewMetadata(url, value) {
    if (!url) return;

    if (linkPreviewMetadataCache.has(url)) {
        linkPreviewMetadataCache.delete(url);
    } else if (linkPreviewMetadataCache.size >= LINK_PREVIEW_CACHE_MAX_ENTRIES) {
        const oldestKey = linkPreviewMetadataCache.keys().next().value;
        if (oldestKey !== undefined) {
            linkPreviewMetadataCache.delete(oldestKey);
        }
    }

    linkPreviewMetadataCache.set(url, {
        value: value || null,
        expiresAt: Date.now() + LINK_PREVIEW_CACHE_TTL_MS
    });
}

function normalizeLinkPreviewMetadata(rawData, safeUrl) {
    if (!rawData || typeof rawData !== 'object') return null;

    const title = safeTrimString(rawData.title || rawData.ogTitle || rawData.metaTitle);
    const provider = safeTrimString(rawData.provider_name || rawData.site_name || rawData.siteName || rawData.domain);
    const author = safeTrimString(rawData.author_name || rawData.authorName);
    const preferredDescription = safeTrimString(rawData.description || rawData.ogDescription || rawData.metaDescription);
    const descriptionParts = [];
    if (provider) descriptionParts.push(provider);
    if (author && author.toLowerCase() !== provider.toLowerCase()) descriptionParts.push(author);
    const description = preferredDescription || descriptionParts.join(' - ');
    const thumb = sanitizeChatImageSource(
        rawData.thumbnail_url || rawData.thumbnail || rawData.image || rawData.ogImage || ''
    );

    if (!title && !description && !thumb) {
        return null;
    }

    return {
        title: title || safeUrl,
        description,
        thumbnail: thumb
    };
}

async function fetchLinkPreviewMetadataFromServer(safeUrl) {
    try {
        const response = await withTimeout(fetch(`https://${GetParentResourceName()}/fetchLinkMetadata`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8'
            },
            body: JSON.stringify({ url: safeUrl })
        }), LINK_PREVIEW_FETCH_TIMEOUT_MS + 1500);

        if (!response || !response.ok) {
            return null;
        }

        const payload = await response.json();
        const metadataCandidate =
            payload && typeof payload === 'object'
                ? (payload.metadata && typeof payload.metadata === 'object' ? payload.metadata : payload)
                : null;

        return normalizeLinkPreviewMetadata(metadataCandidate, safeUrl);
    } catch (e) {
        return null;
    }
}

async function fetchNoembedMetadata(safeUrl) {
    try {
        const endpoint = `https://noembed.com/embed?url=${encodeURIComponent(safeUrl)}&nowrap=on`;
        const response = await withTimeout(fetch(endpoint, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        }), LINK_PREVIEW_FETCH_TIMEOUT_MS);

        if (!response || !response.ok) {
            return null;
        }

        const json = await response.json();
        return normalizeLinkPreviewMetadata(json, safeUrl);
    } catch (e) {
        return null;
    }
}

async function fetchLinkPreviewMetadata(safeUrl) {
    if (!safeUrl) return null;
    const cachedValue = getCachedLinkPreviewMetadata(safeUrl);
    if (cachedValue !== undefined) {
        return cachedValue;
    }
    if (linkPreviewMetadataPending.has(safeUrl)) {
        return linkPreviewMetadataPending.get(safeUrl);
    }

    const pendingPromise = (async () => {
        try {
            let normalized = await fetchLinkPreviewMetadataFromServer(safeUrl);
            if (!normalized) {
                normalized = await fetchNoembedMetadata(safeUrl);
            }

            setCachedLinkPreviewMetadata(safeUrl, normalized);
            return normalized;
        } catch (e) {
            setCachedLinkPreviewMetadata(safeUrl, null);
            return null;
        } finally {
            linkPreviewMetadataPending.delete(safeUrl);
        }
    })();

    linkPreviewMetadataPending.set(safeUrl, pendingPromise);
    return pendingPromise;
}

function applyLinkPreviewMetadata(card, metadata) {
    if (!card || !metadata) return false;

    const previewRoot = card.closest('.chat-link-prev');
    const bubbleWrap = card.closest('.chat-bub-wrap');
    const bubbleAnchor = card.closest('.chat-bub-anchor');
    const bubble = card.closest('.chat-bubble');
    const hostEl = card.querySelector('.chat-link-host');
    const urlEl = card.querySelector('.chat-link-url');
    const descEl = card.querySelector('.chat-link-desc');
    const thumbEl = card.querySelector('.chat-link-thumb');
    let changed = false;

    if (hostEl && metadata.title) {
        hostEl.textContent = metadata.title;
        changed = true;
    }

    if (descEl) {
        if (metadata.description) {
            descEl.textContent = metadata.description;
            descEl.style.display = '-webkit-box';
            if (urlEl) urlEl.style.display = 'none';
            changed = true;
        } else {
            descEl.textContent = '';
            descEl.style.display = 'none';
            if (urlEl) urlEl.style.display = 'block';
        }
    }

    if (thumbEl && metadata.thumbnail) {
        thumbEl.src = metadata.thumbnail;
        thumbEl.style.display = 'block';
        card.classList.add('has-thumb');
        if (previewRoot) previewRoot.classList.add('has-thumb');
        if (bubbleWrap) bubbleWrap.classList.add('has-rich-prev');
        if (bubbleAnchor) bubbleAnchor.classList.add('has-rich-prev');
        if (bubble) bubble.classList.add('has-rich-prev');
        changed = true;
    }

    return changed;
}

function hydrateLinkPreviews(rootElement, onApplied) {
    if (!rootElement) return;

    const cards = rootElement.querySelectorAll('.chat-link-card[data-preview-url]');
    cards.forEach((card) => {
        if (!card || card.dataset.previewLoaded === '1' || card.dataset.previewLoading === '1') {
            return;
        }

        const rawUrl = card.getAttribute('data-preview-url') || '';
        const safeUrl = sanitizeExternalUrl(rawUrl);
        if (!safeUrl || extractYouTubeVideoId(safeUrl)) {
            card.dataset.previewLoaded = '1';
            return;
        }

        card.dataset.previewLoading = '1';
        fetchLinkPreviewMetadata(safeUrl).then((metadata) => {
            if (!document.body.contains(card)) return;
            if (metadata) {
                const changed = applyLinkPreviewMetadata(card, metadata);
                if (changed && typeof onApplied === 'function') {
                    onApplied();
                }
            }
        }).finally(() => {
            if (!document.body.contains(card)) return;
            card.dataset.previewLoaded = '1';
            delete card.dataset.previewLoading;
        });
    });
}

function openExternalUrl(url) {
    const safeUrl = sanitizeExternalUrl(url);
    if (!safeUrl) return;

    try {
        if (typeof window.invokeNative === 'function') {
            window.invokeNative('openUrl', safeUrl);
            return;
        }
    } catch (e) {
    }

    try {
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
    } catch (e) {
    }
}
function buildEmptyReactionCatalog() {
    return {
        [REACTION_STYLE_ICON]: [],
        [REACTION_STYLE_FONTAWESOME]: [],
        [REACTION_STYLE_FONTAWESOME_REGULAR]: [],
        [REACTION_STYLE_EMOJI]: []
    };
}

function sanitizeReactionValue(value) {
    let raw = safeTrimString(typeof value === 'string' ? value : '');
    if (!raw) return '';

    raw = raw.replace(/[\x00-\x1F\x7F]/g, '');
    if (!raw || raw.length > REACTION_VALUE_MAX_LENGTH) return '';

    if (raw.startsWith('ph-') || raw.startsWith('PH-') || raw.startsWith('fa-') || raw.startsWith('FA-')) {
        raw = raw.toLowerCase();
    }
    if (raw === REACTION_HEART_TEXT) raw = REACTION_HEART_EMOJI;
    if (/\s/.test(raw)) return '';

    return raw;
}

function normalizeReactionList(values) {
    const out = [];
    const seen = new Set();
    if (!Array.isArray(values)) {
        return out;
    }

    values.forEach((value) => {
        const reactionValue = sanitizeReactionValue(value);
        if (reactionValue && !seen.has(reactionValue)) {
            seen.add(reactionValue);
            out.push(reactionValue);
        }
    });

    if (out.length > REACTION_CATALOG_MAX_ITEMS) {
        return out.slice(0, REACTION_CATALOG_MAX_ITEMS);
    }

    return out;
}

function normalizeReactionCatalog(rawCatalog) {
    const catalog = buildEmptyReactionCatalog();
    if (!rawCatalog || typeof rawCatalog !== 'object') {
        return catalog;
    }

    REACTION_STYLE_ORDER.forEach((style) => {
        catalog[style] = normalizeReactionList(rawCatalog[style]);
    });

    return catalog;
}

function getReactionCatalogForStyle(style, catalogSource) {
    const safeStyle = sanitizeReactionStyle(style, REACTION_STYLE_ICON);
    if (!catalogSource || typeof catalogSource !== 'object') {
        return [];
    }

    return normalizeReactionList(catalogSource[safeStyle]);
}

function normalizeMessageReactions(rawReactions, allowedEmojis) {
    if (!rawReactions || typeof rawReactions !== 'object') return {};

    const normalized = {};
    Object.entries(rawReactions).forEach(([emojiKey, payload]) => {
        const emoji = sanitizeReactionValue(emojiKey);
        if (!emoji) return;
        if (Array.isArray(allowedEmojis) && allowedEmojis.length > 0 && !allowedEmojis.includes(emoji)) return;

        const count = Math.max(0, Math.floor(Number(payload && payload.count ? payload.count : 0)));
        const reacted = payload && payload.reacted === true;
        if (count <= 0) return;

        normalized[emoji] = {
            count: count,
            reacted: reacted
        };
    });

    return normalized;
}

function sanitizeReactionStyle(value, fallback = REACTION_STYLE_ICON) {
    const raw = safeTrimString(typeof value === 'string' ? value : '').toLowerCase();
    if (
        raw === REACTION_STYLE_EMOJI
        || raw === REACTION_STYLE_ICON
        || raw === REACTION_STYLE_FONTAWESOME
        || raw === REACTION_STYLE_FONTAWESOME_REGULAR
    ) {
        return raw;
    }

    const safeFallback = safeTrimString(typeof fallback === 'string' ? fallback : '').toLowerCase();
    if (
        safeFallback === REACTION_STYLE_EMOJI
        || safeFallback === REACTION_STYLE_ICON
        || safeFallback === REACTION_STYLE_FONTAWESOME
        || safeFallback === REACTION_STYLE_FONTAWESOME_REGULAR
    ) {
        return safeFallback;
    }

    return REACTION_STYLE_ICON;
}

function getDefaultReactionValuesForStyle(style, catalogSource) {
    return getReactionCatalogForStyle(style, catalogSource);
}

function buildReactionConversionMapForStyle(targetStyle, catalogSource) {
    const targetValues = getDefaultReactionValuesForStyle(targetStyle, catalogSource);
    const sourceGroups = REACTION_STYLE_ORDER.map((style) => getReactionCatalogForStyle(style, catalogSource));
    const conversionMap = new Map();

    sourceGroups.forEach((sourceValues) => {
        const limit = Math.min(sourceValues.length, targetValues.length);
        for (let index = 0; index < limit; index += 1) {
            const fromValue = sanitizeReactionValue(sourceValues[index]);
            const toValue = sanitizeReactionValue(targetValues[index]);
            if (!fromValue || !toValue || fromValue === toValue) continue;
            conversionMap.set(fromValue, toValue);
        }
    });

    return conversionMap;
}

function convertMessageReactionsForStyle(rawReactions, targetStyle, catalogSource) {
    if (!rawReactions || typeof rawReactions !== 'object' || Array.isArray(rawReactions)) {
        return rawReactions;
    }

    const conversionMap = buildReactionConversionMapForStyle(targetStyle, catalogSource);
    const converted = {};
    Object.entries(rawReactions).forEach(([reactionKey, payload]) => {
        const sourceValue = sanitizeReactionValue(reactionKey);
        if (!sourceValue) return;

        const mappedValue = sanitizeReactionValue(conversionMap.get(sourceValue) || sourceValue);
        if (!mappedValue) return;

        const count = Math.max(0, Math.floor(Number(payload && payload.count ? payload.count : 0)));
        if (count <= 0) return;
        const reacted = payload && payload.reacted === true;

        if (!converted[mappedValue]) {
            converted[mappedValue] = {
                count: 0,
                reacted: false
            };
        }

        converted[mappedValue].count += count;
        if (reacted) {
            converted[mappedValue].reacted = true;
        }
    });

    return Object.keys(converted).length > 0 ? converted : null;
}

function convertCurrentReportsReactionsForStyle(targetStyle) {
    if (!Array.isArray(currentReports) || currentReports.length === 0) {
        return;
    }

    const normalizedState = normalizeExtendedState(extendedState);
    const catalog = normalizedState.reactionCatalog;

    currentReports.forEach((report) => {
        if (!report || typeof report !== 'object') return;

        const messages = decodeReportMessagesPayload(report.messages);
        let changed = false;

        messages.forEach((message, index) => {
            if (!message || typeof message !== 'object') return;
            if (message.reactions === undefined) return;

            const converted = convertMessageReactionsForStyle(message.reactions, targetStyle, catalog);
            message.reactions = converted;
            messages[index] = message;
            changed = true;
        });

        if (changed) {
            report.messages = messages;
        }
    });
}

function normalizeReactionValueList(values, style = REACTION_STYLE_ICON, catalogSource = null) {
    const out = [];
    const seen = new Set();
    const defaults = getDefaultReactionValuesForStyle(style, catalogSource);
    const allowed = new Set(defaults);
    if (Array.isArray(values)) {
        values.forEach((value) => {
            const reactionValue = sanitizeReactionValue(value);
            if (reactionValue && allowed.has(reactionValue) && !seen.has(reactionValue)) {
                seen.add(reactionValue);
                out.push(reactionValue);
            }
        });
    }

    if (out.length === 0) {
        return defaults;
    }

    return out;
}

function renderReactionGlyph(reactionValue, style) {
    const safeValue = sanitizeReactionValue(reactionValue);
    if (!safeValue) return '';

    const safeStyle = sanitizeReactionStyle(style, REACTION_STYLE_ICON);
    if (safeStyle === REACTION_STYLE_ICON) {
        if (!/^ph-[a-z0-9-]+$/.test(safeValue)) return '';
        return `<i class="ph ${safeValue} reaction-glyph"></i>`;
    }
    if (safeStyle === REACTION_STYLE_FONTAWESOME) {
        if (!/^fa-[a-z0-9-]+$/.test(safeValue)) return '';
        return `<i class="fa-solid ${safeValue} reaction-glyph"></i>`;
    }
    if (safeStyle === REACTION_STYLE_FONTAWESOME_REGULAR) {
        if (!/^fa-[a-z0-9-]+$/.test(safeValue)) return '';
        return `<i class="fa-regular ${safeValue} reaction-glyph"></i>`;
    }

    return `<span class="reaction-glyph">${escapeHtmlText(safeValue)}</span>`;
}

function canUseMessageReactions() {
    const state = normalizeExtendedState(extendedState);
    return state.available === true && state.reactionsAvailable === true;
}

function getReactionPickerKey(reportId, messageIndex) {
    return `${reportId}:${messageIndex}`;
}

function getStaffReactionPickerKey(messageId) {
    return `staff:${Number(messageId) || 0}`;
}


function closeReactionPicker() {
    openReactionPickerMessageKey = null;
    syncReactionPickerUI();
}

function decodeReportMessagesPayload(messagesPayload) {
    if (Array.isArray(messagesPayload)) {
        return messagesPayload;
    }

    if (typeof messagesPayload === 'string' && messagesPayload !== '') {
        try {
            const decoded = JSON.parse(messagesPayload);
            if (Array.isArray(decoded)) {
                return decoded;
            }
        } catch (e) { }
    }

    return [];
}

function normalizeReactionPayloadForUpdate(rawReactions, allowedEmojis) {
    if (rawReactions === undefined) {
        return { valid: false, reactions: {} };
    }

    if (rawReactions === null) {
        return { valid: true, reactions: {} };
    }

    if (Array.isArray(rawReactions)) {
        const fromArray = {};
        rawReactions.forEach((entry) => {
            if (!entry || typeof entry !== 'object') return;
            const emoji = sanitizeReactionValue(entry.emoji || entry.key || entry.id);
            if (!emoji) return;
            if (Array.isArray(allowedEmojis) && allowedEmojis.length > 0 && !allowedEmojis.includes(emoji)) return;

            const count = Math.max(0, Math.floor(Number(entry.count || 0)));
            const reacted = entry.reacted === true;
            if (count <= 0) return;

            fromArray[emoji] = { count, reacted };
        });

        return { valid: true, reactions: fromArray };
    }

    if (typeof rawReactions !== 'object') {
        return { valid: false, reactions: {} };
    }

    if (rawReactions.reactions && typeof rawReactions.reactions === 'object') {
        const nestedNormalized = normalizeMessageReactions(rawReactions.reactions, allowedEmojis);
        return { valid: true, reactions: nestedNormalized };
    }

    const directNormalized = normalizeMessageReactions(rawReactions, allowedEmojis);
    if (Object.keys(rawReactions).length === 0 || Object.keys(directNormalized).length > 0) {
        return { valid: true, reactions: directNormalized };
    }

    return { valid: false, reactions: {} };
}

function applyReactionUpdateToCurrentReports(reportId, messageIndex, rawReactions) {
    const safeReportId = Number(reportId) || 0;
    const safeMessageIndex = Number(messageIndex) || 0;
    if (safeReportId <= 0 || safeMessageIndex <= 0) return false;

    const report = currentReports.find((r) => Number(r.id) === safeReportId);
    if (!report) return false;

    const messages = decodeReportMessagesPayload(report.messages);
    const targetMessage = messages.find((message, index) => (
        Number(message?.reactionIndex) === safeMessageIndex
        || (!message?.reactionIndex && index + 1 === safeMessageIndex)
    ));
    if (!targetMessage || typeof targetMessage !== 'object') return false;

    const normalizedState = normalizeExtendedState(extendedState);
    const allowedEmojis = normalizedState.available === true && normalizedState.reactionsAvailable === true
        ? normalizeReactionValueList(
            normalizedState.reactionEmojis,
            normalizedState.reactionStyle,
            normalizedState.reactionCatalog
        )
        : [];
    const parsed = normalizeReactionPayloadForUpdate(rawReactions, allowedEmojis);
    if (!parsed.valid) return false;

    targetMessage.reactions = Object.keys(parsed.reactions).length > 0 ? parsed.reactions : null;
    messages[safeMessageIndex - 1] = targetMessage;
    report.messages = messages;
    return true;
}

function applyReactionUpdateToStaffMessage(messageId, rawReactions) {
    const safeMessageId = Number(messageId) || 0;
    if (safeMessageId <= 0) return false;

    const message = currentStaffChatMessages.find((item) => Number(item.id) === safeMessageId);
    if (!message) return false;

    const normalizedState = normalizeExtendedState(extendedState);
    const allowedEmojis = normalizedState.available === true && normalizedState.reactionsAvailable === true
        ? normalizeReactionValueList(
            normalizedState.reactionEmojis,
            normalizedState.reactionStyle,
            normalizedState.reactionCatalog
        )
        : [];
    const parsed = normalizeReactionPayloadForUpdate(rawReactions, allowedEmojis);
    if (!parsed.valid) return false;

    message.reactions = Object.keys(parsed.reactions).length > 0 ? parsed.reactions : null;
    return true;
}

function syncReactionPickerUI() {
    document.querySelectorAll('.message-line.reaction-open').forEach((el) => {
        el.classList.remove('reaction-open');
    });
    document.querySelectorAll('.rct-launch.active').forEach((el) => {
        el.classList.remove('active');
    });
    document.querySelectorAll('.reaction-picker.open').forEach((el) => {
        el.classList.remove('open');
    });

    if (!openReactionPickerMessageKey) return;

    const parts = String(openReactionPickerMessageKey).split(':');
    if (parts.length !== 2) return;

    let launcher = null;
    if (parts[0] === 'staff') {
        const messageId = Number(parts[1]) || 0;
        if (messageId <= 0) return;
        launcher = Array.from(document.querySelectorAll('.rct-launch[data-chat="staff"]'))
            .find((element) => Number(element.dataset.messageId) === messageId);
    } else {
        const reportId = Number(parts[0]) || 0;
        const messageIndex = Number(parts[1]) || 0;
        if (reportId <= 0 || messageIndex <= 0) return;
        launcher = document.querySelector(
            `.rct-launch[data-report-id="${reportId}"][data-message-index="${messageIndex}"]`
        );
    }
    if (!launcher) return;

    launcher.classList.add('active');
    const line = launcher.closest('.message-line');
    if (line) {
        line.classList.add('reaction-open');
    }

    const bubbleWrap = launcher.closest('.chat-bub-wrap');
    if (!bubbleWrap) return;

    const picker = bubbleWrap.querySelector('.reaction-picker');
    if (picker) {
        picker.classList.add('open');
    }
}

function updateReactionDomForMessage(reportId, messageIndex, rawReactions) {
    const safeReportId = Number(reportId) || 0;
    const safeMessageIndex = Number(messageIndex) || 0;
    if (safeReportId <= 0 || safeMessageIndex <= 0) return false;

    const launcher = document.querySelector(
        `.rct-launch[data-report-id="${safeReportId}"][data-message-index="${safeMessageIndex}"]`
    );
    if (!launcher) return false;

    const bubbleWrap = launcher.closest('.chat-bub-wrap');
    if (!bubbleWrap) return false;
    const bubbleContainer = launcher.closest('.bub-wrap');
    if (!bubbleContainer) return false;
    const reportChatContainer = bubbleContainer.closest('.rpt-chat');
    const shouldStickToBottom = !!(
        reportChatContainer
        && reportChatContainer.classList.contains('active')
        && conversationScroll.get(reportChatContainer.dataset.scrollKey)?.bottom
    );

    const existingList = bubbleContainer.querySelector('.reaction-list');
    if (existingList) {
        existingList.remove();
    }

    const normalizedState = normalizeExtendedState(extendedState);
    const reactionStyle = sanitizeReactionStyle(normalizedState.reactionStyle, REACTION_STYLE_ICON);
    const reactionEmojis = normalizedState.available === true && normalizedState.reactionsAvailable === true
        ? normalizeReactionValueList(
            normalizedState.reactionEmojis,
            reactionStyle,
            normalizedState.reactionCatalog
        )
        : [];
    const parsed = normalizeReactionPayloadForUpdate(rawReactions, reactionEmojis);
    if (!parsed.valid) return false;
    const normalizedMessageReactions = parsed.reactions;
    const sortedReactionEntries = Object.entries(normalizedMessageReactions).sort((a, b) => {
        const indexA = reactionEmojis.indexOf(a[0]);
        const indexB = reactionEmojis.indexOf(b[0]);
        const orderA = indexA === -1 ? 999 : indexA;
        const orderB = indexB === -1 ? 999 : indexB;
        return orderA - orderB;
    });

    if (sortedReactionEntries.length === 0) {
        return true;
    }

    const isMe = bubbleWrap.classList.contains('me');
    const reactionList = document.createElement('div');
    reactionList.className = `reaction-list ${isMe ? 'me' : 'them'}`;

    sortedReactionEntries.forEach(([emojiValue, reactionState]) => {
        const reactionPill = document.createElement('button');
        reactionPill.type = 'button';
        reactionPill.className = `reaction-pill ${reactionState.reacted === true ? 'active' : ''}`;
        reactionPill.dataset.action = 'pick-reaction';
        reactionPill.dataset.reportId = String(safeReportId);
        reactionPill.dataset.messageIndex = String(safeMessageIndex);
        reactionPill.dataset.emoji = emojiValue;
        reactionPill.innerHTML = `<span class="rct-pill-emoji">${renderReactionGlyph(emojiValue, reactionStyle)}</span><span class="rct-pill-count">${reactionState.count}</span>`;

        if (isReactionTogglePending(safeReportId, safeMessageIndex, emojiValue)) {
            reactionPill.classList.add('pending');
            reactionPill.disabled = true;
        }

        reactionList.appendChild(reactionPill);
    });

    bubbleContainer.appendChild(reactionList);

    if (shouldStickToBottom && reportChatContainer) {
        requestAnimationFrame(() => {
            positionChat(reportChatContainer);
        });
    }

    return true;
}

function isReactionTogglePending(reportId, messageIndex, emoji) {
    const key = `${reportId}:${messageIndex}:${emoji}`;
    return pendingReactionToggles.has(key);
}

function isStaffReactionTogglePending(messageId, emoji) {
    return pendingReactionToggles.has(`${getStaffReactionPickerKey(messageId)}:${emoji}`);
}

async function triggerReactionToggle(reportId, messageIndex, emoji) {
    const safeEmoji = sanitizeReactionValue(emoji);
    if (!safeEmoji) return;
    if (!canUseMessageReactions()) {
        showNotification(tr('reports.reaction_requires_extended', 'Message reactions require Next Report Extended.'), 'error');
        return;
    }

    const reportKey = Number(reportId) || 0;
    const msgKey = Number(messageIndex) || 0;
    if (reportKey <= 0 || msgKey <= 0) return;

    const pendingKey = `${reportKey}:${msgKey}:${safeEmoji}`;
    if (pendingReactionToggles.has(pendingKey)) return;
    pendingReactionToggles.add(pendingKey);

    try {
        await fetch(`https://${GetParentResourceName()}/toggleReaction`, {
            method: 'POST',
            body: JSON.stringify({
                reportId: reportKey,
                messageIndex: msgKey,
                emoji: safeEmoji
            })
        });
    } catch (e) {
        showNotification(tr('reports.reaction_error', 'Unable to react right now.'), 'error');
    } finally {
        pendingReactionToggles.delete(pendingKey);
    }
}

async function triggerStaffReactionToggle(messageId, emoji) {
    const safeEmoji = sanitizeReactionValue(emoji);
    const safeMessageId = Number(messageId) || 0;
    if (!safeEmoji || safeMessageId <= 0) return;
    if (!canUseMessageReactions()) {
        showNotification(tr('reports.reaction_requires_extended', 'Message reactions require Next Report Extended.'), 'error');
        return;
    }

    const pendingKey = `${getStaffReactionPickerKey(safeMessageId)}:${safeEmoji}`;
    if (pendingReactionToggles.has(pendingKey)) return;
    pendingReactionToggles.add(pendingKey);

    try {
        await fetch(`https://${GetParentResourceName()}/toggleReaction`, {
            method: 'POST',
            body: JSON.stringify({
                chat: 'staff',
                messageId: safeMessageId,
                emoji: safeEmoji
            })
        });
    } catch (e) {
        showNotification(tr('reports.reaction_error', 'Unable to react right now.'), 'error');
    } finally {
        pendingReactionToggles.delete(pendingKey);
    }
}

const chatMessages = document.getElementById('chat-messages');
const staffChatMessages = document.getElementById('staff-chat-messages');
const chatInputArea = document.getElementById('chat-input-area');
const adminActionsBar = document.getElementById('admin-actions-bar');
let conversationUseSequence = 0;
const MAX_RENDERED_CONVERSATION_CONTAINERS = 6;
const MAX_SAVED_CONVERSATIONS = 200;
const conversationScroll = new Map();
const STAFF_CHAT_SCROLL_KEY = 'staff';

function saveStaffChatScroll() {
    if (!staffChatMessages || staffChatMessages.dataset.positioning === '1' || !staffChatMessages.clientHeight) return;

    const state = conversationScroll.get(STAFF_CHAT_SCROLL_KEY);
    if (state && !state.bottom) state.top = staffChatMessages.scrollTop;
}

function positionStaffChat(container) {
    if (!isUIOpen || !container.isConnected || !container.clientHeight) return;

    const state = conversationScroll.get(STAFF_CHAT_SCROLL_KEY);
    if (!state) return;

    container.scrollTop = state.bottom ? container.scrollHeight : state.top;
    container.dataset.programScrollTop = String(container.scrollTop);
}

function saveChatScroll() {
    const container = chatMessages.querySelector('.rpt-chat.active');
    if (!container || container.dataset.positioning === '1' || !container.clientHeight) return;

    const state = conversationScroll.get(container.dataset.scrollKey);
    if (state && !state.bottom) state.top = container.scrollTop;
}

function positionChat(container) {
    if (!isUIOpen || !container.isConnected || !container.classList.contains('active') || !container.clientHeight) return;

    const state = conversationScroll.get(container.dataset.scrollKey);
    if (!state) return;

    container.scrollTop = state.bottom ? container.scrollHeight : state.top;
    container.dataset.programScrollTop = String(container.scrollTop);
}

const chatResizeObserver = new ResizeObserver(() => {
    const container = chatMessages.querySelector('.rpt-chat.active');
    if (container) positionChat(container);
});
chatResizeObserver.observe(chatMessages);

function trackChatScroll(container) {
    if (!container || container.dataset.scrollTracked === '1') {
        return;
    }

    container.dataset.scrollTracked = '1';
    let userScrolling = false;
    const startScroll = () => {
        if (!isUIOpen || container.dataset.positioning === '1') return;

        delete container.dataset.programScrollTop;
        userScrolling = true;
    };
    container.addEventListener('wheel', startScroll, { passive: true });
    container.addEventListener('touchstart', startScroll, { passive: true });
    container.addEventListener('touchmove', startScroll, { passive: true });
    container.addEventListener('pointerdown', startScroll);
    container.addEventListener('pointermove', (event) => {
        if (event.buttons === 1) startScroll();
    });
    container.addEventListener('keydown', (event) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) startScroll();
    });
    container.addEventListener('scroll', () => {
        if (!isUIOpen || container.style.display === 'none' || !container.clientHeight
            || container.dataset.positioning === '1' || !userScrolling) return;
        if (container.dataset.programScrollTop === String(container.scrollTop)) return;

        const state = conversationScroll.get(container.dataset.scrollKey);
        const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
        state.bottom = distanceFromBottom <= 2;
        state.top = container.scrollTop;
    });
    container.addEventListener('load', () => {
        positionChat(container);
    }, true);
}

function resetConversationScroll() {
    conversationScroll.clear();
    conversationScroll.set(STAFF_CHAT_SCROLL_KEY, { top: 0, bottom: true });
    chatMessages.querySelectorAll('.rpt-chat').forEach((container) => {
        conversationScroll.set(container.dataset.scrollKey, { top: 0, bottom: true });
        positionChat(container);
    });
}

function beginConversationSwitch() {
    if (!chatMessages) return;

    saveChatScroll();
    chatMessages.classList.add('is-switching');
    chatMessages.scrollTop = 0;

    chatMessages.querySelectorAll('.message-line.live-incoming, .message-line.live-outgoing').forEach((messageLine) => {
        messageLine.classList.remove('live-incoming', 'live-outgoing');
    });

    chatMessages.querySelectorAll('.rpt-chat').forEach((container) => {
        container.classList.remove('active');
        container.classList.remove('conversation-enter');
        container.style.display = 'none';
    });

}

function resetConversationSelection(reportId = null) {
    const reportKey = String(reportId ?? activeReportId ?? '');

    reportLoadRequestNonce += 1;
    pendingReportLoadRequestId = null;
    pendingReportLoadReportId = null;
    activeReportId = null;
    pendingLocalMessage = false;
    openReactionPickerMessageKey = null;

    if (reportKey !== '') {
        delete lastMessageCounts[reportKey];
        reportDetailsCache.delete(reportKey);
        failedMessageDrafts.delete(reportKey);

        if (String(lastUserReportId ?? '') === reportKey) {
            lastUserReportId = null;
        }
        if (String(lastAdminReportId ?? '') === reportKey) {
            lastAdminReportId = null;
        }
    }

    if (chatMessages) {
        chatMessages.classList.remove('is-switching');
        chatMessages.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-chats-teardrop empty-icon"></i>
                <p data-translate="common.select_ticket_to_view">${t('common.select_ticket_to_view')}</p>
            </div>
        `;
    }
    if (chatInputArea) {
        chatInputArea.style.display = viewStaffChat && viewStaffChat.classList.contains('active')
            ? 'flex'
            : 'none';
    }
    if (adminActionsBar) adminActionsBar.style.display = 'none';

    const statusBar = document.getElementById('chat-status-bar');
    if (statusBar) {
        statusBar.classList.remove('visible');
        statusBar.style.display = 'none';
        statusBar.innerHTML = '';
    }

    toggleAdminDrawer(null);
    renderTicketList();
    updateBadges();
    updateHUD();
}

function pruneInactiveConversationContainers(activeId) {
    if (!chatMessages) return;

    const activeKey = String(activeId ?? '');
    const inactiveContainers = Array.from(chatMessages.querySelectorAll('.rpt-chat'))
        .filter((container) => (
            container.id !== `chat-container-${activeKey}`
            && container.style.display === 'none'
        ));

    const maxInactiveContainers = Math.max(0, MAX_RENDERED_CONVERSATION_CONTAINERS - 1);
    if (inactiveContainers.length <= maxInactiveContainers) {
        return;
    }

    inactiveContainers.sort((left, right) => (
        Number(left.dataset.lastUsed || 0) - Number(right.dataset.lastUsed || 0)
    ));

    const pendingReportIds = new Set(
        [
            ...sendQueue.map((task) => String(task.reportId)),
            ...Array.from(pendingMessageSends.values()).map((task) => String(task.reportId))
        ]
    );
    let remainingToRemove = inactiveContainers.length - maxInactiveContainers;

    for (const container of inactiveContainers) {
        if (remainingToRemove <= 0) break;

        const reportId = container.id.slice('chat-container-'.length);
        if (!reportId || pendingReportIds.has(reportId)) {
            continue;
        }

        container.remove();
        delete lastMessageCounts[reportId];
        reportDetailsCache.delete(reportId);

        const report = currentReports.find((item) => String(item.id) === reportId);
        if (report && String(report.id) !== activeKey && reportHasLoadedMessages(report)) {
            delete report.messages;
        }

        remainingToRemove -= 1;
    }
}

function isPendingMessageMatch(pending, message, reportId) {
    if (!pending || !message || String(pending.reportId) !== String(reportId)) {
        return false;
    }

    if (
        typeof pending.sender === 'string'
        && pending.sender !== ''
        && typeof message.sender === 'string'
        && message.sender !== ''
        && pending.sender !== message.sender
    ) {
        return false;
    }

    if (
        typeof pending.type === 'string'
        && typeof message.type === 'string'
        && pending.type !== message.type
    ) {
        return false;
    }

    const messageTime = Number(message.time);
    const pendingTime = Number(pending.timestamp);
    if (Number.isFinite(messageTime) && Number.isFinite(pendingTime) && messageTime < pendingTime - 5) {
        return false;
    }

    const pendingContent = typeof pending.content === 'string' ? pending.content : '';
    const messageContent = typeof message.content === 'string' ? message.content : '';
    if (pendingContent !== '') {
        return messageContent === pendingContent;
    }

    if (!pending.attachment) {
        return false;
    }

    return (Array.isArray(message.attachments) && message.attachments.length > 0)
        || (message.voice && typeof message.voice === 'object')
        || /https?:\/\/[^\s]+\.(?:png|jpg|jpeg|gif|webp)/i.test(messageContent);
}

function renderChat(report, options = {}) {
    if (!report || !reportHasLoadedMessages(report)) {
        return;
    }

    const appendOnly = options.appendOnly === true;

    chatInputArea.style.display = (report.status === 'closed' && isUserMode) ? 'none' : 'flex';
    if (isUserMode) {
        const ci = document.getElementById('chat-input');
        const cs = document.getElementById('chat-send');
        if (ci) {
            ci.disabled = false;
            ci.placeholder = t('common.type_message_placeholder');
        }
        if (cs) {
            cs.disabled = false;
            cs.style.display = 'block';
        }
    }

    adminActionsBar.style.display = !isUserMode ? 'block' : 'none';
    if (!isUserMode) toggleAdminDrawer(null);

    const emptyState = chatMessages.querySelector('.empty-state');
    if (emptyState) emptyState.style.display = 'none';


    let messages = [];
    try { messages = (typeof report.messages === 'string') ? JSON.parse(report.messages) : report.messages; } catch (e) { }
    if (!Array.isArray(messages)) {
        messages = [];
    }

    const lastMsg = messages[messages.length - 1];
    if (lastMsg) {
        const lastIsMe = isUserMode
            ? lastMsg.sender === myIdentifier && (!lastMsg.type || lastMsg.type === 'user')
            : lastMsg.sender === myIdentifier && lastMsg.type === 'admin';

        updateChatStatusBar(lastMsg, lastIsMe);
    } else {
        updateChatStatusBar(null, false);
    }

    let currentContainer = document.getElementById(`chat-container-${report.id}`);
    const wasCurrentContainerVisible = !!(
        currentContainer
        && currentContainer.classList.contains('active')
        && currentContainer.style.display !== 'none'
    );
    const isNewContainer = !currentContainer;
    saveChatScroll();
    const scrollKey = `${isUserMode ? 'user' : 'admin'}:${report.id}`;
    const scrollState = conversationScroll.get(scrollKey) || { top: 0, bottom: true };
    conversationScroll.delete(scrollKey);
    conversationScroll.set(scrollKey, scrollState);
    if (conversationScroll.size > MAX_SAVED_CONVERSATIONS) {
        const renderedKeys = new Set(Array.from(
            chatMessages.querySelectorAll('.rpt-chat'),
            (container) => container.dataset.scrollKey
        ));
        for (const key of conversationScroll.keys()) {
            if (key !== scrollKey && !renderedKeys.has(key)) {
                conversationScroll.delete(key);
                break;
            }
        }
    }

    const allContainers = chatMessages.querySelectorAll('.rpt-chat');
    allContainers.forEach(c => {
        if (c.id !== `chat-container-${report.id}`) {
            c.classList.remove('active');
            c.style.display = 'none';
        }
    });

    if (isNewContainer) {
        currentContainer = document.createElement('div');
        currentContainer.id = `chat-container-${report.id}`;
        currentContainer.className = 'rpt-chat active';
        chatMessages.appendChild(currentContainer);
    } else {
        currentContainer.classList.add('active');
        currentContainer.style.display = 'flex';
    }
    currentContainer.dataset.scrollKey = scrollKey;
    trackChatScroll(currentContainer);
    currentContainer.dataset.positioning = '1';
    const renderId = Number(currentContainer.dataset.renderId || 0) + 1;
    currentContainer.dataset.renderId = String(renderId);
    if (!wasCurrentContainerVisible) currentContainer.classList.add('positioning');

    const prevCount = lastMessageCounts[report.id] || 0;
    const hasExistingRenderedMessages = !!currentContainer.querySelector(
        '.bub-wrap:not(.fail-msg-wrap)'
    );
    const canAppendOnly = appendOnly
        && !isNewContainer
        && (wasCurrentContainerVisible || options.allowHiddenAppend === true)
        && messages.length >= prevCount
        && (prevCount > 0 || !hasExistingRenderedMessages);
    const startIndex = canAppendOnly ? Math.min(prevCount, messages.length) : 0;

    if (!canAppendOnly) {
        currentContainer.innerHTML = '';
    }

    if (!canAppendOnly && report.messagePagination?.hasMore) {
        const loadOlderButton = document.createElement('button');
        loadOlderButton.type = 'button';
        loadOlderButton.className = 'action-btn report-load-older';
        loadOlderButton.textContent = tr('common.load_older_messages', 'Load older messages');
        loadOlderButton.onclick = () => window.requestOlderMessages?.(report.id);
        currentContainer.appendChild(loadOlderButton);
    }

    const normalizedState = normalizeExtendedState(extendedState);
    const reactionsEnabled = normalizedState.available === true && normalizedState.reactionsAvailable === true;
    const reactionStyle = sanitizeReactionStyle(normalizedState.reactionStyle, REACTION_STYLE_ICON);
    const reactionEmojis = reactionsEnabled
        ? normalizeReactionValueList(
            normalizedState.reactionEmojis,
            reactionStyle,
            normalizedState.reactionCatalog
        )
        : [];

    let firstMatchId = null;
    let lastDayKey = null;

    if (startIndex > 0) {
        lastDayKey = getMessageDayKey(messages[startIndex - 1]?.time);
    }

    for (let index = startIndex; index < messages.length; index++) {
        const msg = messages[index];
        const msgDayLabel = getDateLabel(msg.time);
        const msgDayKey = getMessageDayKey(msg.time);

        let shouldAddSeparator = false;
        if (msgDayLabel) {
            if (!lastDayKey || msgDayKey !== lastDayKey) {
                shouldAddSeparator = true;
            }
        }

        if (shouldAddSeparator) {
            const sep = document.createElement('div');
            sep.className = 'conv-separator';
            sep.innerText = msgDayLabel;
            currentContainer.appendChild(sep);
            lastDayKey = msgDayKey;
        }

        const div = document.createElement('div');
        const container = document.createElement('div');
        const messageLine = document.createElement('div');
        const bubbleWrap = document.createElement('div');
        const bubbleAnchor = document.createElement('div');
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.width = '100%';

        let shouldAnimate = false;
        if (!isNewContainer || messages.length < 5) shouldAnimate = true;

        let isMe = false;
        if (isUserMode) {
            if (msg.sender === myIdentifier && msg.type === 'user') isMe = true;
            if (!msg.type && msg.sender === myIdentifier) isMe = true;
        } else {
            if (msg.sender === myIdentifier && msg.type === 'admin') isMe = true;
        }

        container.className = isMe ? 'bub-wrap me' : 'bub-wrap them';
        messageLine.className = `message-line ${isMe ? 'me' : 'them'}`;
        messageLine.dataset.messageTime = String(msg.time ?? '');
        if (typeof msg.id === 'string' && msg.id !== '') {
            messageLine.dataset.messageId = msg.id;
        }
        const shouldAnimateIncoming = options.liveIncoming === true
            && appendOnly
            && index >= startIndex
            && !isMe;
        bubbleWrap.className = `chat-bub-wrap ${isMe ? 'me' : 'them'}`;
        bubbleAnchor.className = `chat-bub-anchor ${isMe ? 'me' : 'them'}`;

        div.className = `chat-bubble ${isMe ? 'me' : 'them'} ${shouldAnimate ? 'pop-in' : ''}`;

        let content = typeof msg.content === 'string' ? msg.content : '';

        try {
            if (content.startsWith('{') && content.endsWith('}')) {
                const data = JSON.parse(content);
                if (data.key) {
                    let key = data.key;
                    if (!key.includes('.')) {
                        key = 'reports.' + key;
                    }
                    content = t(key, ...(data.args || []));
                }
            }
        } catch (e) {
        }

        content = buildChatMessageHtml(content, {
            attachments: msg.attachments,
            voice: msg.voice
                ? { ...msg.voice, reportId: report.id }
                : msg.voice,
            useUploadedImageCache: true
        });

        if (currentSearchQuery && currentSearchQuery.trim() !== '') {
            const q = currentSearchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const highlightRegex = new RegExp(`(<[^>]+>)|(${q})`, 'gi');

            let matchFoundInThisMessage = false;
            content = content.replace(highlightRegex, function (match, tag, queryVal) {
                if (tag) return tag;
                if (queryVal) {
                    matchFoundInThisMessage = true;
                    return `<span class="highlight">${queryVal}</span>`;
                }
                return match;
            });

            if (matchFoundInThisMessage && !firstMatchId) {
                firstMatchId = `msg-match-${index}`;
                div.id = firstMatchId;
            }
        }

        let senderName = t('common.support');
        if (msg.type === 'user') senderName = report.author_name;
        const safeSenderName = escapeHtmlText(senderName);
        const safeMeLabel = escapeHtmlText(t('common.me'));

        const timeStr = formatTime(msg.time);

        const hasContent = content && content.trim().length > 0;
        const hasImage = content && /<img/i.test(content);
        const hasAnyPreview = content && /chat-link-prev/i.test(content);
        const hasRichPreview = content && /chat-link-prev youtube/i.test(content);

        if (!hasContent && !hasImage) {
            continue;
        }

        const messageIndex = Number(msg.reactionIndex) || index + 1;
        const reactionPickerKey = getReactionPickerKey(report.id, messageIndex);
        const isReactionPickerOpen = openReactionPickerMessageKey === reactionPickerKey;
        if (isReactionPickerOpen) {
            messageLine.classList.add('reaction-open');
        }
        const normalizedMessageReactions = normalizeMessageReactions(msg.reactions, reactionEmojis);
        const sortedReactionEntries = Object.entries(normalizedMessageReactions).sort((a, b) => {
            const indexA = reactionEmojis.indexOf(a[0]);
            const indexB = reactionEmojis.indexOf(b[0]);
            const orderA = indexA === -1 ? 999 : indexA;
            const orderB = indexB === -1 ? 999 : indexB;
            return orderA - orderB;
        });

        let launchBtn = null;
        if (reactionsEnabled) {
            launchBtn = document.createElement('button');
            launchBtn.type = 'button';
            launchBtn.className = 'rct-launch';
            launchBtn.dataset.action = 'toggle-reaction-picker';
            launchBtn.dataset.reportId = String(report.id);
            launchBtn.dataset.messageIndex = String(messageIndex);
            launchBtn.title = tr('reports.reaction_add', 'Add a reaction');
            launchBtn.innerHTML = '<i class="ph ph-smiley"></i>';
            if (isReactionPickerOpen) {
                launchBtn.classList.add('active');
            }
            bubbleAnchor.appendChild(launchBtn);

            const picker = document.createElement('div');
            picker.className = `reaction-picker${isReactionPickerOpen ? ' open' : ''}`;

            reactionEmojis.forEach((emojiValue) => {
                const emojiBtn = document.createElement('button');
                emojiBtn.type = 'button';
                emojiBtn.className = 'react-emoji-btn';
                emojiBtn.dataset.action = 'pick-reaction';
                emojiBtn.dataset.reportId = String(report.id);
                emojiBtn.dataset.messageIndex = String(messageIndex);
                emojiBtn.dataset.emoji = emojiValue;
                emojiBtn.innerHTML = renderReactionGlyph(emojiValue, reactionStyle);
                if (isReactionTogglePending(report.id, messageIndex, emojiValue)) {
                    emojiBtn.classList.add('pending');
                    emojiBtn.disabled = true;
                }
                picker.appendChild(emojiBtn);
            });

            bubbleAnchor.appendChild(picker);
        }

        div.innerHTML = `<div class="msg-author">
                <span>${isMe ? safeMeLabel : safeSenderName}</span>
                <span class="msg-time">${timeStr}</span>
            </div>${content}`;

        if (hasAnyPreview) {
            bubbleWrap.classList.add('has-link-prev');
            bubbleAnchor.classList.add('has-link-prev');
            div.classList.add('has-link-prev');
        }

        if (hasRichPreview) {
            bubbleWrap.classList.add('has-rich-prev');
            bubbleAnchor.classList.add('has-rich-prev');
            div.classList.add('has-rich-prev');
        }

        bubbleAnchor.appendChild(div);
        bubbleWrap.appendChild(bubbleAnchor);
        messageLine.appendChild(bubbleWrap);
        container.appendChild(messageLine);

        if (reactionsEnabled && sortedReactionEntries.length > 0) {
            const reactionList = document.createElement('div');
            reactionList.className = `reaction-list ${isMe ? 'me' : 'them'}`;

            sortedReactionEntries.forEach(([emojiValue, reactionState]) => {
                const reactionPill = document.createElement('button');
                reactionPill.type = 'button';
                reactionPill.className = `reaction-pill ${reactionState.reacted === true ? 'active' : ''}`;
                reactionPill.dataset.action = 'pick-reaction';
                reactionPill.dataset.reportId = String(report.id);
                reactionPill.dataset.messageIndex = String(messageIndex);
                reactionPill.dataset.emoji = emojiValue;
                reactionPill.innerHTML = `<span class="rct-pill-emoji">${renderReactionGlyph(emojiValue, reactionStyle)}</span><span class="rct-pill-count">${reactionState.count}</span>`;

                if (isReactionTogglePending(report.id, messageIndex, emojiValue)) {
                    reactionPill.classList.add('pending');
                    reactionPill.disabled = true;
                }

                reactionList.appendChild(reactionPill);
            });

            container.appendChild(reactionList);
        }

        currentContainer.appendChild(container);

        if (shouldAnimateIncoming) {
            requestAnimationFrame(() => {
                if (!messageLine.isConnected) return;

                messageLine.classList.add('live-incoming');

                setTimeout(() => {
                    if (messageLine.isConnected) {
                        messageLine.classList.remove('live-incoming');
                    }
                }, 1000);
            });
        }
    }

    renderFailedMessageBubbles(report, currentContainer);
    window.NextReportVoice?.bindPlayers(currentContainer);

    hydrateLinkPreviews(currentContainer, () => positionChat(currentContainer));

    positionChat(currentContainer);
    const revealChat = () => {
        if (!currentContainer.isConnected
            || String(activeReportId) !== String(report.id) || !isUIOpen
            || currentContainer.dataset.renderId !== String(renderId)) return;

        positionChat(currentContainer);
        currentContainer.dataset.positioning = '0';
        currentContainer.classList.remove('positioning');
        chatMessages.classList.remove('is-switching');

        if (!wasCurrentContainerVisible) {
            currentContainer.classList.add('conversation-enter');
        }

        if (firstMatchId) {
            const match = currentContainer.querySelector(`#${firstMatchId}`);
            if (match) {
                match.scrollIntoView({ behavior: 'instant', block: 'center' });
                const state = conversationScroll.get(currentContainer.dataset.scrollKey);
                state.top = currentContainer.scrollTop;
                state.bottom = currentContainer.scrollHeight - currentContainer.scrollTop - currentContainer.clientHeight <= 2;
            }
        }
    };
    requestAnimationFrame(() => {
        if (wasCurrentContainerVisible) {
            revealChat();
        } else {
            positionChat(currentContainer);
            requestAnimationFrame(revealChat);
        }
    });

    updateConversationStatusButtons(report);
    window.NextReportVoice?.updateButton();

    lastMessageCounts[report.id] = messages.length;
    currentContainer.dataset.lastUsed = String(++conversationUseSequence);
    pruneInactiveConversationContainers(report.id);
}

const sendQueue = [];
let isProcessingQueue = false;
let messageSendNonce = 0;
const pendingMessageSends = new Map();
const MESSAGE_SEND_ACK_TIMEOUT_MS = 15000;
const MESSAGE_SEND_QUEUE_GAP_MS = 400;


function getSendErrorMessage(errorCode) {
    const messages = {
        ticket_closed: tr('report.ticket_closed', 'This ticket is closed.'),
        not_claimed: tr('report.not_claimed', 'Claim the ticket to reply.'),
        not_allowed: tr('report.not_allowed', 'You are not allowed to reply to this ticket.'),
        cooldown: tr('report.cooldown', 'Please wait a moment before sending another message.'),
        database_error: tr('report.database_error', 'The message could not be saved.'),
        voice_unavailable: tr('report.voice_unavailable', 'Voice messages are unavailable.'),
        invalid_voice: tr('report.invalid_voice', 'Invalid or oversized voice message.'),
        timeout: tr('report.timeout', 'The server did not confirm the message.'),
        send_failed: tr('report.error_send_failed', 'Unable to send the message.')
    };

    return messages[errorCode] || messages.send_failed;
}

function clearPendingMessageSend(requestId, task = null) {
    const pending = pendingMessageSends.get(requestId);
    if (!pending || (task && pending !== task)) {
        return;
    }

    if (pending.ackTimeout) {
        clearTimeout(pending.ackTimeout);
        pending.ackTimeout = null;
    }
    pendingMessageSends.delete(requestId);
}

const failedMessageDrafts = new Map();
const MAX_FAILED_MESSAGE_DRAFTS_TOTAL = 40;
const MAX_FAILED_MESSAGE_DRAFT_BASE64_BYTES = 8 * 1024 * 1024;
let failedMessageDraftSequence = 0;

function getFailedMessageDraftBase64Bytes(draft) {
    const dataBase64 = draft?.attachment?.dataBase64;
    return typeof dataBase64 === 'string' ? dataBase64.length : 0;
}

function pruneFailedMessageDrafts() {
    const entries = [];
    let totalBytes = 0;

    failedMessageDrafts.forEach((drafts, reportKey) => {
        if (!Array.isArray(drafts)) return;

        drafts.forEach((draft) => {
            if (!draft || typeof draft !== 'object') return;

            const bytes = getFailedMessageDraftBase64Bytes(draft);
            totalBytes += bytes;
            entries.push({
                reportKey,
                draft,
                bytes,
                createdAt: Number(draft.createdAt) || 0,
                sequence: Number(draft.sequence) || 0
            });
        });
    });

    entries.sort((left, right) => (
        left.createdAt - right.createdAt || left.sequence - right.sequence
    ));

    while (
        entries.length > MAX_FAILED_MESSAGE_DRAFTS_TOTAL
        || totalBytes > MAX_FAILED_MESSAGE_DRAFT_BASE64_BYTES
    ) {
        const oldest = entries.shift();
        if (!oldest) break;

        const drafts = failedMessageDrafts.get(oldest.reportKey);
        if (!Array.isArray(drafts)) continue;

        const draftIndex = drafts.indexOf(oldest.draft);
        if (draftIndex === -1) continue;

        drafts.splice(draftIndex, 1);
        totalBytes = Math.max(0, totalBytes - oldest.bytes);
        if (drafts.length === 0) {
            failedMessageDrafts.delete(oldest.reportKey);
        }
    }
}

function clearFailedMessageDrafts() {
    failedMessageDrafts.clear();
}

function getFailedMessageLabel() {
    return tr('report.message_not_sent', 'Not sent');
}

function renderFailedMessageBubble(draft, currentContainer) {
    if (!draft || !currentContainer || !draft.requestId) return;

    const requestKey = String(draft.requestId);
    const alreadyRendered = Array.from(currentContainer.querySelectorAll('.fail-msg-line'))
        .some((line) => line.dataset.failedRequestId === requestKey);
    if (alreadyRendered) return;

    const container = document.createElement('div');
    const messageLine = document.createElement('div');
    const bubbleWrap = document.createElement('div');
    const bubbleAnchor = document.createElement('div');
    const bubble = document.createElement('div');

    container.className = 'bub-wrap me fail-msg-wrap';
    messageLine.className = 'message-line me fail-msg-line';
    messageLine.dataset.failedRequestId = requestKey;
    bubbleWrap.className = 'chat-bub-wrap me';
    bubbleAnchor.className = 'chat-bub-anchor me';
    bubble.className = 'chat-bubble me fail-msg-bub';

    const content = buildChatMessageHtml(draft.content || '', {
        preferredImageData: draft.attachment?.dataBase64 || '',
        voice: draft.attachment?.source === 'voice' ? draft.attachment : null,
        useUploadedImageCache: true
    });
    const time = formatTime(draft.timestamp || Math.floor(Date.now() / 1000));
    const status = escapeHtmlText(getFailedMessageLabel());

    bubble.innerHTML = `<div class="fail-msg-head">
            <span>${escapeHtmlText(t('common.me'))}</span>
            <span class="msg-time">${escapeHtmlText(time)}</span>
        </div>${content || ''}<div class="fail-msg-stat"><i class="ph ph-warning-circle"></i><span>${status}</span></div>`;

    bubbleAnchor.appendChild(bubble);
    bubbleWrap.appendChild(bubbleAnchor);
    messageLine.appendChild(bubbleWrap);
    container.appendChild(messageLine);
    currentContainer.appendChild(container);
}

function renderFailedMessageBubbles(report, currentContainer) {
    if (!report || !currentContainer) return;

    pruneFailedMessageDrafts();
    const drafts = failedMessageDrafts.get(String(report.id)) || [];
    drafts.forEach((draft) => renderFailedMessageBubble(draft, currentContainer));
}

function recordFailedMessage(task, errorCode = 'send_failed') {
    if (!task || !task.requestId) return;

    const reportKey = String(task.reportId);
    const drafts = failedMessageDrafts.get(reportKey) || [];
    if (!drafts.some((draft) => String(draft.requestId) === String(task.requestId))) {
        const pending = task.pendingMessage || {};
        drafts.push({
            reportId: task.reportId,
            requestId: task.requestId,
            content: task.content || pending.content || '',
            attachment: task.attachment || pending.attachment || null,
            timestamp: pending.timestamp || Math.floor(Date.now() / 1000),
            createdAt: Date.now(),
            sequence: ++failedMessageDraftSequence,
            errorCode
        });
        if (drafts.length > 20) {
            drafts.splice(0, drafts.length - 20);
        }
        failedMessageDrafts.set(reportKey, drafts);
        pruneFailedMessageDrafts();
    }

    const report = currentReports.find((item) => String(item.id) === reportKey);
    if (report && String(activeReportId ?? '') === reportKey && reportHasLoadedMessages(report)) {
        renderChat(report, { appendOnly: true });
    }
}

function handleFailedMessageSend(task, errorCode = 'send_failed', restoreInput = true) {
    recordFailedMessage(task, errorCode);
    if (restoreInput) {
        restoreFailedChatSend(task);
    }
}

function clearFailedMessageDraftForMessage(reportId, message) {
    if (!message || typeof message !== 'object') return;

    const reportKey = String(reportId);
    const drafts = failedMessageDrafts.get(reportKey);
    if (!drafts || drafts.length === 0) return;

    const remaining = drafts.filter((draft) => !isPendingMessageMatch(draft, message, reportId));
    if (remaining.length > 0) {
        failedMessageDrafts.set(reportKey, remaining);
    } else {
        failedMessageDrafts.delete(reportKey);
    }
}

function applyAcknowledgedMessage(task, result) {
    if (!task || !result || !result.message || typeof result.message !== 'object') {
        return;
    }

    const report = currentReports.find((item) => String(item.id) === String(task.reportId));
    if (!report || !reportHasLoadedMessages(report)) {
        return;
    }

    clearFailedMessageDraftForMessage(task.reportId, result.message);
    appendIncomingMessageToReport(report, result.message);

    pendingLocalMessage = true;
    cacheReportDetails(report, { allowUpdatedAtChange: true });

    if (String(activeReportId ?? '') === String(task.reportId ?? '')) {
        markLoadedReportAsRead(report);
        updateBadges();
        renderTicketList();
        renderChat(report, { appendOnly: true });
    } else {
        updateBadges();
        renderTicketList();
    }

}

function findPendingMessageTask(reportId, messagePayload) {
    if (!messagePayload || typeof messagePayload !== 'object') {
        return null;
    }

    if (typeof messagePayload.requestId === 'string' && messagePayload.requestId !== '') {
        const directTask = pendingMessageSends.get(messagePayload.requestId);
        if (directTask && String(directTask.reportId) === String(reportId)) {
            return directTask;
        }
    }

    const messageTime = Number(messagePayload.time);
    const candidateTasks = Array.from(new Set([
        ...pendingMessageSends.values(),
        ...sendQueue
    ]));

    return candidateTasks.find((task) => {
        if (String(task.reportId) !== String(reportId)) return false;

        if (isPendingMessageMatch(task.pendingMessage, messagePayload, reportId)) {
            return true;
        }

        return false;
    }) || null;
}

function playOutgoingMessageEffect(task, messagePayload) {
    if (!task || task.outgoingEffectPlayed === true || !messagePayload) {
        return;
    }

    const reportContainer = document.getElementById(`chat-container-${task.reportId}`);
    if (!reportContainer) {
        return;
    }

    const messageLines = Array.from(reportContainer.querySelectorAll('.message-line'));
    const expectedId = typeof messagePayload.id === 'string' ? messagePayload.id : '';
    const expectedTime = String(messagePayload.time ?? '');
    const targetLine = (
        expectedId
            ? messageLines.slice().reverse().find((line) => (
                line.dataset.messageId === expectedId && line.classList.contains('me')
            ))
            : null
    ) || messageLines.slice().reverse().find((line) => (
        line.dataset.messageTime === expectedTime && line.classList.contains('me')
    ));

    if (!targetLine) {
        return;
    }

    task.outgoingEffectPlayed = true;
    targetLine.classList.remove('live-incoming', 'live-outgoing');

    requestAnimationFrame(() => {
        if (!targetLine.isConnected) return;

        targetLine.classList.add('live-outgoing');
        setTimeout(() => {
            if (targetLine.isConnected) {
                targetLine.classList.remove('live-outgoing');
            }
        }, 1000);
    });
}

function waitForMessageSendResult(task) {
    return new Promise((resolve) => {
        if (!task || !task.requestId) {
            resolve({ success: false, error: 'send_failed' });
            return;
        }

        task.resolveAck = resolve;
        task.ackTimeout = setTimeout(() => {
            if (pendingMessageSends.get(task.requestId) === task) {
                pendingMessageSends.delete(task.requestId);
            }
            task.resolveAck = null;
            resolve({ success: false, error: 'timeout' });
        }, MESSAGE_SEND_ACK_TIMEOUT_MS);

        if (task.earlyResult) {
            const earlyResult = task.earlyResult;
            task.earlyResult = null;
            clearPendingMessageSend(task.requestId, task);
            task.resolveAck = null;
            resolve(earlyResult);
        }
    });
}

function handleMessageSendResult(data) {
    if (!data || typeof data.requestId !== 'string') {
        return;
    }

    const task = pendingMessageSends.get(data.requestId);
    if (!task) {
        return;
    }

    const result = {
        success: data.success === true,
        error: typeof data.error === 'string' ? data.error : 'send_failed',
        message: data.message && typeof data.message === 'object' ? data.message : null
    };

    if (task.ackTimeout) {
        clearTimeout(task.ackTimeout);
        task.ackTimeout = null;
    }
    pendingMessageSends.delete(data.requestId);

    if (typeof task.resolveAck === 'function') {
        const resolve = task.resolveAck;
        task.resolveAck = null;
        resolve(result);
    } else {
        task.earlyResult = result;
    }
}

function restoreFailedChatSend(task) {
    if (!task || Number(activeReportId) !== Number(task.reportId)) {
        return;
    }

    const input = document.getElementById('chat-input');
    if (input && !input.value && task.content) {
        input.value = task.content;
        input.dispatchEvent(new Event('input'));
    }

    if (!chatAttachment && task.attachment) {
        chatAttachment = task.attachment;
        updateChatAttachmentPreview();
    }
}

async function processSendQueue() {
    if (isProcessingQueue) return;
    isProcessingQueue = true;

    try {
        while (sendQueue.length > 0) {
            const currentTask = sendQueue[0];
            const { reportId, content, attachment, type, requestId } = currentTask;
            const report = currentReports.find((item) => String(item.id) === String(reportId));

            if (!canReply(report)) {
                clearPendingMessageSend(requestId, currentTask);
                handleFailedMessageSend(currentTask, 'not_claimed', true);
                sendQueue.shift();
                continue;
            }

            let attachmentId = null;
            let attachmentName = null;
            let attachmentType = null;
            let gifUrl = null;
            let gifType = null;
            let voice = null;
            let success = true;
            let uploadFailed = false;
            let uploadErrorCode = '';
            let uploadTimedOut = false;

            voice = window.NextReportVoice?.serializeAttachment?.(attachment) || null;
            if (voice) {
                attachmentName = null;
                attachmentType = null;
            } else if (attachment && attachment.source === 'gif') {
                gifUrl = attachment.url;
                gifType = attachment.type === 'sticker' ? 'sticker' : 'gif';
                attachmentId = gifUrl;
                attachmentName = attachment.name;
                attachmentType = gifType === 'sticker' ? 'image/webp' : 'image/gif';
            } else if (attachment) {
                attachmentName = attachment.name;
                attachmentType = attachment.type;
                debugLog('queued attachment upload started', {
                    reportId,
                    requestId,
                    source: attachment.source,
                    filename: attachmentName,
                    base64Length: typeof attachment.dataBase64 === 'string' ? attachment.dataBase64.length : 0,
                    estimatedBinaryBytes: estimateDataUrlBytes(attachment.dataBase64)
                });
                if (!isCaptureAttachment(attachment)) {
                    uploadFailed = true;
                    uploadErrorCode = 'capture_only';
                } else {
                    try {
                        const uploadResult = await uploadToDiscord(attachment.dataBase64, (percent) => {
                        }, attachment.name || 'image.jpg', { kind: 'report', reportId });
                        attachmentId = uploadResult && typeof uploadResult.url === 'string' ? uploadResult.url : null;
                        uploadErrorCode = uploadResult && typeof uploadResult.error === 'string' ? uploadResult.error : '';
                        uploadTimedOut = !!(uploadResult && uploadResult.timeout === true);
                        debugLog('queued attachment upload result', {
                            reportId,
                            requestId,
                            hasUrl: Boolean(attachmentId),
                            error: uploadErrorCode || null,
                            timedOut: uploadTimedOut
                        });
                    } catch (e) {
                        uploadFailed = true;
                    }
                }

                if (!attachmentId) {
                    uploadFailed = true;
                }
            }

            if (uploadFailed) {
                showNotification(getUploadErrorMessage(uploadErrorCode, uploadTimedOut), 'error');
                success = false;
            }

            if (success) {
                const acknowledgement = waitForMessageSendResult(currentTask);
                $.post(`https://${GetParentResourceName()}/sendMessage`, JSON.stringify({
                    reportId: reportId,
                    content: content,
                    attachmentUrl: attachmentId,
                    attachmentName: attachmentId ? attachmentName : null,
                    attachmentType: attachmentId && attachment ? attachmentType : null,
                    gifUrl,
                    gifType,
                    gifTitle: attachment && attachment.source === 'gif' ? attachment.title : null,
                    voice,
                    type: type,
                    requestId: requestId
                }));

                const sendResult = await acknowledgement;
                if (sendResult.success === true) {
                    applyAcknowledgedMessage(currentTask, sendResult);
                    playOutgoingMessageEffect(currentTask, sendResult.message);
                } else {
                    handleFailedMessageSend(currentTask, sendResult.error, true);
                    showNotification(getSendErrorMessage(sendResult.error), 'error');
                }

                await new Promise(r => setTimeout(r, MESSAGE_SEND_QUEUE_GAP_MS));
            } else {
                clearPendingMessageSend(requestId, currentTask);
                handleFailedMessageSend(currentTask, uploadErrorCode || 'send_failed', true);
            }

            sendQueue.shift();
        }
    } catch (err) {
        console.error('Send queue processing failed:', err);
        const failedTask = sendQueue.shift();
        if (failedTask) {
            clearPendingMessageSend(failedTask.requestId, failedTask);
            handleFailedMessageSend(failedTask, 'send_failed', true);
        }
        showNotification(t('report.error_send_failed') || 'Erreur lors de l\'envoi', 'error');
    } finally {
        isProcessingQueue = false;
    }
}

document.getElementById('chat-send').onclick = async () => {
    if (viewStaffChat && viewStaffChat.classList.contains('active')) {
        sendStaffChatMessage();
        return;
    }

    if (!canReply()) {
        showNotification(getSendErrorMessage('not_claimed'), 'error');
        return;
    }

    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send');
    const val = input.value.trim();

    if (!chatAttachment && (!val || val === '')) return;

    const attachmentToSend = chatAttachment;
    const contentToSend = val;
    const reportId = activeReportId;
    const senderType = isUserMode ? 'user' : 'admin';
    const requestId = `message_${++messageSendNonce}_${reportId}`;

    const pendingMessage = {
        reportId: reportId,
        content: contentToSend,
        attachment: attachmentToSend,
        timestamp: Math.floor(Date.now() / 1000),
        sender: myIdentifier,
        type: senderType,
        requestId: requestId
    };
    pendingLocalMessage = true;

    input.value = '';
    input.style.height = 'auto';
    chatAttachment = null;
    updateChatAttachmentPreview();
    sendBtn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i>';

    const task = {
        reportId: reportId,
        content: contentToSend,
        attachment: attachmentToSend,
        pendingMessage: pendingMessage,
        type: senderType,
        requestId: requestId
    };
    pendingMessageSends.set(requestId, task);
    sendQueue.push(task);

    processSendQueue();

    if (input) input.focus();
};

const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
if (chatInput) {
    const autoResize = function () {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        if (this.value === '') {
            this.style.height = 'auto';
        }
    };

    chatInput.addEventListener('input', autoResize);
    chatInput.addEventListener('focus', autoResize);

    chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (chatSend) chatSend.click();
        }
    });
}

document.addEventListener('click', function (event) {
    const chatLink = event.target && event.target.closest
        ? event.target.closest('a.chat-link')
        : null;
    if (chatLink) {
        event.preventDefault();
        event.stopPropagation();
        openExternalUrl(chatLink.getAttribute('href') || '');
        return;
    }

    const actionTarget = event.target && event.target.closest
        ? event.target.closest('[data-action]')
        : null;
    if (actionTarget) {
        const action = actionTarget.dataset.action;
        const chatType = actionTarget.dataset.chat || 'report';
        const reportId = Number(actionTarget.dataset.reportId || 0);
        const messageIndex = Number(actionTarget.dataset.messageIndex || 0);
        const staffMessageId = Number(actionTarget.dataset.messageId || 0);

        if (action === 'toggle-reaction-picker') {
            event.preventDefault();
            event.stopPropagation();
            if (!canUseMessageReactions()) return;

            if (chatType === 'staff') {
                if (staffMessageId <= 0) return;
                const pickerKey = getStaffReactionPickerKey(staffMessageId);
                openReactionPickerMessageKey = openReactionPickerMessageKey === pickerKey ? null : pickerKey;
                syncReactionPickerUI();
                return;
            }

            if (reportId <= 0 || messageIndex <= 0) return;

            const pickerKey = getReactionPickerKey(reportId, messageIndex);
            openReactionPickerMessageKey = openReactionPickerMessageKey === pickerKey ? null : pickerKey;
            syncReactionPickerUI();
            return;
        }

        if (action === 'pick-reaction') {
            event.preventDefault();
            event.stopPropagation();
            if (!canUseMessageReactions()) return;

            if (chatType === 'staff') {
                if (staffMessageId <= 0) return;
                const emoji = sanitizeReactionValue(actionTarget.dataset.emoji);
                if (!emoji) return;
                closeReactionPicker();
                triggerStaffReactionToggle(staffMessageId, emoji);
                return;
            }

            if (reportId <= 0 || messageIndex <= 0) return;

            const emoji = sanitizeReactionValue(actionTarget.dataset.emoji);
            if (!emoji) return;

            closeReactionPicker();
            triggerReactionToggle(reportId, messageIndex, emoji);
            return;
        }
    }

    if (!openReactionPickerMessageKey) return;
    const clickedInsidePicker = event.target && event.target.closest ? event.target.closest('.reaction-picker') : null;
    const clickedLauncher = event.target && event.target.closest ? event.target.closest('.rct-launch') : null;
    if (clickedInsidePicker || clickedLauncher) return;

    closeReactionPicker();
});

const viewer = document.getElementById('image-viewer');
const fullImage = document.getElementById('full-image');
const viewerClose = document.getElementById('viewer-close');
let currentZoom = 1;
let isDragging = false;
let startX, startY, translateX = 0, translateY = 0;

function openViewer(src) {
    fullImage.src = src;
    fullImage.style.opacity = '1';
    fullImage.style.transform = 'translate(0px, 0px) scale(1)';

    currentZoom = 1;
    translateX = 0;
    translateY = 0;

    fullImage.style.transition = 'transform 0.1s ease-out';

    requestAnimationFrame(() => {
        viewer.classList.add('visible');
    });
}

function closeViewer() {
    viewer.classList.remove('visible');

    setTimeout(() => {
        fullImage.src = '';
        fullImage.style.transform = '';
    }, 400);
}

function updateImageTransform() {
    fullImage.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentZoom})`;
}

document.addEventListener('click', function (e) {
    if (e.target && e.target.classList.contains('chat-image')) {
        openViewer(e.target.src);
    }
});

viewerClose.addEventListener('click', closeViewer);
viewer.addEventListener('click', (e) => {
    if (e.target === viewer || e.target.classList.contains('viewer-content')) {
        closeViewer();
    }
});

viewer.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
        currentZoom += 0.1;
    } else {
        currentZoom -= 0.1;
    }

    if (currentZoom <= 1) {
        currentZoom = 1;
        translateX = 0;
        translateY = 0;
        fullImage.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
    } else {
        fullImage.style.transition = 'transform 0.1s ease-out';
    }

    if (currentZoom > 5) currentZoom = 5;

    updateImageTransform();
});

fullImage.addEventListener('mousedown', (e) => {
    if (currentZoom > 1) {
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        fullImage.style.cursor = 'grabbing';
    }
});

window.addEventListener('mouseup', () => {
    isDragging = false;
    fullImage.style.cursor = (currentZoom > 1) ? 'grab' : 'grab';
    fullImage.style.transition = '';
});

window.addEventListener('mousemove', (e) => {
    if (isDragging && currentZoom > 1) {
        e.preventDefault();

        let newX = e.clientX - startX;
        let newY = e.clientY - startY;

        const limitX = window.innerWidth / 3;
        const limitY = window.innerHeight / 3;

        if (newX > limitX) newX = limitX;
        if (newX < -limitX) newX = -limitX;
        if (newY > limitY) newY = limitY;
        if (newY < -limitY) newY = -limitY;

        translateX = newX;
        translateY = newY;
        updateImageTransform();
    }
});
function updateConversationStatusButtons(report) {
    if (!report) return;

    const btnClose = document.getElementById('btn-close-ticket');
    const btnReopen = document.getElementById('btn-reopen-ticket');
    const isClosed = report.status === 'closed';

    if (btnClose) btnClose.style.display = isClosed ? 'none' : 'flex';
    if (btnReopen) btnReopen.style.display = isClosed ? 'flex' : 'none';
}

function updateConversationComposerState(report) {
    if (!report || !isUserMode || !chatInputArea) return;

    const canSend = report.status !== 'closed';
    chatInputArea.style.display = canSend ? 'flex' : 'none';
    setGifControl(canSendChat(report));

    const captureButton = document.getElementById('btn-chat-screenshot');
    if (captureButton) {
        captureButton.style.display = screenshotUploadsAvailable && canSend ? 'inline-flex' : 'none';
        captureButton.disabled = !canSend;
    }
}

function canReply(report = null) {
    const target = report || currentReports.find((item) => String(item.id) === String(activeReportId));
    if (!target || target.status === 'closed') {
        return false;
    }

    if (isUserMode) {
        return true;
    }

    return Array.isArray(target.claimed_by)
        && target.claimed_by.some((identifier) => String(identifier) === String(myIdentifier));
}

function canSendChat(report = null) {
    if (viewStaffChat && viewStaffChat.classList.contains('active')) {
        return hasAdminPermissions && !isUserMode;
    }

    return canReply(report);
}

function refreshActiveReportUi(report) {
    if (!report) return;

    renderTicketList();
    updateBadges();
    updateHUD();
    updateAdminButtonsState(report);
}

function applyOptimisticClaimState(report) {
    if (!report || !myIdentifier) return;

    const claims = Array.isArray(report.claimed_by) ? [...report.claimed_by] : [];
    const myClaimIndex = claims.findIndex((identifier) => String(identifier) === String(myIdentifier));

    if (myClaimIndex >= 0) {
        claims.splice(myClaimIndex, 1);
    } else {
        claims.push(myIdentifier);
    }

    report.claimed_by = claims;
    if (report.status !== 'closed') {
        report.status = claims.length > 0 ? 'inprogress' : 'open';
    }
}

function requestReportStatusUpdate(status) {
    if (!activeReportId) return;

    const report = currentReports.find((item) => String(item.id) === String(activeReportId));
    if (!report) return;

    const normalizedStatus = status === 'closed' ? 'closed' : 'open';
    report.status = normalizedStatus;
    if (normalizedStatus === 'closed') {
        report.claimed_by = [];
    }

    refreshActiveReportUi(report);

    fetch(`https://${GetParentResourceName()}/updateStatus`, {
        method: 'POST',
        body: JSON.stringify({ reportId: report.id, status: normalizedStatus })
    });
}

const closeTicketButton = document.getElementById('btn-close-ticket');
if (closeTicketButton) {
    closeTicketButton.onclick = () => requestReportStatusUpdate('closed');
}

const reopenTicketButton = document.getElementById('btn-reopen-ticket');
if (reopenTicketButton) {
    reopenTicketButton.onclick = () => requestReportStatusUpdate('open');
}

document.onkeyup = function (data) {
    if (data.which == 27) {
        if (viewer.classList.contains('visible')) {
            closeViewer();
            return;
        }
        requestCloseUI();
    }
};

function updateAdminButtonsState(report) {
    if (!report) return;

    updateConversationStatusButtons(report);
    updateConversationComposerState(report);
    if (isUserMode) return;

    const btnClaim = document.getElementById('btn-claim');
    if (btnClaim) {
        const isClaimedByMe = Array.isArray(report.claimed_by)
            && report.claimed_by.some((identifier) => String(identifier) === String(myIdentifier));

        if (isClaimedByMe) {
            btnClaim.innerHTML = '<i class="ph ph-user-minus"></i>' + t('reports.action_unclaim');
            btnClaim.classList.remove('btn-red');
            btnClaim.classList.remove('danger');
            btnClaim.classList.remove('primary');
        } else {
            if (report.claimed_by && report.claimed_by.length > 0) {
                btnClaim.innerHTML = '<i class="ph ph-user-plus"></i> ' + t('reports.action_join');
                btnClaim.classList.remove('btn-red');
                btnClaim.classList.remove('danger');
                btnClaim.classList.remove('primary');
            } else {
                btnClaim.innerHTML = '<i class="ph ph-user-check"></i> ' + t('reports.action_claim');
                btnClaim.classList.remove('btn-red');
                btnClaim.classList.remove('danger');
                btnClaim.classList.remove('primary');
            }
        }
    }

    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');
    const isClaimedByMe = Array.isArray(report.claimed_by)
        && report.claimed_by.some((identifier) => String(identifier) === String(myIdentifier));
    setGifControl(isClaimedByMe);

    if (chatInput && chatSend) {
        if (!isClaimedByMe) {
            chatInput.disabled = true;
            chatSend.disabled = true;
            chatInput.placeholder = t('common.placeholder_claim_to_reply');
            chatSend.style.display = 'none';
        } else {
            chatInput.disabled = false;
            chatSend.disabled = false;
            chatInput.placeholder = t('common.type_message_placeholder') || "Type a message...";
            chatSend.style.display = 'block';
            chatSend.style.opacity = 1;
        }

        const replyControls = [
            document.getElementById('btn-chat-gif'),
            document.getElementById('btn-chat-screenshot'),
            document.getElementById('btn-chat-voice'),
            document.getElementById('btn-send-chat-attachment')
        ];
        replyControls.forEach((control) => {
            if (control) control.disabled = !isClaimedByMe;
        });

        const captureButton = document.getElementById('btn-chat-screenshot');
        if (captureButton) {
            captureButton.style.display = screenshotUploadsAvailable && isClaimedByMe
                ? 'inline-flex'
                : 'none';
        }

        window.NextReportVoice?.updateButton();
    }
}
const btnChatScreenshot = document.getElementById('btn-chat-screenshot');
if (btnChatScreenshot) {
    btnChatScreenshot.addEventListener('click', () => {
        captureGameScreen(true);
    });
}

const btnRemoveChatAttachment = document.getElementById('btn-remove-chat-attachment');
if (btnRemoveChatAttachment) {
    btnRemoveChatAttachment.addEventListener('click', () => {
        chatAttachment = null;
        updateChatAttachmentPreview();
    });
}

const btnSendChatAttachment = document.getElementById('btn-send-chat-attachment');
if (btnSendChatAttachment) {
    btnSendChatAttachment.addEventListener('click', () => {
        const sendButton = document.getElementById('chat-send');
        const isStaffChatActive = viewStaffChat && viewStaffChat.classList.contains('active');
        if (sendButton && !sendButton.disabled && (isStaffChatActive || canSendChat())) {
            sendButton.click();
        }
    });
}

function updateChatAttachmentPreview() {
    const container = document.getElementById('chat-attachment-preview');
    const meta = container?.querySelector('.chat-att-meta');
    const nameEl = document.getElementById('chat-attachment-name');
    const voicePlayer = document.getElementById('chat-attachment-voice-player');
    const sendButton = document.getElementById('btn-send-chat-attachment');
    const removeButton = document.getElementById('btn-remove-chat-attachment');
    const icon = container?.querySelector('i');

    if (chatAttachment?.source === 'voice') {
        if (typeof window.NextReportVoice?.renderAttachmentPreview === 'function'
            && window.NextReportVoice.renderAttachmentPreview(container, chatAttachment, removeButton, sendButton)) {
            return;
        }

        chatAttachment = null;
    }

    if (chatAttachment) {
        container.style.display = 'flex';
        container.classList.remove('is-voice-prev');
        nameEl.innerText = chatAttachment.name;
        if (meta) {
            meta.style.display = 'flex';
        }
        if (icon) {
            icon.className = 'ph ph-image-square chat-att-ico';
        }

        if (voicePlayer) {
            voicePlayer.innerHTML = '';
            voicePlayer.style.display = 'none';
        }
        if (sendButton) {
            sendButton.innerHTML = '<i class="ph ph-arrow-up"></i>';
            container.appendChild(sendButton);
        }
        if (removeButton) {
            removeButton.innerHTML = '<i class="ph ph-trash"></i>';
            container.appendChild(removeButton);
        }
    } else {
        container.style.display = 'none';
        container.classList.remove('is-voice-prev');
        nameEl.innerText = '';
        if (meta) {
            meta.style.display = 'flex';
        }
        if (voicePlayer) {
            voicePlayer.innerHTML = '';
            voicePlayer.style.display = 'none';
        }
        if (sendButton) {
            sendButton.innerHTML = '<i class="ph ph-arrow-up"></i>';
            container.appendChild(sendButton);
        }
        if (removeButton) {
            removeButton.innerHTML = '<i class="ph ph-trash"></i>';
            container.appendChild(removeButton);
        }
    }
}

window.NextReportVoiceBridge = {
    getState: () => normalizeExtendedState(extendedState),
    getContext: () => ({
        isUIOpen,
        activeReportId,
        staffChatActive: !!(viewStaffChat && viewStaffChat.classList.contains('active')),
        canSend: canSendChat()
    }),
    setAttachment: (attachment) => {
        chatAttachment = attachment;
        updateChatAttachmentPreview();
    },
    getAttachment: () => chatAttachment,
    notify: (message, type) => showNotification(message, type),
    getLanguage: () => currentLanguage
};

window.nextReportTranslate = function (path, fallback, ...args) {
    return tr(path, fallback, ...args);
};

window.nextReportSendGif = function (url, type, title) {
    const input = document.getElementById('chat-input');
    const sendButton = document.getElementById('chat-send');
    const isStaffChatActive = viewStaffChat && viewStaffChat.classList.contains('active');
    const canSend = isStaffChatActive ? !input?.disabled : canSendChat();
    if (!canSend || !input || !sendButton || input.disabled || !url) {
        return false;
    }

    const draft = input.value;
    const currentAttachment = chatAttachment;
    const gifType = type === 'sticker' ? 'sticker' : 'gif';
    const gifTitle = typeof title === 'string' && title.trim() !== ''
        ? title.trim()
        : gifType === 'sticker' ? 'sticker.webp' : 'gif.gif';

    input.value = '';
    chatAttachment = {
        source: 'gif',
        url,
        type: gifType,
        title: gifTitle,
        name: gifTitle
    };
    sendButton.click();

    input.value = draft;
    chatAttachment = currentAttachment;
    updateChatAttachmentPreview();
    input.dispatchEvent(new Event('input'));
    input.focus();
    return true;
};
const chatInputEl = document.getElementById('chat-input');
if (chatInputEl) {
    chatInputEl.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        this.style.overflowY = this.scrollHeight > 120 ? 'auto' : 'hidden';
    });
}

