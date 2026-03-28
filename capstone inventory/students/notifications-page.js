const NOTIFICATION_META = {
    'New Feedback from Adviser': {
        category: 'feedback',
        categoryLabel: 'Feedback',
        priority: 'high',
        source: 'Dr. Ricardo Cruz',
        dateValue: '2026-03-26T09:00:00',
        nextStep: 'Open the feedback page, review the latest adviser notes, and revise the Chapter 3 section before your next consultation.',
        actionKind: 'feedback',
        actionLabel: 'Open Feedback',
        iconClass: 'fa-comment-dots'
    },
    'Upcoming Deadline: Chapter 3 Submission': {
        category: 'deadline',
        categoryLabel: 'Deadline',
        priority: 'high',
        source: 'Schedule Planner',
        dateValue: '2026-03-25T16:00:00',
        nextStep: 'Open the schedule page and confirm your final checklist before you upload the revised submission set.',
        actionKind: 'deadline',
        actionLabel: 'Open Schedule',
        iconClass: 'fa-calendar-check'
    },
    'Congratulations! Best Paper Award': {
        category: 'award',
        categoryLabel: 'Recognition',
        priority: 'normal',
        source: 'Research Office',
        dateValue: '2026-03-24T13:10:00',
        nextStep: 'Open the announcement details and review the award notice, schedule, and required confirmation steps.',
        actionKind: 'award',
        actionLabel: 'View Notice',
        iconClass: 'fa-trophy'
    },
    'Chapter 1 Approved': {
        category: 'approval',
        categoryLabel: 'Approval',
        priority: 'normal',
        source: 'Submission Records',
        dateValue: '2026-03-23T11:30:00',
        nextStep: 'Open your submission history if you need to review the approval record or download the approved copy.',
        actionKind: 'approval',
        actionLabel: 'Open Submissions',
        iconClass: 'fa-circle-check'
    },
    'Panel Member Assigned': {
        category: 'team',
        categoryLabel: 'Team Update',
        priority: 'normal',
        source: 'Department Coordination',
        dateValue: '2026-03-21T14:15:00',
        nextStep: 'Review the updated project information and note the panel members before your next defense preparation meeting.',
        actionKind: 'team',
        actionLabel: 'Open Project',
        iconClass: 'fa-users'
    },
    'Defense Schedule Confirmed': {
        category: 'defense',
        categoryLabel: 'Defense',
        priority: 'normal',
        source: 'Defense Scheduler',
        dateValue: '2026-03-19T08:30:00',
        nextStep: 'Open the schedule page and start preparing your final defense checklist, slide deck, and document packet.',
        actionKind: 'defense',
        actionLabel: 'Open Schedule',
        iconClass: 'fa-calendar-alt'
    }
};

const notificationState = {
    items: []
};

function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return map[char];
    });
}

function parseNotificationDate(value) {
    if (!value) {
        return new Date('1970-01-01T00:00:00');
    }

    return new Date(value);
}

