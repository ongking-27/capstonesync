(function () {
    const routes = {
        dashboard: 'dashboard.html',
        projects: 'projects.html',
        details: 'details.html',
        request: 'request.html',
        requests: 'requests.html',
        implementations: 'implementations.html',
        feedback: 'feedback.html',
        notifications: 'notifications.html',
        profile: 'profile.html'
    };

    function normalizePath(value) {
        return (value || '').replace(/\\/g, '/').split('/').pop().toLowerCase();
    }

    function syncActiveNavigation() {
        const current = normalizePath(window.location.pathname);
        document.querySelectorAll('.sidebar-nav a').forEach((link) => {
            const target = normalizePath(link.getAttribute('href'));
            link.classList.toggle('active', !!target && target === current);
        });
    }

    function ensureTopIcons() {
        const topNav = document.querySelector('.top-nav');
        if (!topNav) {
            return;
        }

        const existingBadge = topNav.querySelector('.notif-icon .badge-icon')?.textContent || '2';
        let userArea = topNav.querySelector('.user-area');
        if (!userArea) {
            userArea = document.createElement('div');
            userArea.className = 'user-area';
            topNav.appendChild(userArea);
        }

        userArea.innerHTML = '';

        const notifButton = document.createElement('button');
        notifButton.type = 'button';
        notifButton.className = 'notif-icon';
        notifButton.id = 'notifIcon';
        notifButton.setAttribute('aria-label', 'Open notifications');
        notifButton.innerHTML = `<i class="fas fa-bell" aria-hidden="true"></i><span class="badge-icon">${existingBadge}</span>`;
        notifButton.addEventListener('click', () => {
            window.location.href = routes.notifications;
        });

        const profileButton = document.createElement('button');
        profileButton.type = 'button';
        profileButton.className = 'profile-icon';
        profileButton.id = 'profileIcon';
        profileButton.setAttribute('aria-label', 'Open profile');
        profileButton.innerHTML = '<i class="fas fa-building fa-2x" aria-hidden="true"></i>';
        profileButton.addEventListener('click', () => {
            window.location.href = routes.profile;
        });

        userArea.appendChild(notifButton);
        userArea.appendChild(profileButton);
    }

    function wireModals() {
        window.showModal = function (modalId) {
            document.getElementById(modalId)?.classList.add('show');
        };

        window.hideModal = function (modalId) {
            document.getElementById(modalId)?.classList.remove('show');
        };

        document.querySelectorAll('.close-modal, .cancel-modal').forEach((button) => {
            button.addEventListener('click', () => {
                button.closest('.modal')?.classList.remove('show');
            });
        });

        document.querySelectorAll('.modal').forEach((modal) => {
            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    modal.classList.remove('show');
                }
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                document.querySelectorAll('.modal.show').forEach((modal) => modal.classList.remove('show'));
            }
        });
    }

    function init() {
        ensureTopIcons();
        syncActiveNavigation();
        wireModals();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
