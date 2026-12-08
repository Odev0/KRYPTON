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

const https = require('https');
const http = require('http');
const dns = require('dns');
const net = require('net');
const crypto = require('crypto');
const { URL } = require('url');

let ConfiguredWebhook = null;
let DebugEnabled = false;

function debugLog(message, details = null) {
    if (!DebugEnabled) {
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

    console.log(`[next_report][debug][js] ${message}${suffix}`);
}

function getWebhookHost(webhook) {
    try {
        return new URL(webhook).hostname || '';
    } catch (e) {
        return '';
    }
}

function emitNetOnMainThread(eventName, target, ...args) {
    debugLog('emitNet scheduled', { eventName, target });
    setImmediate(() => {
        try {
            debugLog('emitNet executing', { eventName, target });
            emitNet(eventName, target, ...args);
            debugLog('emitNet completed', { eventName, target });
        } catch (e) {
            debugLog('emitNet failed', {
                eventName,
                target,
                message: e && e.message ? e.message : 'unknown'
            });
            console.error(`[next_report] Failed to emit ${eventName}: ${e && e.message ? e.message : 'unknown'}`);
        }
    });
}

const DISCORD_ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
const PROXY_UPLOAD_MIN_INTERVAL_MS = 1200;
const PROXY_UPLOAD_WINDOW_MS = 60 * 1000;
const PROXY_UPLOAD_MAX_REQUESTS_PER_WINDOW = 12;
const PROXY_UPLOAD_MAX_BASE64_TOTAL_PER_WINDOW = 24 * 1024 * 1024;
const PROXY_UPLOAD_MAX_BASE64_LENGTH = 8 * 1024 * 1024;
const UPLOAD_TOKEN_TTL_MS = 15000;
const UPLOAD_TOKEN_MIN_INTERVAL_MS = 1000;
const LEGACY_UPLOAD_EVENTS_ENABLED = false;
const proxyUploadStateBySource = {};
const uploadTokenStateBySource = {};
const uploadAuthorizationStateBySource = {};
const LINK_METADATA_MIN_INTERVAL_MS = 300;
const LINK_METADATA_TIMEOUT_MS = 6000;
const LINK_METADATA_MAX_REDIRECTS = 3;
const LINK_METADATA_MAX_BYTES = 512 * 1024;
const LINK_METADATA_MAX_URL_LENGTH = 2048;
const LINK_METADATA_CACHE_TTL_MS = 10 * 60 * 1000;
const LINK_METADATA_CACHE_MAX_ENTRIES = 500;
const LINK_METADATA_USER_AGENT = 'NextReportLinkPreview/1.0 (+FiveM)';
const LINK_METADATA_DNS_TIMEOUT_MS = 2500;
const LINK_METADATA_MAX_INFLIGHT_GLOBAL = 16;
const LINK_METADATA_MAX_INFLIGHT_SOURCE = 2;
const linkMetadataLastBySource = {};
const linkMetadataInflightBySource = {};
const linkMetadataCache = new Map();
const linkMetadataInflight = new Map();
const dnsPromises = dns.promises;

function sanitizeDiscordWebhook(webhook) {
    const raw = typeof webhook === 'string' ? webhook.trim() : '';
    if (!raw || raw.length > 512) {
        return null;
    }

    let parsed = null;
    try {
        parsed = new URL(raw);
    } catch (e) {
        return null;
    }

    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
        return null;
    }

    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set([
        'discord.com',
        'canary.discord.com',
        'ptb.discord.com',
        'discordapp.com',
        'canary.discordapp.com',
        'ptb.discordapp.com'
    ]);
    if (!allowedHosts.has(host)) {
        return null;
    }

    const match = parsed.pathname.match(/^\/api\/webhooks\/(\d+)\/([A-Za-z0-9._-]+)\/?$/);
    if (!match) {
        return null;
    }

    return `${parsed.protocol}//${parsed.host}/api/webhooks/${match[1]}/${match[2]}`;
}

on('next_report:internal:updateWebhook', (webhook) => {
    ConfiguredWebhook = sanitizeDiscordWebhook(webhook);
    debugLog('webhook state updated', {
        configured: Boolean(ConfiguredWebhook),
        host: getWebhookHost(ConfiguredWebhook)
    });
});

on('next_report:internal:updateDebug', (enabled) => {
    DebugEnabled = enabled === true;
    debugLog('debug logging enabled', { enabled: DebugEnabled });
});

function parseBase64(base64Data) {
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        return { type: 'application/octet-stream', buffer: Buffer.from(base64Data, 'base64') };
    }
    return { type: matches[1], buffer: Buffer.from(matches[2], 'base64') };
}