function formatNotificationDate(value) {
    return parseNotificationDate(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

function getNotificationMeta(title, fallbackIcon) {
    const defaults = {
        category: 'general',
        categoryLabel: 'General',
        priority: 'normal',
        source: 'Student Workspace',
        dateValue: '2026-03-18T09:00:00',
        nextStep: 'Open the related student page and review the update details.',
        actionKind: 'details',
        actionLabel: 'Open Details',
        iconClass: fallbackIcon || 'fa-bell'
    };

    return {
        ...defaults,
        ...(NOTIFICATION_META[title] || {})
    };
}

function getWorkspaceApi() {
    return window.__studentWorkspace || null;
}

function getWorkspaceNotifications(legacyItems) {
    const workspaceApi = getWorkspaceApi();
    if (!workspaceApi) {
        return legacyItems;
    }

    const stored = workspaceApi.getNotifications();
    if (Array.isArray(stored) && stored.length) {
        return stored.map((item) => ({
            ...item,
            category: item.category === 'team' ? 'project' : item.category,
            categoryLabel: item.category === 'team' ? 'Project Update' : item.categoryLabel
        }));
    }

    return legacyItems;
}

function persistWorkspaceNotifications() {
    const workspaceApi = getWorkspaceApi();
    if (!workspaceApi) {
        return;
    }

    workspaceApi.setNotifications(notificationState.items);
}

function buildNotificationWorkspace() {
    return `
        <div class="notification-page">
            <section class="notification-toolbar">
                <div class="notification-toolbar-head">
                    <div class="notification-toolbar-copy">
                        <span class="notification-kicker"><i class="fas fa-bell" aria-hidden="true"></i> Notification Center</span>
                        <h2>See the updates that need your attention first</h2>
                        <p>Review adviser feedback, deadline reminders, approvals, and system notices in one professional inbox so you can act faster without opening several student pages.</p>
                    </div>
                    <div class="notification-toolbar-actions">
                        <button class="btn btn-outline" id="notificationUnreadBtn"><i class="fas fa-envelope-open-text" aria-hidden="true"></i> View Unread</button>
                        <button class="btn btn-outline" id="openNotificationPrefsBtn"><i class="fas fa-sliders" aria-hidden="true"></i> Preferences</button>
                        <button class="btn btn-primary" id="notificationMarkAllBtn"><i class="fas fa-check-double" aria-hidden="true"></i> Mark All Read</button>
                    </div>
                </div>
                <div class="notification-filter-grid">
                    <label class="notification-filter-field">
                        <span>Status</span>
                        <select id="notificationStatusFilter">
                            <option value="all">All Notifications</option>
                            <option value="unread">Unread</option>
                            <option value="read">Read</option>
                            <option value="priority">Priority Only</option>
                        </select>
                    </label>
                    <label class="notification-filter-field">
                        <span>Type</span>
                        <select id="notificationTypeFilter">
                            <option value="all">All Types</option>
                            <option value="feedback">Feedback</option>
                            <option value="deadline">Deadline</option>
                            <option value="award">Recognition</option>
                            <option value="approval">Approval</option>
                            <option value="project">Project Update</option>
                            <option value="profile">Profile</option>
                            <option value="submission">Submission</option>
                            <option value="evidence">Evidence</option>
                            <option value="schedule">Schedule</option>
                            <option value="defense">Defense</option>
                            <option value="general">General</option>
                        </select>
                    </label>
                    <label class="notification-filter-field">
                        <span>Search</span>
                        <div class="notification-search">
                            <i class="fas fa-search" aria-hidden="true"></i>
                            <input type="search" id="notificationSearchInput" placeholder="Search by title, source, or next step">
                        </div>
                    </label>
                </div>
                <div class="notification-toolbar-meta">
                    <span class="notification-chip"><span id="notificationResultsCount">0</span> updates shown</span>
                    <span class="notification-chip is-muted" id="notificationResultsLabel">All notifications</span>
                </div>
            </section>
            <section class="notification-overview-grid">
                <article class="notification-summary-card">
                    <div class="notification-summary-head"><div><h3>Unread updates</h3></div><span class="notification-summary-icon"><i class="fas fa-envelope" aria-hidden="true"></i></span></div>
                    <div class="notification-summary-value" id="notificationUnreadCount">0</div>
                    <p>New alerts that still need review so you do not miss a follow-up, revision, or reminder.</p>
                    <div class="notification-summary-note" id="notificationLeadNote"><i class="fas fa-clock" aria-hidden="true"></i> Latest: None</div>
                </article>
                <article class="notification-summary-card">
                    <div class="notification-summary-head"><div><h3>Needs action</h3></div><span class="notification-summary-icon"><i class="fas fa-bolt" aria-hidden="true"></i></span></div>
                    <div class="notification-summary-value" id="notificationPriorityCount">0</div>
                    <p>Priority updates that are better handled first because they affect revisions, schedules, or submissions.</p>
                    <div class="notification-summary-note"><i class="fas fa-flag" aria-hidden="true"></i> Focus on feedback and deadlines</div>
                </article>
                <article class="notification-summary-card">
                    <div class="notification-summary-head"><div><h3>Deadline alerts</h3></div><span class="notification-summary-icon"><i class="fas fa-calendar-day" aria-hidden="true"></i></span></div>
                    <div class="notification-summary-value" id="notificationDeadlineCount">0</div>
                    <p>Deadline and schedule-related reminders that can affect your project timeline if ignored.</p>
                    <div class="notification-summary-note"><i class="fas fa-hourglass-half" aria-hidden="true"></i> Keep schedule updates enabled</div>
                </article>
                <article class="notification-summary-card">
                    <div class="notification-summary-head"><div><h3>This week</h3></div><span class="notification-summary-icon"><i class="fas fa-calendar-week" aria-hidden="true"></i></span></div>
                    <div class="notification-summary-value" id="notificationWeekCount">0</div>
                    <p>Notifications received within the current week so you can review your latest project activity in one place.</p>
                    <div class="notification-summary-note"><i class="fas fa-bell" aria-hidden="true"></i> Inbox refreshed recently</div>
                </article>
            </section>
            <div class="notification-main-grid">
                <section class="notification-section-shell">
                    <div class="notification-section-head">
                        <div>
                            <h3>Your Inbox</h3>
                            <p>Open any card to review details, see the next step, and jump to the related page when needed.</p>
                        </div>
                        <span class="table-note">Sorted newest first</span>
                    </div>
                    <div class="notification-empty-state" id="notificationEmptyState">
                        <div class="notification-empty-copy">
                            <div class="notification-empty-icon"><i class="fas fa-inbox" aria-hidden="true"></i></div>
                            <div>
                                <strong>No notifications match your filters.</strong>
                                <p class="table-note">Try another status, type, or search term to bring your inbox items back.</p>
                            </div>
                        </div>
                        <button class="btn btn-outline" id="notificationShowAllBtn">Show All</button>
                    </div>
                    <div class="notification-list" id="notificationList"></div>
                </section>
                <div class="notification-side-stack">
                    <section class="notification-section-shell">
                        <div class="notification-section-head">
                            <div>
                                <h3>Priority Queue</h3>
                                <p>These are the updates that are best reviewed first because they affect deadlines or adviser requirements.</p>
                            </div>
                        </div>
                        <div class="notification-priority-list" id="notificationPriorityList"></div>
                    </section>
                    <section class="notification-section-shell">
                        <div class="notification-section-head">
                            <div>
                                <h3>Delivery Preferences</h3>
                                <p>Keep only the most useful alerts active so your inbox stays clear and focused.</p>
                            </div>
                        </div>
                        <div class="notification-setting-list">
                            <div class="notification-setting-item"><h4>Feedback and revision alerts</h4><p>Immediate notifications when your adviser leaves comments or requests a revision.</p><div class="pill-list"><span class="status-badge status-approved">Enabled</span><span class="dept-badge">High priority</span></div></div>
                            <div class="notification-setting-item"><h4>Deadline reminders</h4><p>Important alerts before submission, consultation, and defense schedule checkpoints.</p><div class="pill-list"><span class="status-badge status-approved">Enabled</span><span class="dept-badge">7-day lead</span></div></div>
                            <div class="notification-setting-item"><h4>General updates</h4><p>Project achievements, team assignments, and record confirmations in your student workspace.</p><div class="pill-list"><span class="status-badge status-approved">Enabled</span><span class="dept-badge">Daily digest</span></div></div>
                            <button class="btn btn-outline" id="openNotificationPrefsBtnSecondary">Adjust Preferences</button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
        <div id="notificationDetailModal" class="modal">
            <div class="modal-content modal-content--wide">
                <div class="modal-header">
                    <div class="notification-modal-copy">
                        <h3>Notification Details</h3>
                        <p>Review the selected update, see the source, and use the next action to jump to the right student page.</p>
                    </div>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="notification-context">
                        <div class="pill-list">
                            <span class="dept-badge" id="notificationDetailType">Feedback</span>
                            <span class="status-badge status-warning" id="notificationDetailStatus">Unread</span>
                        </div>
                        <h4 id="notificationDetailTitle">New Feedback from Adviser</h4>
                        <p id="notificationDetailDescription">Review the latest adviser comments and update your chapter draft before the next consultation.</p>
                    </div>
                    <div class="detail-grid" style="margin-top: 1rem;">
                        <div class="detail-item"><strong>Received</strong><span id="notificationDetailDate">Mar 26, 2026 • 9:00 AM</span></div>
                        <div class="detail-item"><strong>Source</strong><span id="notificationDetailSource">Dr. Ricardo Cruz</span></div>
                        <div class="detail-item"><strong>Status</strong><span id="notificationDetailStatusText">Unread</span></div>
                        <div class="detail-item"><strong>Next step</strong><span id="notificationDetailNextStep">Open the feedback page and revise the requested section before your next review.</span></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-ghost" id="notificationDetailReadBtn">Mark Read</button>
                    <button class="btn btn-primary" id="notificationDetailActionBtn">Open Feedback</button>
                </div>
            </div>
        </div>
        <div id="notificationPreferencesModal" class="modal">
            <div class="modal-content modal-content--wide">
                <div class="modal-header">
                    <div class="notification-modal-copy">
                        <h3>Notification Preferences</h3>
                        <p>Choose which student updates should stay active so your inbox remains professional, focused, and useful.</p>
                    </div>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="notification-toggle-list">
                        <label class="notification-toggle-item"><div><h4>Adviser feedback alerts</h4><p>Receive immediate notifications when your adviser comments on a submission or requests revisions.</p></div><input type="checkbox" id="prefFeedbackAlerts" checked></label>
                        <label class="notification-toggle-item"><div><h4>Deadline and defense reminders</h4><p>Stay informed before schedule checkpoints, consultations, and official defense dates.</p></div><input type="checkbox" id="prefDeadlineAlerts" checked></label>
                        <label class="notification-toggle-item"><div><h4>Recognition and record updates</h4><p>See project achievements, approvals, and important student record changes in your inbox.</p></div><input type="checkbox" id="prefGeneralAlerts" checked></label>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline cancel-modal">Close</button>
                    <button class="btn btn-primary" id="saveNotificationPrefsBtn">Save Preferences</button>
                </div>
            </div>
        </div>
    `;
}

function extractLegacyNotifications() {
    const legacyItems = Array.from(document.querySelectorAll('.table-container .notification-item'));

    return legacyItems.map((item, index) => {
        const title = item.querySelector('strong')?.textContent?.trim() || `Notification ${index + 1}`;
        const description = item.querySelector('p')?.textContent?.trim() || '';
        const timeLabel = item.querySelector('small')?.textContent?.trim() || 'Recently';
        const iconElement = item.querySelector('i');
        const iconClass = Array.from(iconElement?.classList || []).find((className) => className.startsWith('fa-') && className !== 'fas') || 'fa-bell';
        const meta = getNotificationMeta(title, iconClass);

        return {
            id: `notif-${index + 1}`,
            title,
            description,
            timeLabel,
            dateValue: meta.dateValue,
            dateLabel: formatNotificationDate(meta.dateValue),
            status: item.classList.contains('unread') ? 'unread' : 'read',
            category: meta.category,
            categoryLabel: meta.categoryLabel,
            priority: meta.priority,
            source: meta.source,
            nextStep: meta.nextStep,
            actionKind: meta.actionKind,
            actionLabel: meta.actionLabel,
            iconClass: meta.iconClass
        };
    }).sort((first, second) => parseNotificationDate(second.dateValue) - parseNotificationDate(first.dateValue));
}

function hideLegacyNotificationSections() {
    document.querySelectorAll('.filter-bar, .stats-grid, .table-container, .pagination').forEach(section => {
        section.style.display = 'none';
    });
}

function buildNotificationCard(item) {
    const classes = ['notification-card', `is-${item.category}`];
    const statusClass = item.status === 'unread' ? 'status-warning' : 'status-approved';
    const statusLabel = item.status === 'unread' ? 'Unread' : 'Read';
    const toggleLabel = item.status === 'unread' ? 'Mark Read' : 'Mark Unread';

    if (item.status === 'unread') {
        classes.push('is-unread');
    }

    if (item.priority === 'high') {
        classes.push('is-priority');
    }

    return `
        <article class="${classes.join(' ')}" data-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="Open notification details for ${escapeHtml(item.title)}">
            <div class="notification-card-top">
                <div class="notification-card-main">
                    <span class="notification-card-icon"><i class="fas ${escapeHtml(item.iconClass)}" aria-hidden="true"></i></span>
                    <div>
                        <div class="notification-card-meta">
                            <span class="dept-badge">${escapeHtml(item.categoryLabel)}</span>
                            <span class="status-badge ${statusClass}">${statusLabel}</span>
                            <span class="notification-time-chip"><i class="fas fa-clock" aria-hidden="true"></i> ${escapeHtml(item.timeLabel)}</span>
                        </div>
                        <h4 class="notification-card-title">${escapeHtml(item.title)}</h4>
                        <p class="notification-card-desc">${escapeHtml(item.description)}</p>
                    </div>
                </div>
            </div>
            <div class="notification-card-footer">
                <span class="table-note">Next step: ${escapeHtml(item.nextStep)}</span>
                <div class="notification-card-actions">
                    <button class="btn btn-ghost small" data-action="toggle-read">${toggleLabel}</button>
                    <button class="btn ${item.status === 'unread' ? 'btn-primary' : 'btn-outline'} small" data-action="open-details">Open</button>
                </div>
            </div>
        </article>
    `;
}

function buildPriorityItem(item) {
    return `
        <div class="notification-priority-item">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.nextStep)}</p>
            <div class="pill-list">
                <span class="dept-badge">${escapeHtml(item.categoryLabel)}</span>
                <span class="notification-time-chip"><i class="fas fa-clock" aria-hidden="true"></i> ${escapeHtml(item.timeLabel)}</span>
            </div>
        </div>
    `;
}

function getFilteredNotifications() {
    const statusValue = document.getElementById('notificationStatusFilter')?.value || 'all';
    const typeValue = document.getElementById('notificationTypeFilter')?.value || 'all';
    const searchValue = (document.getElementById('notificationSearchInput')?.value || '').trim().toLowerCase();

    return notificationState.items.filter((item) => {
        const matchesStatus = statusValue === 'all'
            || (statusValue === 'priority' && item.priority === 'high')
            || item.status === statusValue;
        const matchesType = typeValue === 'all' || item.category === typeValue;
        const haystack = [item.title, item.description, item.source, item.nextStep, item.categoryLabel].join(' ').toLowerCase();
        const matchesSearch = !searchValue || haystack.includes(searchValue);

        return matchesStatus && matchesType && matchesSearch;
    }).sort((first, second) => parseNotificationDate(second.dateValue) - parseNotificationDate(first.dateValue));
}

function syncNotificationSummary() {
    const unreadCount = notificationState.items.filter(item => item.status === 'unread').length;
    const priorityCount = notificationState.items.filter(item => item.status === 'unread' && item.priority === 'high').length;
    const deadlineCount = notificationState.items.filter(item => item.category === 'deadline' || item.category === 'defense').length;
    const latestDate = notificationState.items.length ? parseNotificationDate(notificationState.items[0].dateValue) : new Date();
    const weekFloor = new Date(latestDate);
    weekFloor.setDate(weekFloor.getDate() - 6);
    const weekCount = notificationState.items.filter(item => parseNotificationDate(item.dateValue) >= weekFloor).length;
    const latestUnread = notificationState.items.find(item => item.status === 'unread') || notificationState.items[0];

    const updates = {
        notificationUnreadCount: unreadCount,
        notificationPriorityCount: priorityCount,
        notificationDeadlineCount: deadlineCount,
        notificationWeekCount: weekCount
    };

    Object.entries(updates).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });

    const leadNote = document.getElementById('notificationLeadNote');
    if (leadNote) {
        leadNote.innerHTML = latestUnread
            ? `<i class="fas fa-clock" aria-hidden="true"></i> Latest: ${escapeHtml(latestUnread.title)}`
            : `<i class="fas fa-circle-check" aria-hidden="true"></i> Inbox clear`;
    }
}

