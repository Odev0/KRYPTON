(function () {
    const panel = document.getElementById('decoration-interface');
    if (!panel) return;

    const categories = document.getElementById('decoration-categories');
    const categoryNav = document.querySelector('.decoration-category-nav');
    const categoryScrollHint = document.getElementById('decoration-category-scroll-hint');
    const items = document.getElementById('decoration-items');
    const main = document.querySelector('.decoration-main');
    const objectsFull = document.getElementById('decoration-objects-full');
    const search = document.getElementById('decoration-search');
    const count = document.getElementById('decoration-item-count');
    const objectCountTab = document.getElementById('decoration-object-count-tab');
    const objectCountFull = document.getElementById('decoration-object-count-full');
    const purchasedItems = document.getElementById('decoration-purchased-items');
    const purchasedCountTab = document.getElementById('decoration-purchased-count-tab');
    const purchasedCountFull = document.getElementById('decoration-purchased-count-full');
    const catalogView = document.getElementById('decoration-catalog-view');
    const objectsView = document.getElementById('decoration-objects-view');
    const purchasedView = document.getElementById('decoration-purchased-view');
    const tabs = document.querySelectorAll('[data-decoration-tab]');
    const catalogTab = document.querySelector('[data-decoration-tab="catalog"]');
    const purchasedTab = document.querySelector('[data-decoration-tab="purchased"]');
    const constructionToggle = document.getElementById('decoration-construction-toggle');
    const placementVisibilityButton = document.getElementById('decoration-placement-visibility');
    const constructionExitButton = document.getElementById('decoration-construction-exit');
    const closeButton = document.getElementById('decoration-close');

    let catalog = [];
    let purchased = {};
    let layoutObjects = [];
    let activeCategory = 'all';
    let activeSpace = 'interior';
    let selectedItem = null;
    let activeTab = 'objects';
    let catalogEnabled = false;
    let buyEnabled = false;
    let isAdmin = false;
    let constructionMode = false;
    let placementActive = false;
    let placementMenuHidden = false;
    let catalogLoading = false;
    let catalogMore = false;
    let constructionItemCount = 0;
    let visibleLimit = 80;
    let wheelTarget = 0;
    let wheelFrame = 0;
    const pageSize = 80;
    const tileWidth = 112;
    const tileGap = 10;
    const constructionMaxWidth = 1520;
    const constructionBorder = 2;
    let apiBase = 'https://api.nextcorestudio.com/props/';
    const pendingPurchases = new Set();

    function text(key, fallback) {
        const value = window.translations && window.translations[key];
        return typeof value === 'string' && value !== '' ? value : fallback;
    }

    function applyTranslations() {
        panel.querySelectorAll('[data-translate]').forEach(element => {
            element.textContent = text(element.dataset.translate, element.textContent);
        });
        search.placeholder = text('myhome_search_furniture', 'Search furniture...');
        closeButton.title = text('myhome_close', 'Close');
        const modeKey = constructionMode ? 'myhome_exit_construction_mode' : 'myhome_construction_mode';
        const modeFallback = constructionMode ? 'Exit build mode' : 'Build mode';
        constructionToggle.title = text(modeKey, modeFallback);
        constructionToggle.querySelector('span').textContent = text(modeKey, modeFallback);
        constructionExitButton.title = text('back', 'Return to menu');
        updatePlacementVisibility();
    }

    function updatePlacementVisibility() {
        const hidden = panel.classList.contains('nh-interface-minimized');
        const icon = placementVisibilityButton.querySelector('.nh-placement-minimize-icon');
        const key = hidden ? 'myhome_show_menu' : 'myhome_hide_menu';
        const fallback = hidden ? 'Show menu' : 'Hide menu';

        placementVisibilityButton.title = text(key, fallback);
        icon.setAttribute('class', `nh-placement-minimize-icon${hidden ? ' is-hidden' : ''}`);
        document.body.classList.toggle('nh-decoration-construction-minimized', constructionMode && hidden);
    }

    function post(name, data) {
        const resource = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'next_housing';
        return $.post(`https://${resource}/${name}`, JSON.stringify(data || {}));
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>'"]/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[character]));
    }

    function icon(category) {
        const icons = {
            salon: 'ph-couch', tables: 'ph-table', electronique: 'ph-monitor', lumiere: 'ph-lightbulb',
            decoration: 'ph-sparkle', loisirs: 'ph-game-controller', cuisine: 'ph-coffee', rangement: 'ph-archive',
            bureau: 'ph-briefcase', chambre: 'ph-bed', exterieur: 'ph-tree', plante: 'ph-plant'
        };
        icons.salle_de_bain = 'ph-bathtub';
        return icons[category] || 'ph-cube';
    }

    function labelCategory(category) {
        const labels = {
            salon: ['myhome_category_living_room', 'Living room'],
            tables: ['myhome_category_tables', 'Tables'],
            electronique: ['myhome_category_electronics', 'Electronics'],
            lumiere: ['myhome_category_lighting', 'Lighting'],
            decoration: ['myhome_category_decorations', 'Decorations'],
            loisirs: ['myhome_category_leisure', 'Leisure'],
            cuisine: ['myhome_category_kitchen', 'Kitchen'],
            rangement: ['myhome_category_storage', 'Storage'],
            bureau: ['myhome_category_office', 'Office'],
            chambre: ['myhome_category_bedroom', 'Bedroom'],
            exterieur: ['myhome_category_outdoor', 'Outdoor'],
            plante: ['myhome_category_plants', 'Plants']
        };
        labels.salle_de_bain = ['myhome_category_bathroom', 'Bathroom'];
        const label = labels[category];
        return label ? text(label[0], label[1]) : category;
    }

    function imageUrl(item) {
        const images = item && item.images;
        const path = images && (images.thumbnail || images.preview);
        if (!path) return '';
        return /^https?:\/\//i.test(path) ? path : `${apiBase}${String(path).replace(/^\/+/, '')}`;
    }

    function loadMore() {
        if (catalogLoading || !catalogMore) return;
        catalogLoading = true;
        post('decoration:catalogNext').done(result => {
            if (result && result.success === false) catalogLoading = false;
        }).fail(() => {
            catalogLoading = false;
        });
    }

    function mergeCatalog(page, append) {
        const next = append ? catalog.slice() : [];
        const ids = new Set(next.map(item => String(item.id || item.model || '')));
        (Array.isArray(page) ? page : []).forEach(item => {
            const id = String(item && (item.id || item.model) || '');
            if (!id || ids.has(id)) return;
            ids.add(id);
            next.push(item);
        });
        catalog = next;
    }

    function spaceMatch(item) {
        if (!item || !item.placement || item.placement === 'any') return true;
        if (activeCategory === 'exterieur') return item.placement === 'exterieur';
        return activeSpace === 'exterior' ? item.placement === 'exterieur' : item.placement === 'interieur';
    }

    function constructionLayout() {
        const compact = window.innerWidth <= 700;
        const panelPadding = compact ? 16 : 56;
        const sideSpace = compact ? 16 : 64;
        return {
            panelPadding,
            maxWidth: Math.min(constructionMaxWidth, window.innerWidth - sideSpace)
        };
    }

    function tileLayout(count) {
        const layout = constructionLayout();
        const maxWidth = layout.maxWidth;
        const viewportWidth = Math.max(0, maxWidth - layout.panelPadding - constructionBorder);
        const viewportColumns = Math.floor((viewportWidth + tileGap) / (tileWidth + tileGap));
        return Math.max(2, viewportColumns, Math.ceil(count / 2));
    }

    function updateCategoryScrollHint() {
        const overflow = categories.scrollWidth - categories.clientWidth;
        const canScroll = overflow > 6;
        const atEnd = categories.scrollLeft >= overflow - 4;
        categoryNav.classList.toggle('has-overflow', constructionMode && canScroll && !atEnd);
    }

    function updatePurchaseCounters() {
        const visible = buyEnabled;
        purchasedCountTab.style.display = visible ? '' : 'none';
        purchasedCountFull.style.display = visible ? '' : 'none';
        purchasedCountTab.textContent = visible
            ? Object.values(purchased).reduce((total, amount) => total + Number(amount || 0), 0)
            : '';
        if (!visible) purchasedCountFull.textContent = '';
    }

    function resizeConstructionPanel(columns) {
        if (!constructionMode) return;
        if (placementMenuHidden) {
            if (panel.style.width) panel.style.removeProperty('width');
            return;
        }
        const layout = constructionLayout();
        const contentWidth = columns * tileWidth + (columns - 1) * tileGap;
        const width = `${Math.min(layout.maxWidth, contentWidth + layout.panelPadding + constructionBorder)}px`;
        if (panel.style.width !== width) panel.style.width = width;
    }

    function placeholderTiles(count, columns) {
        const total = columns * 2;
        const firstRowCount = Math.min(count, columns);
        const secondRowCount = Math.max(0, count - columns);
        let markup = '';
        for (let index = count; index < total; index += 1) {
            const row = Math.floor(index / columns);
            const column = index % columns;
            const rowCount = row === 0 ? firstRowCount : secondRowCount;
            const distance = Math.max(1, columns - rowCount);
            const progress = Math.min(1, Math.max(0, (column - rowCount + 1) / distance));
            const fade = Math.min(1, Math.max(0, (progress - 0.45) / 0.55));
            const opacity = (0.82 - fade * 0.14).toFixed(2);
            markup += `<span class="decoration-item decoration-item-placeholder" style="--decoration-placeholder-opacity:${opacity}"></span>`;
        }
        return markup;
    }

    function renderCategories() {
        const roomOrder = ['cuisine', 'salon', 'salle_de_bain', 'chambre', 'bureau'];
        const otherOrder = ['decoration', 'rangement', 'tables', 'electronique', 'lumiere', 'plante', 'loisirs', 'exterieur'];
        const order = [...roomOrder, ...otherOrder];
        const counts = {};
        if (constructionMode && buyEnabled) {
            for (const item of catalog) {
                const amount = Number(purchased[item.model]) || 0;
                if (amount <= 0 || !spaceMatch(item)) continue;
                counts.all = (counts.all || 0) + amount;
                counts[item.category] = (counts[item.category] || 0) + amount;
            }
        }
        const names = (constructionMode ? order : [...new Set(catalog.map(item => item.category).filter(Boolean))]).sort((a, b) => {
            const aIndex = order.indexOf(a);
            const bIndex = order.indexOf(b);
            return (aIndex === -1 ? order.length : aIndex) - (bIndex === -1 ? order.length : bIndex);
        });
        const allLabel = constructionMode ? text('myhome_all_objects', 'All your objects') : text('myhome_all_catalog', 'All catalog');
        const allCount = counts.all || 0;
        const allCountMarkup = allCount > 0 ? `<span class="decoration-category-count">${allCount}</span>` : '';
        categories.innerHTML = `<button type="button" class="sidebar-item decoration-category ${activeTab === (constructionMode ? 'purchased' : 'catalog') && activeCategory === 'all' ? 'active' : ''}" data-category="all"><i class="ph ph-squares-four"></i><span>${escapeHtml(allLabel)}</span>${allCountMarkup}</button>`;
        let separatorAdded = false;
        names.forEach(category => {
            if (!separatorAdded && !roomOrder.includes(category)) {
                categories.insertAdjacentHTML('beforeend', '<div class="decoration-category-divider"></div>');
                separatorAdded = true;
            }
            const active = activeTab === (constructionMode ? 'purchased' : 'catalog') && activeCategory === category;
            const count = counts[category] || 0;
            const countMarkup = count > 0 ? `<span class="decoration-category-count">${count}</span>` : '';
            categories.insertAdjacentHTML('beforeend', `<button type="button" class="sidebar-item decoration-category ${active ? 'active' : ''}" data-category="${escapeHtml(category)}"><i class="ph ${icon(category)}"></i><span>${escapeHtml(labelCategory(category))}</span>${countMarkup}</button>`);
        });
        updateCategoryScrollHint();
        categories.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
            activeCategory = button.dataset.category;
            setTab(constructionMode ? 'purchased' : 'catalog');
            visibleLimit = pageSize;
            renderCategories();
            constructionMode ? renderPurchased() : renderItems();
        }));
    }

    function renderItems() {
        if (catalogLoading && !catalog.length) {
            items.classList.add('is-loading');
            count.textContent = text('myhome_loading', 'Loading...');
            items.innerHTML = `<div class="decoration-empty decoration-loading"><i class="ph ph-spinner"></i><span>${escapeHtml(text('myhome_loading_catalog', 'Loading catalog...'))}</span></div>`;
            return;
        }

        items.classList.remove('is-loading');
        const query = (search.value || '').trim().toLowerCase();
        const visible = catalog.filter(item => {
            const placementMatch = spaceMatch(item);
            const categoryMatch = activeCategory === 'all' || item.category === activeCategory;
            const queryMatch = !query || `${item.label} ${item.model}`.toLowerCase().includes(query);
            return placementMatch && categoryMatch && queryMatch;
        });

        const countKey = visible.length === 1 ? 'myhome_item_count' : 'myhome_items_count';
        const countFallback = visible.length === 1 ? '%s item' : '%s items';
        count.textContent = text(countKey, countFallback).replace('%s', visible.length);
        const columns = tileLayout(visible.length);
        items.style.setProperty('--decoration-columns', columns);
        const canSelect = constructionMode && !placementActive && (!buyEnabled || isAdmin);
        const cards = visible.slice(0, visibleLimit).map(item => {
            let price = '';
            if (buyEnabled) {
                const amount = Number(item.price);
                price = Number.isFinite(amount) && amount > 0
                    ? typeof window.formatPrice === 'function' ? window.formatPrice(amount) : `${amount} ${window.currencySymbol || '$'}`
                    : text('myhome_unavailable_price', 'Price unavailable');
            }
            const priceMarkup = price
                ? `<span class="decoration-item-price">${escapeHtml(price)}</span>`
                : '';
            const canBuy = buyEnabled && !constructionMode && !pendingPurchases.has(String(item.id));
            const clickable = canBuy || canSelect;
            return `<button type="button" class="decoration-item ${selectedItem && selectedItem.id === item.id ? 'selected' : ''}${clickable ? '' : ' is-browse-only'}" data-id="${escapeHtml(item.id)}"${clickable ? '' : ' disabled'}>
            <span class="decoration-item-preview"><i class="ph ${icon(item.category)}"></i><img data-preview-id="${escapeHtml(item.id)}" src="${escapeHtml(imageUrl(item))}" alt="" loading="lazy"></span>
            <span class="decoration-item-label"><span class="decoration-item-name">${escapeHtml(item.label || item.model || text('myhome_object', 'Object'))}</span>${priceMarkup}</span>
        </button>`;
        }).join('');
        items.innerHTML = cards + (constructionMode ? placeholderTiles(visible.length, columns) : '');
        items.querySelectorAll('[data-id]').forEach(button => button.addEventListener('click', () => {
            const item = catalog.find(entry => String(entry.id) === String(button.dataset.id));
            if (!item) return;
            if (buyEnabled && !constructionMode) {
                const id = String(item.id);
                if (pendingPurchases.has(id)) return;
                pendingPurchases.add(id);
                renderItems();
                post('decoration:buy', { id: item.id }).always(() => {
                    pendingPurchases.delete(id);
                    renderItems();
                });
                return;
            }
            if (!canSelect) return;
            selectedItem = item;
            renderItems();
            post('decoration:add', { id: selectedItem.id, construction: true });
        }));
        items.querySelectorAll('[data-preview-id]').forEach(element => {
            const preview = element.parentElement;
            element.onload = () => preview.classList.add('has-image');
            element.onerror = () => {
                preview.classList.remove('has-image');
                element.removeAttribute('src');
            };
        });

        if (catalogMore && !catalogLoading && main.scrollHeight <= main.clientHeight + 240) {
            loadMore();
        }
    }

    function renderPurchased() {
        const query = (search.value || '').trim().toLowerCase();
        const visible = catalog.filter(item => {
            const amount = Number(purchased[item.model]);
            const placementMatch = spaceMatch(item);
            const categoryMatch = activeCategory === 'all' || item.category === activeCategory;
            const queryMatch = !query || `${item.label} ${item.model}`.toLowerCase().includes(query);
            const available = constructionMode && !buyEnabled ? true : amount > 0;
            return available && placementMatch && categoryMatch && queryMatch;
        });
        constructionItemCount = visible.length;
        const rendered = constructionMode && !buyEnabled ? visible.slice(0, visibleLimit) : visible;
        const canSelect = constructionMode && !placementActive;
        updatePurchaseCounters();
        if (buyEnabled) purchasedCountFull.textContent = visible.reduce((total, item) => total + Number(purchased[item.model] || 0), 0);
        const columns = tileLayout(rendered.length);
        resizeConstructionPanel(columns);
        purchasedItems.style.setProperty('--decoration-columns', columns);
        const empty = constructionMode
            ? `<div class="decoration-empty decoration-purchased-empty"><div class="decoration-empty-box"><i class="ph ph-package"></i><div class="decoration-empty-copy"><span>${escapeHtml(text('myhome_no_available_objects', 'No objects available in this category.'))}</span>${buyEnabled ? `<span>${escapeHtml(text('myhome_buy_to_place', 'Buy furniture from the catalog to place it.'))}</span>` : ''}</div></div></div>`
            : `<div class="decoration-empty">${escapeHtml(text('myhome_no_purchased_objects', 'No purchased objects'))}</div>`;
        const cards = rendered.length ? rendered.map(item => {
            const amount = Number(purchased[item.model]) || 0;
            const clickable = canSelect;
            const stock = buyEnabled ? `<span class="decoration-item-stock">×${amount}</span>` : '';
            return `<button type="button" class="decoration-item${clickable ? '' : ' is-browse-only'}" data-purchased-id="${escapeHtml(item.id)}"${clickable ? '' : ' disabled'}>
                <span class="decoration-item-preview"><i class="ph ${icon(item.category)}"></i><img data-purchased-preview-id="${escapeHtml(item.id)}" src="${escapeHtml(imageUrl(item))}" alt="" loading="lazy"></span>
                <span class="decoration-item-label"><span class="decoration-item-name">${escapeHtml(item.label || item.model || text('myhome_object', 'Object'))}</span>${stock}</span>
            </button>`;
        }).join('') : empty;
        purchasedItems.innerHTML = rendered.length
            ? cards + (constructionMode ? placeholderTiles(rendered.length, columns) : '')
            : constructionMode ? placeholderTiles(0, columns) + cards : cards;
        purchasedItems.querySelectorAll('[data-purchased-id]').forEach(button => button.addEventListener('click', () => {
            if (!canSelect) return;
            const data = { id: button.dataset.purchasedId, construction: true };
            if (buyEnabled) data.purchased = true;
            post('decoration:add', data);
        }));
        purchasedItems.querySelectorAll('[data-purchased-preview-id]').forEach(element => {
            const preview = element.parentElement;
            element.onload = () => preview.classList.add('has-image');
            element.onerror = () => {
                preview.classList.remove('has-image');
                element.removeAttribute('src');
            };
        });
    }

    function renderObjectList(visibleObjects) {
        const canMove = constructionMode && !placementActive;
        objectsFull.innerHTML = visibleObjects.length ? visibleObjects.map(object => {
            const item = catalog.find(entry => entry.model === object.model);
            return `<div class="decoration-object">
                <span class="decoration-object-name">${escapeHtml(item ? item.label : text('myhome_decorative_object', 'Decorative object'))}</span>
                <span class="decoration-object-actions">
                    <button type="button" title="${escapeHtml(text('myhome_move', 'Move'))}" data-move="${escapeHtml(object.id)}"${canMove ? '' : ' disabled'}><i class="ph ph-arrows-out-cardinal"></i></button>
                    <button type="button" title="${escapeHtml(text('myhome_remove', 'Remove'))}" data-remove="${escapeHtml(object.id)}"><i class="ph ph-trash"></i></button>
                </span>
            </div>`;
        }).join('') : `<div class="decoration-empty">${escapeHtml(text('myhome_no_objects', 'No objects placed'))}</div>`;

        objectsFull.querySelectorAll('[data-move]').forEach(button => button.addEventListener('click', () => {
            if (canMove) post('decoration:move', { id: button.dataset.move, construction: true });
        }));
        objectsFull.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => post('decoration:remove', { id: button.dataset.remove })));
    }

    function renderObjects() {
        const visibleObjects = layoutObjects.filter(object => object.space === activeSpace);
        objectCountTab.textContent = visibleObjects.length;
        objectCountFull.textContent = visibleObjects.length;
        updatePurchaseCounters();
        renderObjectList(visibleObjects);
    }

    function setTab(tab) {
        if (constructionMode) {
            activeTab = 'purchased';
        } else if (tab === 'catalog' && catalogEnabled) {
            activeTab = 'catalog';
        } else if (tab === 'purchased' && catalogEnabled) {
            activeTab = 'purchased';
        } else {
            activeTab = 'objects';
        }
        tabs.forEach(button => button.classList.toggle('active', button.dataset.decorationTab === activeTab));
        catalogView.classList.toggle('active', activeTab === 'catalog');
        objectsView.classList.toggle('active', activeTab === 'objects');
        purchasedView.classList.toggle('active', activeTab === 'purchased');
    }

    function setPlacementMenuHidden(hidden) {
        if (!panel.classList.contains('show')) return;
        placementMenuHidden = hidden === true;
        panel.classList.toggle('nh-interface-minimized', placementMenuHidden);
        panel.style.removeProperty('width');
        if (!placementMenuHidden && constructionMode) renderPurchased();
        updatePlacementVisibility();
    }

    function setConstructionMode(enabled) {
        const nextMode = enabled === true;
        if (constructionMode === nextMode) return;
        if (!nextMode && panel.classList.contains('show')) panel.classList.add('decoration-ready');
        constructionMode = nextMode;
        if (!constructionMode) {
            placementMenuHidden = false;
            panel.classList.remove('nh-interface-minimized');
            panel.style.removeProperty('width');
        }
        panel.classList.toggle('decoration-construction-mode', constructionMode);
        document.body.classList.toggle('nh-decoration-construction-mode', constructionMode && panel.classList.contains('show'));
        document.body.classList.toggle('nh-decoration-construction-minimized', constructionMode && panel.classList.contains('nh-interface-minimized'));
        constructionToggle.classList.toggle('active', constructionMode);
        const modeKey = constructionMode ? 'myhome_exit_construction_mode' : 'myhome_construction_mode';
        const modeFallback = constructionMode ? 'Exit build mode' : 'Build mode';
        constructionToggle.title = text(modeKey, modeFallback);
        constructionToggle.querySelector('span').textContent = text(modeKey, modeFallback);

        if (!constructionMode && wheelFrame) {
            cancelAnimationFrame(wheelFrame);
            wheelFrame = 0;
        }

        if (constructionMode) {
            visibleLimit = pageSize;
            main.scrollLeft = 0;
            setTab('purchased');
        } else {
            setTab(catalogEnabled ? 'catalog' : 'objects');
        }

        renderCategories();
        if (!panel.classList.contains('show')) return;
        if (constructionMode) {
            renderPurchased();
        } else if (activeTab === 'catalog') {
            renderItems();
        } else if (activeTab === 'objects') {
            renderObjects();
        } else {
            renderPurchased();
        }
    }

    function updateCatalogAccess(enabled) {
        catalogEnabled = enabled === true;
        catalogTab.style.display = catalogEnabled ? '' : 'none';
        purchasedTab.style.display = catalogEnabled ? '' : 'none';
        if (!catalogEnabled) {
            setConstructionMode(false);
            setTab('objects');
        }
    }

    function open(data) {
        placementActive = false;
        panel.classList.remove('decoration-ready');
        placementMenuHidden = false;
        panel.classList.remove('decoration-placement-active');
        if (data.mediaUrl) apiBase = data.mediaUrl;
        if (data.translations) {
            window.translations = data.translations;
            window.currentLocale = data.locale || 'en';
        }
        applyTranslations();
        updateCatalogAccess(data.catalogEnabled === true);
        buyEnabled = data.buyEnabled === true;
        isAdmin = data.admin === true;
        if (Array.isArray(data.catalog)) {
            catalog = data.catalog;
            catalogLoading = data.catalogLoading === true;
            catalogMore = data.catalogDone !== true;
        } else if (!catalog.length) {
            catalogLoading = true;
            catalogMore = true;
        }
        layoutObjects = data.objects || [];
        purchased = data.purchased || {};
        updatePurchaseCounters();
        activeCategory = 'all';
        activeSpace = data.space || 'interior';
        selectedItem = null;
        visibleLimit = pageSize;
        setConstructionMode(false);
        setTab(catalogEnabled ? 'catalog' : 'objects');
        panel.classList.remove('nh-interface-minimized');
        main.scrollTop = 0;
        categories.scrollTop = 0;
        renderCategories();
        if (activeTab === 'catalog') {
            renderItems();
        } else if (activeTab === 'objects') {
            renderObjects();
        } else {
            renderPurchased();
        }
        panel.classList.add('show');
        panel.style.display = 'flex';
    }

    function close() {
        panel.classList.remove('show');
        panel.style.display = 'none';
        catalog = [];
        purchased = {};
        catalogLoading = false;
        catalogMore = false;
        selectedItem = null;
        placementActive = false;
        placementMenuHidden = false;
        catalogEnabled = false;
        constructionItemCount = 0;
        panel.classList.remove('decoration-ready');
        panel.classList.remove('decoration-placement-active');
        panel.classList.remove('nh-interface-minimized');
        setConstructionMode(false);
        catalogTab.style.display = '';
        items.classList.remove('is-loading');
    }

    let resizeFrame = 0;
    window.addEventListener('resize', () => {
        if (resizeFrame || !constructionMode || !panel.classList.contains('show')) return;
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = 0;
            if (constructionMode && panel.classList.contains('show')) renderPurchased();
        });
    });
    panel.addEventListener('transitionend', event => {
        if (event.target === panel && event.propertyName === 'width') updateCategoryScrollHint();
    });

    search.addEventListener('input', () => {
        visibleLimit = pageSize;
        if (constructionMode || activeTab === 'purchased') {
            renderPurchased();
        } else if (activeTab === 'catalog') {
            renderItems();
        }
    });
    main.addEventListener('scroll', () => {
        if (constructionMode) {
            if (main.scrollLeft + main.clientWidth < main.scrollWidth - 120) return;
            if (visibleLimit < constructionItemCount) {
                visibleLimit += pageSize;
                renderPurchased();
                return;
            }
            loadMore();
            return;
        }
        if (activeTab !== 'catalog') return;
        if (main.scrollTop + main.clientHeight < main.scrollHeight - 240) return;
        const query = (search.value || '').trim().toLowerCase();
        const total = catalog.filter(item => {
            const placementMatch = spaceMatch(item);
            const categoryMatch = activeCategory === 'all' || item.category === activeCategory;
            const queryMatch = !query || `${item.label} ${item.model}`.toLowerCase().includes(query);
            return placementMatch && categoryMatch && queryMatch;
        }).length;
        if (visibleLimit < total) {
            visibleLimit += pageSize;
            renderItems();
            return;
        }
        loadMore();
    });
    main.addEventListener('wheel', event => {
        if (!constructionMode || main.scrollWidth <= main.clientWidth) return;
        event.preventDefault();
        const delta = event.deltaY || event.deltaX;
        const maxScroll = main.scrollWidth - main.clientWidth;
        if (!wheelFrame) wheelTarget = main.scrollLeft;
        wheelTarget = Math.max(0, Math.min(maxScroll, wheelTarget + delta));
        if (wheelFrame) return;

        const move = () => {
            const distance = wheelTarget - main.scrollLeft;
            if (Math.abs(distance) < 0.5) {
                main.scrollLeft = wheelTarget;
                wheelFrame = 0;
                return;
            }
            main.scrollLeft += distance * 0.32;
            wheelFrame = requestAnimationFrame(move);
        };

        wheelFrame = requestAnimationFrame(move);
    }, { passive: false });
    categories.addEventListener('wheel', event => {
        if (!constructionMode || categories.scrollWidth <= categories.clientWidth) return;
        event.preventDefault();
        categories.scrollBy({
            left: event.deltaY || event.deltaX,
            behavior: 'smooth'
        });
    }, { passive: false });
    categories.addEventListener('scroll', updateCategoryScrollHint, { passive: true });
    categoryScrollHint.addEventListener('click', () => categories.scrollBy({
        left: categories.clientWidth * 0.7,
        behavior: 'smooth'
    }));
    tabs.forEach(button => button.addEventListener('click', () => {
        setTab(button.dataset.decorationTab);
        renderCategories();
        if (activeTab === 'catalog') renderItems();
        if (activeTab === 'purchased') renderPurchased();
    }));
    closeButton.addEventListener('click', () => post('decoration:close'));
    placementVisibilityButton.addEventListener('click', () => setPlacementMenuHidden(!panel.classList.contains('nh-interface-minimized')));
    constructionToggle.addEventListener('click', () => setConstructionMode(!constructionMode));
    constructionExitButton.addEventListener('click', () => {
        if (placementActive) {
            post('decoration:cancel').always(() => setConstructionMode(false));
            return;
        }
        setConstructionMode(false);
    });
    document.addEventListener('click', () => {
        if (!panel.classList.contains('show')) return;
        placementMenuHidden = panel.classList.contains('nh-interface-minimized');
        updatePlacementVisibility();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !placementActive && panel.style.display !== 'none') post('decoration:close');
    });

    window.addEventListener('message', event => {
        const data = event.data || {};
        if (data.translations) {
            window.translations = data.translations;
            window.currentLocale = data.locale || window.currentLocale || 'en';
            applyTranslations();
            if (panel.classList.contains('show')) {
                renderCategories();
                if (constructionMode || activeTab === 'purchased') {
                    renderPurchased();
                } else if (activeTab === 'catalog') {
                    renderItems();
                } else {
                    renderObjects();
                }
            }
        }
        if (data.type === 'openDecoration') open(data);
        if (data.type === 'closeDecoration') close();
        if (data.type === 'decorationCatalog') {
            if (data.mediaUrl) apiBase = data.mediaUrl;
            mergeCatalog(data.catalog, data.append === true);
            if (constructionMode && data.append === true) {
                visibleLimit = Math.min(catalog.length, visibleLimit + pageSize);
            }
            catalogLoading = false;
            catalogMore = data.done !== true;
            renderCategories();
            if (constructionMode || activeTab === 'purchased') {
                renderPurchased();
            } else if (activeTab === 'catalog') {
                renderItems();
            }
        }
        if (data.type === 'decorationCatalogEnabled') updateCatalogAccess(data.enabled === true);
        if (data.type === 'decorationBuyEnabled') {
            buyEnabled = data.enabled === true;
            updatePurchaseCounters();
            renderCategories();
            if (constructionMode || activeTab === 'purchased') {
                renderPurchased();
            } else if (activeTab === 'catalog') {
                renderItems();
            }
        }
        if (data.type === 'decorationObjects') {
            layoutObjects = data.objects || [];
            purchased = data.purchased || purchased;
            renderCategories();
            renderObjects();
            if (constructionMode || activeTab === 'purchased') renderPurchased();
        }
        if (data.type === 'decorationSaved') {
            layoutObjects = data.objects || layoutObjects;
            purchased = data.purchased || purchased;
            renderCategories();
            renderObjects();
            if (constructionMode || activeTab === 'purchased') renderPurchased();
        }
        if (data.type === 'decorationPurchased') {
            purchased = data.purchased || {};
            updatePurchaseCounters();
            renderCategories();
            if (constructionMode || activeTab === 'purchased') {
                renderPurchased();
            } else if (activeTab === 'catalog') {
                renderItems();
            }
        }
        if (data.type === 'decorationPlacement') {
            placementActive = data.active === true;
            panel.classList.toggle('decoration-placement-active', placementActive);
            panel.classList.toggle('nh-interface-minimized', placementMenuHidden);
            updatePlacementVisibility();
            panel.style.display = panel.classList.contains('show') ? 'flex' : 'none';
            renderObjects();
            if (constructionMode || activeTab === 'purchased') {
                renderPurchased();
            } else if (activeTab === 'catalog') {
                renderItems();
            }
        }
    });
})();
