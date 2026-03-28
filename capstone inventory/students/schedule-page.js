function initializeModals() {
    if (document.body && document.body.dataset.scheduleModalsReady === 'true') {
        return;
    }

    if (document.body) {
        document.body.dataset.scheduleModalsReady = 'true';
    }

    const modals = document.querySelectorAll('.modal');
    const closeBtns = document.querySelectorAll('.close-modal, .cancel-modal');

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) {
                modal.classList.remove('show');
            }
        });
    });

    modals.forEach(modal => {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') {
            return;
        }

        document.querySelectorAll('.modal.show').forEach(modal => {
            modal.classList.remove('show');
        });
    });
}

function initializeFilters() {
    initializeSchedulePage();
}

function initializeSchedulePage() {
    const monthFilter = document.getElementById('scheduleMonthFilter');
    const typeFilter = document.getElementById('scheduleTypeFilter');
    const searchInput = document.getElementById('scheduleSearchInput');
    const resetBtn = document.getElementById('scheduleResetBtn');
    const showAllBtn = document.getElementById('scheduleShowAllBtn');
    const syncBtn = document.getElementById('scheduleSyncBtn');
    const addEventBtn = document.getElementById('openScheduleEventBtn');
    const saveBtn = document.getElementById('saveScheduleBtn');
    const detailActionBtn = document.getElementById('scheduleDetailActionBtn');
    const eventList = document.getElementById('scheduleEventList');

    if (!eventList || eventList.dataset.ready === 'true') {
        return;
    }

    eventList.dataset.ready = 'true';
    getScheduleCards().forEach(enhanceScheduleCardAccessibility);

    [monthFilter, typeFilter, searchInput].forEach(control => {
        if (!control) {
            return;
        }

        const eventName = control.tagName === 'INPUT' ? 'input' : 'change';
        control.addEventListener(eventName, applyScheduleFilters);
    });

    if (searchInput) {
        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                searchInput.value = '';
                applyScheduleFilters();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', resetScheduleFilters);
    }

    if (showAllBtn) {
        showAllBtn.addEventListener('click', resetScheduleFilters);
    }

    if (syncBtn) {
        syncBtn.addEventListener('click', () => {
            syncScheduleSummary();
            renderWeekSnapshot();
            renderScheduleHistory();
            showNotification('Schedule synced successfully.', 'success');
        });
    }

    if (addEventBtn) {
        addEventBtn.addEventListener('click', () => openScheduleEventModal());
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', saveScheduleEvent);
    }

    if (detailActionBtn) {
        detailActionBtn.addEventListener('click', handleScheduleDetailAction);
    }

    eventList.addEventListener('click', (event) => {
        const card = event.target.closest('.schedule-card');
        const actionBtn = event.target.closest('[data-action]');

        if (!card) {
            return;
        }

        if (actionBtn) {
            event.preventDefault();
            event.stopPropagation();
        }

        openScheduleDetails(card.dataset.id);
    });

    eventList.addEventListener('keydown', (event) => {
        const card = event.target.closest('.schedule-card');

        if (!card || (event.key !== 'Enter' && event.key !== ' ')) {
            return;
        }

        event.preventDefault();
        openScheduleDetails(card.dataset.id);
    });

    syncScheduleSummary();
    applyScheduleFilters();
    renderWeekSnapshot();
    renderScheduleHistory();
}

function getScheduleCards() {
    return Array.from(document.querySelectorAll('#scheduleEventList .schedule-card'));
}

function getScheduleCard(cardId) {
    return document.querySelector(`#scheduleEventList .schedule-card[data-id="${cardId}"]`);
}

function getScheduleTypeLabel(type) {
    const labels = {
        deadline: 'Deadline',
        consultation: 'Consultation',
        milestone: 'Milestone',
        defense: 'Defense',
        meeting: 'Meeting'
    };

    return labels[type] || 'Event';
}

function getScheduleIcon(type) {
    const icons = {
        deadline: 'fa-file-arrow-up',
        consultation: 'fa-user-group',
        milestone: 'fa-chart-line',
        defense: 'fa-person-chalkboard',
        meeting: 'fa-people-group'
    };

    return icons[type] || 'fa-calendar-day';
}

function getScheduleStatusMeta(status) {
    const meta = {
        upcoming: {
            label: 'Upcoming',
            badgeClass: 'status-warning',
            cardClass: 'is-upcoming',
            nextStep: 'Review the task and make sure the needed files are ready.'
        },
        scheduled: {
            label: 'Scheduled',
            badgeClass: 'status-pending',
            cardClass: 'is-scheduled',
            nextStep: 'Keep this time blocked and review your materials before the event.'
        },
        completed: {
            label: 'Completed',
            badgeClass: 'status-approved',
            cardClass: 'is-completed',
            nextStep: 'Review the saved notes and use them for your next action item.'
        }
    };

    return meta[status] || meta.scheduled;
}