function renderPriorityList() {
    const priorityList = document.getElementById('notificationPriorityList');
    if (!priorityList) {
        return;
    }

    const priorityItems = notificationState.items
        .filter(item => item.priority === 'high' || item.status === 'unread')
        .slice(0, 3);

    priorityList.innerHTML = priorityItems.length
        ? priorityItems.map(buildPriorityItem).join('')
        : `<div class="notification-priority-item"><h4>No urgent alerts</h4><p>Your highest-priority updates will appear here when new feedback or deadline reminders arrive.</p></div>`;
}

function renderNotificationList() {
    const list = document.getElementById('notificationList');
    const emptyState = document.getElementById('notificationEmptyState');
    const resultsCount = document.getElementById('notificationResultsCount');
    const resultsLabel = document.getElementById('notificationResultsLabel');
    const filtered = getFilteredNotifications();
    const statusValue = document.getElementById('notificationStatusFilter')?.value || 'all';
    const typeValue = document.getElementById('notificationTypeFilter')?.value || 'all';
    const searchValue = (document.getElementById('notificationSearchInput')?.value || '').trim();

    if (list) {
        list.innerHTML = filtered.map(buildNotificationCard).join('');
    }

    if (emptyState) {
        emptyState.classList.toggle('show', filtered.length === 0);
    }

    if (resultsCount) {
        resultsCount.textContent = filtered.length;
    }

    if (resultsLabel) {
        if (searchValue) {
            resultsLabel.textContent = `Results for "${searchValue}"`;
        } else if (statusValue === 'priority') {
            resultsLabel.textContent = 'Priority notifications';
        } else if (statusValue !== 'all') {
            resultsLabel.textContent = `${statusValue.charAt(0).toUpperCase()}${statusValue.slice(1)} notifications`;
        } else if (typeValue !== 'all') {
            const selected = document.querySelector(`#notificationTypeFilter option[value="${typeValue}"]`);
            resultsLabel.textContent = selected ? selected.textContent : 'Filtered notifications';
        } else {
            resultsLabel.textContent = 'All notifications';
        }
    }
}

