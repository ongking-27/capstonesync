(function () {
    const WORKSPACE_STORAGE_KEY = 'capstoneSyncStudentWorkspaceV3';
    const DEMO_STUDENT = {
        groupId: 'A1',
        groupCode: 'IT-2024-01',
        adviser: 'Dr. Ricardo Cruz',
        fullName: 'Maria Concepcion Santos',
        displayName: 'Maria Santos',
        projectTitle: 'AI-Powered Learning Management System with Predictive Analytics',
        projectShortTitle: 'AI-Powered Learning System'
    };

    function normalizeText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    function normalizeKey(value) {
        return normalizeText(value).toLowerCase();
    }

    function readWorkspaceState() {
        try {
            const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function writeWorkspaceState(state) {
        try {
            window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
            return true;
        } catch (error) {
            return false;
        }
    }

    function ensureWorkspaceShape(state) {
        const nextState = state || {};
        nextState.profile = nextState.profile || {};
        nextState.project = nextState.project || {};
        nextState.activity = nextState.activity || {};
        nextState.notifications = Array.isArray(nextState.notifications) ? nextState.notifications : [];
        nextState.submissions = Array.isArray(nextState.submissions) ? nextState.submissions : [];
        nextState.evidence = Array.isArray(nextState.evidence) ? nextState.evidence : [];
        nextState.schedule = Array.isArray(nextState.schedule) ? nextState.schedule : [];
        return nextState;
    }

    function createDemoWorkspace() {
        return ensureWorkspaceShape({
            version: 2,
            profile: {
                full_name: DEMO_STUDENT.fullName,
                display_name: DEMO_STUDENT.displayName,
                adviser: DEMO_STUDENT.adviser
            },
            project: {
                title: DEMO_STUDENT.projectTitle,
                short_title: DEMO_STUDENT.projectShortTitle,
                adviser: DEMO_STUDENT.adviser,
                group_id: DEMO_STUDENT.groupId,
                group_code: DEMO_STUDENT.groupCode
            }
        });
    }

    function formatDateTime(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value || '';
        }

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    function formatLastUpdated(value) {
        const date = value instanceof Date ? value : new Date(value);
        const dateLabel = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        const timeLabel = date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit'
        });

        return `Last updated ${dateLabel} at ${timeLabel}`;
    }

    function createIdentifier(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    }

    function shouldTargetStudent(state, payload) {
        const project = state.project || {};
        const profile = state.profile || {};
        const stateGroupId = normalizeKey(project.group_id || DEMO_STUDENT.groupId);
        const stateGroupCode = normalizeKey(project.group_code || DEMO_STUDENT.groupCode);
        const payloadGroupId = normalizeKey(payload.groupId);
        const payloadGroupCode = normalizeKey(payload.groupCode);
        const sameAdviser = normalizeKey(payload.adviser || DEMO_STUDENT.adviser) === normalizeKey(profile.adviser || project.adviser || DEMO_STUDENT.adviser);

        if (payload.broadcast === true) {
            return sameAdviser;
        }

        return Boolean(
            (payloadGroupId && payloadGroupId === stateGroupId)
            || (payloadGroupCode && payloadGroupCode === stateGroupCode)
        );
    }

    function getTargetWorkspace(payload) {
        const stored = ensureWorkspaceShape(readWorkspaceState());
        if (stored && shouldTargetStudent(stored, payload)) {
            return stored;
        }

        const demoState = createDemoWorkspace();
        return shouldTargetStudent(demoState, payload) ? demoState : null;
    }

    function touchWorkspace(state) {
        const now = new Date();
        state.activity.last_updated_iso = now.toISOString();
        state.activity.last_updated_label = formatLastUpdated(now);
    }

    function addWorkspaceNotification(state, payload) {
        const nowIso = new Date().toISOString();
        const notification = {
            id: createIdentifier('notif'),
            title: normalizeText(payload.title) || 'Adviser Update',
            description: normalizeText(payload.description) || 'A new adviser update is ready for review.',
            timeLabel: 'Just now',
            dateValue: nowIso,
            dateLabel: formatDateTime(nowIso),
            status: 'unread',
            category: normalizeText(payload.category || 'general').toLowerCase() || 'general',
            categoryLabel: normalizeText(payload.categoryLabel) || 'General',
            priority: payload.priority === 'high' ? 'high' : 'normal',
            source: normalizeText(payload.source) || 'Adviser / Panel Workspace',
            nextStep: normalizeText(payload.nextStep) || 'Open the student notifications page to review the latest adviser message.',
            actionKind: normalizeText(payload.actionKind || 'details').toLowerCase() || 'details',
            actionLabel: normalizeText(payload.actionLabel) || 'Open Notifications',
            iconClass: normalizeText(payload.iconClass) || 'fa-bell'
        };
        const duplicate = state.notifications.find((item) => (
            normalizeText(item.title) === notification.title
            && normalizeText(item.description) === notification.description
            && normalizeText(item.status || 'unread').toLowerCase() === 'unread'
        ));

        if (!duplicate) {
            state.notifications.unshift(notification);
        }
    }

    function normalizeDocType(value) {
        return normalizeKey(value).replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function toDocLabel(value) {
        return normalizeText(value)
            .split(' ')
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    }

    function getDecisionMeta(decision) {
        const value = normalizeKey(decision);
        if (value === 'approved' || value === 'approve') {
            return {
                studentStatus: 'approved',
                category: 'approval',
                categoryLabel: 'Approval',
                iconClass: 'fa-circle-check',
                priority: 'normal',
                nextStep: 'Open your submissions page to review the approved remarks and prepare the next requirement.'
            };
        }

        return {
            studentStatus: 'revise',
            category: 'feedback',
            categoryLabel: 'Feedback',
            iconClass: 'fa-comment-dots',
            priority: 'high',
            nextStep: 'Open your submissions page, review the adviser feedback, and submit the requested revision.'
        };
    }

    function buildSubmissionSummary(docLabel, status) {
        if (status === 'approved') {
            return `${docLabel} has been reviewed and approved by your adviser.`;
        }

        return `${docLabel} was reviewed and needs revision before it can move forward.`;
    }

    function buildSubmissionAction(docLabel, status) {
        if (status === 'approved') {
            return `Prepare the next requirement after ${docLabel}.`;
        }

        return `Revise ${docLabel} based on your adviser feedback.`;
    }

    function upsertSubmissionReview(state, payload) {
        const decisionMeta = getDecisionMeta(payload.decision);
        const docType = normalizeDocType(payload.docType);
        const docLabel = toDocLabel(payload.docType || 'Submission');
        const title = normalizeText(payload.submissionTitle) || docLabel;
        const reviewedBy = normalizeText(payload.reviewedBy) || normalizeText(state.profile.adviser || state.project.adviser || DEMO_STUDENT.adviser);
        let record = state.submissions.find((item) => {
            return normalizeDocType(item.docType) === docType
                || normalizeKey(item.docLabel) === normalizeKey(docLabel)
                || normalizeKey(item.title) === normalizeKey(title);
        });

        if (!record) {
            record = {
                rowId: createIdentifier('sub'),
                docType,
                docLabel,
                title,
                submitted: payload.submittedLabel || new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                }),
                fileName: `${normalizeText(title).replace(/[^a-z0-9]+/gi, '-') || 'submission'}.pdf`
            };
            state.submissions.unshift(record);
        }

        record.docType = docType;
        record.docLabel = docLabel;
        record.title = title;
        record.status = decisionMeta.studentStatus;
        record.feedback = normalizeText(payload.comments) || record.feedback || 'Reviewed by adviser.';
        record.reviewedBy = reviewedBy;
        record.nextAction = buildSubmissionAction(docLabel, decisionMeta.studentStatus);
        record.summary = buildSubmissionSummary(docLabel, decisionMeta.studentStatus);
        record.notes = normalizeText(payload.internalNotes) || record.notes || '';
    }

    function syncSubmissionReview(payload) {
        const state = getTargetWorkspace(payload);
        if (!state) {
            return false;
        }

        ensureWorkspaceShape(state);
        state.project.group_id = state.project.group_id || payload.groupId || DEMO_STUDENT.groupId;
        state.project.group_code = state.project.group_code || payload.groupCode || DEMO_STUDENT.groupCode;

        upsertSubmissionReview(state, payload);

        const decisionMeta = getDecisionMeta(payload.decision);
        addWorkspaceNotification(state, {
            title: decisionMeta.studentStatus === 'approved'
                ? `${toDocLabel(payload.docType)} approved by adviser`
                : `${toDocLabel(payload.docType)} returned for revision`,
            description: normalizeText(payload.comments) || normalizeText(payload.submissionTitle) || 'A reviewed submission is ready for you.',
            category: decisionMeta.category,
            categoryLabel: decisionMeta.categoryLabel,
            priority: decisionMeta.priority,
            source: 'Adviser Submission Review',
            nextStep: decisionMeta.nextStep,
            actionKind: 'submission',
            actionLabel: 'Open Submissions',
            iconClass: decisionMeta.iconClass
        });

        touchWorkspace(state);
        return writeWorkspaceState(state);
    }

    function syncProjectReview(payload) {
        const state = getTargetWorkspace(payload);
        if (!state) {
            return false;
        }

        ensureWorkspaceShape(state);
        state.project.group_id = state.project.group_id || payload.groupId || DEMO_STUDENT.groupId;
        state.project.group_code = state.project.group_code || payload.groupCode || DEMO_STUDENT.groupCode;

        const approved = normalizeKey(payload.decision) === 'approve' || normalizeKey(payload.decision) === 'approved';
        addWorkspaceNotification(state, {
            title: approved ? 'Adviser approved your latest milestone' : 'Adviser requested project revisions',
            description: normalizeText(payload.comments) || normalizeText(payload.projectTitle) || 'Your adviser posted a project update.',
            category: approved ? 'project' : 'feedback',
            categoryLabel: approved ? 'Project Update' : 'Feedback',
            priority: approved ? 'normal' : 'high',
            source: 'Adviser / Panel Dashboard',
            nextStep: approved
                ? 'Open your project workspace and prepare the next requirement.'
                : 'Open your project workspace and address the adviser remarks.',
            actionKind: 'project',
            actionLabel: 'Open Project',
            iconClass: approved ? 'fa-circle-check' : 'fa-comment-dots'
        });

        touchWorkspace(state);
        return writeWorkspaceState(state);
    }

    function inferNotificationCategory(subject, message) {
        const joined = `${normalizeKey(subject)} ${normalizeKey(message)}`;
        if (joined.includes('deadline') || joined.includes('due')) {
            return { category: 'deadline', categoryLabel: 'Deadline', iconClass: 'fa-calendar-check' };
        }

        if (joined.includes('schedule') || joined.includes('consultation') || joined.includes('meeting')) {
            return { category: 'schedule', categoryLabel: 'Schedule', iconClass: 'fa-calendar-day' };
        }

        if (joined.includes('feedback') || joined.includes('revise') || joined.includes('revision')) {
            return { category: 'feedback', categoryLabel: 'Feedback', iconClass: 'fa-comment-dots' };
        }

        return { category: 'general', categoryLabel: 'General', iconClass: 'fa-bell' };
    }

    function sendStudentNotification(payload) {
        const state = getTargetWorkspace(payload);
        if (!state) {
            return false;
        }

        ensureWorkspaceShape(state);
        state.project.group_id = state.project.group_id || payload.groupId || DEMO_STUDENT.groupId;
        state.project.group_code = state.project.group_code || payload.groupCode || DEMO_STUDENT.groupCode;

        const notificationMeta = inferNotificationCategory(payload.subject, payload.message);
        addWorkspaceNotification(state, {
            title: normalizeText(payload.subject) || 'New adviser message',
            description: normalizeText(payload.message) || 'You have a new message from your adviser.',
            category: notificationMeta.category,
            categoryLabel: notificationMeta.categoryLabel,
            priority: payload.priority === 'urgent' || payload.priority === 'important' ? 'high' : 'normal',
            source: 'Adviser / Panel Notifications',
            nextStep: 'Open your notifications page to review the full adviser message.',
            actionKind: 'details',
            actionLabel: 'Open Notifications',
            iconClass: notificationMeta.iconClass
        });

        touchWorkspace(state);
        return writeWorkspaceState(state);
    }

    window.adviserStudentSync = {
        syncSubmissionReview,
        syncProjectReview,
        sendStudentNotification
    };
}());
