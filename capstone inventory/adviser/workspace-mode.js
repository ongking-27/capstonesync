(function () {
    const STORAGE_KEY = 'capstoneSyncAdviserWorkspaceMode';
    const PANEL_ALLOWED_PAGES = new Set([
        'dashboard.html',
        'evaluations.html',
        'schedule.html',
        'reports.html',
        'notifications.html',
        'profile.html'
    ]);

    const MODE_CONFIG = {
        adviser: {
            headerLabel: 'Adviser & Panel Portal',
            badgeLabel: 'IT Department',
            badgeIcon: 'fa-building',
            nav: [
                { href: '../adviser/dashboard.html', icon: 'fa-tachometer-alt', label: 'Dashboard', match: 'dashboard.html' },
                { href: '../adviser/groups.html', icon: 'fa-users', label: 'My Groups', match: 'groups.html' },
                { href: '../adviser/submissions.html', icon: 'fa-check-double', label: 'Submissions Review', match: 'submissions.html' },
                { href: '../adviser/progress.html', icon: 'fa-chart-line', label: 'Progress Monitoring', match: 'progress.html' },
                { href: '../adviser/title-approval.html', icon: 'fa-file-signature', label: 'Title Approval', match: 'title-approval.html' },
                { href: '../adviser/evaluations.html', icon: 'fa-star', label: 'Evaluations', match: 'evaluations.html' },
                { href: '../adviser/schedule.html', icon: 'fa-calendar', label: 'Schedule', match: 'schedule.html' },
                { href: '../adviser/reports.html', icon: 'fa-chart-bar', label: 'Reports', match: 'reports.html' },
                { href: '../adviser/notifications.html', icon: 'fa-bell', label: 'Notifications', match: 'notifications.html' },
                { href: '../adviser/profile.html', icon: 'fa-user', label: 'Profile', match: 'profile.html' }
            ],
            pageTitles: {}
        },
        panel: {
            headerLabel: 'Panel Workspace',
            badgeLabel: 'Panel Workspace',
            badgeIcon: 'fa-scale-balanced',
            nav: [
                { href: '../adviser/dashboard.html', icon: 'fa-tachometer-alt', label: 'Panel Dashboard', match: 'dashboard.html' },
                { href: '../adviser/evaluations.html', icon: 'fa-clipboard-check', label: 'Evaluation Queue', match: 'evaluations.html' },
                { href: '../adviser/schedule.html', icon: 'fa-calendar-days', label: 'Defense Schedule', match: 'schedule.html' },
                { href: '../adviser/reports.html', icon: 'fa-folder-open', label: 'Completed Reviews', match: 'reports.html' },
                { href: '../adviser/notifications.html', icon: 'fa-bell', label: 'Notifications', match: 'notifications.html' },
                { href: '../adviser/profile.html', icon: 'fa-user', label: 'Profile', match: 'profile.html' }
            ],
            pageTitles: {
                'evaluations.html': {
                    title: 'Panel Evaluation Queue',
                    copy: 'Review assigned defense packets, evaluate projects, and submit formal panel recommendations.'
                },
                'schedule.html': {
                    title: 'Defense Schedule',
                    copy: 'Track panel assignments, defense dates, venues, and upcoming evaluation sessions.'
                },
                'reports.html': {
                    title: 'Completed Reviews',
                    copy: 'Review submitted panel evaluations, verdict history, and archived scoring outcomes.'
                },
                'notifications.html': {
                    title: 'Panel Notifications',
                    copy: 'Stay updated on new assignments, defense changes, and evaluation reminders.'
                }
            }
        }
    };

    function getWorkspaceMode() {
        try {
            const mode = localStorage.getItem(STORAGE_KEY);
            return mode === 'panel' ? 'panel' : 'adviser';
        } catch (error) {
            return 'adviser';
        }
    }

    function getCurrentFileName() {
        const path = window.location.pathname || '';
        const parts = path.split('/').filter(Boolean);
        return parts[parts.length - 1] || 'dashboard.html';
    }

    function ensureShellStyles() {
        if (document.getElementById('adviser-shell-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'adviser-shell-styles';
        style.textContent = `
            body.adviser-shell-enhanced .sidebar {
                background:
                    radial-gradient(circle at top, rgba(244, 226, 161, 0.14), transparent 24%),
                    linear-gradient(180deg, var(--primary-dark) 0%, var(--primary) 100%);
                border-right: 1px solid rgba(255, 255, 255, 0.08);
                box-shadow: 18px 0 36px rgba(15, 23, 42, 0.16);
            }

            body.adviser-shell-enhanced .sidebar-header {
                padding: 1.65rem 1.5rem 1.35rem;
            }

            body.adviser-shell-enhanced .sidebar-header h2 {
                font-size: 1.56rem;
                font-weight: 800;
                letter-spacing: -0.03em;
            }

            body.adviser-shell-enhanced .sidebar-header p {
                font-size: 0.76rem;
                color: rgba(255, 255, 255, 0.72);
                margin-top: 0.3rem;
            }

            body.adviser-shell-enhanced .user-badge {
                margin-top: 0.9rem;
                padding: 0.48rem 0.84rem;
                border-radius: 999px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 0.45rem;
                font-size: 0.75rem;
                font-weight: 700;
                line-height: 1;
                letter-spacing: 0.01em;
                color: var(--accent);
                background: rgba(212, 175, 55, 0.16);
                border: 1px solid rgba(212, 175, 55, 0.24);
                backdrop-filter: blur(6px);
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
                white-space: nowrap;
            }

            body.adviser-shell-enhanced .user-badge i {
                font-size: 0.74rem;
                color: var(--secondary);
                flex-shrink: 0;
            }

            body.adviser-shell-enhanced .sidebar-nav {
                padding: 1.05rem 0.9rem 1.2rem;
            }

            body.adviser-shell-enhanced .sidebar-nav a {
                gap: 0.8rem;
                padding: 0.82rem 0.95rem;
                margin: 0.22rem 0;
                border: 1px solid transparent;
                border-left: none;
                border-radius: 0.95rem;
                font-weight: 600;
                position: relative;
                overflow: hidden;
            }

            body.adviser-shell-enhanced .sidebar-nav a i {
                width: 1.2rem;
                text-align: center;
                font-size: 1rem;
            }

            body.adviser-shell-enhanced .sidebar-nav a:hover,
            body.adviser-shell-enhanced .sidebar-nav a.active {
                background: linear-gradient(90deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.1));
                border-color: rgba(244, 226, 161, 0.14);
                transform: translateX(4px);
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 12px 22px rgba(0, 0, 0, 0.12);
            }

            body.adviser-shell-enhanced .top-nav {
                align-items: center;
                padding: 1.1rem 1.35rem;
                margin-bottom: 1.7rem;
                gap: 1rem;
                background: rgba(255, 255, 255, 0.96);
                border: 1px solid rgba(229, 231, 235, 0.92);
                border-radius: 1.45rem;
                box-shadow: 0 16px 34px rgba(31, 41, 55, 0.06);
                backdrop-filter: blur(14px);
                position: relative;
                overflow: visible;
                z-index: 30;
            }

            body.adviser-shell-enhanced .page-title {
                gap: 0.3rem;
            }

            body.adviser-shell-enhanced .page-title h1 {
                font-size: 1.72rem;
                line-height: 1.02;
                letter-spacing: -0.04em;
            }

            body.adviser-shell-enhanced .page-title p {
                font-size: 0.88rem;
                max-width: 620px;
            }

            body.adviser-shell-enhanced .user-area {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 0.72rem;
                position: relative;
                z-index: 35;
            }

            body.adviser-shell-enhanced .notif-icon,
            body.adviser-shell-enhanced .profile-nav-btn {
                min-height: 44px;
                transition: var(--transition);
            }

            body.adviser-shell-enhanced .notif-icon {
                width: 44px;
                height: 44px;
                border-radius: 1rem;
                background: linear-gradient(180deg, #ffffff 0%, #fbfbfc 100%);
                box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);
                border: 1px solid rgba(229, 231, 235, 0.92);
            }

            body.adviser-shell-enhanced .notif-icon:hover,
            body.adviser-shell-enhanced .profile-nav-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
            }

            body.adviser-shell-enhanced .badge-icon {
                top: -4px;
                right: -4px;
                min-width: 1.2rem;
                height: 1.2rem;
                padding: 0 0.28rem;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 0.68rem;
                font-weight: 700;
                border: 2px solid white;
                box-shadow: 0 8px 16px rgba(239, 68, 68, 0.22);
            }

            body.adviser-shell-enhanced .profile-menu {
                position: relative;
                z-index: 40;
            }

            body.adviser-shell-enhanced .profile-nav-btn {
                border: 1px solid var(--border);
                background: linear-gradient(180deg, #ffffff 0%, #fbfbfc 100%);
                color: var(--text-dark);
                font-size: 0.82rem;
                font-weight: 700;
                padding: 0 1rem 0 0.95rem;
                border-radius: 1rem;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                box-shadow: 0 12px 26px rgba(31, 41, 55, 0.06);
            }

            body.adviser-shell-enhanced .profile-menu.is-open .profile-nav-btn {
                border-color: rgba(128, 0, 0, 0.24);
                color: var(--primary);
                box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
            }

            body.adviser-shell-enhanced .profile-nav-btn .fa-chevron-down {
                font-size: 0.72rem;
                color: var(--text-light);
                transition: transform 0.2s ease;
            }

            body.adviser-shell-enhanced .profile-menu.is-open .profile-nav-btn .fa-chevron-down {
                transform: rotate(180deg);
                color: var(--primary);
            }

            body.adviser-shell-enhanced .profile-dropdown {
                position: absolute;
                top: calc(100% + 0.8rem);
                right: 0;
                min-width: 270px;
                background: white;
                border: 1px solid var(--border);
                border-radius: 1.2rem;
                box-shadow: 0 28px 60px rgba(15, 23, 42, 0.14);
                padding: 0.8rem;
                opacity: 0;
                pointer-events: none;
                transform: translateY(-8px);
                transition: all 0.2s ease;
                z-index: 1200;
            }

            body.adviser-shell-enhanced .profile-menu.is-open .profile-dropdown {
                opacity: 1;
                pointer-events: auto;
                transform: translateY(0);
            }

            body.adviser-shell-enhanced .profile-dropdown-header {
                padding: 0.2rem 0.3rem 0.8rem;
                border-bottom: 1px solid var(--border);
                margin-bottom: 0.55rem;
            }

            body.adviser-shell-enhanced .profile-dropdown-link {
                width: 100%;
                border: none;
                background: transparent;
                text-decoration: none;
                color: var(--text-dark);
                font-family: inherit;
                font-size: 0.82rem;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 0.7rem;
                padding: 0.82rem 0.9rem;
                border-radius: 0.95rem;
                cursor: pointer;
                transition: var(--transition);
            }

            body.adviser-shell-enhanced .profile-dropdown-link:hover {
                background: rgba(128, 0, 0, 0.06);
                color: var(--primary);
            }

            body.adviser-shell-enhanced .profile-dropdown-link i {
                width: 1rem;
                color: var(--primary);
            }

            body.adviser-shell-enhanced .profile-dropdown-divider {
                height: 1px;
                background: var(--border);
                margin: 0.45rem 0;
            }

            body.adviser-shell-enhanced .profile-dropdown-section {
                padding: 0.2rem 0.25rem 0.65rem;
            }

            body.adviser-shell-enhanced .profile-dropdown-label {
                display: block;
                margin-bottom: 0.5rem;
                font-size: 0.7rem;
                font-weight: 800;
                letter-spacing: 0.08em;
                text-transform: uppercase;
                color: var(--text-light);
            }

            body.adviser-shell-enhanced .dashboard-mode-switch {
                display: inline-flex;
                align-items: center;
                gap: 0.3rem;
                padding: 0.28rem;
                border-radius: 999px;
                background: linear-gradient(180deg, #ffffff 0%, #fbfbfc 100%);
                border: 1px solid rgba(229, 231, 235, 0.9);
                box-shadow: 0 10px 24px rgba(31, 41, 55, 0.05);
            }

            body.adviser-shell-enhanced .profile-dropdown .dashboard-mode-switch {
                width: 100%;
                justify-content: stretch;
                padding: 0.26rem;
                gap: 0.24rem;
                border-radius: 0.95rem;
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
            }

            body.adviser-shell-enhanced .dashboard-mode-switch button {
                border: none;
                background: transparent;
                color: var(--text-light);
                font-family: inherit;
                font-size: 0.76rem;
                font-weight: 700;
                padding: 0.52rem 0.95rem;
                border-radius: 999px;
                cursor: pointer;
                transition: var(--transition);
                display: inline-flex;
                align-items: center;
                gap: 0.4rem;
                letter-spacing: 0.01em;
            }

            body.adviser-shell-enhanced .profile-dropdown .dashboard-mode-switch button {
                flex: 1;
                justify-content: center;
                font-size: 0.74rem;
                padding: 0.58rem 0.72rem;
                border-radius: 0.78rem;
            }

            body.adviser-shell-enhanced .dashboard-mode-switch button:hover {
                color: var(--primary);
                background: rgba(128, 0, 0, 0.06);
            }

            body.adviser-shell-enhanced .dashboard-mode-switch button.active {
                background: linear-gradient(135deg, var(--primary), var(--primary-dark));
                color: white;
                box-shadow: 0 12px 24px rgba(128, 0, 0, 0.18);
            }

            @media (max-width: 768px) {
                body.adviser-shell-enhanced .top-nav {
                    padding: 1rem;
                }

                body.adviser-shell-enhanced .user-area {
                    width: 100%;
                    justify-content: space-between;
                }

                body.adviser-shell-enhanced .profile-nav-btn {
                    justify-content: center;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function shouldRedirect(mode, fileName) {
        return mode === 'panel' && !PANEL_ALLOWED_PAGES.has(fileName);
    }

    function enhanceSidebarBadge(mode) {
        const badge = document.querySelector('.user-badge');
        const config = MODE_CONFIG[mode] || MODE_CONFIG.adviser;

        if (!badge) {
            return;
        }

        badge.innerHTML = `<i class="fas ${config.badgeIcon}" aria-hidden="true"></i> ${config.badgeLabel}`;
        badge.setAttribute('title', config.badgeLabel);
        badge.setAttribute('aria-label', config.badgeLabel);
    }

    function renderSidebar(mode, fileName) {
        const config = MODE_CONFIG[mode] || MODE_CONFIG.adviser;
        const headerCopy = document.querySelector('.sidebar-header p');
        const nav = document.querySelector('.sidebar-nav');

        if (headerCopy) {
            headerCopy.textContent = config.headerLabel;
        }

        if (!nav) {
            return;
        }

        nav.innerHTML = config.nav.map((item) => {
            const activeClass = item.match === fileName ? ' class="active"' : '';
            return `<a href="${item.href}"${activeClass}><i class="fas ${item.icon}"></i> ${item.label}</a>`;
        }).join('');
    }

    function renderPageTitle(mode, fileName) {
        if (fileName === 'dashboard.html' || fileName === 'profile.html') {
            return;
        }

        const config = MODE_CONFIG[mode] || MODE_CONFIG.adviser;
        const override = config.pageTitles[fileName];

        if (!override) {
            return;
        }

        const title = document.querySelector('.page-title h1');
        const copy = document.querySelector('.page-title p');

        if (title) {
            title.textContent = override.title;
        }

        if (copy) {
            copy.textContent = override.copy;
        }

        document.title = `${override.title} - CapstoneSync`;
    }

    function closeProfileMenu() {
        const menu = document.getElementById('profileMenu');
        const trigger = document.getElementById('profileMenuButton');

        if (menu) {
            menu.classList.remove('is-open');
        }

        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
        }
    }

    function setWorkspaceMode(mode, fileName) {
        const nextMode = mode === 'panel' ? 'panel' : 'adviser';

        try {
            localStorage.setItem(STORAGE_KEY, nextMode);
        } catch (error) {
            // Ignore storage issues.
        }

        if (shouldRedirect(nextMode, fileName)) {
            window.location.replace('../adviser/dashboard.html');
            return;
        }

        syncAdviserWorkspaceShell();
        closeProfileMenu();
    }

    function initializeProfileMenu() {
        const menu = document.getElementById('profileMenu');
        const trigger = document.getElementById('profileMenuButton');

        if (!menu || !trigger || trigger.dataset.menuBound === 'true') {
            return;
        }

        trigger.dataset.menuBound = 'true';

        trigger.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = menu.classList.toggle('is-open');
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        menu.querySelectorAll('.profile-dropdown-link').forEach((item) => {
            item.addEventListener('click', () => {
                closeProfileMenu();
            });
        });

        if (document.body.dataset.profileMenuDocumentBound === 'true') {
            return;
        }

        document.body.dataset.profileMenuDocumentBound = 'true';

        document.addEventListener('click', (event) => {
            const currentMenu = document.getElementById('profileMenu');
            if (currentMenu && !currentMenu.contains(event.target)) {
                closeProfileMenu();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeProfileMenu();
            }
        });
    }

    function initializeWorkspaceSwitch(fileName) {
        document.querySelectorAll('[data-dashboard-mode]').forEach((button) => {
            if (button.dataset.workspaceBound === 'true') {
                return;
            }

            button.dataset.workspaceBound = 'true';
            button.addEventListener('click', () => {
                const selectedMode = button.dataset.dashboardMode;
                if (!selectedMode) {
                    return;
                }

                if (selectedMode === getWorkspaceMode()) {
                    closeProfileMenu();
                    return;
                }

                setWorkspaceMode(selectedMode, fileName);
            });
        });
    }

    function updateTopNavWorkspace(mode) {
        const metaLabel = mode === 'panel' ? 'Panel workspace active' : 'Adviser workspace active';
        const dropdownMode = document.getElementById('profileDropdownMode');

        if (dropdownMode) {
            dropdownMode.textContent = metaLabel;
        }

        document.querySelectorAll('[data-dashboard-mode]').forEach((button) => {
            button.classList.toggle('active', button.dataset.dashboardMode === mode);
        });
    }

    function enhanceTopNav(mode, fileName) {
        if (fileName === 'dashboard.html') {
            return;
        }

        const topNav = document.querySelector('.top-nav');
        const userArea = topNav?.querySelector('.user-area');

        if (!topNav || !userArea) {
            return;
        }

        const currentBadge = userArea.querySelector('.badge-icon');
        const badgeText = currentBadge ? currentBadge.textContent.trim() : '0';
        const badgeId = currentBadge && currentBadge.id ? currentBadge.id : 'globalNotifCount';

        userArea.innerHTML = `
            <div class="notif-icon" onclick="window.location.href='../adviser/notifications.html'">
                <i class="fas fa-bell"></i>
                <span class="badge-icon" id="${badgeId}">${badgeText}</span>
            </div>
            <div class="profile-menu" id="profileMenu">
                <button class="profile-nav-btn" id="profileMenuButton" type="button" aria-haspopup="true" aria-expanded="false">
                    <i class="fas fa-user-circle"></i> User <i class="fas fa-chevron-down"></i>
                </button>
                <div class="profile-dropdown" id="profileDropdown" role="menu" aria-label="User menu">
                    <div class="profile-dropdown-header">
                        <strong>Dr. Ricardo M. Cruz</strong>
                        <span id="profileDropdownMode"></span>
                    </div>
                    <div class="profile-dropdown-section">
                        <span class="profile-dropdown-label">Workspace Mode</span>
                        <div class="dashboard-mode-switch" aria-label="Switch dashboard mode">
                            <button type="button" data-dashboard-mode="adviser">
                                <i class="fas fa-chalkboard-user"></i> Adviser
                            </button>
                            <button type="button" data-dashboard-mode="panel">
                                <i class="fas fa-scale-balanced"></i> Panel
                            </button>
                        </div>
                    </div>
                    <div class="profile-dropdown-divider"></div>
                    <button class="profile-dropdown-link" type="button" onclick="window.location.href='../adviser/profile.html'">
                        <i class="fas fa-user"></i> My Profile
                    </button>
                    <button class="profile-dropdown-link" type="button" onclick="window.location.href='../adviser/notifications.html'">
                        <i class="fas fa-bell"></i> Notifications
                    </button>
                    <div class="profile-dropdown-divider"></div>
                    <button class="profile-dropdown-link" type="button" onclick="window.location.href='../login.html'">
                        <i class="fas fa-right-from-bracket"></i> Sign Out
                    </button>
                </div>
            </div>
        `;

        updateTopNavWorkspace(mode);
        initializeProfileMenu();
        initializeWorkspaceSwitch(fileName);
    }

    function syncAdviserWorkspaceShell() {
        const mode = getWorkspaceMode();
        const fileName = getCurrentFileName();

        document.body.classList.add('adviser-shell-enhanced');
        ensureShellStyles();
        enhanceSidebarBadge(mode);

        if (shouldRedirect(mode, fileName)) {
            window.location.replace('../adviser/dashboard.html');
            return;
        }

        renderSidebar(mode, fileName);
        renderPageTitle(mode, fileName);
        enhanceSidebarBadge(mode);
        enhanceTopNav(mode, fileName);
        updateTopNavWorkspace(mode);
    }

    window.syncAdviserWorkspaceShell = syncAdviserWorkspaceShell;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncAdviserWorkspaceShell);
    } else {
        syncAdviserWorkspaceShell();
    }
})();