function updateNotificationStatus(id, nextStatus) {
    const item = notificationState.items.find(entry => entry.id === id);
    if (!item) {
        return;
    }

    item.status = nextStatus;
    persistWorkspaceNotifications();
    syncNotificationSummary();
    renderPriorityList();
    renderNotificationList();
}

function toggleNotificationRead(id) {
    const item = notificationState.items.find(entry => entry.id === id);
    if (!item) {
        return;
    }

    updateNotificationStatus(id, item.status === 'unread' ? 'read' : 'unread');
}

function markAllNotificationsRead() {
    notificationState.items.forEach(item => {
        item.status = 'read';
    });

    persistWorkspaceNotifications();
    syncNotificationSummary();
    renderPriorityList();
    renderNotificationList();
    showNotification('All notifications marked as read.', 'success');
}

function openNotificationDetails(id) {
    const item = notificationState.items.find(entry => entry.id === id);
    const modal = document.getElementById('notificationDetailModal');
    const statusLabel = item?.status === 'unread' ? 'Unread' : 'Read';

    if (!item || !modal) {
        return;
    }

    const detailMap = {
        notificationDetailType: item.categoryLabel,
        notificationDetailTitle: item.title,
        notificationDetailDescription: item.description,
        notificationDetailDate: item.dateLabel,
        notificationDetailSource: item.source,
        notificationDetailStatusText: statusLabel,
        notificationDetailNextStep: item.nextStep
    };

    Object.entries(detailMap).forEach(([idKey, value]) => {
        const element = document.getElementById(idKey);
        if (element) {
            element.textContent = value;
        }
    });

    const statusBadge = document.getElementById('notificationDetailStatus');
    if (statusBadge) {
        statusBadge.textContent = statusLabel;
        statusBadge.className = `status-badge ${item.status === 'unread' ? 'status-warning' : 'status-approved'}`;
    }

    const actionBtn = document.getElementById('notificationDetailActionBtn');
    if (actionBtn) {
        actionBtn.dataset.id = item.id;
        actionBtn.textContent = item.actionLabel;
    }

    const readBtn = document.getElementById('notificationDetailReadBtn');
    if (readBtn) {
        readBtn.dataset.id = item.id;
        readBtn.textContent = item.status === 'unread' ? 'Mark Read' : 'Mark Unread';
    }

    modal.classList.add('show');
}