function sanitizeFilename(filename, fallback = 'image.jpg') {
    const raw = typeof filename === 'string' ? filename.trim() : '';
    const safe = (raw || fallback)
        .replace(/[\x00-\x1F\x7F]/g, '')
        .replace(/[\\\/"]/g, '_')
        .slice(0, 120);
    return safe || fallback;
}

function isValidRequestId(value) {
    return typeof value === 'string'
        && value.length >= 3
        && value.length <= 128
        && /^[A-Za-z0-9_-]+$/.test(value);
}

function issueUploadToken(srcKey, requestId) {
    const now = Date.now();
    const previousState = uploadTokenStateBySource[srcKey];
    if (previousState && previousState.lastIssuedAt
        && (now - previousState.lastIssuedAt) < UPLOAD_TOKEN_MIN_INTERVAL_MS) {
        return { token: null, error: 'rate_limited' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    uploadTokenStateBySource[srcKey] = {
        token,
        requestId,
        lastIssuedAt: now,
        expiresAt: now + UPLOAD_TOKEN_TTL_MS
    };

    return { token, error: null };
}

on('next_report:internal:authorizeAttachmentUpload', (targetSource, requestId, kind, reportId) => {
    const sourceId = Number(targetSource);
    const srcKey = String(sourceId);
    const safeRequestId = typeof requestId === 'string' ? requestId.trim() : '';
    const safeKind = typeof kind === 'string' ? kind : '';
    const safeReportId = Number.isFinite(Number(reportId)) && Number(reportId) > 0
        ? Math.floor(Number(reportId))
        : null;

    if (!Number.isInteger(sourceId) || sourceId <= 0 || !isValidRequestId(safeRequestId)) {
        return;
    }

    if (!['create', 'report', 'staff'].includes(safeKind)) {
        return;
    }

    if (safeKind === 'report' && !safeReportId) {
        return;
    }

    uploadAuthorizationStateBySource[srcKey] = {
        requestId: safeRequestId,
        kind: safeKind,
        reportId: safeReportId,
        expiresAt: Date.now() + UPLOAD_TOKEN_TTL_MS
    };
});

function consumeUploadToken(srcKey, requestId, providedToken) {
    const state = uploadTokenStateBySource[srcKey];
    if (!state || state.requestId !== requestId) {
        return false;
    }

    if (state.expiresAt <= Date.now()) {
        delete uploadTokenStateBySource[srcKey];
        return false;
    }

    if (typeof providedToken !== 'string' || providedToken.length !== state.token.length) {
        return false;
    }

    const expected = Buffer.from(state.token, 'utf8');
    const provided = Buffer.from(providedToken, 'utf8');
    if (!crypto.timingSafeEqual(expected, provided)) {
        return false;
    }

    delete uploadTokenStateBySource[srcKey];
    return true;
}

function getOrCreateProxyUploadState(srcKey) {
    if (!proxyUploadStateBySource[srcKey]) {
        proxyUploadStateBySource[srcKey] = {
            lastAt: 0,
            windowStartedAt: 0,
            requestCount: 0,
            payloadBytes: 0,
            inFlight: false
        };
    }

    return proxyUploadStateBySource[srcKey];
}

function beginProxyUpload(srcKey, payloadLength) {
    const now = Date.now();
    const state = getOrCreateProxyUploadState(srcKey);
    const safePayloadLength = Number.isFinite(payloadLength) && payloadLength > 0 ? payloadLength : 0;

    if (!state.windowStartedAt || (now - state.windowStartedAt) >= PROXY_UPLOAD_WINDOW_MS) {
        state.windowStartedAt = now;
        state.requestCount = 0;
        state.payloadBytes = 0;
    }

    if (state.inFlight) {
        return 'upload_busy';
    }

    if (state.lastAt && (now - state.lastAt) < PROXY_UPLOAD_MIN_INTERVAL_MS) {
        return 'rate_limited';
    }

    if (state.requestCount >= PROXY_UPLOAD_MAX_REQUESTS_PER_WINDOW) {
        return 'rate_limited';
    }

    if ((state.payloadBytes + safePayloadLength) > PROXY_UPLOAD_MAX_BASE64_TOTAL_PER_WINDOW) {
        return 'rate_limited';
    }

    state.lastAt = now;
    state.requestCount += 1;
    state.payloadBytes += safePayloadLength;
    state.inFlight = true;
    return null;
}

function finishProxyUpload(srcKey) {
    const state = proxyUploadStateBySource[srcKey];
    if (state) {
        state.inFlight = false;
    }
}

function escapeRegExp(value) {
    return String(value == null ? '' : value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function decodeHtmlEntities(value) {
    if (typeof value !== 'string' || value.length === 0) return '';

    const named = {
        amp: '&',
        lt: '<',
        gt: '>',
        quot: '"',
        apos: "'",
        nbsp: ' '
    };

    return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, key) => {
        const normalized = String(key || '').toLowerCase();
        if (named[normalized]) return named[normalized];

        if (normalized.startsWith('#x')) {
            const code = Number.parseInt(normalized.slice(2), 16);
            if (Number.isFinite(code) && code > 0 && code <= 0x10FFFF && !(code >= 0xD800 && code <= 0xDFFF)) {
                return String.fromCodePoint(code);
            }
            return '';
        }

        if (normalized.startsWith('#')) {
            const code = Number.parseInt(normalized.slice(1), 10);
            if (Number.isFinite(code) && code > 0 && code <= 0x10FFFF && !(code >= 0xD800 && code <= 0xDFFF)) {
                return String.fromCodePoint(code);
            }
            return '';
        }

        return match;
    });
}

function sanitizeMetaText(value, maxLength = 240) {
    if (typeof value !== 'string' || value.length === 0) return '';

    let cleaned = decodeHtmlEntities(value);
    cleaned = cleaned.replace(/<[^>]*>/g, ' ');
    cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, ' ');
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    if (!cleaned) return '';

    if (maxLength > 0 && cleaned.length > maxLength) {
        cleaned = `${cleaned.slice(0, maxLength - 3).trim()}...`;
    }

    return cleaned;
}

function withTimeoutPromise(promise, timeoutMs) {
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

function isPrivateIPv4(host) {
    const parts = host.split('.').map((part) => Number.parseInt(part, 10));
    if (parts.length !== 4 || parts.some((part) => Number.isNaN(part) || part < 0 || part > 255)) {
        return true;
    }

    const [a, b, c] = parts;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0 && c === 0) return true;
    if (a === 192 && b === 0 && c === 2) return true;
    if (a === 192 && b === 88 && c === 99) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 198 && (b === 18 || b === 19 || b === 51)) return true;
    if (a === 203 && b === 0 && c === 113) return true;
    return false;
}

function isPrivateIPv6(host) {
    const value = String(host || '').toLowerCase();
    if (!value) return true;

    if (value === '::' || value === '::1') return true;
    if (value.startsWith('fc') || value.startsWith('fd')) return true;
    if (/^fe[89ab][0-9a-f](?::|$)/.test(value)) return true;
    if (/^fe[c-f][0-9a-f](?::|$)/.test(value)) return true;
    if (value.startsWith('ff')) return true;
    if (value.startsWith('2001:db8:')) return true;
    if (value.startsWith('::ffff:')) {
        const mapped = value.slice(7);
        if (net.isIP(mapped) === 4) {
            return isPrivateIPv4(mapped);
        }
    }

    return false;
}

function isBlockedHostname(hostname) {
    const host = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '').trim();
    if (!host) return true;

    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
        return true;
    }

    const ipType = net.isIP(host);
    if (ipType === 4) return isPrivateIPv4(host);
    if (ipType === 6) return isPrivateIPv6(host);

    return false;
}