function parseScheduleDateValue(value) {
    if (!value) {
        return new Date('1970-01-01T00:00:00');
    }

    return new Date(`${value}T00:00:00`);
}

function formatScheduleDisplayDate(dateValue) {
    if (!dateValue) {
        return 'TBD';
    }

    return parseScheduleDateValue(dateValue).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function formatScheduleMonth(dateValue) {
    if (!dateValue) {
        return 'Schedule';
    }

    return parseScheduleDateValue(dateValue).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });
}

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

function getScheduleData(card) {
    const statusMeta = getScheduleStatusMeta(card.dataset.status);

    return {
        id: card.dataset.id || '',
        title: card.dataset.title || '',
        type: card.dataset.type || 'meeting',
        typeLabel: card.dataset.typeLabel || getScheduleTypeLabel(card.dataset.type),
        dateValue: card.dataset.dateValue || '',
        dateLabel: card.dataset.dateLabel || formatScheduleDisplayDate(card.dataset.dateValue),
        time: card.dataset.time || 'TBD',
        location: card.dataset.location || 'To be announced',
        status: card.dataset.status || 'scheduled',
        statusLabel: card.dataset.statusLabel || statusMeta.label,
        actionKind: card.dataset.actionKind || 'details',
        actionLabel: card.dataset.actionLabel || 'Details',
        description: card.dataset.description || '',
        note: card.dataset.note || statusMeta.nextStep,
        historyNote: card.dataset.historyNote || '',
        iconClass: getScheduleIcon(card.dataset.type),
        badgeClass: statusMeta.badgeClass,
        cardClass: statusMeta.cardClass
    };
}

function buildScheduleCardMarkup(data) {
    return `
        <div class="schedule-card-head">
            <div class="schedule-card-main">
                <span class="schedule-card-icon"><i class="fas ${escapeHtml(data.iconClass)}" aria-hidden="true"></i></span>
                <div>
                    <div class="schedule-card-meta">
                        <span class="dept-badge">${escapeHtml(data.typeLabel)}</span>
                        <span class="schedule-date-chip"><i class="fas fa-calendar-day" aria-hidden="true"></i> ${escapeHtml(data.dateLabel)}</span>
                    </div>
                    <h4 class="schedule-card-title">${escapeHtml(data.title)}</h4>
                    <p class="schedule-card-desc">${escapeHtml(data.description)}</p>
                </div>
            </div>
            <span class="status-badge ${escapeHtml(data.badgeClass)}">${escapeHtml(data.statusLabel)}</span>
        </div>
        <div class="schedule-card-details">
            <span><i class="fas fa-clock" aria-hidden="true"></i> ${escapeHtml(data.time)}</span>
            <span><i class="fas fa-location-dot" aria-hidden="true"></i> ${escapeHtml(data.location)}</span>
        </div>
        <div class="schedule-card-footer">
            <span class="table-note">Next step: ${escapeHtml(data.note)}</span>
            <div class="schedule-card-actions">
                <button class="btn ${data.actionKind === 'join' ? 'btn-primary' : 'btn-ghost'} small" data-action="${escapeHtml(data.actionKind)}">${escapeHtml(data.actionLabel)}</button>
            </div>
        </div>
    `;
}