function handleNotificationAction() {
    const actionBtn = document.getElementById('notificationDetailActionBtn');
    const modal = document.getElementById('notificationDetailModal');
    const item = notificationState.items.find(entry => entry.id === actionBtn?.dataset.id);
    const messages = {
        feedback: 'Opening the feedback page for the latest adviser comments.',
        deadline: 'Opening the schedule page for the related deadline reminder.',
        award: 'Opening the recognition announcement details.',
        approval: 'Opening the submissions page for the approval record.',
        team: 'Opening the project page for the latest project update.',
        project: 'Opening the project page for the latest project update.',
        profile: 'Opening the profile page for the saved profile update.',
        submission: 'Opening the submissions page for the latest upload record.',
        evidence: 'Opening the evidence page for the latest supporting file update.',
        schedule: 'Opening the schedule page for the latest event details.',
        defense: 'Opening the schedule page for the defense notice.',
        details: 'Opening the selected notification details.'
    };
    const destinations = {
        feedback: 'feedback.html',
        deadline: 'schedule.html',
        award: 'evidence.html',
        approval: 'submissions.html',
        team: 'project.html',
        project: 'project.html',
        profile: 'profile.html',
        submission: 'submissions.html',
        evidence: 'evidence.html',
        schedule: 'schedule.html',
        defense: 'schedule.html',
        details: 'notifications.html'
    };

    if (!item) {
        return;
    }

    if (item.status === 'unread') {
        item.status = 'read';
    }

    persistWorkspaceNotifications();
    syncNotificationSummary();
    renderPriorityList();
    renderNotificationList();
    showNotification(messages[item.actionKind] || 'Notification action opened.', 'success');

    if (modal) {
        modal.classList.remove('show');
    }

    const destination = destinations[item.actionKind] || destinations.details;
    if (destination && !window.location.pathname.endsWith(destination)) {
        window.setTimeout(() => {
            window.location.href = destination;
        }, 180);
    }
}