function isPrivateAddress(address) {
    const ipType = net.isIP(address);
    if (ipType === 4) return isPrivateIPv4(address);
    if (ipType === 6) return isPrivateIPv6(address);
    return true;
}

async function resolvePublicAddress(hostname) {
    const host = String(hostname || '').replace(/^\[|\]$/g, '').trim();
    if (!host) return false;

    const ipType = net.isIP(host);
    if (ipType === 4 || ipType === 6) {
        return isPrivateAddress(host) ? null : host;
    }

    try {
        const records = await withTimeoutPromise(
            dnsPromises.lookup(host, { all: true, verbatim: true }),
            LINK_METADATA_DNS_TIMEOUT_MS
        );

        if (!Array.isArray(records) || records.length === 0) {
            return null;
        }

        let resolvedAddress = null;
        for (const record of records) {
            const address = record && typeof record.address === 'string' ? record.address : '';
            if (!address || isPrivateAddress(address)) {
                return null;
            }

            resolvedAddress = resolvedAddress || address;
        }

        return resolvedAddress;
    } catch (e) {
        return null;
    }
}

function sanitizeMetadataUrl(value) {
    const raw = typeof value === 'string' ? value.trim() : '';
    if (!raw) return null;
    if (raw.length > LINK_METADATA_MAX_URL_LENGTH) return null;
    if (!/^https?:\/\//i.test(raw)) return null;

    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return null;
        }

        if (isBlockedHostname(parsed.hostname)) {
            return null;
        }

        parsed.username = '';
        parsed.password = '';
        return parsed.toString();
    } catch (e) {
        return null;
    }
}

function resolveSafeUrl(rawUrl, baseUrl) {
    const source = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (!source) return '';

    try {
        const resolved = baseUrl ? new URL(source, baseUrl).toString() : new URL(source).toString();
        const safe = sanitizeMetadataUrl(resolved);
        return safe || '';
    } catch (e) {
        return '';
    }
}

function extractMetaContent(html, attrName, key) {
    if (!html || !attrName || !key) return '';

    const escapedAttr = escapeRegExp(attrName);
    const escapedKey = escapeRegExp(key);

    const patternA = new RegExp(
        `<meta[^>]*${escapedAttr}\\s*=\\s*["']${escapedKey}["'][^>]*content\\s*=\\s*["']([^"']+)["'][^>]*>`,
        'i'
    );
    const patternB = new RegExp(
        `<meta[^>]*content\\s*=\\s*["']([^"']+)["'][^>]*${escapedAttr}\\s*=\\s*["']${escapedKey}["'][^>]*>`,
        'i'
    );

    const match = html.match(patternA) || html.match(patternB);
    if (!match || !match[1]) return '';

    return sanitizeMetaText(match[1], 300);
}

