(function () {
    if (window.__adminWorkspaceEnhanced) {
        return;
    }

    window.__adminWorkspaceEnhanced = true;

    const currentPage = (window.location.pathname.split('/').pop() || '').toLowerCase();
    const storageKeys = {
        sidebar: 'capstone-admin-sidebar',
        maintenance: 'capstone-admin-maintenance',
        settings: 'capstone-admin-settings'
    };

    let activeSearchHandler = null;
    let toastStack = null;

    function normalizeText(value) {
        return (value || '').replace(/\s+/g, ' ').trim();
    }

    function escapeHtml(value) {
        const div = document.createElement('div');
        div.textContent = value == null ? '' : String(value);
        return div.innerHTML;
    }

    function slugify(value) {
        return normalizeText(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    function toTitleCase(value) {
        return normalizeText(value).replace(/\w\S*/g, (part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase());
    }

    function initialsFor(name) {
        const parts = normalizeText(name).split(' ').filter(Boolean);
        if (!parts.length) {
            return 'RH';
        }

        return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
    }

    function formatDisplayDate(value) {
        if (!value) {
            return '';
        }

        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function formatDateTime(value) {
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }

        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    function todayInputValue() {
        return new Date().toISOString().slice(0, 10);
    }

    function currentDateTimeInputValue() {
        return new Date().toISOString().slice(0, 16);
    }

    function deriveAcademicYear() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        return month >= 5 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
    }

    function pageIcon(title) {
        const normalized = normalizeText(title).toLowerCase();
        if (/dashboard|overview/.test(normalized)) return 'fa-chart-pie';
        if (/user/.test(normalized)) return 'fa-users-gear';
        if (/project|inventory/.test(normalized)) return 'fa-box-archive';
        if (/title/.test(normalized)) return 'fa-file-signature';
        if (/report/.test(normalized)) return 'fa-chart-line';
        if (/repos|document/.test(normalized)) return 'fa-folder-tree';
        if (/announce/.test(normalized)) return 'fa-bullhorn';
        if (/setting/.test(normalized)) return 'fa-sliders';
        if (/access|maint/.test(normalized)) return 'fa-shield-halved';
        if (/notification/.test(normalized)) return 'fa-bell';
        return 'fa-compass';
    }

    function searchPlaceholder() {
        const map = {
            'dashboard.html': 'Search department stats, projects, and health details',
            'users.html': 'Search people, roles, or departments',
            'projects.html': 'Search inventory records, keywords, or advisers',
            'title-checker.html': 'Search titles, matches, or decision history',
            'reports.html': 'Search charts, advisers, or report tables',
            'repository.html': 'Search files, projects, or owners',
            'announcements.html': 'Search active and archived announcements',
            'settings.html': 'Search settings, tabs, or backup records',
            'maintenance.html': 'Search logs, updates, or control actions',
            'notifications.html': 'Search alerts, activity, or messages'
        };

        return map[currentPage] || 'Search this workspace';
    }

    function getSidebarLinks() {
        return Array.from(document.querySelectorAll('.sidebar-nav a'));
    }

    function getDashboardHref() {
        const dashboardLink = getSidebarLinks().find((link) => /dashboard/i.test(normalizeText(link.textContent)));
        return dashboardLink ? dashboardLink.getAttribute('href') : '../admin/dashboard.html';
    }

    function getSettingsHref() {
        const settingsLink = getSidebarLinks().find((link) => /setting/i.test(normalizeText(link.textContent)));
        return settingsLink ? settingsLink.getAttribute('href') : '../admin/settings.html';
    }

    function getNotificationsHref() {
        const notificationsLink = getSidebarLinks().find((link) => /notification/i.test(normalizeText(link.textContent)));
        return notificationsLink ? notificationsLink.getAttribute('href') : '../admin/notifications.html';
    }

    function readVisibleTitle() {
        return normalizeText(document.querySelector('.page-title h1')?.textContent || document.querySelector('.admin-page-hero h1')?.textContent || 'Research Head Workspace');
    }

    function buildSidebarOverlay() {
        if (document.querySelector('.admin-sidebar-overlay')) {
            return;
        }

        const overlay = document.createElement('div');
        overlay.className = 'admin-sidebar-overlay';
        overlay.addEventListener('click', () => {
            document.body.classList.remove('admin-sidebar-open');
        });
        document.body.appendChild(overlay);
    }

    function enhanceSidebarNavigation() {
        getSidebarLinks().forEach((link) => {
            const label = normalizeText(link.textContent);
            if (!link.querySelector('.sidebar-link-label')) {
                Array.from(link.childNodes).forEach((node) => {
                    if (node.nodeType === Node.TEXT_NODE && normalizeText(node.textContent)) {
                        node.remove();
                    }
                });

                const span = document.createElement('span');
                span.className = 'sidebar-link-label';
                span.textContent = label;
                link.appendChild(span);
            }

            const href = (link.getAttribute('href') || '').split('/').pop();
            link.classList.toggle('active', href === currentPage);
        });

        const header = document.querySelector('.sidebar-header');
        if (header && !header.querySelector('.user-badge')) {
            const badge = document.createElement('span');
            badge.className = 'user-badge';
            badge.innerHTML = '<i class="fas fa-building-columns" aria-hidden="true"></i> School Research Office';
            header.appendChild(badge);
        }
    }

    function syncSidebarState(toggleButton) {
        const isMobile = window.innerWidth <= 900;
        const collapsed = window.localStorage.getItem(storageKeys.sidebar) === 'collapsed';

        if (!isMobile && collapsed) {
            document.body.classList.add('admin-sidebar-collapsed');
        } else if (!isMobile) {
            document.body.classList.remove('admin-sidebar-collapsed');
        }

        if (isMobile) {
            document.body.classList.remove('admin-sidebar-collapsed');
        }

        if (toggleButton) {
            const open = isMobile ? document.body.classList.contains('admin-sidebar-open') : !document.body.classList.contains('admin-sidebar-collapsed');
            toggleButton.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggleButton.setAttribute('aria-label', isMobile ? (open ? 'Close sidebar' : 'Open sidebar') : (open ? 'Collapse sidebar' : 'Expand sidebar'));
        }
    }

    function openUtilityMenu(trigger, menu) {
        closeUtilityMenus();
        trigger.classList.add('is-open');
        menu.classList.add('show');
        trigger.setAttribute('aria-expanded', 'true');
    }

    function closeUtilityMenus() {
        document.querySelectorAll('.utility-dropdown.show').forEach((menu) => menu.classList.remove('show'));
        document.querySelectorAll('.utility-trigger.is-open').forEach((trigger) => {
            trigger.classList.remove('is-open');
            trigger.setAttribute('aria-expanded', 'false');
        });
    }

    function bindUtilityMenu(trigger, menu) {
        if (!trigger || !menu || trigger.dataset.menuBound === 'true') {
            return;
        }

        trigger.dataset.menuBound = 'true';
        trigger.addEventListener('click', (event) => {
            event.stopPropagation();
            const shouldOpen = !menu.classList.contains('show');
            closeUtilityMenus();
            if (shouldOpen) {
                openUtilityMenu(trigger, menu);
            }
        });
    }

    function ensureToastStack() {
        if (!toastStack) {
            toastStack = document.createElement('div');
            toastStack.className = 'admin-toast-stack';
            document.body.appendChild(toastStack);
        }

        return toastStack;
    }

    function showAdminToast(message, tone = 'info', title) {
        const stack = ensureToastStack();
        const toast = document.createElement('div');
        const iconMap = {
            info: 'fa-circle-info',
            success: 'fa-circle-check',
            warning: 'fa-triangle-exclamation',
            error: 'fa-circle-xmark'
        };

        toast.className = 'admin-toast';
        toast.dataset.tone = tone;
        toast.innerHTML = `
            <span class="admin-toast-icon"><i class="fas ${iconMap[tone] || iconMap.info}" aria-hidden="true"></i></span>
            <div class="admin-toast-copy">
                <strong>${escapeHtml(title || toTitleCase(tone))}</strong>
                <span>${escapeHtml(message)}</span>
            </div>
        `;

        stack.appendChild(toast);
        window.setTimeout(() => {
            toast.remove();
        }, 3600);
    }

    function showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) {
            return;
        }

        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        if (modalId === 'generateReportModal') {
            const reportMonth = document.getElementById('reportMonth');
            if (reportMonth) {
                const now = new Date();
                reportMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            }
        }
        const firstInput = modal.querySelector('input, select, textarea, button');
        if (firstInput) {
            window.setTimeout(() => firstInput.focus(), 30);
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) {
            return;
        }

        modal.classList.remove('show');
        if (!document.querySelector('.modal.show')) {
            document.body.style.overflow = '';
        }
    }

    function initializeModals() {
        document.querySelectorAll('.close-modal, .cancel-modal').forEach((button) => {
            if (button.dataset.adminModalBound === 'true') {
                return;
            }

            button.dataset.adminModalBound = 'true';
            button.addEventListener('click', () => {
                const modal = button.closest('.modal');
                if (modal && modal.id) {
                    closeModal(modal.id);
                }
            });
        });

        document.querySelectorAll('.modal').forEach((modal) => {
            if (modal.dataset.adminModalOverlayBound === 'true') {
                return;
            }

            modal.dataset.adminModalOverlayBound = 'true';
            modal.addEventListener('click', (event) => {
                if (event.target === modal && modal.id) {
                    closeModal(modal.id);
                }
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeUtilityMenus();
                document.querySelectorAll('.modal.show').forEach((modal) => {
                    if (modal.id) {
                        closeModal(modal.id);
                    }
                });
                document.body.classList.remove('admin-sidebar-open');
            }
        });
    }

    function registerGlobalSearch(handler) {
        activeSearchHandler = handler;
    }

    function dispatchGlobalSearch(value) {
        if (typeof activeSearchHandler === 'function') {
            activeSearchHandler(value);
        }
    }

    function getGlobalSearchInput() {
        return document.querySelector('.top-nav-search input');
    }

    function ensureAdviserLikeTopNav() {
        const topNav = document.querySelector('.top-nav');
        if (!topNav) {
            return;
        }

        document.body.classList.remove('admin-shell-ready', 'admin-sidebar-collapsed', 'admin-sidebar-open');
        document.querySelector('.admin-sidebar-overlay')?.remove();
        document.querySelector('.admin-page-hero')?.remove();
        topNav.querySelector('.top-nav-leading')?.remove();
        topNav.querySelector('.top-nav-search')?.remove();
        closeUtilityMenus();

        let userArea = topNav.querySelector('.user-area');
        if (!userArea) {
            userArea = document.createElement('div');
            userArea.className = 'user-area';
            topNav.appendChild(userArea);
        }

        userArea.querySelectorAll('.profile-pill, .quick-pill, .utility-dropdown').forEach((element) => element.remove());

        let notifIcon = userArea.querySelector('.notif-icon');
        if (!notifIcon) {
            notifIcon = document.createElement('div');
            notifIcon.className = 'notif-icon';
            notifIcon.innerHTML = '<i class="fas fa-bell"></i><span class="badge-icon">4</span>';
            userArea.prepend(notifIcon);
        }
        notifIcon.className = 'notif-icon';
        if (!notifIcon.querySelector('i')) {
            notifIcon.innerHTML = '<i class="fas fa-bell"></i>';
        }
        if (!notifIcon.querySelector('.badge-icon')) {
            notifIcon.insertAdjacentHTML('beforeend', '<span class="badge-icon">4</span>');
        }
        notifIcon.removeAttribute('onclick');
        notifIcon.removeAttribute('aria-haspopup');
        notifIcon.removeAttribute('aria-expanded');
        notifIcon.id = 'notifIcon';
        notifIcon.onclick = function () {
            window.location.href = '../admin/notifications.html';
        };

        let profileIcon = userArea.querySelector('.profile-icon');
        if (!profileIcon) {
            profileIcon = document.createElement('div');
            profileIcon.className = 'profile-icon';
            userArea.appendChild(profileIcon);
        }
        profileIcon.className = 'profile-icon';
        profileIcon.removeAttribute('onclick');
        profileIcon.id = 'profileIcon';
        profileIcon.innerHTML = '<i class="fas fa-user-circle fa-2x"></i>';
        profileIcon.onclick = function () {
            window.location.href = '../admin/settings.html';
        };
    }

    function buildMetricCards() {
        const cards = Array.from(document.querySelectorAll('.stats-grid .stat-card')).slice(0, 3);
        if (!cards.length) {
            return `
                <div class="admin-hero-metric"><span>Workspace</span><strong>Research Head</strong><small>School-level oversight</small></div>
                <div class="admin-hero-metric"><span>Priority</span><strong>Operational continuity</strong><small>Keep approvals and records moving</small></div>
                <div class="admin-hero-metric"><span>Updated</span><strong>${formatDisplayDate(new Date())}</strong><small>Interface refreshed for this session</small></div>
            `;
        }

        return cards.map((card) => {
            const label = normalizeText(card.querySelector('h3')?.textContent || 'Summary');
            const value = normalizeText(card.querySelector('h2')?.textContent || card.querySelector('strong')?.textContent || 'Ready');
            const note = normalizeText(card.querySelector('p')?.textContent || card.querySelector('.table-note')?.textContent || 'Live workspace signal');
            return `<div class="admin-hero-metric"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`;
        }).join('');
    }

    function promotePageHero() {
        const topNav = document.querySelector('.top-nav');
        const pageTitle = topNav?.querySelector('.page-title') || document.querySelector('.page-title');
        const mainContent = document.querySelector('.main-content');

        if (!topNav || !pageTitle || !mainContent) {
            return;
        }

        const title = normalizeText(pageTitle.querySelector('h1')?.textContent || 'Research Head Workspace');
        const subtitle = pageTitle.querySelector('p')?.innerHTML || 'Monitor the full institutional workflow from a single workspace.';
        let hero = mainContent.querySelector('.admin-page-hero');

        if (!hero) {
            hero = document.createElement('section');
            hero.className = 'admin-page-hero';
            topNav.insertAdjacentElement('afterend', hero);
        }

        hero.innerHTML = `
            <div class="admin-page-hero-copy">
                <div class="admin-page-kicker">
                    <i class="fas fa-shield-halved" aria-hidden="true"></i>
                    <span>Research Head Workspace</span>
                </div>
                <div class="admin-page-headline">
                    <div class="admin-page-icon"><i class="fas ${pageIcon(title)}" aria-hidden="true"></i></div>
                    <div>
                        <h1>${escapeHtml(title)}</h1>
                        <p>${subtitle}</p>
                    </div>
                </div>
                <div class="admin-hero-metrics">${buildMetricCards()}</div>
            </div>
            <div class="admin-page-hero-side">
                <div class="admin-summary-card"><span>Focus Area</span><strong>${escapeHtml(title)}</strong><small>Professionalized controls, clearer status signals, and faster actions.</small></div>
                <div class="admin-summary-card"><span>Owner</span><strong>School Research Head</strong><small>Oversight interface aligned to the admin role in this prototype.</small></div>
                <div class="admin-summary-card"><span>Refreshed</span><strong>${formatDateTime(new Date())}</strong><small>UI and interactions updated in this browser session.</small></div>
            </div>
        `;

        pageTitle.remove();
    }

    function ensureTopNavigation() {
        const topNav = document.querySelector('.top-nav');
        if (!topNav) {
            return;
        }

        document.body.classList.add('admin-shell-ready');
        buildSidebarOverlay();

        let leading = topNav.querySelector('.top-nav-leading');
        if (!leading) {
            leading = document.createElement('div');
            leading.className = 'top-nav-leading';
            topNav.prepend(leading);
        }

        let sidebarToggle = leading.querySelector('.sidebar-toggle');
        if (!sidebarToggle) {
            sidebarToggle = document.createElement('button');
            sidebarToggle.type = 'button';
            sidebarToggle.className = 'sidebar-toggle';
            sidebarToggle.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
            leading.prepend(sidebarToggle);
        }

        if (sidebarToggle.dataset.bound !== 'true') {
            sidebarToggle.dataset.bound = 'true';
            sidebarToggle.addEventListener('click', () => {
                if (window.innerWidth <= 900) {
                    document.body.classList.toggle('admin-sidebar-open');
                } else {
                    document.body.classList.toggle('admin-sidebar-collapsed');
                    window.localStorage.setItem(storageKeys.sidebar, document.body.classList.contains('admin-sidebar-collapsed') ? 'collapsed' : 'expanded');
                }

                syncSidebarState(sidebarToggle);
            });
        }

        let brand = leading.querySelector('.page-shell-brand');
        if (!brand) {
            brand = document.createElement('div');
            brand.className = 'page-shell-brand';
            leading.appendChild(brand);
        }
        brand.innerHTML = '<h2>Capstone<span>Sync</span></h2><p>Research Head Portal</p>';

        let search = topNav.querySelector('.top-nav-search');
        if (!search) {
            search = document.createElement('label');
            search.className = 'top-nav-search';
            search.innerHTML = `<i class="fas fa-magnifying-glass" aria-hidden="true"></i><input type="search" placeholder="${escapeHtml(searchPlaceholder())}" aria-label="Search current page">`;
        } else {
            search.querySelector('input')?.setAttribute('placeholder', searchPlaceholder());
        }

        if (!search.parentElement) {
            topNav.appendChild(search);
        } else if (search.parentElement !== topNav) {
            topNav.insertBefore(search, topNav.querySelector('.user-area'));
        }

        const searchInput = search.querySelector('input');
        if (searchInput && searchInput.dataset.bound !== 'true') {
            searchInput.dataset.bound = 'true';
            searchInput.addEventListener('input', () => {
                dispatchGlobalSearch(searchInput.value);
            });
        }

        let userArea = topNav.querySelector('.user-area');
        if (!userArea) {
            userArea = document.createElement('div');
            userArea.className = 'user-area';
            topNav.appendChild(userArea);
        }

        userArea.innerHTML = `
            <button type="button" class="notif-icon utility-trigger" id="notifIcon" aria-haspopup="menu" aria-expanded="false">
                <i class="fas fa-bell" aria-hidden="true"></i>
                <span class="badge-icon">4</span>
            </button>
            <div class="quick-pill utility-trigger" aria-hidden="true">
                <i class="fas fa-sparkles" aria-hidden="true"></i>
                <div><div>Research Head</div><small>Oversight live</small></div>
            </div>
            <button type="button" class="profile-pill utility-trigger" id="profileIcon" aria-haspopup="menu" aria-expanded="false">
                <span class="profile-pill-avatar">${initialsFor('Research Head')}</span>
                <span class="profile-pill-copy"><strong>Research Head</strong><small>School Research Office</small></span>
                <i class="fas fa-chevron-down utility-trigger-caret" aria-hidden="true"></i>
            </button>
        `;

        syncSidebarState(sidebarToggle);
    }

    function buildUtilityMenus() {
        const notifIcon = document.getElementById('notifIcon');
        const profileIcon = document.getElementById('profileIcon');
        if (!notifIcon || !profileIcon) {
            return;
        }

        const notifications = [
            { eyebrow: 'Priority', title: 'Review queue updated', copy: 'New records need oversight review in the current workflow.', time: 'Now', badge: '4' },
            { eyebrow: 'Report', title: 'Monthly research report ready', copy: 'Your latest oversight summary can be exported from the reports page.', time: 'Today', badge: 'New' },
            { eyebrow: 'Repository', title: 'Documents synced successfully', copy: 'Repository uploads are in good standing after the latest import.', time: 'Today', badge: 'Ready' }
        ];

        const notifDropdown = document.createElement('div');
        notifDropdown.className = 'utility-dropdown';
        notifDropdown.id = 'notifDropdown';
        notifDropdown.innerHTML = `
            <div class="utility-menu-head">
                <div class="utility-menu-head-copy">
                    <span class="utility-menu-eyebrow">Research Inbox</span>
                    <div class="dropdown-header">Notifications</div>
                    <p class="utility-menu-description">Recent oversight updates and administrative signals in one place.</p>
                </div>
                <span class="utility-menu-chip">4 unread</span>
            </div>
            <div class="utility-menu-highlights">
                <div class="utility-menu-stat"><span class="utility-menu-stat-label">Unread</span><strong class="utility-menu-stat-value">4</strong><small class="utility-menu-stat-note">Needs attention</small></div>
                <div class="utility-menu-stat"><span class="utility-menu-stat-label">Status</span><strong class="utility-menu-stat-value">Stable</strong><small class="utility-menu-stat-note">No blocking errors</small></div>
                <div class="utility-menu-stat"><span class="utility-menu-stat-label">Next</span><strong class="utility-menu-stat-value">Reports</strong><small class="utility-menu-stat-note">Monthly export queue</small></div>
            </div>
            <div class="utility-menu-head-actions">
                <a class="utility-menu-action utility-menu-action--ghost" href="${escapeHtml(getNotificationsHref())}">Open Inbox</a>
                <button type="button" class="utility-menu-action" data-action="mark-all-notif">Mark all read</button>
            </div>
            <section>
                <div class="utility-menu-section-label">Latest activity</div>
                <div class="utility-menu-list">
                    ${notifications.map((item) => `
                        <a class="dropdown-item dropdown-item--notification is-unread" href="${escapeHtml(getNotificationsHref())}">
                            <span class="dropdown-item-indicator" aria-hidden="true"></span>
                            <span class="dropdown-item-icon"><i class="fas fa-bell" aria-hidden="true"></i></span>
                            <div class="dropdown-copy">
                                <span class="dropdown-item-meta">${escapeHtml(item.eyebrow)}</span>
                                <strong>${escapeHtml(item.title)}</strong>
                                <small>${escapeHtml(item.copy)}</small>
                            </div>
                            <div class="dropdown-item-side"><span class="dropdown-item-time">${escapeHtml(item.time)}</span><span class="dropdown-item-badge">${escapeHtml(item.badge)}</span></div>
                        </a>
                    `).join('')}
                </div>
            </section>
            <div class="utility-menu-footer"><i class="fas fa-circle-info" aria-hidden="true"></i><span>Use the notifications page for the full message stream.</span></div>
        `;

        const profileDropdown = document.createElement('div');
        profileDropdown.className = 'utility-dropdown';
        profileDropdown.id = 'profileDropdown';
        profileDropdown.innerHTML = `
            <div class="utility-menu-head">
                <div class="utility-menu-head-copy">
                    <span class="utility-menu-eyebrow">Account</span>
                    <div class="dropdown-header">Research Head Menu</div>
                    <p class="utility-menu-description">Fast access to the main oversight destinations for this role.</p>
                </div>
                <span class="utility-menu-chip">Secure</span>
            </div>
            <section>
                <div class="utility-menu-section-label">Workspace</div>
                <div class="utility-menu-list">
                    <a class="dropdown-item" href="${escapeHtml(getDashboardHref())}"><span class="dropdown-item-icon"><i class="fas fa-chart-pie"></i></span><div class="dropdown-copy"><strong>Dashboard</strong><small>Return to the main research oversight hub.</small></div><span class="dropdown-item-badge">Hub</span></a>
                    <a class="dropdown-item" href="${escapeHtml(getSettingsHref())}"><span class="dropdown-item-icon"><i class="fas fa-sliders"></i></span><div class="dropdown-copy"><strong>Settings</strong><small>Adjust portal, security, and backup preferences.</small></div><span class="dropdown-item-badge">Config</span></a>
                    <a class="dropdown-item" href="../admin/title-checker.html"><span class="dropdown-item-icon"><i class="fas fa-file-signature"></i></span><div class="dropdown-copy"><strong>Title Checker</strong><small>Review similarity results and title decisions.</small></div><span class="dropdown-item-badge">Review</span></a>
                    <a class="dropdown-item" href="../login.html"><span class="dropdown-item-icon"><i class="fas fa-right-from-bracket"></i></span><div class="dropdown-copy"><strong>Sign out</strong><small>Return safely to the login page.</small></div><span class="dropdown-item-badge">Exit</span></a>
                </div>
            </section>
            <div class="utility-menu-footer"><i class="fas fa-shield-halved" aria-hidden="true"></i><span>Role labels align this workspace to the school research head.</span></div>
        `;

        notifIcon.appendChild(notifDropdown);
        profileIcon.appendChild(profileDropdown);

        bindUtilityMenu(notifIcon, notifDropdown);
        bindUtilityMenu(profileIcon, profileDropdown);

        notifDropdown.querySelector('[data-action="mark-all-notif"]')?.addEventListener('click', () => {
            notifDropdown.querySelectorAll('.dropdown-item--notification').forEach((item) => item.classList.remove('is-unread'));
            const badge = notifIcon.querySelector('.badge-icon');
            const chip = notifDropdown.querySelector('.utility-menu-chip');
            if (badge) {
                badge.textContent = '0';
                badge.hidden = true;
            }
            if (chip) {
                chip.textContent = 'All caught up';
            }
            showAdminToast('All workspace notifications were marked as read.', 'success', 'Notifications');
        });

        document.addEventListener('click', closeUtilityMenus);
    }

    function createEmptyStateRow(tbody, columnCount, message) {
        let emptyRow = tbody.querySelector('tr[data-admin-empty="true"]');
        if (!emptyRow) {
            emptyRow = document.createElement('tr');
            emptyRow.dataset.adminEmpty = 'true';
            emptyRow.innerHTML = `<td class="admin-empty-state" colspan="${columnCount}"><strong>No matching records</strong>${escapeHtml(message)}</td>`;
            tbody.appendChild(emptyRow);
        }
        return emptyRow;
    }

    function updateEmptyState(tbody, visibleRows, columnCount, message) {
        const emptyRow = createEmptyStateRow(tbody, columnCount, message);
        emptyRow.style.display = visibleRows ? 'none' : '';
    }

    function syncSearchInputs(inputs, callback) {
        const searchInputs = inputs.filter(Boolean);
        searchInputs.forEach((input) => {
            if (input.dataset.adminSearchBound === 'true') {
                return;
            }

            input.dataset.adminSearchBound = 'true';
            input.addEventListener('input', () => {
                searchInputs.forEach((other) => {
                    if (other !== input) {
                        other.value = input.value;
                    }
                });
                callback(input.value);
            });
        });
    }

    function genericSearch(query) {
        const tables = Array.from(document.querySelectorAll('table tbody'));
        if (!tables.length) {
            return;
        }

        const search = normalizeText(query).toLowerCase();
        tables.forEach((tbody) => {
            const rows = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty);
            let visible = 0;
            rows.forEach((row) => {
                const matches = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                row.style.display = matches ? '' : 'none';
                if (matches) {
                    visible += 1;
                }
            });
            updateEmptyState(tbody, visible, tbody.closest('table')?.querySelectorAll('thead th').length || 1, 'Adjust your search or filters to see more records.');
        });
    }

    function fixEncodingGlitches() {
        const replacements = new Map([
            ['â†‘', '↑'],
            ['â€¢', '•'],
            ['âœ“', '✓'],
            ['â­', '★']
        ]);

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach((node) => {
            let text = node.nodeValue;
            replacements.forEach((replacement, needle) => {
                if (text.includes(needle)) {
                    text = text.split(needle).join(replacement);
                }
            });
            node.nodeValue = text;
        });
    }

    function initUsersPage() {
        if (currentPage !== 'users.html') {
            return;
        }

        const roleFilter = document.getElementById('roleFilter');
        const deptFilter = document.getElementById('deptUserFilter');
        const filterSearch = document.querySelector('.filter-bar input[type="text"]');
        const globalSearch = getGlobalSearchInput();
        const tbody = document.querySelector('.table-container tbody');
        const modal = document.getElementById('addUserModal');
        const saveButton = modal?.querySelector('.modal-footer .btn-primary');
        const fields = {
            name: modal?.querySelector('input[placeholder*="full name"]'),
            role: modal?.querySelectorAll('select')[0],
            dept: modal?.querySelectorAll('select')[1],
            email: modal?.querySelector('input[type="email"]'),
            password: modal?.querySelector('input[type="password"]')
        };
        let editingRow = null;

        function normalizeRole(value) {
            const role = normalizeText(value).toLowerCase();
            if (!role || role === 'all roles') return 'all';
            if (role === 'research heads') return 'research head';
            if (role === 'program heads' || role === 'program head' || role === 'department chairs' || role === 'department chair') return 'department chair';
            if (role === 'students') return 'student';
            if (role === 'advisers') return 'adviser';
            return role.replace(/s$/, '');
        }

        function nextId(role) {
            const rows = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty);
            const prefixMap = {
                student: `${new Date().getFullYear()}-`,
                adviser: 'FAC-',
                'department chair': 'PH-',
                'research head': 'RH-',
                'library staff': 'LIB-'
            };
            const prefix = prefixMap[normalizeRole(role)] || 'USR-';
            const numbers = rows.map((row) => normalizeText(row.cells[0]?.textContent))
                .filter((id) => id.startsWith(prefix))
                .map((id) => Number(id.replace(prefix, '')))
                .filter((value) => Number.isFinite(value));
            const nextNumber = String((Math.max(0, ...numbers) + 1)).padStart(prefix === `${new Date().getFullYear()}-` ? 4 : 3, '0');
            return `${prefix}${nextNumber}`;
        }

        function rowMarkup(data) {
            return `
                <td>${escapeHtml(data.id)}</td>
                <td>${escapeHtml(data.name)}</td>
                <td>${escapeHtml(data.role)}</td>
                <td><span class="dept-badge">${escapeHtml(data.dept)}</span></td>
                <td>${escapeHtml(data.email)}</td>
                <td><span class="status-badge ${data.statusClass || 'status-approved'}">${escapeHtml(data.status || 'Active')}</span></td>
                <td><button class="btn btn-outline small">Edit</button> <button class="btn ${data.status === 'Suspended' ? 'btn-outline' : 'btn-danger'} small">${data.status === 'Suspended' ? 'Reactivate' : 'Suspend'}</button></td>
            `;
        }

        function rowData(row) {
            return {
                id: normalizeText(row.cells[0]?.textContent),
                name: normalizeText(row.cells[1]?.textContent),
                role: normalizeText(row.cells[2]?.textContent),
                dept: normalizeText(row.cells[3]?.textContent),
                email: normalizeText(row.cells[4]?.textContent),
                status: normalizeText(row.cells[5]?.textContent)
            };
        }

        function updateStats() {
            const rows = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty && row.style.display !== 'none');
            const statValues = Array.from(document.querySelectorAll('.stats-grid .stat-card h2'));
            if (statValues.length < 4) {
                return;
            }

            const facultyRoles = new Set(['adviser', 'department chair', 'research head']);
            const total = rows.length;
            const students = rows.filter((row) => normalizeRole(row.cells[2]?.textContent) === 'student').length;
            const faculty = rows.filter((row) => facultyRoles.has(normalizeRole(row.cells[2]?.textContent))).length;
            const library = rows.filter((row) => normalizeRole(row.cells[2]?.textContent) === 'library staff').length;
            statValues[0].textContent = String(total);
            statValues[1].textContent = String(students);
            statValues[2].textContent = String(faculty);
            statValues[3].textContent = String(library);
        }

        function applyFilters() {
            const roleValue = normalizeRole(roleFilter?.value);
            const deptValue = normalizeText(deptFilter?.value);
            const searchValue = normalizeText(filterSearch?.value || globalSearch?.value).toLowerCase();
            let visible = 0;

            Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                const data = rowData(row);
                const matchesRole = roleValue === 'all' || normalizeRole(data.role) === roleValue;
                const matchesDept = !deptValue || deptValue === 'All Departments' || data.dept === deptValue;
                const matchesSearch = !searchValue || normalizeText(row.textContent).toLowerCase().includes(searchValue);
                const show = matchesRole && matchesDept && matchesSearch;
                row.style.display = show ? '' : 'none';
                if (show) {
                    visible += 1;
                }
            });

            updateEmptyState(tbody, visible, 7, 'Try a different user name, role, or department filter.');
            updateStats();
        }

        function resetModal() {
            editingRow = null;
            modal.querySelector('.modal-header h3').textContent = 'Add New User';
            saveButton.textContent = 'Create User';
            Object.values(fields).forEach((field) => {
                if (!field) return;
                if (field.tagName === 'SELECT') {
                    field.selectedIndex = 0;
                } else {
                    field.value = '';
                }
            });
        }

        saveButton?.addEventListener('click', () => {
            const name = normalizeText(fields.name?.value);
            const role = normalizeText(fields.role?.value);
            const dept = normalizeText(fields.dept?.value);
            const email = normalizeText(fields.email?.value);
            if (!name || !role || !dept || !email) {
                showAdminToast('Complete the name, role, department, and email before saving this user.', 'warning', 'Incomplete form');
                return;
            }

            const data = {
                id: editingRow ? rowData(editingRow).id : nextId(role),
                name,
                role,
                dept: dept === 'Library' ? 'LIB' : dept,
                email,
                status: editingRow ? rowData(editingRow).status : 'Active',
                statusClass: editingRow && rowData(editingRow).status === 'Suspended' ? 'status-warning' : 'status-approved'
            };
            const wasEditing = Boolean(editingRow);

            if (editingRow) {
                editingRow.innerHTML = rowMarkup(data);
            } else {
                const row = document.createElement('tr');
                row.innerHTML = rowMarkup(data);
                tbody.prepend(row);
            }

            closeModal('addUserModal');
            resetModal();
            applyFilters();
            showAdminToast(`${data.name} is now available in user management.`, 'success', wasEditing ? 'User updated' : 'User created');
        });

        tbody?.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            const row = event.target.closest('tr');
            if (!button || !row || row.dataset.adminEmpty) {
                return;
            }

            const action = normalizeText(button.textContent).toLowerCase();
            if (action.includes('edit')) {
                const data = rowData(row);
                editingRow = row;
                modal.querySelector('.modal-header h3').textContent = 'Edit User';
                saveButton.textContent = 'Save Changes';
                fields.name.value = data.name;
                fields.role.value = data.role;
                fields.dept.value = data.dept === 'LIB' ? 'Library' : data.dept;
                fields.email.value = data.email;
                fields.password.value = '';
                showModal('addUserModal');
                return;
            }

            if (action.includes('suspend') || action.includes('reactivate')) {
                const badge = row.querySelector('.status-badge');
                const suspended = action.includes('suspend');
                badge.className = `status-badge ${suspended ? 'status-warning' : 'status-approved'}`;
                badge.textContent = suspended ? 'Suspended' : 'Active';
                button.className = `btn ${suspended ? 'btn-outline' : 'btn-danger'} small`;
                button.textContent = suspended ? 'Reactivate' : 'Suspend';
                applyFilters();
                showAdminToast(`${rowData(row).name} was ${suspended ? 'suspended' : 'reactivated'}.`, suspended ? 'warning' : 'success', 'User status');
            }
        });

        modal?.addEventListener('click', (event) => {
            if (event.target.closest('.cancel-modal, .close-modal')) {
                resetModal();
            }
        });

        [roleFilter, deptFilter].forEach((field) => field?.addEventListener('change', applyFilters));
        syncSearchInputs([filterSearch, globalSearch], applyFilters);
        registerGlobalSearch(applyFilters);
        resetModal();
        applyFilters();
    }

    function initAnnouncementsPage() {
        if (currentPage !== 'announcements.html') {
            return;
        }

        const filterBar = document.querySelector('.filter-bar');
        const selects = filterBar ? Array.from(filterBar.querySelectorAll('select')) : [];
        const deptFilter = selects[0];
        const statusFilter = selects[1];
        const globalSearch = getGlobalSearchInput();
        const tables = Array.from(document.querySelectorAll('.table-container table'));
        const activeTbody = tables[0]?.tBodies[0];
        const archivedTbody = tables[1]?.tBodies[0];
        const archivedContainer = tables[1]?.closest('.table-container');
        const modal = document.getElementById('newAnnouncementModal');
        const saveButton = modal?.querySelector('.modal-footer .btn-primary');
        let editingRow = null;

        const fields = {
            title: modal?.querySelector('input[placeholder*="Announcement title"]'),
            dept: modal?.querySelectorAll('select')[0],
            content: modal?.querySelector('textarea'),
            expiry: modal?.querySelector('input[type="date"]'),
            priority: modal?.querySelectorAll('select')[1]
        };

        function priorityClass(priority) {
            return priority === 'High' ? 'status-approved' : priority === 'Medium' ? 'status-warning' : 'status-pending';
        }

        function readAnnouncement(row) {
            return {
                title: normalizeText(row.querySelector('strong')?.textContent),
                content: normalizeText(row.querySelector('small')?.textContent),
                dept: normalizeText(row.cells[1]?.textContent),
                posted: normalizeText(row.cells[2]?.textContent),
                expiry: normalizeText(row.cells[3]?.textContent),
                priority: normalizeText(row.cells[4]?.textContent)
            };
        }

        function activeRowMarkup(data) {
            return `
                <td><strong>${escapeHtml(data.title)}</strong><br><small>${escapeHtml(data.content)}</small></td>
                <td><span class="dept-badge">${escapeHtml(data.dept)}</span></td>
                <td>${escapeHtml(data.posted)}</td>
                <td>${escapeHtml(data.expiry)}</td>
                <td><span class="status-badge ${priorityClass(data.priority)}">${escapeHtml(data.priority)}</span></td>
                <td><button class="btn btn-outline small">Edit</button> <button class="btn btn-danger small">Archive</button></td>
            `;
        }

        function archiveRow(row) {
            const data = readAnnouncement(row);
            const archivedRow = document.createElement('tr');
            archivedRow.innerHTML = `<td>${escapeHtml(data.title)}</td><td>${escapeHtml(data.posted)}</td><td>${escapeHtml(formatDisplayDate(new Date()))}</td>`;
            archivedTbody.prepend(archivedRow);
            row.remove();
            applyFilters();
            showAdminToast(`${data.title} moved to the archive list.`, 'success', 'Announcement archived');
        }

        function resetModal() {
            editingRow = null;
            modal.querySelector('.modal-header h3').textContent = 'Create Announcement';
            saveButton.textContent = 'Post Announcement';
            fields.title.value = '';
            fields.content.value = '';
            fields.expiry.value = todayInputValue();
            fields.dept.selectedIndex = 0;
            fields.priority.selectedIndex = 0;
        }

        function applyFilters() {
            const deptValue = normalizeText(deptFilter?.value);
            const statusValue = normalizeText(statusFilter?.value);
            const search = normalizeText(globalSearch?.value).toLowerCase();
            let visibleActive = 0;
            let visibleArchived = 0;

            Array.from(activeTbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                const data = readAnnouncement(row);
                const expiryDate = new Date(data.expiry);
                const isExpired = !Number.isNaN(expiryDate.getTime()) && expiryDate < new Date(todayInputValue());
                const matchesDept = !deptValue || deptValue === 'All Departments' || data.dept === deptValue || data.dept === 'All';
                const matchesStatus = statusValue === 'All Statuses' || (statusValue === 'Active' && !isExpired) || (statusValue === 'Expired' && isExpired);
                const matchesSearch = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                const show = matchesDept && matchesStatus && matchesSearch;
                row.style.display = show ? '' : 'none';
                if (show) visibleActive += 1;
            });

            Array.from(archivedTbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                const matchesSearch = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                const show = statusValue !== 'Active' && matchesSearch && (!deptValue || deptValue === 'All Departments');
                row.style.display = show ? '' : 'none';
                if (show) visibleArchived += 1;
            });

            archivedContainer.style.display = statusValue === 'Active' && !search ? 'none' : '';
            updateEmptyState(activeTbody, visibleActive, 6, 'No announcements match the current workspace view.');
            updateEmptyState(archivedTbody, visibleArchived, 3, 'No archived announcements match the current workspace view.');
        }

        saveButton?.addEventListener('click', () => {
            const title = normalizeText(fields.title.value);
            const dept = normalizeText(fields.dept.value);
            const content = normalizeText(fields.content.value);
            const expiry = fields.expiry.value ? formatDisplayDate(fields.expiry.value) : formatDisplayDate(new Date());
            const priority = normalizeText(fields.priority.value);
            if (!title || !content) {
                showAdminToast('Provide both a title and supporting announcement details before posting.', 'warning', 'Incomplete announcement');
                return;
            }

            const payload = {
                title,
                dept,
                content,
                expiry,
                priority,
                posted: formatDisplayDate(new Date())
            };
            const wasEditing = Boolean(editingRow);

            if (editingRow) {
                editingRow.innerHTML = activeRowMarkup(payload);
            } else {
                const row = document.createElement('tr');
                row.innerHTML = activeRowMarkup(payload);
                activeTbody.prepend(row);
            }

            closeModal('newAnnouncementModal');
            resetModal();
            applyFilters();
            showAdminToast(`${payload.title} is now visible to the selected audience.`, 'success', wasEditing ? 'Announcement updated' : 'Announcement posted');
        });

        activeTbody?.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            const row = event.target.closest('tr');
            if (!button || !row || row.dataset.adminEmpty) {
                return;
            }

            if (/edit/i.test(button.textContent)) {
                const data = readAnnouncement(row);
                editingRow = row;
                modal.querySelector('.modal-header h3').textContent = 'Edit Announcement';
                saveButton.textContent = 'Save Announcement';
                fields.title.value = data.title;
                fields.content.value = data.content;
                fields.dept.value = data.dept;
                fields.expiry.value = new Date(data.expiry).toISOString().slice(0, 10);
                fields.priority.value = data.priority;
                showModal('newAnnouncementModal');
                return;
            }

            archiveRow(row);
        });

        [deptFilter, statusFilter].forEach((field) => field?.addEventListener('change', applyFilters));
        syncSearchInputs([globalSearch], applyFilters);
        registerGlobalSearch(applyFilters);
        resetModal();
        applyFilters();
    }

    function initProjectsPage() {
        if (currentPage !== 'projects.html') {
            return;
        }

        const deptFilter = document.getElementById('deptProjectFilter');
        const transferFilter = document.getElementById('transferProjectFilter');
        const yearFilter = document.getElementById('yearProjectFilter');
        const searchInput = document.getElementById('projectSearch');
        const globalSearch = getGlobalSearchInput();
        const tbody = document.querySelector('#projectsTable tbody');
        const addModal = document.getElementById('addProjectModal');
        const viewModal = document.getElementById('viewProjectModal');
        const exportModal = document.getElementById('exportProjectsModal');
        const addSaveButton = addModal?.querySelector('.modal-footer .btn-primary');
        const exportButton = exportModal?.querySelector('.modal-footer .btn-primary');
        const editFromViewButton = viewModal?.querySelector('.modal-footer .btn-primary');
        let editingRow = null;
        let viewedRow = null;

        const addFields = {
            title: addModal?.querySelector('input[placeholder*="project title"]'),
            program: addModal?.querySelectorAll('select')[0],
            adviser: addModal?.querySelector('input[placeholder*="adviser"]'),
            keywords: addModal?.querySelector('input[placeholder*="AI"]'),
            type: addModal?.querySelectorAll('select')[1],
            link: addModal?.querySelector('input[placeholder*="Repository"]'),
            site: addModal?.querySelector('input[placeholder*="Location"]')
        };

        function programCode(program) {
            return normalizeText(program).replace(/^BS/, '');
        }

        function generateProjectCode(program) {
            const code = programCode(program);
            const rows = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty);
            const numbers = rows.map((row) => normalizeText(row.cells[0]?.textContent))
                .filter((id) => id.includes(`-${code}-`))
                .map((id) => Number(id.split('-').pop()))
                .filter((value) => Number.isFinite(value));
            return `CAP-${code}-${new Date().getFullYear()}-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
        }

        function readProjectRow(row) {
            return {
                code: normalizeText(row.cells[0]?.textContent),
                title: normalizeText(row.querySelector('strong')?.textContent),
                note: normalizeText(row.querySelector('.table-note')?.textContent),
                program: normalizeText(row.cells[2]?.textContent),
                adviser: normalizeText(row.cells[3]?.textContent),
                progress: Number((row.querySelector('.progress-fill')?.style.width || '0').replace('%', '')) || 0,
                stage: normalizeText(row.cells[4]?.querySelector('.table-note')?.textContent),
                transfer: normalizeText(row.cells[5]?.textContent),
                evidence: normalizeText(row.cells[6]?.textContent),
                similarity: normalizeText(row.cells[7]?.textContent),
                dept: row.dataset.dept,
                transferKey: row.dataset.transfer,
                year: row.dataset.year
            };
        }

        function buildProjectRow(data) {
            const dept = programCode(data.program);
            return `
                <td>${escapeHtml(data.code)}</td>
                <td><strong>${escapeHtml(data.title)}</strong><div class="table-note">${escapeHtml(data.note)}</div></td>
                <td><span class="dept-badge">${escapeHtml(data.program)}</span></td>
                <td>${escapeHtml(data.adviser)}</td>
                <td><div class="progress-container"><div class="progress-fill" style="width:${escapeHtml(String(data.progress))}%"></div></div><div class="table-note">${escapeHtml(data.stage)}</div></td>
                <td><span class="status-badge ${data.transferKey === 'ready' ? 'status-approved' : data.transferKey === 'active' ? 'status-info' : 'status-warning'}">${escapeHtml(data.transfer)}</span></td>
                <td>${escapeHtml(data.evidence)}</td>
                <td>${escapeHtml(data.similarity)}</td>
                <td><button class="btn btn-outline small">View</button></td>
            `;
        }

        function applyFilters() {
            const dept = deptFilter?.value || 'all';
            const transfer = transferFilter?.value || 'all';
            const year = yearFilter?.value || 'all';
            const search = normalizeText(searchInput?.value || globalSearch?.value).toLowerCase();
            let visible = 0;

            Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                const matchesDept = dept === 'all' || row.dataset.dept === dept;
                const matchesTransfer = transfer === 'all' || row.dataset.transfer === transfer;
                const matchesYear = year === 'all' || row.dataset.year === year;
                const matchesSearch = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                const show = matchesDept && matchesTransfer && matchesYear && matchesSearch;
                row.style.display = show ? '' : 'none';
                if (show) {
                    visible += 1;
                }
            });

            updateEmptyState(tbody, visible, 9, 'No inventory records matched the current filters.');
        }

        function populateViewModal(row) {
            const data = readProjectRow(row);
            viewedRow = row;
            const spans = viewModal.querySelectorAll('.detail-item span');
            const values = [
                data.code,
                data.program,
                data.adviser,
                data.transfer,
                data.note.split('|').pop() || 'Institutional beneficiary',
                'Research staff and students',
                data.evidence,
                data.similarity
            ];
            spans.forEach((span, index) => {
                span.textContent = values[index] || span.textContent;
            });
            const abstract = viewModal.querySelector('.modal-body p');
            if (abstract) {
                abstract.textContent = `${data.title} is cataloged under ${data.program}, with ${data.transfer.toLowerCase()} and ${data.evidence.toLowerCase()} linked to the inventory record.`;
            }
        }

        function resetAddModal() {
            editingRow = null;
            addModal.querySelector('.modal-header h3').textContent = 'Add Inventory Record';
            addSaveButton.textContent = 'Create Record';
            Object.values(addFields).forEach((field) => {
                if (!field) return;
                if (field.tagName === 'SELECT') {
                    field.selectedIndex = 0;
                } else {
                    field.value = '';
                }
            });
        }

        addSaveButton?.addEventListener('click', () => {
            const title = normalizeText(addFields.title.value);
            const program = normalizeText(addFields.program.value);
            const adviser = normalizeText(addFields.adviser.value);
            const keywords = normalizeText(addFields.keywords.value);
            if (!title || !program || !adviser) {
                showAdminToast('Add a title, program, and adviser before creating the inventory record.', 'warning', 'Incomplete record');
                return;
            }

            const payload = {
                code: editingRow ? readProjectRow(editingRow).code : generateProjectCode(program),
                title,
                note: `${keywords || 'Research, Metadata'} | Partner: ${normalizeText(addFields.site.value) || 'Internal deployment'}`,
                program,
                adviser,
                progress: editingRow ? readProjectRow(editingRow).progress : 18,
                stage: editingRow ? readProjectRow(editingRow).stage : 'Metadata review',
                transfer: editingRow ? readProjectRow(editingRow).transfer : 'Not yet tagged',
                transferKey: editingRow ? readProjectRow(editingRow).transferKey : 'notyet',
                evidence: editingRow ? readProjectRow(editingRow).evidence : '0 files',
                similarity: editingRow ? readProjectRow(editingRow).similarity : `${Math.floor(Math.random() * 11) + 4}% match`,
                year: editingRow ? readProjectRow(editingRow).year : deriveAcademicYear()
            };
            const wasEditing = Boolean(editingRow);

            const targetRow = editingRow || document.createElement('tr');
            targetRow.dataset.dept = programCode(program);
            targetRow.dataset.transfer = payload.transferKey;
            targetRow.dataset.year = payload.year;
            targetRow.innerHTML = buildProjectRow(payload);
            if (!editingRow) {
                tbody.prepend(targetRow);
            }

            closeModal('addProjectModal');
            resetAddModal();
            applyFilters();
            showAdminToast(`${payload.title} is now part of the inventory workspace.`, 'success', wasEditing ? 'Record updated' : 'Record created');
        });

        tbody?.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            const row = event.target.closest('tr');
            if (!button || !row || row.dataset.adminEmpty) {
                return;
            }

            populateViewModal(row);
            showModal('viewProjectModal');
        });

        editFromViewButton?.addEventListener('click', () => {
            if (!viewedRow) {
                return;
            }

            const data = readProjectRow(viewedRow);
            editingRow = viewedRow;
            addModal.querySelector('.modal-header h3').textContent = 'Edit Inventory Record';
            addSaveButton.textContent = 'Save Record';
            addFields.title.value = data.title;
            addFields.program.value = data.program;
            addFields.adviser.value = data.adviser;
            addFields.keywords.value = data.note.split('|')[0];
            addFields.site.value = (data.note.split('|')[1] || '').replace(/^Partner:\s*/i, '').trim();
            closeModal('viewProjectModal');
            showModal('addProjectModal');
        });

        exportButton?.addEventListener('click', () => {
            const visibleRows = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty && row.style.display !== 'none');
            const format = exportModal.querySelector('select')?.value || 'CSV';
            const lines = [['Code', 'Title', 'Program', 'Adviser', 'Transfer Status']];
            visibleRows.forEach((row) => {
                const data = readProjectRow(row);
                lines.push([data.code, data.title, data.program, data.adviser, data.transfer]);
            });
            const blob = new Blob([lines.map((line) => line.join(',')).join('\n')], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `project_inventory_${slugify(format)}.${format.toLowerCase().includes('pdf') ? 'pdf' : format.toLowerCase().includes('excel') ? 'xlsx' : 'csv'}`;
            link.click();
            URL.revokeObjectURL(url);
            closeModal('exportProjectsModal');
            showAdminToast(`Export prepared for ${visibleRows.length} visible inventory records.`, 'success', 'Projects exported');
        });

        [deptFilter, transferFilter, yearFilter].forEach((field) => field?.addEventListener('change', applyFilters));
        syncSearchInputs([searchInput, globalSearch], applyFilters);
        registerGlobalSearch(applyFilters);
        window.filterProjects = applyFilters;
        resetAddModal();
        applyFilters();
    }

    function initReportsPage() {
        if (currentPage !== 'reports.html') {
            return;
        }

        const deptFilter = document.getElementById('reportDeptFilter');
        const yearFilter = document.getElementById('reportYearFilter');
        const globalSearch = getGlobalSearchInput();
        const chartItems = Array.from(document.querySelectorAll('#deptPerformanceChart .chart-item'));
        const tables = Array.from(document.querySelectorAll('.table-container table'));
        const adviserTbody = tables[0]?.tBodies[0];
        const transferTbody = tables[1]?.tBodies[0];
        const statCards = Array.from(document.querySelectorAll('.stats-grid .stat-card'));
        const datasets = {
            'AY 2023-2024': { total: 342, completion: '36.3%', students: 987, transfer: 23 },
            'AY 2022-2023': { total: 298, completion: '34.8%', students: 913, transfer: 15 }
        };

        function applyFilters() {
            const dept = deptFilter?.value || 'all';
            const year = yearFilter?.value || 'AY 2023-2024';
            const search = normalizeText(globalSearch?.value).toLowerCase();
            const stats = datasets[year] || datasets['AY 2023-2024'];

            if (statCards[0]) statCards[0].querySelector('h2').textContent = String(stats.total);
            if (statCards[1]) statCards[1].querySelector('h2').textContent = stats.completion;
            if (statCards[2]) statCards[2].querySelector('h2').textContent = String(stats.students);
            if (statCards[3]) statCards[3].querySelector('h2').textContent = String(stats.transfer);

            chartItems.forEach((item) => {
                const label = normalizeText(item.querySelector('.chart-label')?.textContent);
                const show = dept === 'all' || label === dept;
                item.style.display = show ? '' : 'none';
            });

            [adviserTbody, transferTbody].forEach((tbody) => {
                if (!tbody) return;
                let visible = 0;
                Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                    const deptText = normalizeText(row.cells[1]?.textContent);
                    const matchesDept = dept === 'all' || deptText.includes(dept);
                    const matchesSearch = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                    const show = matchesDept && matchesSearch;
                    row.style.display = show ? '' : 'none';
                    if (show) {
                        visible += 1;
                    }
                });
                updateEmptyState(tbody, visible, tbody.closest('table')?.querySelectorAll('thead th').length || 1, 'No report rows match the current department or search.');
            });
        }

        document.querySelector('#generateReportModal .btn-primary')?.addEventListener('click', () => {
            const type = normalizeText(document.querySelector('#generateReportModal select')?.value || 'Project Summary Report');
            closeModal('generateReportModal');
            showAdminToast(`${type} queued successfully for export.`, 'success', 'Report generated');
        });

        deptFilter?.addEventListener('change', applyFilters);
        yearFilter?.addEventListener('change', applyFilters);
        syncSearchInputs([globalSearch], applyFilters);
        registerGlobalSearch(applyFilters);
        applyFilters();
    }

    function initRepositoryPage() {
        if (currentPage !== 'repository.html') {
            return;
        }

        const deptFilter = document.getElementById('deptRepoFilter');
        const typeFilter = document.getElementById('docTypeFilter');
        const localSearch = document.querySelector('.filter-bar input[type="text"]');
        const globalSearch = getGlobalSearchInput();
        const tbody = document.querySelector('#documentsTable tbody');
        const modal = document.getElementById('uploadDocumentModal');
        const saveButton = modal?.querySelector('.modal-footer .btn-primary');
        const storageLabel = Array.from(document.querySelectorAll('.filter-bar span')).find((element) => /Storage Used/i.test(element.textContent));

        function normalizedType(value) {
            return normalizeText(value).replace(/s$/, '');
        }

        function updateStorageUsage() {
            const count = Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).length;
            if (storageLabel) {
                storageLabel.textContent = `Storage Used: ${(count * 0.2 + 11.4).toFixed(1)} GB / 20 GB`;
            }
        }

        function applyFilters() {
            const dept = normalizeText(deptFilter?.value);
            const type = normalizeText(typeFilter?.value);
            const search = normalizeText(localSearch?.value || globalSearch?.value).toLowerCase();
            let visible = 0;

            Array.from(tbody.querySelectorAll('tr')).filter((row) => !row.dataset.adminEmpty).forEach((row) => {
                const deptText = normalizeText(row.cells[3]?.textContent);
                const typeText = normalizeText(row.cells[2]?.textContent);
                const matchesDept = !dept || dept === 'All Departments' || deptText === dept;
                const matchesType = !type || type === 'All Document Types' || normalizedType(typeText) === normalizedType(type);
                const matchesSearch = !search || normalizeText(row.textContent).toLowerCase().includes(search);
                const show = matchesDept && matchesType && matchesSearch;
                row.style.display = show ? '' : 'none';
                if (show) {
                    visible += 1;
                }
            });

            updateEmptyState(tbody, visible, 9, 'No repository documents match the current filters.');
            updateStorageUsage();
        }

        saveButton?.addEventListener('click', () => {
            const selects = modal.querySelectorAll('select');
            const fileInput = modal.querySelector('input[type="file"]');
            const type = normalizeText(selects[0]?.value || 'Proposal');
            const dept = normalizeText(selects[1]?.value || 'IT');
            const project = normalizeText(selects[2]?.value || 'New project');
            const fileName = fileInput?.files?.[0]?.name || `${slugify(project || type)}.${type === 'Presentation' ? 'pptx' : type === 'Certificate' ? 'jpg' : type === 'Manuscript' ? 'docx' : 'pdf'}`;
            const iconClass = type === 'Manuscript' ? 'fa-file-word' : type === 'Presentation' ? 'fa-file-powerpoint' : type === 'Certificate' ? 'fa-file-image' : 'fa-file-pdf';
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="checkbox"></td>
                <td><i class="fas ${escapeHtml(iconClass)}" style="color: var(--danger);"></i> ${escapeHtml(fileName)}</td>
                <td>${escapeHtml(type)}</td>
                <td><span class="dept-badge">${escapeHtml(dept)}</span></td>
                <td>${escapeHtml(project)}</td>
                <td>Research Head</td>
                <td>${escapeHtml(formatDisplayDate(new Date()))}</td>
                <td>1.1 MB</td>
                <td><button class="btn btn-outline small">Download</button> <button class="btn btn-danger small">Delete</button></td>
            `;
            tbody.prepend(row);
            closeModal('uploadDocumentModal');
            showAdminToast(`${fileName} was added to the repository list.`, 'success', 'Document uploaded');
            applyFilters();
        });

        tbody?.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            const row = event.target.closest('tr');
            if (!button || !row || row.dataset.adminEmpty) {
                return;
            }

            if (/delete/i.test(button.textContent)) {
                row.remove();
                applyFilters();
                showAdminToast('The selected document was removed from the repository list.', 'warning', 'Document deleted');
                return;
            }

            showAdminToast(`Prepared ${normalizeText(row.cells[1]?.textContent)} for download.`, 'success', 'Document ready');
        });

        window.filterByFolder = function (folder) {
            const folderMap = {
                proposals: 'Proposals',
                manuscripts: 'Manuscripts',
                presentations: 'Presentations',
                moas: 'MOAs',
                certificates: 'Certificates'
            };
            if (typeFilter && folderMap[folder]) {
                typeFilter.value = folderMap[folder];
            }
            applyFilters();
        };

        window.bulkDelete = function () {
            const rows = Array.from(tbody.querySelectorAll('input[type="checkbox"]:checked')).map((input) => input.closest('tr'));
            if (!rows.length) {
                showAdminToast('Select at least one document before using bulk delete.', 'warning', 'Nothing selected');
                return;
            }
            rows.forEach((row) => row.remove());
            applyFilters();
            showAdminToast(`${rows.length} document${rows.length === 1 ? '' : 's'} removed from the current repository view.`, 'success', 'Bulk delete complete');
        };

        Array.from(document.querySelectorAll('.btn')).filter((button) => /Download Selected/i.test(button.textContent)).forEach((button) => {
            button.addEventListener('click', () => {
                const selected = tbody.querySelectorAll('input[type="checkbox"]:checked').length;
                showAdminToast(selected ? `${selected} selected document${selected === 1 ? '' : 's'} prepared for download.` : 'Select one or more documents to download from the repository list.', selected ? 'success' : 'warning', 'Repository export');
            });
        });

        [deptFilter, typeFilter].forEach((field) => field?.addEventListener('change', applyFilters));
        syncSearchInputs([localSearch, globalSearch], applyFilters);
        registerGlobalSearch(applyFilters);
        applyFilters();
    }

    function initNotificationsPage() {
        if (currentPage !== 'notifications.html') {
            return;
        }

        const filterBar = document.querySelector('.filter-bar');
        const typeFilter = filterBar?.querySelectorAll('select')[0];
        const modal = document.getElementById('sendNotificationModal');
        const sendButton = modal?.querySelector('.modal-footer .btn-primary');
        const items = Array.from(document.querySelectorAll('.notification-item'));

        function updateNotificationStats() {
            const unread = document.querySelectorAll('.notification-item.unread').length;
            const statValues = Array.from(document.querySelectorAll('.stats-grid .stat-card h2'));
            if (statValues[0]) {
                statValues[0].textContent = String(unread);
            }
            const badge = document.querySelector('#notifIcon .badge-icon');
            if (badge) {
                badge.textContent = String(unread);
                badge.hidden = unread === 0;
            }
        }

        function classifyNotification(item) {
            const text = normalizeText(item.textContent).toLowerCase();
            if (/alert|server|error|security/.test(text)) return 'System Alerts';
            if (/user|registration/.test(text)) return 'User Actions';
            if (/submission|report|project/.test(text)) return 'Project Updates';
            return 'All Notifications';
        }

        function applyFilters() {
            const selectedType = normalizeText(typeFilter?.value);
            const search = normalizeText(getGlobalSearchInput()?.value).toLowerCase();
            items.forEach((item) => {
                const category = classifyNotification(item);
                const matchesType = !selectedType || selectedType === 'All Notifications' || category === selectedType;
                const matchesSearch = !search || normalizeText(item.textContent).toLowerCase().includes(search);
                item.style.display = matchesType && matchesSearch ? '' : 'none';
            });
        }

        window.markReadAdmin = function (button) {
            const item = button.closest('.notification-item');
            item.classList.remove('unread');
            item.style.background = '';
            button.remove();
            updateNotificationStats();
        };

        window.markAllAdminRead = function () {
            document.querySelectorAll('.notification-item.unread').forEach((item) => {
                item.classList.remove('unread');
                item.style.background = '';
                item.querySelector('button')?.remove();
            });
            updateNotificationStats();
            showAdminToast('All notifications were marked as read.', 'success', 'Inbox cleared');
        };

        sendButton?.addEventListener('click', () => {
            const selects = modal.querySelectorAll('select');
            const title = normalizeText(modal.querySelector('input')?.value);
            const message = normalizeText(modal.querySelector('textarea')?.value);
            if (!title || !message) {
                showAdminToast('Add both a title and a message before sending a notification.', 'warning', 'Incomplete notification');
                return;
            }
            const container = document.querySelector('.table-container > div:last-child') || document.querySelector('.table-container');
            const item = document.createElement('div');
            item.className = 'notification-item unread';
            item.style.cssText = 'padding: 1rem; border-bottom: 1px solid var(--border); background: var(--accent);';
            item.innerHTML = `<div style="display:flex; gap:1rem; align-items:start;"><i class="fas fa-paper-plane" style="color: var(--primary);"></i><div style="flex:1;"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)} Recipient: ${escapeHtml(normalizeText(selects[0]?.value || 'All Users'))}. Priority: ${escapeHtml(normalizeText(selects[1]?.value || 'Normal'))}.</p><small>${escapeHtml(formatDateTime(new Date()))}</small></div><button class="btn btn-outline small" onclick="markReadAdmin(this)">Mark Read</button></div>`;
            container.prepend(item);
            items.unshift(item);
            closeModal('sendNotificationModal');
            updateNotificationStats();
            applyFilters();
            showAdminToast(`${title} was added to the notifications stream.`, 'success', 'Notification sent');
        });

        typeFilter?.addEventListener('change', applyFilters);
        registerGlobalSearch(applyFilters);
        updateNotificationStats();
        applyFilters();
    }

    function initSettingsPage() {
        if (currentPage !== 'settings.html') {
            return;
        }

        const storage = JSON.parse(window.localStorage.getItem(storageKeys.settings) || '{}');
        const root = document.querySelector('.main-content');

        Array.from(root.querySelectorAll('input, select, textarea')).forEach((field, index) => {
            const key = field.id || field.name || `settings-field-${index}`;
            if (Object.prototype.hasOwnProperty.call(storage, key)) {
                if (field.type === 'checkbox') {
                    field.checked = Boolean(storage[key]);
                } else {
                    field.value = storage[key];
                }
            }

            field.addEventListener('change', () => {
                storage[key] = field.type === 'checkbox' ? field.checked : field.value;
                window.localStorage.setItem(storageKeys.settings, JSON.stringify(storage));
            });
        });

        Array.from(document.querySelectorAll('.tab')).forEach((tab) => {
            tab.addEventListener('click', () => {
                showAdminToast(`${normalizeText(tab.textContent)} settings are now in view.`, 'info', 'Settings tab');
            });
        });

        Array.from(document.querySelectorAll('.btn')).forEach((button) => {
            if (/Save|Update|Configure/i.test(button.textContent)) {
                button.addEventListener('click', () => {
                    showAdminToast(`${normalizeText(button.textContent)} completed successfully.`, 'success', 'Settings saved');
                });
            }
        });

        const regenerateButton = Array.from(document.querySelectorAll('.btn')).find((button) => /Regenerate/i.test(button.textContent));
        regenerateButton?.addEventListener('click', () => {
            const apiInput = regenerateButton.closest('.form-group')?.querySelector('input');
            if (apiInput) {
                apiInput.value = `${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`.toUpperCase();
            }
            showAdminToast('A fresh API key was generated for the integration panel.', 'success', 'API key regenerated');
        });

        const manualBackupButton = Array.from(document.querySelectorAll('.btn')).find((button) => /Create Manual Backup Now/i.test(button.textContent));
        manualBackupButton?.addEventListener('click', () => {
            const tbody = document.querySelector('#backup table tbody') || Array.from(document.querySelectorAll('table tbody')).slice(-1)[0];
            const row = document.createElement('tr');
            row.innerHTML = `<td>${escapeHtml(formatDateTime(new Date()))}</td><td>2.4 GB</td><td>Manual Backup</td><td><button class="btn btn-outline small">Restore</button> <button class="btn btn-outline small">Download</button></td>`;
            tbody.prepend(row);
            showAdminToast('Manual backup request added to the backup history table.', 'success', 'Backup created');
        });

        Array.from(document.querySelectorAll('table tbody button')).forEach((button) => {
            button.addEventListener('click', () => {
                showAdminToast(`${normalizeText(button.textContent)} action queued for the selected backup record.`, 'info', 'Backup action');
            });
        });

        function applySettingsSearch() {
            const query = normalizeText(getGlobalSearchInput()?.value).toLowerCase();
            if (!query) {
                return;
            }

            const matchedSection = Array.from(document.querySelectorAll('.tab-content')).find((section) => normalizeText(section.textContent).toLowerCase().includes(query));
            if (!matchedSection) {
                return;
            }

            Array.from(document.querySelectorAll('.tab')).forEach((tab) => {
                const isActive = tab.dataset.tab === matchedSection.id;
                tab.classList.toggle('active', isActive);
            });
            Array.from(document.querySelectorAll('.tab-content')).forEach((section) => {
                section.classList.toggle('active', section === matchedSection);
            });
        }

        registerGlobalSearch(applySettingsSearch);
    }

    function initMaintenancePage() {
        if (currentPage !== 'maintenance.html') {
            return;
        }

        const toggle = document.getElementById('maintenanceToggle');
        const messagePanel = document.getElementById('maintenanceMessage');
        const state = JSON.parse(window.localStorage.getItem(storageKeys.maintenance) || '{}');
        const logContainer = Array.from(document.querySelectorAll('div')).find((element) => /\[\d{4}-\d{2}-\d{2}/.test(element.textContent));
        if (logContainer) {
            logContainer.classList.add('maintenance-log');
        }

        function appendLog(level, message) {
            if (!logContainer) {
                return;
            }
            const entry = document.createElement('p');
            entry.textContent = `[${new Date().toISOString().replace('T', ' ').slice(0, 19)}] ${level.toUpperCase()}: ${message}`;
            logContainer.prepend(entry);
        }

        if (toggle) {
            toggle.checked = Boolean(state.restrictedAccess);
            messagePanel.style.display = toggle.checked ? 'block' : 'none';
            toggle.addEventListener('change', () => {
                messagePanel.style.display = toggle.checked ? 'block' : 'none';
                state.restrictedAccess = toggle.checked;
                window.localStorage.setItem(storageKeys.maintenance, JSON.stringify(state));
                appendLog('info', `Restricted access ${toggle.checked ? 'enabled' : 'disabled'} by Research Head workspace`);
            });
        }

        Array.from(document.querySelectorAll('.btn')).forEach((button) => {
            button.addEventListener('click', () => {
                const action = normalizeText(button.textContent);
                if (/Enable Restricted Access/i.test(action)) {
                    state.restrictedAccess = true;
                    window.localStorage.setItem(storageKeys.maintenance, JSON.stringify(state));
                    appendLog('warning', 'Restricted access notice published to portal users');
                    showAdminToast('Restricted access notice enabled for the portal.', 'warning', 'Access control');
                    return;
                }

                if (/Run Full Diagnostics/i.test(action)) {
                    appendLog('info', 'Diagnostics completed with stable database, cache, and SSL checks');
                } else if (/Clear Selected Cache/i.test(action)) {
                    appendLog('info', 'Selected cache layers cleared successfully');
                } else if (/Download & Install Update/i.test(action)) {
                    appendLog('info', 'Portal update package downloaded and queued for maintenance window');
                } else if (/Check for Updates/i.test(action)) {
                    appendLog('info', 'Update service checked. Security patch remains the latest release');
                } else if (/Export Logs/i.test(action)) {
                    appendLog('info', 'System log export prepared for download');
                } else if (/Clear Logs/i.test(action)) {
                    logContainer.innerHTML = '';
                    appendLog('info', 'System logs cleared from the current view');
                }

                if (!/Enable Restricted Access/i.test(action)) {
                    showAdminToast(`${action} completed successfully.`, 'success', 'Maintenance action');
                }
            });
        });

        function applyMaintenanceSearch() {
            const query = normalizeText(getGlobalSearchInput()?.value).toLowerCase();
            if (!query) {
                Array.from(document.querySelectorAll('.table-container, .stat-card')).forEach((panel) => {
                    panel.style.display = '';
                });
                logContainer?.querySelectorAll('p').forEach((entry) => {
                    entry.style.display = '';
                });
                return;
            }

            Array.from(document.querySelectorAll('.table-container, .stat-card')).forEach((panel) => {
                panel.style.display = normalizeText(panel.textContent).toLowerCase().includes(query) ? '' : 'none';
            });

            logContainer?.querySelectorAll('p').forEach((entry) => {
                entry.style.display = normalizeText(entry.textContent).toLowerCase().includes(query) ? '' : 'none';
            });
        }

        registerGlobalSearch(applyMaintenanceSearch);
    }

    function initTitleCheckerPage() {
        if (currentPage !== 'title-checker.html') {
            return;
        }

        const titleInput = document.getElementById('titleInput');
        const resultDiv = document.getElementById('checkResult');
        const existingTitles = Array.from(document.querySelectorAll('table tbody tr td:first-child')).map((cell) => normalizeText(cell.textContent)).filter(Boolean);

        function similarityScore(a, b) {
            const aTokens = new Set(normalizeText(a).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
            const bTokens = new Set(normalizeText(b).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
            const shared = Array.from(aTokens).filter((token) => bTokens.has(token)).length;
            const total = new Set([...aTokens, ...bTokens]).size || 1;
            return Math.round((shared / total) * 100);
        }

        window.checkTitle = function () {
            const proposed = normalizeText(titleInput?.value);
            if (!proposed) {
                showAdminToast('Enter a proposed title before running the similarity check.', 'warning', 'Missing title');
                return;
            }

            const matches = existingTitles.map((title) => ({ title, score: similarityScore(proposed, title) }))
                .filter((entry) => entry.score >= 20 || normalizeText(entry.title).toLowerCase().includes(proposed.toLowerCase()) || proposed.toLowerCase().includes(normalizeText(entry.title).toLowerCase()))
                .sort((left, right) => right.score - left.score)
                .slice(0, 4);

            if (matches.length) {
                resultDiv.innerHTML = `
                    <div class="title-check-result">
                        <div class="title-check-banner warning"><strong>Potential overlap detected</strong><span>Review closely related titles before approving this proposal.</span></div>
                        <div class="title-check-match-list">${matches.map((match) => `<div class="title-check-banner"><strong>${escapeHtml(match.title)}</strong><span>Similarity score: ${escapeHtml(String(match.score))}%</span></div>`).join('')}</div>
                        <div class="title-check-actions"><button class="btn btn-outline" onclick="showAdminToast('Revision request recorded for this proposed title.', 'warning', 'Revision requested')">Request Revision</button><button class="btn btn-primary" onclick="showAdminToast('Title approved with an overlap note for manual review.', 'success', 'Conditional approval')">Approve with Disclaimer</button></div>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div class="title-check-result">
                        <div class="title-check-banner success"><strong>Title appears unique</strong><span>No strong overlap was found against the recent title index.</span></div>
                        <div class="title-check-actions"><button class="btn btn-primary" onclick="showAdminToast('Title recorded as approved and ready for endorsement.', 'success', 'Title approved')">Approve Title</button></div>
                    </div>
                `;
            }

            resultDiv.style.display = 'block';
        };

        titleInput?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                window.checkTitle();
            }
        });
    }

    function initDashboardPage() {
        if (currentPage !== 'dashboard.html') {
            return;
        }

        const globalSearch = getGlobalSearchInput();
        registerGlobalSearch(() => genericSearch(globalSearch?.value || ''));
        const brokenProfileIcon = document.querySelector('.profile-icon[onclick*="admin/profile.html"]');
        if (brokenProfileIcon) {
            brokenProfileIcon.removeAttribute('onclick');
        }
    }

    function exposeGlobals() {
        window.showAdminToast = showAdminToast;
        window.showToast = showAdminToast;
        window.showNotification = showAdminToast;
        window.showModal = showModal;
        window.closeModal = closeModal;
        window.hideModal = closeModal;
    }

    function init() {
        fixEncodingGlitches();
        exposeGlobals();
        enhanceSidebarNavigation();
        ensureAdviserLikeTopNav();
        initializeModals();

        initDashboardPage();
        initUsersPage();
        initAnnouncementsPage();
        initProjectsPage();
        initReportsPage();
        initRepositoryPage();
        initNotificationsPage();
        initSettingsPage();
        initMaintenancePage();
        initTitleCheckerPage();

        if (!activeSearchHandler) {
            registerGlobalSearch(genericSearch);
        }

        window.addEventListener('resize', () => {
            syncSidebarState(document.querySelector('.sidebar-toggle'));
            if (window.innerWidth > 900) {
                document.body.classList.remove('admin-sidebar-open');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