function openNotificationPreferences() {
    const modal = document.getElementById('notificationPreferencesModal');
    if (modal) {
        modal.classList.add('show');
    }
}

function saveNotificationPreferences() {
    const modal = document.getElementById('notificationPreferencesModal');
    if (modal) {
        modal.classList.remove('show');
    }

    showNotification('Notification preferences saved.', 'success');
}

function bindNotificationEvents() {
    const list = document.getElementById('notificationList');
    const controls = ['notificationStatusFilter', 'notificationTypeFilter', 'notificationSearchInput'];

    controls.forEach((id) => {
        const control = document.getElementById(id);
        if (!control) {
            return;
        }

        control.addEventListener(control.tagName === 'INPUT' ? 'input' : 'change', renderNotificationList);
    });

    document.getElementById('notificationUnreadBtn')?.addEventListener('click', () => {
        const statusFilter = document.getElementById('notificationStatusFilter');
        if (statusFilter) {
            statusFilter.value = 'unread';
        }
        renderNotificationList();
    });

    document.getElementById('notificationMarkAllBtn')?.addEventListener('click', markAllNotificationsRead);
    document.getElementById('notificationShowAllBtn')?.addEventListener('click', () => {
        const statusFilter = document.getElementById('notificationStatusFilter');
        const typeFilter = document.getElementById('notificationTypeFilter');
        const searchInput = document.getElementById('notificationSearchInput');
        if (statusFilter) statusFilter.value = 'all';
        if (typeFilter) typeFilter.value = 'all';
        if (searchInput) searchInput.value = '';
        renderNotificationList();
    });

    document.getElementById('openNotificationPrefsBtn')?.addEventListener('click', openNotificationPreferences);
    document.getElementById('openNotificationPrefsBtnSecondary')?.addEventListener('click', openNotificationPreferences);
    document.getElementById('saveNotificationPrefsBtn')?.addEventListener('click', saveNotificationPreferences);
    document.getElementById('notificationDetailActionBtn')?.addEventListener('click', handleNotificationAction);
    document.getElementById('notificationDetailReadBtn')?.addEventListener('click', (event) => {
        const item = notificationState.items.find(entry => entry.id === event.currentTarget.dataset.id);
        if (!item) {
            return;
        }

        toggleNotificationRead(item.id);
        openNotificationDetails(item.id);
    });

    list?.addEventListener('click', (event) => {
        const action = event.target.closest('[data-action]');
        const card = event.target.closest('.notification-card');

        if (!card) {
            return;
        }

        if (!action) {
            openNotificationDetails(card.dataset.id);
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        if (action.dataset.action === 'toggle-read') {
            toggleNotificationRead(card.dataset.id);
            return;
        }

        openNotificationDetails(card.dataset.id);
    });

    list?.addEventListener('keydown', (event) => {
        const card = event.target.closest('.notification-card');
        if (!card || (event.key !== 'Enter' && event.key !== ' ')) {
            return;
        }

        event.preventDefault();
        openNotificationDetails(card.dataset.id);
    });
}

function initializeModals() {
    const closeButtons = document.querySelectorAll('.close-modal, .cancel-modal');
    const modals = document.querySelectorAll('.modal');

    closeButtons.forEach((button) => {
        if (button.dataset.modalBound === 'true') {
            return;
        }

        button.dataset.modalBound = 'true';
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            if (modal) {
                modal.classList.remove('show');
            }
        });
    });

    modals.forEach((modal) => {
        if (modal.dataset.modalBackdropBound === 'true') {
            return;
        }

        modal.dataset.modalBackdropBound = 'true';
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    if (document.body && document.body.dataset.notificationEscapeBound !== 'true') {
        document.body.dataset.notificationEscapeBound = 'true';
        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape') {
                return;
            }

            document.querySelectorAll('.modal.show').forEach((modal) => {
                modal.classList.remove('show');
            });
        });
    }
}