function extractLinkHref(html, relValue) {
    if (!html || !relValue) return '';

    const escapedRel = escapeRegExp(relValue);
    const patternA = new RegExp(
        `<link[^>]*rel\\s*=\\s*["']${escapedRel}["'][^>]*href\\s*=\\s*["']([^"']+)["'][^>]*>`,
        'i'
    );
    const patternB = new RegExp(
        `<link[^>]*href\\s*=\\s*["']([^"']+)["'][^>]*rel\\s*=\\s*["']${escapedRel}["'][^>]*>`,
        'i'
    );

    const match = html.match(patternA) || html.match(patternB);
    if (!match || !match[1]) return '';

    return sanitizeMetaText(match[1], 600);
}

function parseOpenGraphMetadata(html, finalUrl) {
    if (typeof html !== 'string' || html.length === 0) return null;

    const titleTagMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const titleTag = titleTagMatch && titleTagMatch[1] ? sanitizeMetaText(titleTagMatch[1], 180) : '';
    const title =
        extractMetaContent(html, 'property', 'og:title') ||
        extractMetaContent(html, 'name', 'og:title') ||
        extractMetaContent(html, 'name', 'twitter:title') ||
        titleTag;

    const description =
        extractMetaContent(html, 'property', 'og:description') ||
        extractMetaContent(html, 'name', 'og:description') ||
        extractMetaContent(html, 'name', 'twitter:description') ||
        extractMetaContent(html, 'name', 'description');

    const siteName =
        extractMetaContent(html, 'property', 'og:site_name') ||
        extractMetaContent(html, 'name', 'og:site_name') ||
        sanitizeMetaText(extractMetaContent(html, 'name', 'twitter:site').replace(/^@/, ''), 120);

    const canonicalRaw =
        extractMetaContent(html, 'property', 'og:url') ||
        extractMetaContent(html, 'name', 'og:url') ||
        extractLinkHref(html, 'canonical');

    const imageRaw =
        extractMetaContent(html, 'property', 'og:image:secure_url') ||
        extractMetaContent(html, 'property', 'og:image') ||
        extractMetaContent(html, 'name', 'twitter:image') ||
        extractMetaContent(html, 'name', 'twitter:image:src');

    const resolvedCanonical = resolveSafeUrl(canonicalRaw, finalUrl) || sanitizeMetadataUrl(finalUrl) || '';
    const resolvedImage = resolveSafeUrl(imageRaw, finalUrl);

    if (!title && !description && !siteName && !resolvedImage) {
        return null;
    }

    let hostLabel = '';
    try {
        hostLabel = new URL(resolvedCanonical || finalUrl).hostname.replace(/^www\./i, '');
    } catch (e) {
        hostLabel = '';
    }

    return {
        title: title || hostLabel || '',
        description: description || '',
        siteName: siteName || hostLabel || '',
        image: resolvedImage || '',
        url: resolvedCanonical || ''
    };
}

async function requestTextWithRedirects(urlValue, redirectCount = 0) {
    if (redirectCount > LINK_METADATA_MAX_REDIRECTS) {
        return null;
    }

    let parsed;
    try {
        parsed = new URL(urlValue);
    } catch (e) {
        return null;
    }

    const resolvedAddress = await resolvePublicAddress(parsed.hostname);
    if (!resolvedAddress) {
        return null;
    }

    const transport = parsed.protocol === 'https:' ? https : http;
    const options = {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || undefined,
        path: `${parsed.pathname || '/'}${parsed.search || ''}`,
        method: 'GET',
        headers: {
            'User-Agent': LINK_METADATA_USER_AGENT,
            'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'identity',
            'Connection': 'close'
        },
        lookup: (_hostname, lookupOptions, callback) => {
            const family = net.isIP(resolvedAddress);
            if (lookupOptions && lookupOptions.all) {
                callback(null, [{ address: resolvedAddress, family }]);
                return;
            }

            callback(null, resolvedAddress, family);
        }
    };

    return new Promise((resolve) => {
        let done = false;
        const finish = (value) => {
            if (done) return;
            done = true;
            resolve(value);
        };

        const req = transport.request(options, (res) => {
            const status = Number(res.statusCode || 0);
            const location = typeof res.headers.location === 'string' ? res.headers.location : '';
            const isRedirect = [301, 302, 303, 307, 308].includes(status);

            if (isRedirect && location) {
                res.resume();
                const next = resolveSafeUrl(location, parsed.toString());
                if (!next) {
                    finish(null);
                    return;
                }

                requestTextWithRedirects(next, redirectCount + 1).then(finish).catch(() => finish(null));
                return;
            }

            if (status < 200 || status >= 300) {
                res.resume();
                finish(null);
                return;
            }

            const contentType = String(res.headers['content-type'] || '').toLowerCase();
            if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
                res.resume();
                finish(null);
                return;
            }

            let bytes = 0;
            const chunks = [];

            res.on('data', (chunk) => {
                if (done) return;
                const bufferChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
                bytes += bufferChunk.length;

                if (bytes > LINK_METADATA_MAX_BYTES) {
                    req.destroy();
                    finish(null);
                    return;
                }

                chunks.push(bufferChunk);
            });

            res.on('end', () => {
                if (done) return;
                const html = Buffer.concat(chunks).toString('utf8');
                finish({
                    html,
                    finalUrl: parsed.toString()
                });
            });

            res.on('error', () => finish(null));
        });

        req.setTimeout(LINK_METADATA_TIMEOUT_MS, () => {
            req.destroy();
            finish(null);
        });

        req.on('error', () => finish(null));
        req.end();
    });
}

