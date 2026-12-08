(function () {
    let activeDropdown = null;
    let dropdownCount = 0;

    function isTarget(select) {
        return select && select.tagName === 'SELECT' &&
            select.classList.contains('setting-select') &&
            select.dataset.customDropdownDisabled !== 'true';
    }

    function closeAll() {
        if (!activeDropdown) return;

        activeDropdown.wrapper.classList.remove('open');
        activeDropdown.list.classList.remove('open');
        activeDropdown = null;
    }

    function build(select) {
        if (!isTarget(select) || select.dataset.customDropdownInit === 'true') return null;

        const wrapper = document.createElement('div');
        const trigger = document.createElement('div');
        const triggerText = document.createElement('span');
        const arrow = document.createElement('span');
        const list = document.createElement('div');
        const dropdownId = `custom-dropdown-${++dropdownCount}`;

        wrapper.className = 'custom-dropdown';
        wrapper.dataset.dropdownId = dropdownId;
        trigger.className = 'custom-dropdown-trigger';
        trigger.tabIndex = 0;
        triggerText.className = 'custom-dropdown-trigger-text';
        arrow.className = 'custom-dropdown-arrow';
        list.className = 'custom-dropdown-list';
        list.dataset.dropdownId = dropdownId;

        function update() {
            const selected = select.options[select.selectedIndex];
            triggerText.textContent = selected ? selected.textContent.trim() : '';
            wrapper.classList.toggle('disabled', select.disabled);

            list.querySelectorAll('.custom-dropdown-option').forEach((option) => {
                option.classList.toggle('selected', option.dataset.value === select.value);
            });
        }

        function choose(option) {
            if (option.disabled) return;

            select.value = option.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            update();
            close();
        }

        function createOption(option) {
            const item = document.createElement('div');
            item.className = 'custom-dropdown-option';
            item.dataset.value = option.value;
            item.textContent = option.textContent.trim();

            if (option.disabled) {
                item.classList.add('disabled');
            } else {
                item.addEventListener('click', (event) => {
                    event.stopPropagation();
                    choose(option);
                });
            }

            return item;
        }

        function rebuild() {
            list.innerHTML = '';

            Array.from(select.children).forEach((child) => {
                if (child.tagName === 'OPTGROUP') {
                    const label = document.createElement('div');
                    label.className = 'custom-dropdown-group-label';
                    label.textContent = child.label;
                    list.appendChild(label);

                    Array.from(child.children).forEach((option) => {
                        list.appendChild(createOption(option));
                    });
                } else if (child.tagName === 'OPTION') {
                    list.appendChild(createOption(child));
                }
            });

            update();
        }

        function position() {
            const rect = trigger.getBoundingClientRect();
            list.style.top = `${rect.bottom + 4}px`;
            list.style.left = `${rect.left}px`;
            list.style.width = `${rect.width}px`;
        }

        function open() {
            if (select.disabled) return;

            closeAll();
            activeDropdown = { wrapper, list };
            wrapper.classList.add('open');
            list.classList.add('open');
            position();

            const selected = list.querySelector('.custom-dropdown-option.selected');
            if (selected) selected.scrollIntoView({ block: 'nearest' });
        }

        function close() {
            wrapper.classList.remove('open');
            list.classList.remove('open');

            if (activeDropdown && activeDropdown.wrapper === wrapper) {
                activeDropdown = null;
            }
        }

        trigger.addEventListener('click', (event) => {
            event.stopPropagation();
            wrapper.classList.contains('open') ? close() : open();
        });

        trigger.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            wrapper.classList.contains('open') ? close() : open();
        });

        list.addEventListener('click', (event) => event.stopPropagation());
        select.addEventListener('change', update);

        trigger.append(triggerText, arrow);
        wrapper.appendChild(trigger);
        document.body.appendChild(list);
        select.dataset.customDropdownInit = 'true';
        select.style.display = 'none';
        select.parentNode.insertBefore(wrapper, select.nextSibling);

        const observer = new MutationObserver(() => rebuild());
        observer.observe(select, {
            attributes: true,
            attributeFilter: ['disabled'],
            childList: true,
            characterData: true,
            subtree: true
        });

        wrapper._rebuild = rebuild;
        wrapper._update = update;
        wrapper._observer = observer;

        rebuild();
        return wrapper;
    }

    function ensure(select) {
        if (!isTarget(select)) return null;

        const wrapper = select.nextElementSibling;
        if (wrapper && wrapper.classList.contains('custom-dropdown')) return wrapper;
        return build(select);
    }

    window.initCustomDropdowns = function () {
        document.querySelectorAll('select.setting-select').forEach(ensure);
    };

    window.refreshCustomDropdown = function (id) {
        const select = document.getElementById(id);
        const wrapper = select && ensure(select);
        if (wrapper) wrapper._rebuild();
    };

    window.syncCustomDropdown = function (id) {
        const select = document.getElementById(id);
        const wrapper = select && ensure(select);
        if (wrapper) wrapper._update();
    };

    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeAll();
    });
    window.addEventListener('resize', () => {
        if (activeDropdown) {
            const rect = activeDropdown.wrapper.getBoundingClientRect();
            activeDropdown.list.style.top = `${rect.bottom + 4}px`;
            activeDropdown.list.style.left = `${rect.left}px`;
            activeDropdown.list.style.width = `${rect.width}px`;
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', window.initCustomDropdowns);
    } else {
        window.initCustomDropdowns();
    }
})();