function initializeFilters() {
    initializeNotificationsPage();
}

function initializeNotificationsPage() {
    const workspace = document.getElementById('notificationWorkspace');

    if (!workspace || workspace.dataset.ready === 'true') {
        return;
    }

    notificationState.items = getWorkspaceNotifications(extractLegacyNotifications());
    workspace.innerHTML = buildNotificationWorkspace();
    workspace.dataset.ready = 'true';
    hideLegacyNotificationSections();
    bindNotificationEvents();
    syncNotificationSummary();
    renderPriorityList();
    renderNotificationList();
    initializeModals();
    persistWorkspaceNotifications();
}

function refreshNotificationsFromWorkspace() {
    const workspace = document.getElementById('notificationWorkspace');
    if (!workspace || workspace.dataset.ready !== 'true') {
        return;
    }

    notificationState.items = getWorkspaceNotifications(extractLegacyNotifications());
    syncNotificationSummary();
    renderPriorityList();
    renderNotificationList();
}

function markRead(element) {
    const card = element?.closest?.('.notification-card');
    if (card) {
        toggleNotificationRead(card.dataset.id);
    }
}

function markAllRead() {
    markAllNotificationsRead();
}

if (document.readyState !== 'loading') {
    initializeNotificationsPage();
} else {
    document.addEventListener('DOMContentLoaded', () => {
        initializeNotificationsPage();
    }, { once: true });
}

window.addEventListener('student-workspace:updated', refreshNotificationsFromWorkspace);