function getCachedLinkMetadata(urlValue) {
    const cached = linkMetadataCache.get(urlValue);
    if (!cached) return undefined;

    if (cached.expiresAt <= Date.now()) {
        linkMetadataCache.delete(urlValue);
        return undefined;
    }

    return cached.value;
}

function setCachedLinkMetadata(urlValue, value) {
    if (linkMetadataCache.size >= LINK_METADATA_CACHE_MAX_ENTRIES) {
        const oldestKey = linkMetadataCache.keys().next().value;
        if (oldestKey !== undefined) {
            linkMetadataCache.delete(oldestKey);
        }
    }

    linkMetadataCache.set(urlValue, {
        value: value || null,
        expiresAt: Date.now() + LINK_METADATA_CACHE_TTL_MS
    });
}

function pruneLinkMetadataCache() {
    const now = Date.now();
    for (const [cacheKey, cached] of linkMetadataCache.entries()) {
        if (!cached || typeof cached.expiresAt !== 'number' || cached.expiresAt <= now) {
            linkMetadataCache.delete(cacheKey);
        }
    }

    while (linkMetadataCache.size > LINK_METADATA_CACHE_MAX_ENTRIES) {
        const oldestKey = linkMetadataCache.keys().next().value;
        if (oldestKey === undefined) break;
        linkMetadataCache.delete(oldestKey);
    }
}

async function fetchLinkMetadata(urlValue) {
    const cached = getCachedLinkMetadata(urlValue);
    if (cached !== undefined) {
        return cached;
    }

    const response = await requestTextWithRedirects(urlValue, 0);
    if (!response || !response.html) {
        setCachedLinkMetadata(urlValue, null);
        return null;
    }

    const metadata = parseOpenGraphMetadata(response.html, response.finalUrl || urlValue);
    setCachedLinkMetadata(urlValue, metadata || null);
    return metadata || null;
}

function mapDiscordHttpError(statusCode) {
    if (!Number.isFinite(statusCode)) {
        return 'discord_http_unknown';
    }

    if (statusCode === 401 || statusCode === 403) {
        return 'discord_webhook_rejected';
    }

    if (statusCode === 404) {
        return 'discord_webhook_not_found';
    }

    if (statusCode === 413) {
        return 'discord_payload_too_large';
    }

    if (statusCode === 429) {
        return 'discord_rate_limited';
    }

    if (statusCode >= 500) {
        return 'discord_server_error';
    }

    return `discord_http_${statusCode}`;
}

function mapDiscordRequestError(error) {
    const code = error && typeof error.code === 'string' ? error.code : '';
    if (code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT') {
        return 'discord_request_timeout';
    }

    if (code === 'ECONNRESET') {
        return 'discord_connection_reset';
    }

    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
        return 'discord_dns_failed';
    }

    return 'discord_request_failed';
}

function extractDiscordAttachmentUrl(body) {
    if (typeof body !== 'string' || body.length === 0) {
        return '';
    }

    try {
        const json = JSON.parse(body);
        if (json && json.attachments && json.attachments[0] && typeof json.attachments[0].url === 'string') {
            return json.attachments[0].url;
        }
    } catch (e) {
    }

    return '';
}