function enhanceScheduleCardAccessibility(card) {
    if (!card) {
        return;
    }

    const data = getScheduleData(card);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Open schedule details for ${data.title}`);
}

function updateScheduleCard(card, updates) {
    const merged = {
        ...getScheduleData(card),
        ...(updates || {})
    };
    const statusMeta = getScheduleStatusMeta(merged.status);

    merged.typeLabel = merged.typeLabel || getScheduleTypeLabel(merged.type);
    merged.dateLabel = merged.dateLabel || formatScheduleDisplayDate(merged.dateValue);
    merged.iconClass = getScheduleIcon(merged.type);
    merged.statusLabel = merged.statusLabel || statusMeta.label;
    merged.badgeClass = statusMeta.badgeClass;
    merged.cardClass = statusMeta.cardClass;
    merged.note = merged.note || statusMeta.nextStep;

    card.dataset.id = merged.id;
    card.dataset.title = merged.title;
    card.dataset.type = merged.type;
    card.dataset.typeLabel = merged.typeLabel;
    card.dataset.dateValue = merged.dateValue;
    card.dataset.dateLabel = merged.dateLabel;
    card.dataset.time = merged.time;
    card.dataset.location = merged.location;
    card.dataset.status = merged.status;
    card.dataset.statusLabel = merged.statusLabel;
    card.dataset.actionKind = merged.actionKind;
    card.dataset.actionLabel = merged.actionLabel;
    card.dataset.description = merged.description;
    card.dataset.note = merged.note;
    card.dataset.historyNote = merged.historyNote || '';

    card.className = `schedule-card ${merged.cardClass}`;
    card.innerHTML = buildScheduleCardMarkup(merged);
    enhanceScheduleCardAccessibility(card);
}

function syncScheduleSummary() {
    const cards = getScheduleCards()
        .map(getScheduleData)
        .sort((a, b) => parseScheduleDateValue(a.dateValue) - parseScheduleDateValue(b.dateValue));

    const deadlineCount = cards.filter(item => (item.type === 'deadline' || item.type === 'milestone') && item.status !== 'completed').length;
    const consultationCount = cards.filter(item => item.type === 'consultation').length;
    const defenseCount = cards.filter(item => item.type === 'defense').length;
    const completedCount = cards.filter(item => item.status === 'completed').length;
    const priorityItem = cards.find(item => item.status !== 'completed');

    const deadlineEl = document.getElementById('scheduleDeadlineCount');
    const consultationEl = document.getElementById('scheduleConsultationCount');
    const defenseEl = document.getElementById('scheduleDefenseCount');
    const completedEl = document.getElementById('scheduleCompletedCount');
    const priorityEl = document.getElementById('schedulePriorityNote');

    if (deadlineEl) deadlineEl.textContent = deadlineCount;
    if (consultationEl) consultationEl.textContent = consultationCount;
    if (defenseEl) defenseEl.textContent = defenseCount;
    if (completedEl) completedEl.textContent = completedCount;

    if (priorityEl) {
        priorityEl.innerHTML = priorityItem
            ? `<i class="fas fa-clock" aria-hidden="true"></i> Priority: ${escapeHtml(priorityItem.title)}`
            : `<i class="fas fa-circle-check" aria-hidden="true"></i> You are all caught up`;
    }
}

function applyScheduleFilters() {
    const monthFilter = document.getElementById('scheduleMonthFilter');
    const typeFilter = document.getElementById('scheduleTypeFilter');
    const searchInput = document.getElementById('scheduleSearchInput');
    const eventList = document.getElementById('scheduleEventList');
    const resultsCount = document.getElementById('scheduleResultsCount');
    const resultsLabel = document.getElementById('scheduleResultsLabel');
    const emptyState = document.getElementById('scheduleEmptyState');

    if (!eventList) {
        return;
    }

    const monthValue = monthFilter ? monthFilter.value : 'all';
    const typeValue = typeFilter ? typeFilter.value : 'all';
    const searchValue = searchInput ? searchInput.value.trim().toLowerCase() : '';

    const cards = getScheduleCards().sort((first, second) => {
        return parseScheduleDateValue(first.dataset.dateValue) - parseScheduleDateValue(second.dataset.dateValue);
    });

    let visibleCount = 0;

    cards.forEach(card => {
        const data = getScheduleData(card);
        const matchesMonth = monthValue === 'all' || data.dateValue.startsWith(monthValue);
        const matchesType = typeValue === 'all' || data.type === typeValue;
        const haystack = [
            data.title,
            data.description,
            data.location,
            data.typeLabel,
            data.note,
            data.statusLabel
        ].join(' ').toLowerCase();
        const matchesSearch = !searchValue || haystack.includes(searchValue);
        const isMatch = matchesMonth && matchesType && matchesSearch;

        card.style.display = isMatch ? '' : 'none';

        if (isMatch) {
            eventList.appendChild(card);
            visibleCount += 1;
        }
    });

    if (resultsCount) {
        resultsCount.textContent = visibleCount;
    }

    if (resultsLabel) {
        if (searchValue && searchInput) {
            resultsLabel.textContent = `Results for "${searchInput.value.trim()}"`;
        } else if (typeValue !== 'all') {
            resultsLabel.textContent = `${getScheduleTypeLabel(typeValue)} events`;
        } else if (monthValue !== 'all') {
            resultsLabel.textContent = `${formatScheduleMonth(`${monthValue}-01`)} schedule`;
        } else {
            resultsLabel.textContent = 'All schedule items';
        }
    }

    if (emptyState) {
        emptyState.classList.toggle('show', visibleCount === 0);
    }
}

function resetScheduleFilters() {
    const monthFilter = document.getElementById('scheduleMonthFilter');
    const typeFilter = document.getElementById('scheduleTypeFilter');
    const searchInput = document.getElementById('scheduleSearchInput');

    if (monthFilter) monthFilter.value = 'all';
    if (typeFilter) typeFilter.value = 'all';
    if (searchInput) searchInput.value = '';

    applyScheduleFilters();
}

function renderWeekSnapshot() {
    const container = document.getElementById('scheduleWeekList');
    if (!container) {
        return;
    }

    const upcomingItems = getScheduleCards()
        .map(getScheduleData)
        .filter(item => item.status !== 'completed')
        .sort((a, b) => parseScheduleDateValue(a.dateValue) - parseScheduleDateValue(b.dateValue))
        .slice(0, 4);

    if (!upcomingItems.length) {
        container.innerHTML = `
            <div class="schedule-week-item">
                <div class="schedule-week-day">Done</div>
                <div>
                    <h4>No pending events this week</h4>
                    <p>Your next tasks will appear here as soon as new schedule items are added.</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = upcomingItems.map(item => {
        const weekday = parseScheduleDateValue(item.dateValue).toLocaleDateString('en-US', { weekday: 'short' });
        return `
            <div class="schedule-week-item">
                <div class="schedule-week-day">${escapeHtml(weekday)}</div>
                <div>
                    <h4>${escapeHtml(item.title)}</h4>
                    <p>${escapeHtml(item.dateLabel)} at ${escapeHtml(item.time)}<br>${escapeHtml(item.location)}</p>
                </div>
            </div>
        `;
    }).join('');
}

