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

(function () {
    const picker = document.getElementById('gif-picker');
    const button = document.getElementById('btn-chat-gif');
    const input = document.getElementById('chat-input');
    const inputArea = document.getElementById('chat-input-area');
    const chatCard = picker.closest('.chat-card');

    if (!picker || !button || !input || !inputArea || !chatCard) return;

    const state = {
        open: false,
        type: 'gif',
        tab: 'popular',
        query: '',
        lastSearch: '',
        results: [],
        categories: [],
        next: '',
        loading: false,
        loadingMore: false,
        error: '',
        request: 0,
        requestKey: '',
        rowHeight: 0
    };

    const responseCache = new Map();
    const viewCache = new Map();
    const cacheTtl = 120000;
    let loadMoreScrollTop = null;
    let loadMoreStartIndex = 0;

    function translate(key, fallback) {
        if (typeof window.nextReportTranslate === 'function') {
            return window.nextReportTranslate(`common.${key}`, fallback);
        }
        return fallback;
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function mediaMarkup(url, title, type) {
        if (!/^https:\/\/static\.klipy\.com\/\S+$/i.test(url || '')) return '';
        return `<img src="${escapeHtml(url)}" alt="${escapeHtml(title || (type === 'sticker' ? 'Sticker' : 'GIF'))}" loading="lazy">`;
    }

    function fetchNui(endpoint, payload) {
        return fetch(`https://${GetParentResourceName()}/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(payload || {})
        }).then((response) => response.json());
    }

    function cacheKey(tab, query, cursor) {
        return `${state.type}|${tab}|${String(query || '').toLowerCase()}|${cursor || ''}`;
    }

    function viewKey(tab, query) {
        return `${state.type}|${tab}|${String(query || '').toLowerCase()}`;
    }

    function saveView() {
        const query = state.tab === 'search' ? state.query : '';
        if (!state.results.length && !state.categories.length && !state.next && !state.error) return;

        viewCache.set(viewKey(state.tab, query), {
            results: state.results,
            categories: state.categories,
            next: state.next,
            error: state.error,
            rowHeight: state.rowHeight
        });

        if (viewCache.size > 12) {
            viewCache.delete(viewCache.keys().next().value);
        }
    }

    function restoreView(tab, query) {
        const view = viewCache.get(viewKey(tab, query));
        if (!view) return false;

        state.results = view.results;
        state.categories = view.categories;
        state.next = view.next;
        state.error = view.error;
        state.rowHeight = view.rowHeight || 0;
        state.loading = false;
        state.loadingMore = false;
        return true;
    }

    function readCache(key) {
        const entry = responseCache.get(key);
        if (!entry) return null;
        if (Date.now() - entry.at >= cacheTtl) {
            responseCache.delete(key);
            return null;
        }
        return entry.data;
    }

    function writeCache(key, data) {
        responseCache.set(key, { at: Date.now(), data });
        if (responseCache.size > 64) {
            responseCache.delete(responseCache.keys().next().value);
        }
    }

    function renderResults() {
        return state.results.map((item) => {
            const url = typeof item.url === 'string' ? item.url : '';
            const preview = mediaMarkup(item.preview || url, item.title, state.type);
            if (!preview || !url) return '';

            return `<button type="button" class="nr-gif-item" data-action="gif-select" data-url="${escapeHtml(url)}" data-title="${escapeHtml(item.title || '')}" data-type="${escapeHtml(state.type)}">${preview}<span class="nr-gif-send"><i class="ph ph-arrow-up"></i><span>${escapeHtml(translate('gif_send', 'Send'))}</span></span></button>`;
        }).join('');
    }

    function renderCategories() {
        return state.categories.map((item) => {
            const image = item.image ? mediaMarkup(item.image, item.name, 'gif') : '';
            return `<button type="button" class="nr-gif-category" data-action="nr-gif-category" data-query="${escapeHtml(item.term || '')}">${image}<span>${escapeHtml(item.name || '')}</span></button>`;
        }).join('');
    }

    function revealLoadMore() {
        if (loadMoreScrollTop === null) return;

        const scrollTop = loadMoreScrollTop;
        const startIndex = loadMoreStartIndex;
        loadMoreScrollTop = null;
        loadMoreStartIndex = 0;

        const grid = picker.querySelector('.nr-gif-grid-wrap');
        if (!grid) return;

        grid.scrollTop = scrollTop;
        window.requestAnimationFrame(() => {
            const currentGrid = picker.querySelector('.nr-gif-grid-wrap');
            if (!currentGrid) return;

            const firstNew = currentGrid.querySelectorAll('.nr-gif-item')[startIndex];
            const top = firstNew ? Math.max(0, firstNew.offsetTop - 8) : scrollTop;
            currentGrid.scrollTo({ top, behavior: 'smooth' });
        });
    }

    function updateSearchButton() {
        const searchInput = picker.querySelector('[data-gif-search]');
        const searchButton = picker.querySelector('.nr-gif-search-btn');
        if (!searchInput || !searchButton) return;

        const canClear = state.tab === 'search' && searchInput.value.trim() !== '';
        searchButton.dataset.action = canClear ? 'gif-clear' : 'gif-search';
        searchButton.title = translate(canClear ? 'gif_clear' : 'gif_search', canClear ? 'Clear' : 'Search');
        searchButton.innerHTML = `<i class="ph ${canClear ? 'ph-x' : 'ph-magnifying-glass'}"></i>`;
    }

    function render() {
        picker.classList.toggle('open', state.open);
        chatCard.classList.toggle('gif-open', state.open);
        if (!state.open) {
            picker.innerHTML = '';
            return;
        }

        const loading = state.loading && !state.loadingMore;
        const content = state.tab === 'categories'
            ? loading
                ? `<div class="nr-gif-status"><span class="nr-gif-spinner"></span><span>${escapeHtml(translate('gif_loading', 'Loading...'))}</span></div>`
                : state.error
                    ? `<div class="nr-gif-status">${escapeHtml(translate('gif_error', 'GIFs are unavailable.'))}</div>`
                    : renderCategories() || `<div class="nr-gif-status">${escapeHtml(translate('gif_no_results', 'No results'))}</div>`
            : loading
                ? `<div class="nr-gif-status"><span class="nr-gif-spinner"></span><span>${escapeHtml(translate('gif_loading', 'Loading...'))}</span></div>`
                : state.error
                    ? `<div class="nr-gif-status">${escapeHtml(translate('gif_error', 'GIFs are unavailable.'))}</div>`
                    : renderResults() || `<div class="nr-gif-status">${escapeHtml(translate('gif_no_results', 'No results'))}</div>`;
        const more = state.tab !== 'categories' && state.next
            ? `<button type="button" class="nr-gif-more" data-action="nr-gif-more"${state.loadingMore ? ' disabled' : ''}>${escapeHtml(state.loadingMore ? translate('gif_loading_more', 'Loading...') : translate('gif_load_more', 'Load more'))}</button>`
            : '';
        const placeholder = `${translate('gif_search', 'Search')} ${translate(state.type === 'sticker' ? 'gif_type_sticker' : 'gif_type_gif', state.type === 'sticker' ? 'Stickers' : 'GIF')}`;
        const gridClass = state.tab === 'categories'
            ? ' categories'
            : state.results.length > 8
                ? ' scrollable'
                : '';
        const gridStyle = state.rowHeight > 0 ? ` style="--nr-gif-row-height:${state.rowHeight}px"` : '';

        picker.innerHTML = `<div class="nr-gif-panel">
            <div class="nr-gif-header">
                <div class="nr-gif-header-actions">
                    <div class="nr-gif-tabs">
                        <button type="button" class="nr-gif-tab${state.tab === 'popular' ? ' active' : ''}" data-action="nr-gif-tab" data-tab="popular"><i class="ph ph-fire"></i><span>${escapeHtml(translate('gif_popular', 'Popular'))}</span></button>
                        <button type="button" class="nr-gif-tab${state.tab === 'categories' ? ' active' : ''}" data-action="nr-gif-tab" data-tab="categories"><i class="ph ph-squares-four"></i><span>${escapeHtml(translate('gif_categories', 'Categories'))}</span></button>
                    </div>
                    <div class="nr-gif-controls">
                        <div class="nr-gif-types">
                            <button type="button" class="nr-gif-type${state.type === 'gif' ? ' active' : ''}" data-action="nr-gif-type" data-type="gif">${escapeHtml(translate('gif_type_gif', 'GIF'))}</button>
                            <button type="button" class="nr-gif-type${state.type === 'sticker' ? ' active' : ''}" data-action="nr-gif-type" data-type="sticker">${escapeHtml(translate('gif_type_sticker', 'Stickers'))}</button>
                        </div>
                        <button type="button" class="nr-gif-close" data-action="nr-gif-close" title="${escapeHtml(translate('gif_close', 'Close'))}"><i class="ph ph-x"></i></button>
                    </div>
                </div>
                <div class="nr-gif-input"><input type="search" data-gif-search value="${escapeHtml(state.query)}" placeholder="${escapeHtml(placeholder)}"><button type="button" class="nr-gif-search-btn"></button></div>
            </div>
            <div class="nr-gif-results"><div class="nr-gif-grid-wrap"><div class="nr-gif-grid${gridClass}"${gridStyle}>${content}</div></div>${more}</div>
            <div class="nr-gif-credit" hidden><img src="https://klipy.com/klipy-logo.png" alt="Klipy"><span>${escapeHtml(translate('gif_powered', 'Powered by Klipy'))}</span></div>
        </div>`;

        updateSearchButton();
    }

    function applyResponse(response, tab, append) {
        state.loading = false;
        state.loadingMore = false;

        if (!response || response.ok !== true) {
            state.results = [];
            state.categories = [];
            state.next = '';
            state.error = 'error';
            return;
        }

        state.error = '';
        if (tab === 'categories') {
            state.categories = Array.isArray(response.categories) ? response.categories : [];
            state.next = '';
            return;
        }

        const results = Array.isArray(response.results) ? response.results : [];
        state.results = append ? state.results.concat(results) : results;
        state.next = response.next || '';
    }

    async function request(tab, query, cursor, append) {
        if (state.loadingMore && append) return;

        const key = cacheKey(tab, query, cursor);
        if (append) {
            const grid = picker.querySelector('.nr-gif-grid-wrap');
            loadMoreScrollTop = grid ? grid.scrollTop : 0;
            loadMoreStartIndex = grid ? grid.querySelectorAll('.nr-gif-item').length : 0;
            const firstItem = grid && grid.querySelector('.nr-gif-item');
            state.rowHeight = firstItem ? firstItem.getBoundingClientRect().height : 0;
        } else {
            loadMoreScrollTop = null;
            loadMoreStartIndex = 0;
            state.rowHeight = 0;
        }

        const cached = readCache(key);
        if (cached) {
            applyResponse(cached, tab, append);
            render();
            if (append) revealLoadMore();
            return;
        }

        const requestId = ++state.request;
        state.requestKey = key;
        state.loading = !append;
        state.loadingMore = append;
        state.error = '';
        render();
        if (append && loadMoreScrollTop !== null) {
            const grid = picker.querySelector('.nr-gif-grid-wrap');
            if (grid) grid.scrollTop = loadMoreScrollTop;
        }

        let response;
        try {
            response = await fetchNui('searchGifs', {
                action: tab === 'categories' ? 'categories' : tab === 'popular' ? 'featured' : 'search',
                media: state.type,
                query,
                q: query,
                pos: cursor
            });
        } catch (error) {
            response = { ok: false, error: 'api_unavailable' };
        }

        if (requestId !== state.request) return;
        if (response && response.ok === true) writeCache(key, response);
        applyResponse(response, tab, append);
        render();
        if (append) revealLoadMore();
    }

    function setTab(tab) {
        if (!['popular', 'categories', 'search'].includes(tab)) return;

        state.request++;
        saveView();
        state.tab = tab;
        state.next = '';
        if (tab === 'popular') {
            state.query = '';
            state.lastSearch = '';
        }

        const query = tab === 'search' ? state.query : '';
        if (restoreView(tab, query)) {
            render();
            return;
        }

        state.results = [];
        state.categories = [];
        state.error = '';
        state.rowHeight = 0;
        render();
        request(tab, query, '', false);
    }

    function search(query) {
        const value = String(query || '').trim();
        state.request++;
        state.query = value;
        if (!value) {
            setTab('popular');
            return;
        }

        saveView();
        state.lastSearch = value;
        state.tab = 'search';
        state.results = [];
        state.next = '';
        state.rowHeight = 0;
        render();
        request('search', value, '', false);
    }

    function clearSearch() {
        state.query = '';
        state.lastSearch = '';
        setTab('popular');
    }

    function setType(type) {
        if (!['gif', 'sticker'].includes(type) || state.type === type) return;

        state.request++;
        saveView();
        state.type = type;
        state.tab = state.query ? 'search' : 'popular';
        state.results = [];
        state.categories = [];
        state.next = '';
        state.error = '';
        state.rowHeight = 0;
        render();
        request(state.tab, state.query, '', false);
    }

    function open() {
        if (inputArea.style.display === 'none') return;

        state.open = true;
        render();
        if (state.tab === 'categories' && !state.categories.length) {
            request('categories', '', '', false);
        } else if (state.tab === 'search' && state.query && !state.results.length) {
            request('search', state.query, '', false);
        } else if (state.tab === 'popular' && !state.results.length) {
            request('popular', '', '', false);
        }
    }

    function close() {
        state.open = false;
        state.loading = false;
        state.loadingMore = false;
        state.request++;
        button.blur();
        render();
    }

    function loadMore() {
        if (!state.next || state.loading || state.tab === 'categories') return;
        request(state.tab, state.query, state.next, true);
    }

    function select(url, title, type) {
        if (!mediaMarkup(url, title, type) || typeof window.nextReportSendGif !== 'function') return;
        if (window.nextReportSendGif(url, type, title)) close();
    }

    button.addEventListener('click', () => {
        if (state.open) close();
        else open();
    });

    picker.addEventListener('input', (event) => {
        if (event.target.hasAttribute('data-gif-search')) {
            state.query = event.target.value;
            updateSearchButton();
        }
    });

    picker.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && event.target.hasAttribute('data-gif-search')) {
            event.preventDefault();
            search(event.target.value);
        }
    });

    picker.addEventListener('click', (event) => {
        event.stopPropagation();
        const target = event.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        if (action === 'nr-gif-close') return close();
        if (action === 'nr-gif-type') return setType(target.dataset.type);
        if (action === 'nr-gif-tab') return setTab(target.dataset.tab);
        if (action === 'gif-search') return search(picker.querySelector('[data-gif-search]')?.value || '');
        if (action === 'gif-clear') return clearSearch();
        if (action === 'nr-gif-category') return search(target.dataset.query || '');
        if (action === 'nr-gif-more') return loadMore();
        if (action === 'gif-select') return select(target.dataset.url, target.dataset.title, target.dataset.type);
    });

    document.addEventListener('click', (event) => {
        if (!state.open || picker.contains(event.target) || button.contains(event.target)) return;
        close();
    });

    document.addEventListener('keydown', (event) => {
        if (state.open && event.key === 'Escape') close();
    });

    window.addEventListener('message', (event) => {
        if (event.data && (event.data.action === 'close' || event.data.action === 'open')) close();
    });

    window.nextReportGif = { open, close };
})();