function uploadMultipartBufferToDiscord(buffer, contentType, filename, logLabel = '') {
    return new Promise((resolve) => {
        try {
            if (!Buffer.isBuffer(buffer) || buffer.length <= 0) {
                debugLog('discord upload rejected: empty buffer');
                resolve({ url: null, error: 'invalid_payload' });
                return;
            }

            if (buffer.length > DISCORD_ATTACHMENT_MAX_BYTES) {
                debugLog('discord upload rejected: binary payload too large', {
                    bytes: buffer.length,
                    maxBytes: DISCORD_ATTACHMENT_MAX_BYTES
                });
                resolve({ url: null, error: 'payload_too_large' });
                return;
            }

            const safeFilename = sanitizeFilename(filename, 'image.jpg');
            const boundary = 'NextReportBoundary' + Date.now();
            const targetWebhook = ConfiguredWebhook;
            if (!targetWebhook || targetWebhook.length === 0) {
                debugLog('discord upload rejected: webhook not configured');
                resolve({ url: null, error: 'webhook_not_configured' });
                return;
            }

            let safeContentType = typeof contentType === 'string' ? contentType.trim().toLowerCase() : '';
            if (!safeContentType.startsWith('image/') && safeContentType !== 'application/octet-stream') {
                safeContentType = 'application/octet-stream';
            }
            if (!safeContentType) {
                safeContentType = 'application/octet-stream';
            }

            const url = new URL(targetWebhook + '?wait=true');

            let header = `--${boundary}\r\n`;
            header += `Content-Disposition: form-data; name="file"; filename="${safeFilename}"\r\n`;
            header += `Content-Type: ${safeContentType}\r\n\r\n`;

            const footer = `\r\n--${boundary}--`;

            const options = {
                hostname: url.hostname,
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': `multipart/form-data; boundary=${boundary}`,
                    'Content-Length': Buffer.byteLength(header) + buffer.length + Buffer.byteLength(footer)
                }
            };

            debugLog('discord request started', {
                host: url.hostname,
                filename: safeFilename,
                contentType: safeContentType,
                binaryBytes: buffer.length,
                requestBytes: options.headers['Content-Length'],
                timeoutMs: 15000
            });

            const req = https.request(options, (res) => {
                const chunks = [];
                res.on('data', (d) => chunks.push(d));
                res.on('end', () => {
                    const body = Buffer.concat(chunks).toString();
                    const uploadedUrl = extractDiscordAttachmentUrl(body);
                    debugLog('discord response received', {
                        status: res.statusCode,
                        responseBytes: Buffer.byteLength(body),
                        hasAttachmentUrl: Boolean(uploadedUrl)
                    });
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        if (uploadedUrl) {
                            resolve({ url: uploadedUrl, error: null });
                            return;
                        }

                        console.warn(`[next_report] Discord upload${logLabel} succeeded without attachment URL.`);
                        resolve({ url: null, error: 'discord_missing_attachment_url' });
                        return;
                    }

                    const safeStatus = Number.isFinite(res.statusCode) ? res.statusCode : 'unknown';
                    const safeBody = typeof body === 'string' ? body.slice(0, 200) : '';
                    console.warn(`[next_report] Discord upload${logLabel} failed (status=${safeStatus}) body=${safeBody}`);
                    resolve({ url: null, error: mapDiscordHttpError(res.statusCode) });
                });
            });

            req.setTimeout(15000, () => {
                debugLog('discord request socket timeout', { timeoutMs: 15000 });
                const timeoutError = new Error('timeout');
                timeoutError.code = 'ETIMEDOUT';
                req.destroy(timeoutError);
            });

            req.on('error', (e) => {
                debugLog('discord request error', {
                    code: e && e.code ? e.code : '',
                    message: e && e.message ? e.message : 'unknown'
                });
                console.warn(`[next_report] Discord upload${logLabel} request error: ${e && e.message ? e.message : 'unknown'}`);
                resolve({ url: null, error: mapDiscordRequestError(e) });
            });

            req.write(header);
            req.write(buffer);
            req.write(footer);
            req.end();
        } catch (e) {
            debugLog('discord upload exception', {
                message: e && e.message ? e.message : 'unknown'
            });
            console.warn(`[next_report] Discord upload${logLabel} exception: ${e && e.message ? e.message : 'unknown'}`);
            resolve({ url: null, error: 'discord_upload_exception' });
        }
    });
}

function uploadToDiscord(base64Data, filename) {
    try {
        debugLog('discord upload decode started', {
            base64Length: typeof base64Data === 'string' ? base64Data.length : 0,
            filename: typeof filename === 'string' ? filename : ''
        });
        const parsed = parseBase64(base64Data);
        if (!parsed || !Buffer.isBuffer(parsed.buffer) || parsed.buffer.length <= 0) {
            debugLog('discord upload rejected: invalid base64');
            return Promise.resolve({ url: null, error: 'invalid_base64' });
        }

        const normalizedType = typeof parsed.type === 'string' ? parsed.type.trim().toLowerCase() : '';
        if (!normalizedType.startsWith('image/')) {
            debugLog('discord upload rejected: unsupported type', {
                contentType: normalizedType,
                binaryBytes: parsed.buffer.length
            });
            return Promise.resolve({ url: null, error: 'unsupported_attachment_type' });
        }

        if (parsed.buffer.length > DISCORD_ATTACHMENT_MAX_BYTES) {
            debugLog('discord upload rejected: decoded payload too large', {
                binaryBytes: parsed.buffer.length,
                maxBytes: DISCORD_ATTACHMENT_MAX_BYTES
            });
            return Promise.resolve({ url: null, error: 'payload_too_large' });
        }

        debugLog('discord upload decoded', {
            contentType: normalizedType,
            binaryBytes: parsed.buffer.length
        });

        return uploadMultipartBufferToDiscord(parsed.buffer, parsed.type, filename, '');
    } catch (e) {
        debugLog('discord upload decode exception', {
            message: e && e.message ? e.message : 'unknown'
        });
        console.warn(`[next_report] Discord upload exception: ${e && e.message ? e.message : 'unknown'}`);
        return Promise.resolve({ url: null, error: 'invalid_base64' });
    }
}