function renderScheduleHistory() {
    const container = document.getElementById('scheduleHistoryList');
    if (!container) {
        return;
    }

    const historyItems = getScheduleCards()
        .map(getScheduleData)
        .filter(item => item.status === 'completed')
        .sort((a, b) => parseScheduleDateValue(b.dateValue) - parseScheduleDateValue(a.dateValue));

    if (!historyItems.length) {
        container.innerHTML = `
            <div class="schedule-history-item">
                <span class="schedule-history-icon"><i class="fas fa-note-sticky" aria-hidden="true"></i></span>
                <div>
                    <h4>No completed schedule notes yet</h4>
                    <p>Completed consultations and meetings will appear here once they are added to your history.</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = historyItems.map(item => `
        <div class="schedule-history-item">
            <span class="schedule-history-icon"><i class="fas fa-note-sticky" aria-hidden="true"></i></span>
            <div>
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.dateLabel)}<br>${escapeHtml(item.historyNote || item.note)}</p>
            </div>
        </div>
    `).join('');
}

function openScheduleEventModal(cardId) {
    const modal = document.getElementById('addEventModal');
    const modalTitle = document.getElementById('scheduleModalTitle');
    const modalSubtitle = document.getElementById('scheduleModalSubtitle');
    const editingId = document.getElementById('scheduleEditingId');
    const titleInput = document.getElementById('scheduleTitleInput');
    const typeInput = document.getElementById('scheduleTypeInput');
    const dateInput = document.getElementById('scheduleDateInput');
    const timeInput = document.getElementById('scheduleTimeInput');
    const locationInput = document.getElementById('scheduleLocationInput');
    const descriptionInput = document.getElementById('scheduleDescriptionInput');
    const saveBtn = document.getElementById('saveScheduleBtn');

    if (!modal) {
        return;
    }

    if (!cardId) {
        if (modalTitle) modalTitle.textContent = 'Add Schedule Item';
        if (modalSubtitle) modalSubtitle.textContent = 'Add a new deadline, consultation, or event so your planner stays complete.';
        if (editingId) editingId.value = '';
        if (titleInput) titleInput.value = '';
        if (typeInput) typeInput.value = 'deadline';
        if (dateInput) dateInput.value = '';
        if (timeInput) timeInput.value = '';
        if (locationInput) locationInput.value = '';
        if (descriptionInput) descriptionInput.value = '';
        if (saveBtn) saveBtn.textContent = 'Save Event';
        modal.classList.add('show');
        return;
    }

    const card = getScheduleCard(cardId);
    if (!card) {
        return;
    }

    const data = getScheduleData(card);

    if (modalTitle) modalTitle.textContent = 'Update Schedule Item';
    if (modalSubtitle) modalSubtitle.textContent = 'Edit the event details so your schedule stays clear and up to date.';
    if (editingId) editingId.value = data.id;
    if (titleInput) titleInput.value = data.title;
    if (typeInput) typeInput.value = data.type;
    if (dateInput) dateInput.value = data.dateValue;
    if (timeInput) timeInput.value = data.time;
    if (locationInput) locationInput.value = data.location;
    if (descriptionInput) descriptionInput.value = data.description;
    if (saveBtn) saveBtn.textContent = 'Update Event';

    modal.classList.add('show');
}

function openScheduleDetails(cardId) {
    const card = getScheduleCard(cardId);
    const modal = document.getElementById('scheduleDetailModal');

    if (!card || !modal) {
        return;
    }

    const data = getScheduleData(card);
    const statusMeta = getScheduleStatusMeta(data.status);
    const actionBtn = document.getElementById('scheduleDetailActionBtn');
    const statusEl = document.getElementById('scheduleDetailStatus');

    const fields = {
        scheduleDetailType: data.typeLabel,
        scheduleDetailTitle: data.title,
        scheduleDetailDescription: data.description,
        scheduleDetailDate: data.dateLabel,
        scheduleDetailTime: data.time,
        scheduleDetailLocation: data.location,
        scheduleDetailNextStep: data.note
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });

    if (statusEl) {
        statusEl.textContent = data.statusLabel || statusMeta.label;
        statusEl.className = `status-badge ${statusMeta.badgeClass}`;
    }

    if (actionBtn) {
        actionBtn.dataset.cardId = data.id;
        actionBtn.textContent = data.actionLabel || 'Details';
    }

    modal.classList.add('show');
}

function handleScheduleDetailAction() {
    const actionBtn = document.getElementById('scheduleDetailActionBtn');
    const modal = document.getElementById('scheduleDetailModal');

    if (!actionBtn) {
        return;
    }

    const card = getScheduleCard(actionBtn.dataset.cardId);
    if (!card) {
        return;
    }

    const data = getScheduleData(card);
    const messages = {
        remind: 'Reminder set for this deadline.',
        join: 'Opening meeting link or join flow.',
        prepare: 'Preparation checklist opened for this event.',
        details: 'Event details reviewed.'
    };

    showNotification(messages[data.actionKind] || 'Schedule action completed.', 'success');

    if (modal) {
        modal.classList.remove('show');
    }
}

function saveScheduleEvent() {
    const editingId = document.getElementById('scheduleEditingId');
    const titleInput = document.getElementById('scheduleTitleInput');
    const typeInput = document.getElementById('scheduleTypeInput');
    const dateInput = document.getElementById('scheduleDateInput');
    const timeInput = document.getElementById('scheduleTimeInput');
    const locationInput = document.getElementById('scheduleLocationInput');
    const descriptionInput = document.getElementById('scheduleDescriptionInput');
    const modal = document.getElementById('addEventModal');
    const eventList = document.getElementById('scheduleEventList');

    const title = titleInput ? titleInput.value.trim() : '';
    const type = typeInput ? typeInput.value : 'meeting';
    const dateValue = dateInput ? dateInput.value : '';
    const time = timeInput ? timeInput.value.trim() : '';
    const location = locationInput ? locationInput.value.trim() : '';
    const description = descriptionInput ? descriptionInput.value.trim() : '';
    const isEditing = Boolean(editingId && editingId.value);

    if (!title || !dateValue || !time || !location || !description) {
        showNotification('Please complete all schedule fields before saving.', 'error');
        return;
    }

    const payload = {
        id: isEditing ? editingId.value : `sch-${Date.now()}`,
        title,
        type,
        typeLabel: getScheduleTypeLabel(type),
        dateValue,
        dateLabel: formatScheduleDisplayDate(dateValue),
        time,
        location,
        status: 'scheduled',
        statusLabel: 'Scheduled',
        actionKind: 'details',
        actionLabel: 'Details',
        description,
        note: 'Review the event details and keep your files ready before the schedule block.',
        historyNote: ''
    };

    let card = getScheduleCard(payload.id);

    if (card) {
        updateScheduleCard(card, payload);
    } else if (eventList) {
        card = document.createElement('article');
        updateScheduleCard(card, payload);
        eventList.prepend(card);
    }

    if (modal) {
        modal.classList.remove('show');
    }

    syncScheduleSummary();
    applyScheduleFilters();
    renderWeekSnapshot();
    renderScheduleHistory();
    showNotification(isEditing ? 'Schedule item updated.' : 'Schedule item added.', 'success');
}

if (document.readyState !== 'loading') {
    initializeModals();
    initializeSchedulePage();
} else {
    document.addEventListener('DOMContentLoaded', () => {
        initializeModals();
        initializeSchedulePage();
    }, { once: true });
}