setInterval(() => {
    pruneLinkMetadataCache();
}, 60000);

function buildLegacyResultPayload(data) {
    if (!data || typeof data !== 'object') {
        return null;
    }

    const payload = {};
    const entries = Object.entries(data);
    for (let i = 0; i < entries.length; i += 1) {
        const [key, value] = entries[i];
        if (typeof key !== 'string' || key.length === 0 || key.length > 64) {
            continue;
        }

        if (typeof value === 'string') {
            payload[key] = value.length > 512 ? value.slice(0, 512) : value;
            continue;
        }

        if (typeof value === 'number' && Number.isFinite(value)) {
            payload[key] = value;
            continue;
        }

        if (typeof value === 'boolean') {
            payload[key] = value;
        }
    }

    return payload;
}

function rejectLegacyUpload(src, data) {
    const payload = buildLegacyResultPayload(data) || {};
    payload.error = 'legacy_disabled';
    emit('next_report:server:js_upload_result', src, null, payload);
}

onNet('next_report:server:js_upload', (_sourceId, data) => {
    const src = source;
    if (!LEGACY_UPLOAD_EVENTS_ENABLED) {
        rejectLegacyUpload(src, data);
        return;
    }

    rejectLegacyUpload(src, data);
});

onNet('next_report:server:js_upload_message', (_sourceId, data) => {
    const src = source;
    if (!LEGACY_UPLOAD_EVENTS_ENABLED) {
        rejectLegacyUpload(src, data);
        return;
    }

    rejectLegacyUpload(src, data);
});

onNet('next_report:server:requestAttachmentUploadToken', (requestId) => {
    const src = source;
    const srcKey = String(src);
    const safeRequestId = typeof requestId === 'string' ? requestId.trim() : '';

    debugLog('upload token request received', {
        source: src,
        requestId: safeRequestId,
        validRequestId: isValidRequestId(safeRequestId)
    });

    if (!isValidRequestId(safeRequestId)) {
        emitNet('next_report:client:uploadAttachmentToken', src, safeRequestId, null, 'invalid_request');
        return;
    }

    const authorization = uploadAuthorizationStateBySource[srcKey];
    if (!authorization
        || authorization.requestId !== safeRequestId
        || authorization.expiresAt <= Date.now()) {
        delete uploadAuthorizationStateBySource[srcKey];
        emitNet('next_report:client:uploadAttachmentToken', src, safeRequestId, null, 'invalid_upload_session');
        return;
    }

    const result = issueUploadToken(srcKey, safeRequestId);
    if (result.token) {
        delete uploadAuthorizationStateBySource[srcKey];
    }
    debugLog('upload token issued', {
        source: src,
        requestId: safeRequestId,
        issued: typeof result.token === 'string' && result.token.length > 0,
        error: result.error || null,
        ttlMs: UPLOAD_TOKEN_TTL_MS
    });
    emitNet('next_report:client:uploadAttachmentToken', src, safeRequestId, result.token, result.error);
});

onNet('next_report:server:uploadAttachmentDirect', async (requestId, data) => {
    const src = source;
    const srcKey = String(src);
    const safeRequestId = typeof requestId === 'string' ? requestId.trim() : '';
    let url = null;
    let errorCode = null;

    try {
        debugLog('upload event received', {
            source: src,
            requestId: safeRequestId,
            dataType: data === null ? 'null' : typeof data,
            hasPayload: Boolean(data && typeof data === 'object')
        });

        if (!isValidRequestId(safeRequestId)) {
            debugLog('upload event rejected: invalid request id', { source: src, requestId: safeRequestId });
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'invalid_request');
            return;
        }

        const payload = (data && typeof data === 'object') ? data : {};
        if (!consumeUploadToken(srcKey, safeRequestId, payload.uploadToken)) {
            debugLog('upload event rejected: invalid upload token', { source: src, requestId: safeRequestId });
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'invalid_upload_token');
            return;
        }

        const attachmentData = typeof payload.attachmentData === 'string' ? payload.attachmentData : '';
        const attachmentName = sanitizeFilename(payload.attachmentName, 'image.jpg');
        const normalizedAttachmentName = String(attachmentName || '').toLowerCase();

        debugLog('upload payload received', {
            source: src,
            requestId: safeRequestId,
            base64Length: attachmentData.length,
            filename: attachmentName,
            filenameIsCapture: normalizedAttachmentName.startsWith('screenshot_')
        });

        if (!attachmentData) {
            debugLog('upload rejected: missing payload', { source: src, requestId: safeRequestId });
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'missing_payload');
            return;
        }

        if (!normalizedAttachmentName.startsWith('screenshot_')) {
            debugLog('upload rejected: capture only', { source: src, requestId: safeRequestId, filename: attachmentName });
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'capture_only');
            return;
        }

        if (attachmentData.length > PROXY_UPLOAD_MAX_BASE64_LENGTH) {
            debugLog('upload rejected: base64 payload too large', {
                source: src,
                requestId: safeRequestId,
                base64Length: attachmentData.length,
                maxBase64Length: PROXY_UPLOAD_MAX_BASE64_LENGTH
            });
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'payload_too_large');
            return;
        }

        const beginError = beginProxyUpload(srcKey, attachmentData.length);
        debugLog('proxy upload admission checked', {
            source: src,
            requestId: safeRequestId,
            base64Length: attachmentData.length,
            error: beginError || null
        });
        if (beginError) {
            emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, beginError);
            return;
        }

        try {
            if (!ConfiguredWebhook) {
                debugLog('upload rejected: configured webhook unavailable', { source: src, requestId: safeRequestId });
                emitNet('next_report:client:uploadAttachmentResult', src, safeRequestId, null, 'webhook_not_configured');
                return;
            }

            const uploadResult = await uploadToDiscord(attachmentData, attachmentName);
            debugLog('discord upload completed', {
                source: src,
                requestId: safeRequestId,
                hasUrl: Boolean(uploadResult && uploadResult.url),
                error: uploadResult && uploadResult.error ? uploadResult.error : null
            });
            if (uploadResult && typeof uploadResult.url === 'string' && uploadResult.url !== '') {
                url = uploadResult.url;
            } else {
                errorCode = uploadResult && typeof uploadResult.error === 'string' && uploadResult.error !== ''
                    ? uploadResult.error
                    : 'upload_failed';
            }
        } finally {
            finishProxyUpload(srcKey);
        }

    } catch (e) {
        debugLog('upload event exception', {
            source: src,
            requestId: safeRequestId,
            message: e && e.message ? e.message : 'unknown'
        });
        errorCode = 'server_exception';
        finishProxyUpload(srcKey);
    }

    debugLog('upload result scheduled for client', {
        source: src,
        requestId: safeRequestId,
        hasUrl: Boolean(url),
        error: errorCode || null
    });
    emitNetOnMainThread('next_report:client:uploadAttachmentResult', src, safeRequestId, url, errorCode);
});

onNet('next_report:server:fetchLinkMetadata', async (requestId, rawUrl) => {
    const src = source;

    if (typeof requestId !== 'string' || requestId.length === 0 || requestId.length > 128) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, null);
        return;
    }

    if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > LINK_METADATA_MAX_URL_LENGTH) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, null);
        return;
    }

    const now = Date.now();
    const srcKey = String(src);
    if (linkMetadataLastBySource[srcKey] && (now - linkMetadataLastBySource[srcKey]) < LINK_METADATA_MIN_INTERVAL_MS) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, null);
        return;
    }
    linkMetadataLastBySource[srcKey] = now;

    const safeUrl = sanitizeMetadataUrl(rawUrl);
    if (!safeUrl) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, null);
        return;
    }

    const cached = getCachedLinkMetadata(safeUrl);
    if (cached !== undefined) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, cached);
        return;
    }

    const sourceInflight = linkMetadataInflightBySource[srcKey] || 0;
    if (sourceInflight >= LINK_METADATA_MAX_INFLIGHT_SOURCE
        || linkMetadataInflight.size >= LINK_METADATA_MAX_INFLIGHT_GLOBAL) {
        emitNet('next_report:client:linkMetadataResult', src, requestId, null);
        return;
    }

    let metadata = null;
    let request = linkMetadataInflight.get(safeUrl);
    if (!request) {
        request = fetchLinkMetadata(safeUrl);
        linkMetadataInflight.set(safeUrl, request);
    }

    linkMetadataInflightBySource[srcKey] = sourceInflight + 1;
    try {
        metadata = await request;
    } catch (e) {
        metadata = null;
    } finally {
        linkMetadataInflightBySource[srcKey] = Math.max(
            0,
            (linkMetadataInflightBySource[srcKey] || 1) - 1
        );
        if (linkMetadataInflight.get(safeUrl) === request) {
            linkMetadataInflight.delete(safeUrl);
        }
    }

    emitNetOnMainThread('next_report:client:linkMetadataResult', src, requestId, metadata || null);
});

on('playerDropped', () => {
    const srcKey = String(source);
    delete proxyUploadStateBySource[srcKey];
    delete uploadTokenStateBySource[srcKey];
    delete uploadAuthorizationStateBySource[srcKey];
    delete linkMetadataLastBySource[srcKey];
    delete linkMetadataInflightBySource[srcKey];
});
