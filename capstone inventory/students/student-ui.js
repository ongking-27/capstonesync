(function () {
    if (window.__studentUiEnhanced) {
        return;
    }

    window.__studentUiEnhanced = true;

    const WORKSPACE_STORAGE_KEY = 'capstoneSyncStudentWorkspaceV3';
    const PROFILE_PHOTO_STORAGE_KEY = 'capstoneSyncStudentProfilePhoto';

    function normalizeText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (character) => {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            };

            return map[character];
        });
    }

    function slugify(value) {
        return normalizeText(value)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function deepClone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function readStorageItem(key, fallback) {
        try {
            const value = window.localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeStorageItem(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            // Ignore storage errors so the prototype can keep working in-session.
        }
    }

    function readRawStorageItem(key) {
        try {
            return window.localStorage.getItem(key) || '';
        } catch (error) {
            return '';
        }
    }

    function deriveDisplayName(fullName) {
        const cleaned = normalizeText(fullName);
        if (!cleaned) {
            return 'Student';
        }

        const parts = cleaned.split(' ');
        return parts.slice(0, 2).join(' ');
    }

    function deriveDepartmentBadge(department) {
        const cleaned = normalizeText(department);
        if (!cleaned) {
            return 'Department';
        }

        const acronym = cleaned
            .replace(/\b(bachelor|science|arts|in|of|major|program|department)\b/gi, '')
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => word.charAt(0).toUpperCase())
            .join('');

        return acronym ? `${acronym} Department` : cleaned;
    }

    function formatFriendlyDate(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value || '';
        }

        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function formatShortDate(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value || 'TBD';
        }

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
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

    function formatLastUpdated(date = new Date()) {
        const resolved = date instanceof Date ? date : new Date(date);
        const labelDate = resolved.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        const labelTime = resolved.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit'
        });

        return `Last updated ${labelDate} at ${labelTime}`;
    }

    function getInitials(value) {
        return normalizeText(value)
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('') || 'ST';
    }

    function toTitleCase(value) {
        return normalizeText(value)
            .split(' ')
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    }

    function createIdentifier(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    }

    function createNotificationSeed() {
        return [
            {
                id: 'notif-feedback-core',
                title: 'New Feedback from Adviser',
                description: 'Dr. Ricardo Cruz left feedback on your Chapter 3 submission. Please review and revise accordingly.',
                timeLabel: '2 hours ago',
                dateValue: '2026-03-26T09:00:00',
                dateLabel: formatDateTime('2026-03-26T09:00:00'),
                status: 'unread',
                category: 'feedback',
                categoryLabel: 'Feedback',
                priority: 'high',
                source: 'Dr. Ricardo Cruz',
                nextStep: 'Open the feedback page, review the latest adviser notes, and revise the Chapter 3 section before your next consultation.',
                actionKind: 'feedback',
                actionLabel: 'Open Feedback',
                iconClass: 'fa-comment-dots'
            },
            {
                id: 'notif-deadline-core',
                title: 'Upcoming Deadline: Chapter 3 Submission',
                description: 'Reminder: Your Chapter 3 submission is due soon. Please ensure all requirements are complete.',
                timeLabel: '1 day ago',
                dateValue: '2026-03-25T16:00:00',
                dateLabel: formatDateTime('2026-03-25T16:00:00'),
                status: 'unread',
                category: 'deadline',
                categoryLabel: 'Deadline',
                priority: 'high',
                source: 'Schedule Planner',
                nextStep: 'Open the schedule page and confirm your final checklist before you upload the revised submission set.',
                actionKind: 'deadline',
                actionLabel: 'Open Schedule',
                iconClass: 'fa-calendar-check'
            },
            {
                id: 'notif-award-core',
                title: 'Congratulations! Best Paper Award',
                description: 'Your research paper has been selected for a featured recognition update in the student workspace.',
                timeLabel: '2 days ago',
                dateValue: '2026-03-24T13:10:00',
                dateLabel: formatDateTime('2026-03-24T13:10:00'),
                status: 'unread',
                category: 'award',
                categoryLabel: 'Recognition',
                priority: 'normal',
                source: 'Research Office',
                nextStep: 'Open the evidence page and keep the supporting certificate or announcement ready for future review.',
                actionKind: 'award',
                actionLabel: 'Open Evidence',
                iconClass: 'fa-trophy'
            },
            {
                id: 'notif-approval-core',
                title: 'Chapter 1 Approved',
                description: 'Your Chapter 1 submission has been approved by your adviser. Great work!',
                timeLabel: '3 days ago',
                dateValue: '2026-03-23T11:30:00',
                dateLabel: formatDateTime('2026-03-23T11:30:00'),
                status: 'read',
                category: 'approval',
                categoryLabel: 'Approval',
                priority: 'normal',
                source: 'Submission Records',
                nextStep: 'Open your submission history if you need to review the approval record or download the approved copy.',
                actionKind: 'approval',
                actionLabel: 'Open Submissions',
                iconClass: 'fa-circle-check'
            },
            {
                id: 'notif-project-core',
                title: 'Panel Member Assigned',
                description: 'Your panel members have been assigned and the project record has been updated.',
                timeLabel: '5 days ago',
                dateValue: '2026-03-21T14:15:00',
                dateLabel: formatDateTime('2026-03-21T14:15:00'),
                status: 'read',
                category: 'project',
                categoryLabel: 'Project Update',
                priority: 'normal',
                source: 'Department Coordination',
                nextStep: 'Review the updated project information and note the panel members before your next defense preparation meeting.',
                actionKind: 'project',
                actionLabel: 'Open Project',
                iconClass: 'fa-users'
            },
            {
                id: 'notif-defense-core',
                title: 'Defense Schedule Confirmed',
                description: 'Your final defense schedule has been confirmed and added to your timeline.',
                timeLabel: '1 week ago',
                dateValue: '2026-03-19T08:30:00',
                dateLabel: formatDateTime('2026-03-19T08:30:00'),
                status: 'read',
                category: 'defense',
                categoryLabel: 'Defense',
                priority: 'normal',
                source: 'Defense Scheduler',
                nextStep: 'Open the schedule page and start preparing your final defense checklist, slide deck, and document packet.',
                actionKind: 'defense',
                actionLabel: 'Open Schedule',
                iconClass: 'fa-calendar-alt'
            }
        ];
    }

    const DEFAULT_WORKSPACE_STATE = {
        version: 2,
        profile: {
            full_name: 'Maria Concepcion Santos',
            display_name: 'Maria Santos',
            student_id: '2024-0001',
            email: 'maria.santos@university.edu.ph',
            contact_number: '+63 912 345 6789',
            birth_date: 'March 15, 2002',
            address: 'Cagayan de Oro City, Philippines',
            profile_summary: 'Senior Information Technology student leading a capstone project focused on predictive analytics and early intervention support for student learning.',
            department: 'Information Technology (IT)',
            department_badge: 'IT Department',
            year_level: '4th Year',
            section: 'IT-4A',
            adviser: 'Dr. Ricardo Cruz',
            last_updated: 'Last updated just now'
        },
        project: {
            title: 'AI-Powered Learning Management System with Predictive Analytics',
            short_title: 'AI-Powered Learning System',
            keywords: ['AI', 'Education', 'Predictive Analytics', 'Learning Support'],
            description: 'This system helps advisers identify students who may need support earlier, so they can respond before problems grow.',
            implementation_site: 'College of Computing Laboratory',
            potential_adopter: 'Cagayan de Oro Learning Resource Center',
            adviser: 'Dr. Ricardo Cruz',
            co_adviser: 'Prof. Maria Santos',
            status_label: 'Approved',
            status_class: 'status-approved',
            progress: 75,
            stage: 'System Development',
            stage_note: 'Your main features are being built and checked, so the project is moving steadily.',
            next_deadline_label: 'Dec 12, 2025',
            next_deadline_note: 'Finish your defense packet and slides before the review window opens.',
            next_action: 'Submit revised system screenshots',
            next_milestone: 'Pilot Testing Readiness Review (Apr 12, 2026)',
            group_id: 'A1',
            group_code: 'IT-2024-01',
            project_code: 'CAP-IT-2025-014',
            project_type: 'Web-Based System',
            project_track: 'BSIT Capstone',
            deployment_status: 'Prototype Ready',
            pilot_status: 'Approved for one-semester pilot',
            benefit_group: 'First-year BSIT students and faculty',
            research_group: 'Digital Innovation | BSIT Cluster A',
            title_similarity: '12% match to archived records',
            repository_status: 'Created and ready',
            expected_outputs: 'Manuscript, manual, source code, and slides',
            library_record_href: '../library/library-project-details.html?id=1'
        },
        submissions: [
            {
                rowId: 'sub-001',
                docType: 'proposal',
                docLabel: 'Proposal',
                title: 'Project Proposal - AI Learning System',
                submitted: 'Mar 12, 2026',
                status: 'approved',
                feedback: 'Excellent proposal. Proceed to development planning.',
                reviewedBy: 'Dr. Ricardo Cruz',
                fileName: 'AI-Learning-System-Proposal.pdf',
                nextAction: 'Prepare your current implementation scope and system architecture notes.',
                summary: 'The proposal has already been approved, so your team can focus on implementation and validation.',
                notes: 'Initial approved proposal copy.'
            },
            {
                rowId: 'sub-002',
                docType: 'chapter 1',
                docLabel: 'Chapter 1',
                title: 'Introduction and Background',
                submitted: 'Mar 18, 2026',
                status: 'approved',
                feedback: 'Well-written introduction and scope alignment.',
                reviewedBy: 'Dr. Ricardo Cruz',
                fileName: 'Chapter-1-Introduction.pdf',
                nextAction: 'Keep your literature updates aligned with this approved scope.',
                summary: 'Chapter 1 is already cleared and can support your next manuscript updates.',
                notes: 'Approved background and project context.'
            },
            {
                rowId: 'sub-003',
                docType: 'chapter 3',
                docLabel: 'Chapter 3',
                title: 'Methodology and Validation Plan',
                submitted: 'Mar 24, 2026',
                status: 'revise',
                feedback: 'Add one more validation step and clarify participant criteria.',
                reviewedBy: 'Dr. Ricardo Cruz',
                fileName: 'Chapter-3-Methodology.pdf',
                nextAction: 'Revise the methodology section and upload the updated file before the next consultation.',
                summary: 'The current methodology still needs refinement before it can move forward to the next review stage.',
                notes: 'Awaiting revised methodology upload.'
            },
            {
                rowId: 'sub-004',
                docType: 'final manuscript',
                docLabel: 'Final Manuscript',
                title: 'Prototype Documentation Draft',
                submitted: 'Mar 26, 2026',
                status: 'pending',
                feedback: 'Under review by adviser.',
                reviewedBy: 'Awaiting adviser review',
                fileName: 'Prototype-Documentation-Draft.pdf',
                nextAction: 'Monitor notifications while the adviser checks the uploaded draft.',
                summary: 'Your latest documentation draft is in the review queue and still waiting for comments.',
                notes: 'Includes updated screenshots and deployment notes.'
            }
        ],
        evidence: [
            {
                id: 'ev-001',
                category: 'publication',
                categoryLabel: 'Publication',
                title: 'AI-Powered Learning Management System Paper',
                description: 'Published conference paper with citation details and proof of acceptance for the capstone project.',
                status: 'verified',
                dateValue: '2026-03-10',
                dateLabel: 'Mar 10, 2026',
                tags: ['Publication proof', 'Journal record'],
                actionKind: 'view'
            },
            {
                id: 'ev-002',
                category: 'presentation',
                categoryLabel: 'Presentation',
                title: 'National Research Symposium Presentation',
                description: 'Presentation entry with event confirmation, presentation title, and accompanying slide deck.',
                status: 'verified',
                dateValue: '2026-03-14',
                dateLabel: 'Mar 14, 2026',
                tags: ['Conference', 'Slide deck'],
                actionKind: 'view'
            },
            {
                id: 'ev-003',
                category: 'clearance',
                categoryLabel: 'Clearance',
                title: 'Research Ethics Clearance',
                description: 'Approved ethics clearance document issued by the university review board for project implementation.',
                status: 'pending',
                dateValue: '2026-03-20',
                dateLabel: 'Mar 20, 2026',
                tags: ['University board', 'Clearance'],
                actionKind: 'view'
            },
            {
                id: 'ev-004',
                category: 'report',
                categoryLabel: 'Report',
                title: 'Turnitin Similarity Report',
                description: 'Final plagiarism check report required before the manuscript can proceed to the next review step.',
                status: 'missing',
                dateValue: '2026-03-25',
                dateLabel: 'Mar 25, 2026',
                tags: ['Turnitin', 'Final checking'],
                actionKind: 'upload'
            }
        ],
        schedule: [
            {
                id: 'sch-001',
                title: 'Chapter 3 Revision Deadline',
                type: 'deadline',
                typeLabel: 'Deadline',
                dateValue: '2026-04-02',
                dateLabel: 'Apr 2, 2026',
                time: '5:00 PM',
                location: 'Online Submission Portal',
                status: 'upcoming',
                statusLabel: 'Upcoming',
                actionKind: 'details',
                actionLabel: 'Details',
                description: 'Submit the revised Chapter 3 manuscript with the updated methodology and validation flow.',
                note: 'Review the adviser remarks one more time and upload the corrected file set before the deadline.',
                historyNote: ''
            },
            {
                id: 'sch-002',
                title: 'Adviser Consultation Review',
                type: 'consultation',
                typeLabel: 'Consultation',
                dateValue: '2026-04-05',
                dateLabel: 'Apr 5, 2026',
                time: '1:30 PM - 2:30 PM',
                location: 'Adviser Office',
                status: 'scheduled',
                statusLabel: 'Scheduled',
                actionKind: 'details',
                actionLabel: 'Review Details',
                description: 'Consultation focused on methodology revisions, evidence readiness, and the next upload plan.',
                note: 'Keep your revised manuscript, evidence updates, and pending questions ready before the meeting.',
                historyNote: ''
            },
            {
                id: 'sch-003',
                title: 'Pilot Testing Readiness Review',
                type: 'milestone',
                typeLabel: 'Milestone',
                dateValue: '2026-04-12',
                dateLabel: 'Apr 12, 2026',
                time: '10:00 AM - 11:30 AM',
                location: 'College Computing Lab',
                status: 'scheduled',
                statusLabel: 'Scheduled',
                actionKind: 'details',
                actionLabel: 'View Plan',
                description: 'Internal readiness checkpoint before pilot testing and partner validation.',
                note: 'Finalize your protocol, screenshots, and system walkthrough notes before this milestone.',
                historyNote: ''
            },
            {
                id: 'sch-004',
                title: 'Group Planning Meeting',
                type: 'meeting',
                typeLabel: 'Meeting',
                dateValue: '2026-03-19',
                dateLabel: 'Mar 19, 2026',
                time: '3:00 PM - 4:00 PM',
                location: 'Online Meet',
                status: 'completed',
                statusLabel: 'Completed',
                actionKind: 'details',
                actionLabel: 'View Notes',
                description: 'Completed team meeting used to divide work, confirm deadlines, and assign evidence preparation tasks.',
                note: 'Use the meeting notes as a checklist for your next team progress update.',
                historyNote: 'Assigned methodology revision, evidence cleanup, and prototype demo preparation across the team.'
            }
        ],
        notifications: createNotificationSeed(),
        activity: {
            last_updated_iso: new Date().toISOString(),
            last_updated_label: formatLastUpdated(new Date())
        }
    };

    function normalizeNotification(item, index) {
        const category = normalizeText(item.category || 'general').toLowerCase() || 'general';
        const labelMap = {
            feedback: 'Feedback',
            deadline: 'Deadline',
            award: 'Recognition',
            approval: 'Approval',
            project: 'Project Update',
            profile: 'Profile',
            submission: 'Submission',
            evidence: 'Evidence',
            schedule: 'Schedule',
            defense: 'Defense',
            general: 'General'
        };
        const dateValue = item.dateValue || new Date().toISOString();

        return {
            id: normalizeText(item.id) || `notif-${index + 1}`,
            title: normalizeText(item.title) || 'Workspace Update',
            description: normalizeText(item.description) || 'A student workspace item was updated.',
            timeLabel: normalizeText(item.timeLabel) || 'Just now',
            dateValue,
            dateLabel: normalizeText(item.dateLabel) || formatDateTime(dateValue),
            status: normalizeText(item.status || 'unread').toLowerCase() === 'read' ? 'read' : 'unread',
            category,
            categoryLabel: normalizeText(item.categoryLabel) || labelMap[category] || 'General',
            priority: normalizeText(item.priority || 'normal').toLowerCase() === 'high' ? 'high' : 'normal',
            source: normalizeText(item.source) || 'Student Workspace',
            nextStep: normalizeText(item.nextStep) || 'Open the related page to review the update.',
            actionKind: normalizeText(item.actionKind) ? normalizeText(item.actionKind).toLowerCase() : 'details',
            actionLabel: normalizeText(item.actionLabel) || 'Open Details',
            iconClass: normalizeText(item.iconClass) || 'fa-bell'
        };
    }

    function parseDateValue(value) {
        const direct = new Date(value);
        if (!Number.isNaN(direct.getTime())) {
            return direct;
        }

        const extracted = String(value || '').match(/[A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4}/);
        if (extracted) {
            const parsed = new Date(extracted[0]);
            if (!Number.isNaN(parsed.getTime())) {
                return parsed;
            }
        }

        return new Date('1970-01-01T00:00:00');
    }

    function sortByDateDescending(items, key) {
        return items.slice().sort((left, right) => parseDateValue(right[key]) - parseDateValue(left[key]));
    }

    function sortByDateAscending(items, key) {
        return items.slice().sort((left, right) => parseDateValue(left[key]) - parseDateValue(right[key]));
    }

    function getOutstandingTaskCount(state) {
        const reviseCount = state.submissions.filter((item) => item.status === 'revise').length;
        const waitingEvidence = state.evidence.filter((item) => item.status === 'missing' || item.status === 'pending').length;
        const openSchedule = state.schedule.filter((item) => item.status !== 'completed').length;
        const total = reviseCount + waitingEvidence + openSchedule;

        return total || 3;
    }

    function getPrimaryProjectAction(state) {
        const reviseSubmission = state.submissions.find((item) => item.status === 'revise');
        if (reviseSubmission) {
            return `Revise ${reviseSubmission.docLabel}`;
        }

        const missingEvidence = state.evidence.find((item) => item.status === 'missing');
        if (missingEvidence) {
            return `Upload ${missingEvidence.categoryLabel || toTitleCase(missingEvidence.category)} file`;
        }

        const nextSchedule = sortByDateAscending(state.schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0];
        if (nextSchedule) {
            return `Prepare for ${nextSchedule.title}`;
        }

        return state.project.next_action || 'Review your latest milestone';
    }

    function refreshProjectMetrics(state) {
        const nextState = state;
        const approvedSubmissions = nextState.submissions.filter((item) => item.status === 'approved').length;
        const pendingSubmissions = nextState.submissions.filter((item) => item.status === 'pending').length;
        const verifiedEvidence = nextState.evidence.filter((item) => item.status === 'verified').length;
        const pendingEvidence = nextState.evidence.filter((item) => item.status === 'pending').length;
        const completedSchedule = nextState.schedule.filter((item) => item.status === 'completed').length;

        if (nextState.submissions.length || nextState.evidence.length || nextState.schedule.length) {
            const submissionScore = nextState.submissions.length
                ? ((approvedSubmissions + (pendingSubmissions * 0.5)) / nextState.submissions.length) * 52
                : 0;
            const evidenceScore = nextState.evidence.length
                ? ((verifiedEvidence + (pendingEvidence * 0.45)) / nextState.evidence.length) * 26
                : 0;
            const scheduleScore = nextState.schedule.length
                ? ((completedSchedule + ((nextState.schedule.length - completedSchedule) * 0.55)) / nextState.schedule.length) * 18
                : 0;
            const progressValue = Math.max(28, Math.min(96, Math.round(submissionScore + evidenceScore + scheduleScore + 4)));

            nextState.project.progress = progressValue;

            if (progressValue < 25) {
                nextState.project.stage = 'Proposal Review';
                nextState.project.stage_note = 'Your concept and scope are still being reviewed and refined.';
            } else if (progressValue < 45) {
                nextState.project.stage = 'Chapters 1-3';
                nextState.project.stage_note = 'Your manuscript foundations are being drafted and reviewed.';
            } else if (progressValue < 80) {
                nextState.project.stage = 'System Development';
                nextState.project.stage_note = 'Your main features are being built and checked, so the project is moving steadily.';
            } else if (progressValue < 92) {
                nextState.project.stage = 'Pilot Testing';
                nextState.project.stage_note = 'Your project is moving into validation, user checks, and implementation proof.';
            } else {
                nextState.project.stage = 'Final Defense';
                nextState.project.stage_note = 'Your deliverables are nearly complete and heading toward final review.';
            }
        }

        const nextSchedule = sortByDateAscending(nextState.schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0];
        if (nextSchedule) {
            nextState.project.next_deadline_label = nextSchedule.dateLabel || formatShortDate(nextSchedule.dateValue);
            nextState.project.next_deadline_note = `${nextSchedule.title} | ${nextSchedule.time}`;
        }

        const nextMilestone = sortByDateAscending(
            nextState.schedule.filter((item) => item.status !== 'completed' && ['milestone', 'consultation', 'deadline', 'defense'].includes(item.type)),
            'dateValue'
        )[0];
        if (nextMilestone) {
            nextState.project.next_milestone = `${nextMilestone.title} (${nextMilestone.dateLabel || formatShortDate(nextMilestone.dateValue)})`;
        }

        nextState.project.next_action = getPrimaryProjectAction(nextState);
        nextState.project.short_title = normalizeText(nextState.project.short_title) || normalizeText(nextState.project.title);

        return nextState;
    }

    function normalizeWorkspaceState(storedState) {
        const nextState = {
            ...DEFAULT_WORKSPACE_STATE,
            ...(storedState || {}),
            profile: {
                ...DEFAULT_WORKSPACE_STATE.profile,
                ...((storedState && storedState.profile) || {})
            },
            project: {
                ...DEFAULT_WORKSPACE_STATE.project,
                ...((storedState && storedState.project) || {})
            },
            activity: {
                ...DEFAULT_WORKSPACE_STATE.activity,
                ...((storedState && storedState.activity) || {})
            }
        };

        nextState.profile.display_name = deriveDisplayName(nextState.profile.full_name);
        nextState.profile.department_badge = deriveDepartmentBadge(nextState.profile.department);
        nextState.profile.birth_date = formatFriendlyDate(nextState.profile.birth_date);
        nextState.profile.last_updated = normalizeText(nextState.profile.last_updated) || formatLastUpdated();
        nextState.project.short_title = normalizeText(nextState.project.short_title) || nextState.project.title;
        nextState.project.keywords = Array.isArray(nextState.project.keywords)
            ? nextState.project.keywords.filter(Boolean)
            : DEFAULT_WORKSPACE_STATE.project.keywords.slice();
        nextState.notifications = (Array.isArray(storedState?.notifications) && storedState.notifications.length
            ? storedState.notifications
            : DEFAULT_WORKSPACE_STATE.notifications).map(normalizeNotification);
        nextState.submissions = Array.isArray(storedState?.submissions) ? storedState.submissions : [];
        nextState.evidence = Array.isArray(storedState?.evidence) ? storedState.evidence : [];
        nextState.schedule = Array.isArray(storedState?.schedule) ? storedState.schedule : [];

        return refreshProjectMetrics(nextState);
    }

    let workspaceState = normalizeWorkspaceState(readStorageItem(WORKSPACE_STORAGE_KEY, null));

    function syncNotificationBadgeCount() {
        const unreadCount = workspaceState.notifications.filter((item) => item.status === 'unread').length;
        document.querySelectorAll('.badge-icon').forEach((badge) => {
            badge.textContent = String(unreadCount);
            badge.hidden = unreadCount === 0;
        });
    }

    function dispatchWorkspaceEvent(reason) {
        window.dispatchEvent(new CustomEvent('student-workspace:updated', {
            detail: {
                reason,
                state: deepClone(workspaceState)
            }
        }));
    }

    function saveWorkspaceState(reason) {
        workspaceState = normalizeWorkspaceState(workspaceState);
        writeStorageItem(WORKSPACE_STORAGE_KEY, workspaceState);
        syncNotificationBadgeCount();
        renderWorkspaceSummaryBar();
        dispatchWorkspaceEvent(reason);
    }

    function updateWorkspaceState(reason, mutator) {
        const draft = deepClone(workspaceState);
        mutator(draft);
        draft.activity.last_updated_iso = new Date().toISOString();
        draft.activity.last_updated_label = formatLastUpdated(new Date());
        workspaceState = normalizeWorkspaceState(draft);
        saveWorkspaceState(reason);
    }

    function getUnreadFeedbackCount() {
        return workspaceState.notifications.filter((item) => item.status === 'unread' && item.category === 'feedback').length;
    }

    function addNotification(payload) {
        const normalized = normalizeNotification({
            id: payload.id || createIdentifier('notif'),
            timeLabel: payload.timeLabel || 'Just now',
            dateValue: payload.dateValue || new Date().toISOString(),
            dateLabel: payload.dateLabel || formatDateTime(payload.dateValue || new Date().toISOString()),
            status: payload.status || 'unread',
            category: payload.category || 'general',
            categoryLabel: payload.categoryLabel,
            priority: payload.priority || 'normal',
            source: payload.source || 'Student Workspace',
            nextStep: payload.nextStep || 'Open the related page to review the update.',
            actionKind: payload.actionKind || 'details',
            actionLabel: payload.actionLabel || 'Open Details',
            iconClass: payload.iconClass || 'fa-bell',
            title: payload.title,
            description: payload.description
        }, 0);

        const duplicate = workspaceState.notifications.find((item) => (
            item.title === normalized.title
            && item.description === normalized.description
            && item.status === 'unread'
        ));

        if (duplicate) {
            syncNotificationBadgeCount();
            return duplicate;
        }

        updateWorkspaceState('notification-added', (draft) => {
            draft.notifications.unshift(normalized);
        });

        return normalized;
    }

    function setNotifications(items) {
        updateWorkspaceState('notifications-updated', (draft) => {
            draft.notifications = (Array.isArray(items) ? items : []).map(normalizeNotification);
        });
    }

    window.__studentWorkspace = {
        getState: () => deepClone(workspaceState),
        getNotifications: () => deepClone(workspaceState.notifications),
        setNotifications,
        addNotification,
        syncBadge: syncNotificationBadgeCount
    };

    function getCurrentPageName() {
        return window.location.pathname.split('/').pop().toLowerCase() || '';
    }

    function suppressLegacyDropdownBindings() {
        ['initializeDropdowns', 'initDropdowns'].forEach((functionName) => {
            if (typeof window[functionName] === 'function') {
                window[functionName] = function () {};
            }
        });
    }

    function getSidebarLinks() {
        return Array.from(document.querySelectorAll('.sidebar-nav a'));
    }

    function enhanceSidebarNavigationLabels() {
        getSidebarLinks().forEach((link) => {
            const labelText = normalizeText(link.textContent);
            if (!labelText) {
                return;
            }

            if (!link.querySelector('.sidebar-link-label')) {
                Array.from(link.childNodes).forEach((node) => {
                    if (node.nodeType === Node.TEXT_NODE && normalizeText(node.textContent)) {
                        node.remove();
                    }
                });

                const label = document.createElement('span');
                label.className = 'sidebar-link-label';
                label.textContent = labelText;
                link.appendChild(label);
            }

            link.setAttribute('data-sidebar-label', labelText);
            link.setAttribute('title', labelText);
        });
    }

    function resolveSidebarLink(links, pattern, excludeHrefs) {
        const excluded = excludeHrefs || [];

        return links.find((link) => {
            const href = (link.getAttribute('href') || '').split('#')[0];
            if (!href || excluded.includes(href)) {
                return false;
            }

            return pattern.test(normalizeText(link.textContent));
        }) || null;
    }

    function getWorkspaceConfig() {
        const links = getSidebarLinks();
        const dashboardLink = resolveSidebarLink(links, /dashboard|overview/i) || links[0] || null;
        const dashboardHref = dashboardLink ? (dashboardLink.getAttribute('href') || '').split('#')[0] : '#';
        const projectLink = resolveSidebarLink(links, /project/i, [dashboardHref]) || dashboardLink;
        const projectHref = projectLink ? (projectLink.getAttribute('href') || '').split('#')[0] : dashboardHref;
        const submissionsLink = resolveSidebarLink(links, /submission/i, [dashboardHref, projectHref]) || dashboardLink;
        const submissionsHref = submissionsLink ? (submissionsLink.getAttribute('href') || '').split('#')[0] : dashboardHref;
        const scheduleLink = resolveSidebarLink(links, /schedule|calendar/i, [dashboardHref, projectHref, submissionsHref]) || dashboardLink;
        const scheduleHref = scheduleLink ? (scheduleLink.getAttribute('href') || '').split('#')[0] : dashboardHref;
        const notificationsLink = resolveSidebarLink(links, /notification|alert/i, [dashboardHref]) || dashboardLink;
        const notificationsHref = notificationsLink ? (notificationsLink.getAttribute('href') || '').split('#')[0] : dashboardHref;
        const profileLink = resolveSidebarLink(links, /profile/i, [dashboardHref, notificationsHref]) || dashboardLink;
        const profileHref = profileLink ? (profileLink.getAttribute('href') || '').split('#')[0] : dashboardHref;

        return {
            dashboardHref,
            projectHref,
            submissionsHref,
            scheduleHref,
            notificationsHref,
            profileHref
        };
    }

    function createIconButton(className, id, iconMarkup, href, ariaLabel) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.id = id;
        button.innerHTML = iconMarkup;
        button.setAttribute('aria-label', ariaLabel);
        button.addEventListener('click', () => {
            window.location.href = href;
        });
        return button;
    }

    function ensureAdviserLikeTopNav() {
        const topNav = document.querySelector('.top-nav');
        if (!topNav) {
            return;
        }

        const workspaceConfig = getWorkspaceConfig();

        document.body.classList.add('student-workspace-ready');
        document.querySelector('.student-page-hero')?.remove();
        topNav.querySelector('.top-nav-leading')?.remove();
        topNav.querySelector('.top-nav-search')?.remove();

        let userArea = topNav.querySelector('.user-area');
        if (!userArea) {
            userArea = document.createElement('div');
            userArea.className = 'user-area';
            topNav.appendChild(userArea);
        }

        userArea.querySelectorAll('.notif-icon, .message-icon, .profile-icon, .profile-pill, .quick-pill, .dropdown-menu, .utility-dropdown').forEach((element) => {
            element.remove();
        });

        const notifIcon = createIconButton(
            'notif-icon',
            'notifIcon',
            '<i class="fas fa-bell" aria-hidden="true"></i><span class="badge-icon">0</span>',
            workspaceConfig.notificationsHref,
            'Open notifications'
        );
        const profileIcon = createIconButton(
            'profile-icon',
            'profileIcon',
            '<i class="fas fa-user-circle fa-2x" aria-hidden="true"></i>',
            workspaceConfig.profileHref,
            'Open profile'
        );

        userArea.appendChild(notifIcon);
        userArea.appendChild(profileIcon);
    }

    function syncActiveNavigation() {
        const currentPath = getCurrentPageName();
        getSidebarLinks().forEach((link) => {
            const href = (link.getAttribute('href') || '').split('/').pop()?.toLowerCase() || '';
            link.classList.toggle('active', !!href && href === currentPath);
        });
    }

    function ensureToastStack() {
        let stack = document.querySelector('.student-toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.className = 'student-toast-stack';
            document.body.appendChild(stack);
        }

        return stack;
    }

    function showWorkspaceToast(message, type = 'info') {
        const iconMap = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            info: 'fa-circle-info'
        };
        const stack = ensureToastStack();
        const toast = document.createElement('div');
        toast.className = `student-toast is-${type}`;
        toast.innerHTML = `
            <span class="student-toast-icon"><i class="fas ${iconMap[type] || iconMap.info}" aria-hidden="true"></i></span>
            <div class="student-toast-copy">
                <strong>${type === 'success' ? 'Updated' : (type === 'error' ? 'Please Review' : 'Workspace Note')}</strong>
                <span>${escapeHtml(message)}</span>
            </div>
        `;

        stack.appendChild(toast);
        requestAnimationFrame(() => {
            toast.classList.add('is-visible');
        });

        window.setTimeout(() => {
            toast.classList.remove('is-visible');
            window.setTimeout(() => toast.remove(), 180);
        }, 3200);
    }

    window.showNotification = showWorkspaceToast;
    window.showToast = showWorkspaceToast;

    function renderWorkspaceSummaryBar() {
        const topNav = document.querySelector('.top-nav');
        if (!topNav) {
            return;
        }

        const workspaceConfig = getWorkspaceConfig();
        const openSchedule = sortByDateAscending(workspaceState.schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0];
        const summaryItems = [
            {
                label: 'Student',
                value: workspaceState.profile.display_name,
                meta: `${workspaceState.profile.student_id} | ${workspaceState.profile.department_badge}`
            },
            {
                label: 'Current Project',
                value: workspaceState.project.short_title,
                meta: workspaceState.project.stage
            },
            {
                label: 'Progress',
                value: `${workspaceState.project.progress}%`,
                meta: `${getOutstandingTaskCount(workspaceState)} active tasks remaining`
            },
            {
                label: 'Attention',
                value: `${workspaceState.notifications.filter((item) => item.status === 'unread').length} unread updates`,
                meta: openSchedule ? `${openSchedule.title} | ${openSchedule.dateLabel}` : workspaceState.project.next_deadline_note
            }
        ];

        let bar = document.querySelector('.student-workspace-bar');
        if (!bar) {
            bar = document.createElement('section');
            bar.className = 'student-workspace-bar';
            topNav.insertAdjacentElement('afterend', bar);
        }

        bar.innerHTML = `
            <div class="student-workspace-grid">
                ${summaryItems.map((item) => `
                    <article class="student-workspace-card">
                        <span class="student-workspace-label">${escapeHtml(item.label)}</span>
                        <strong class="student-workspace-value">${escapeHtml(item.value)}</strong>
                        <span class="student-workspace-meta">${escapeHtml(item.meta)}</span>
                    </article>
                `).join('')}
            </div>
            <div class="student-workspace-footer">
                <div class="student-workspace-links">
                    <a class="student-workspace-link" href="${escapeHtml(workspaceConfig.projectHref)}"><i class="fas fa-folder-open" aria-hidden="true"></i> Project</a>
                    <a class="student-workspace-link" href="${escapeHtml(workspaceConfig.submissionsHref)}"><i class="fas fa-upload" aria-hidden="true"></i> Submissions</a>
                    <a class="student-workspace-link" href="${escapeHtml(workspaceConfig.scheduleHref)}"><i class="fas fa-calendar-check" aria-hidden="true"></i> Schedule</a>
                    <a class="student-workspace-link" href="${escapeHtml(workspaceConfig.notificationsHref)}"><i class="fas fa-bell" aria-hidden="true"></i> Inbox</a>
                </div>
                <span class="student-workspace-sync">${escapeHtml(workspaceState.activity.last_updated_label)}</span>
            </div>
        `;
    }

    function applySharedProfileIdentity() {
        const profile = workspaceState.profile;
        const departmentHtml = `<span class="dept-badge">${escapeHtml(profile.department_badge)}</span>`;
        const currentPage = getCurrentPageName();

        document.querySelectorAll('.sidebar .user-badge').forEach((badge) => {
            badge.innerHTML = '<i class="fas fa-graduation-cap" aria-hidden="true"></i> ' + escapeHtml(profile.department_badge);
        });

        if (currentPage === 'dashboard.html') {
            const subtitle = document.querySelector('.page-title p');
            if (subtitle) {
                subtitle.innerHTML = `Welcome back, ${escapeHtml(profile.display_name)}! ${departmentHtml}`;
            }
        }

        if (currentPage === 'project.html') {
            const leadName = document.querySelector('.person-meta strong');
            const leadRole = document.querySelector('.person-meta span');
            const leadStudentId = document.querySelector('table tbody tr td:nth-child(2)');
            const leadAvatar = document.querySelector('.person-avatar');
            const adviserMeta = Array.from(document.querySelectorAll('.project-meta-pill strong'));
            if (leadName) leadName.textContent = profile.display_name;
            if (leadRole) leadRole.textContent = 'Lead researcher and analytics owner';
            if (leadStudentId) leadStudentId.textContent = profile.student_id;
            if (leadAvatar) leadAvatar.textContent = getInitials(profile.display_name);
            if (adviserMeta[1]) adviserMeta[1].textContent = profile.adviser;
        }
    }

    function applyProfileStateToProfilePage() {
        if (!document.querySelector('[data-profile-field]')) {
            return;
        }

        const profile = workspaceState.profile;
        const derivedFields = {
            ...profile,
            display_name: profile.display_name,
            department_badge: profile.department_badge,
            last_updated: profile.last_updated
        };

        document.querySelectorAll('[data-profile-field]').forEach((element) => {
            const fieldName = element.dataset.profileField;
            if (fieldName && Object.prototype.hasOwnProperty.call(derivedFields, fieldName)) {
                element.textContent = derivedFields[fieldName];
            }
        });

        const form = document.getElementById('profileEditForm');
        if (form) {
            const inputMap = {
                full_name: profile.full_name,
                student_id: profile.student_id,
                email: profile.email,
                contact_number: profile.contact_number,
                birth_date: /^\d{4}-\d{2}-\d{2}$/.test(profile.birth_date) ? profile.birth_date : (function () {
                    const date = new Date(profile.birth_date);
                    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
                })(),
                address: profile.address,
                profile_summary: profile.profile_summary,
                department: profile.department,
                year_level: profile.year_level,
                section: profile.section,
                adviser: profile.adviser
            };

            Object.entries(inputMap).forEach(([name, value]) => {
                if (form.elements[name]) {
                    form.elements[name].value = value;
                }
            });

            if (typeof window.collectProfileFormData === 'function' && typeof window.serializeProfileFormData === 'function') {
                form.dataset.initialState = window.serializeProfileFormData(window.collectProfileFormData(form));
            }

            if (typeof window.updateProfileEditorState === 'function') {
                window.updateProfileEditorState(form);
            }
        }

        if (typeof window.applyProfilePhoto === 'function') {
            window.applyProfilePhoto(readRawStorageItem(PROFILE_PHOTO_STORAGE_KEY));
        }
    }

    function bindProfilePagePersistence() {
        const form = document.getElementById('profileEditForm');
        if (!form || form.dataset.workspaceProfileBound === 'true') {
            return;
        }

        form.dataset.workspaceProfileBound = 'true';
        form.addEventListener('submit', () => {
            window.setTimeout(() => {
                if (!form.reportValidity()) {
                    return;
                }

                const updatedProfile = {
                    full_name: normalizeText(form.elements.full_name?.value),
                    student_id: normalizeText(form.elements.student_id?.value),
                    email: normalizeText(form.elements.email?.value),
                    contact_number: normalizeText(form.elements.contact_number?.value),
                    birth_date: normalizeText(form.elements.birth_date?.value),
                    address: normalizeText(form.elements.address?.value),
                    profile_summary: normalizeText(form.elements.profile_summary?.value),
                    department: normalizeText(form.elements.department?.value),
                    year_level: normalizeText(form.elements.year_level?.value),
                    section: normalizeText(form.elements.section?.value),
                    adviser: normalizeText(form.elements.adviser?.value),
                    last_updated: formatLastUpdated(new Date())
                };

                updateWorkspaceState('profile-saved', (draft) => {
                    draft.profile = {
                        ...draft.profile,
                        ...updatedProfile,
                        display_name: deriveDisplayName(updatedProfile.full_name),
                        department_badge: deriveDepartmentBadge(updatedProfile.department)
                    };
                    draft.project.adviser = updatedProfile.adviser || draft.project.adviser;
                });

                addNotification({
                    title: 'Profile updated successfully',
                    description: 'Your student profile details were saved and synced across the student workspace.',
                    category: 'profile',
                    categoryLabel: 'Profile',
                    source: 'Profile Page',
                    priority: 'normal',
                    nextStep: 'Review your dashboard and project workspace to confirm the new identity details.',
                    actionKind: 'profile',
                    actionLabel: 'Open Profile',
                    iconClass: 'fa-user-pen'
                });

                applySharedProfileIdentity();
                applyProfileStateToProfilePage();
            }, 0);
        });
    }

    function buildSubmissionRecord(overrides) {
        const now = new Date();
        const docType = normalizeText(overrides.docType || 'proposal').toLowerCase();
        const docLabel = toTitleCase(docType);
        const title = normalizeText(overrides.title) || `${docLabel} Submission`;
        const fileName = normalizeText(overrides.fileName) || `${slugify(title) || 'submission'}.pdf`;
        const notes = normalizeText(overrides.notes) || 'No student note added.';

        return {
            rowId: overrides.rowId || createIdentifier('sub'),
            docType,
            docLabel,
            title,
            submitted: overrides.submitted || formatShortDate(now.toISOString()),
            status: overrides.status || 'pending',
            feedback: overrides.feedback || 'Submitted successfully and waiting for adviser review.',
            reviewedBy: overrides.reviewedBy || 'Awaiting adviser review',
            fileName,
            nextAction: overrides.nextAction || 'Monitor notifications while your adviser reviews this upload.',
            summary: overrides.summary || 'Your new file was recorded and added to the submission list for adviser review.',
            notes
        };
    }

    function captureSubmissionStateFromPage() {
        return Array.from(document.querySelectorAll('#submissionsTableBody tr')).map((row) => ({
            rowId: row.dataset.rowId,
            docType: row.dataset.docType,
            docLabel: row.dataset.docLabel,
            title: row.dataset.title,
            submitted: row.dataset.submitted,
            status: row.dataset.status,
            feedback: row.dataset.feedback,
            reviewedBy: row.dataset.reviewedBy,
            fileName: row.dataset.fileName,
            nextAction: row.dataset.nextAction,
            summary: row.dataset.summary,
            notes: row.dataset.notes
        }));
    }

    function renderSubmissionsFromState() {
        const tableBody = document.getElementById('submissionsTableBody');
        if (!tableBody || !workspaceState.submissions.length) {
            return;
        }

        tableBody.innerHTML = '';
        workspaceState.submissions.forEach((item) => {
            if (typeof window.createSubmissionRow === 'function') {
                tableBody.appendChild(window.createSubmissionRow(item));
            }
        });

        if (typeof window.syncSubmissionSummary === 'function') {
            window.syncSubmissionSummary();
        }

        if (typeof window.applySubmissionFilters === 'function') {
            window.applySubmissionFilters();
        }
    }

    function bindSubmissionsPagePersistence() {
        if (getCurrentPageName() !== 'submissions.html') {
            return;
        }

        if (!workspaceState.submissions.length) {
            updateWorkspaceState('submissions-seeded', (draft) => {
                draft.submissions = captureSubmissionStateFromPage();
            });
        } else {
            renderSubmissionsFromState();
        }

        if (typeof window.submitSubmissionForm === 'function' && !window.submitSubmissionForm.__workspaceWrapped) {
            const originalSubmit = window.submitSubmissionForm;
            window.submitSubmissionForm = function () {
                const beforeSignature = JSON.stringify(captureSubmissionStateFromPage());
                const editRowId = normalizeText(document.getElementById('submissionEditRowId')?.value);
                const result = originalSubmit.apply(this, arguments);
                const afterRows = captureSubmissionStateFromPage();
                const afterSignature = JSON.stringify(afterRows);

                if (beforeSignature !== afterSignature) {
                    updateWorkspaceState('submission-saved', (draft) => {
                        draft.submissions = afterRows;
                    });

                    const leadRow = afterRows[0];
                    if (leadRow) {
                        addNotification({
                            title: editRowId ? `Revision sent: ${leadRow.docLabel}` : `Submission received: ${leadRow.docLabel}`,
                            description: leadRow.title,
                            category: 'submission',
                            categoryLabel: 'Submission',
                            source: 'Submission Workspace',
                            priority: editRowId ? 'high' : 'normal',
                            nextStep: leadRow.nextAction,
                            actionKind: 'submission',
                            actionLabel: 'Open Submissions',
                            iconClass: 'fa-file-arrow-up'
                        });
                    }
                }

                return result;
            };

            window.submitSubmissionForm.__workspaceWrapped = true;
        }
    }

    function getEvidenceStatusMeta(status) {
        const meta = {
            verified: { label: 'Verified', badgeClass: 'status-approved' },
            pending: { label: 'Pending Review', badgeClass: 'status-pending' },
            missing: { label: 'Needs Upload', badgeClass: 'status-warning' }
        };

        return meta[status] || meta.pending;
    }

    function getEvidenceIcon(category) {
        const icons = {
            publication: 'fa-file-lines',
            presentation: 'fa-chalkboard-user',
            award: 'fa-trophy',
            clearance: 'fa-shield-halved',
            permit: 'fa-file-signature',
            report: 'fa-file-circle-exclamation',
            training: 'fa-certificate',
            certificate: 'fa-award',
            photo: 'fa-image',
            manual: 'fa-book-open',
            default: 'fa-folder-open'
        };

        return icons[category] || icons.default;
    }

    function captureEvidenceStateFromPage() {
        return Array.from(document.querySelectorAll('#evidenceRecordList .evidence-record')).map((record) => ({
            id: record.dataset.id,
            category: record.dataset.category,
            categoryLabel: toTitleCase(record.dataset.category),
            title: record.dataset.title,
            description: record.dataset.description,
            status: record.dataset.status,
            dateValue: record.dataset.dateValue,
            dateLabel: record.dataset.dateLabel,
            tags: normalizeText(record.dataset.tags).split(',').map((tag) => normalizeText(tag)).filter(Boolean),
            actionKind: record.dataset.actionKind || 'view'
        }));
    }

    function renderEvidenceFromState() {
        const list = document.getElementById('evidenceRecordList');
        if (!list || !workspaceState.evidence.length) {
            return;
        }

        list.innerHTML = '';
        workspaceState.evidence.forEach((item) => {
            const record = document.createElement('article');
            list.appendChild(record);

            if (typeof window.updateEvidenceRecord === 'function') {
                window.updateEvidenceRecord(record, {
                    id: item.id,
                    category: item.category,
                    title: item.title,
                    description: item.description,
                    status: item.status,
                    dateValue: item.dateValue,
                    dateLabel: item.dateLabel,
                    tags: item.tags,
                    actionKind: item.actionKind
                });
            }
        });

        if (typeof window.syncEvidenceSummary === 'function') {
            window.syncEvidenceSummary();
        }

        if (typeof window.applyEvidenceFilters === 'function') {
            window.applyEvidenceFilters();
        }
    }

    function bindEvidencePagePersistence() {
        if (getCurrentPageName() !== 'evidence.html') {
            return;
        }

        if (!workspaceState.evidence.length) {
            updateWorkspaceState('evidence-seeded', (draft) => {
                draft.evidence = captureEvidenceStateFromPage();
            });
        } else {
            renderEvidenceFromState();
        }

        if (typeof window.saveEvidenceRecord === 'function' && !window.saveEvidenceRecord.__workspaceWrapped) {
            const originalSave = window.saveEvidenceRecord;
            window.saveEvidenceRecord = function () {
                const beforeSignature = JSON.stringify(captureEvidenceStateFromPage());
                const result = originalSave.apply(this, arguments);
                const afterRecords = captureEvidenceStateFromPage();
                const afterSignature = JSON.stringify(afterRecords);

                if (beforeSignature !== afterSignature) {
                    updateWorkspaceState('evidence-saved', (draft) => {
                        draft.evidence = afterRecords;
                    });

                    const newestRecord = sortByDateDescending(afterRecords, 'dateValue')[0];
                    if (newestRecord) {
                        addNotification({
                            title: `Evidence updated: ${newestRecord.title}`,
                            description: newestRecord.description,
                            category: 'evidence',
                            categoryLabel: 'Evidence',
                            source: 'Evidence Workspace',
                            priority: newestRecord.status === 'missing' ? 'high' : 'normal',
                            nextStep: newestRecord.status === 'missing'
                                ? 'Return to the evidence page and attach the missing file.'
                                : 'Monitor the evidence page for review and verification updates.',
                            actionKind: 'evidence',
                            actionLabel: 'Open Evidence',
                            iconClass: getEvidenceIcon(newestRecord.category)
                        });
                    }
                }

                return result;
            };

            window.saveEvidenceRecord.__workspaceWrapped = true;
        }
    }

    function captureScheduleStateFromPage() {
        return Array.from(document.querySelectorAll('#scheduleEventList .schedule-card')).map((card) => ({
            id: card.dataset.id,
            title: card.dataset.title,
            type: card.dataset.type,
            typeLabel: card.dataset.typeLabel,
            dateValue: card.dataset.dateValue,
            dateLabel: card.dataset.dateLabel,
            time: card.dataset.time,
            location: card.dataset.location,
            status: card.dataset.status,
            statusLabel: card.dataset.statusLabel,
            actionKind: card.dataset.actionKind,
            actionLabel: card.dataset.actionLabel,
            description: card.dataset.description,
            note: card.dataset.note,
            historyNote: card.dataset.historyNote
        }));
    }

    function renderScheduleFromState() {
        const list = document.getElementById('scheduleEventList');
        if (!list || !workspaceState.schedule.length) {
            return;
        }

        list.innerHTML = '';
        workspaceState.schedule.forEach((item) => {
            const card = document.createElement('article');
            list.appendChild(card);

            if (typeof window.updateScheduleCard === 'function') {
                window.updateScheduleCard(card, item);
            }
        });

        if (typeof window.syncScheduleSummary === 'function') {
            window.syncScheduleSummary();
        }
        if (typeof window.applyScheduleFilters === 'function') {
            window.applyScheduleFilters();
        }
        if (typeof window.renderWeekSnapshot === 'function') {
            window.renderWeekSnapshot();
        }
        if (typeof window.renderScheduleHistory === 'function') {
            window.renderScheduleHistory();
        }
    }

    function bindSchedulePagePersistence() {
        if (getCurrentPageName() !== 'schedule.html') {
            return;
        }

        if (!workspaceState.schedule.length) {
            updateWorkspaceState('schedule-seeded', (draft) => {
                draft.schedule = captureScheduleStateFromPage();
            });
        } else {
            renderScheduleFromState();
        }

        if (typeof window.saveScheduleEvent === 'function' && !window.saveScheduleEvent.__workspaceWrapped) {
            const originalSave = window.saveScheduleEvent;
            window.saveScheduleEvent = function () {
                const beforeSignature = JSON.stringify(captureScheduleStateFromPage());
                const result = originalSave.apply(this, arguments);
                const afterEvents = captureScheduleStateFromPage();
                const afterSignature = JSON.stringify(afterEvents);

                if (beforeSignature !== afterSignature) {
                    updateWorkspaceState('schedule-saved', (draft) => {
                        draft.schedule = afterEvents;
                    });

                    const nearestEvent = sortByDateAscending(afterEvents.filter((item) => item.status !== 'completed'), 'dateValue')[0];
                    if (nearestEvent) {
                        addNotification({
                            title: `Schedule updated: ${nearestEvent.title}`,
                            description: `${nearestEvent.dateLabel} | ${nearestEvent.time} | ${nearestEvent.location}`,
                            category: 'schedule',
                            categoryLabel: 'Schedule',
                            source: 'Schedule Planner',
                            priority: nearestEvent.type === 'deadline' || nearestEvent.type === 'defense' ? 'high' : 'normal',
                            nextStep: nearestEvent.note || 'Open the schedule page and review the latest event details.',
                            actionKind: nearestEvent.type === 'defense' ? 'defense' : (nearestEvent.type === 'deadline' ? 'deadline' : 'schedule'),
                            actionLabel: 'Open Schedule',
                            iconClass: nearestEvent.type === 'deadline' ? 'fa-calendar-check' : 'fa-calendar-day'
                        });
                    }
                }

                return result;
            };

            window.saveScheduleEvent.__workspaceWrapped = true;
        }
    }

    function getProjectWorkspaceSummary() {
        const submissions = workspaceState.submissions;
        const evidence = workspaceState.evidence;
        const schedule = workspaceState.schedule;
        const notifications = workspaceState.notifications;
        const approvedSubmissions = submissions.filter((item) => item.status === 'approved');
        const pendingSubmissions = submissions.filter((item) => item.status === 'pending');
        const reviseSubmissions = submissions.filter((item) => item.status === 'revise');
        const verifiedEvidence = evidence.filter((item) => item.status === 'verified');
        const pendingEvidence = evidence.filter((item) => item.status === 'pending');
        const missingEvidence = evidence.filter((item) => item.status === 'missing');
        const nextEvent = sortByDateAscending(schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0] || null;
        const recentActivity = sortByDateDescending(
            notifications.filter((item) => ['feedback', 'project', 'submission', 'evidence', 'schedule', 'deadline', 'defense'].includes(item.category)),
            'dateValue'
        ).slice(0, 4);

        return {
            submissions,
            evidence,
            schedule,
            notifications,
            approvedSubmissions,
            pendingSubmissions,
            reviseSubmissions,
            verifiedEvidence,
            pendingEvidence,
            missingEvidence,
            nextEvent,
            recentActivity
        };
    }

    function getProjectPriorityState(summary) {
        if (summary.reviseSubmissions.length) {
            const item = summary.reviseSubmissions[0];
            return {
                title: `Revise ${item.docLabel} and prepare the next upload`,
                summary: item.feedback || item.nextAction,
                meta: `${item.submitted} | ${item.reviewedBy}`,
                badgeLabel: 'Needs action',
                badgeClass: 'status-warning'
            };
        }

        if (summary.missingEvidence.length) {
            const item = summary.missingEvidence[0];
            return {
                title: `Upload the missing file for ${item.title}`,
                summary: item.description,
                meta: `${item.dateLabel} | Evidence record incomplete`,
                badgeLabel: 'Missing file',
                badgeClass: 'status-warning'
            };
        }

        if (summary.nextEvent) {
            return {
                title: `Prepare for ${summary.nextEvent.title}`,
                summary: summary.nextEvent.description,
                meta: `${summary.nextEvent.dateLabel} | ${summary.nextEvent.time}`,
                badgeLabel: summary.nextEvent.statusLabel || 'Scheduled',
                badgeClass: summary.nextEvent.type === 'deadline' ? 'status-warning' : 'status-pending'
            };
        }

        return {
            title: 'Project workspace is aligned and ready',
            summary: workspaceState.project.stage_note,
            meta: workspaceState.activity.last_updated_label,
            badgeLabel: 'On track',
            badgeClass: 'status-approved'
        };
    }

    function getProjectActionItems(summary) {
        const actions = [];

        if (summary.reviseSubmissions.length) {
            const revise = summary.reviseSubmissions[0];
            actions.push({
                title: `Revise ${revise.docLabel}`,
                copy: revise.nextAction || revise.feedback,
                badgeLabel: 'Urgent',
                badgeClass: 'status-warning',
                actionText: 'Update Project',
                actionMode: 'edit'
            });
        }

        if (summary.missingEvidence.length || summary.pendingEvidence.length) {
            const evidenceItem = summary.missingEvidence[0] || summary.pendingEvidence[0];
            actions.push({
                title: summary.missingEvidence.length ? `Upload ${evidenceItem.categoryLabel || 'evidence'} file` : `Track ${evidenceItem.title}`,
                copy: evidenceItem.description,
                badgeLabel: summary.missingEvidence.length ? 'Upload now' : 'In review',
                badgeClass: summary.missingEvidence.length ? 'status-warning' : 'status-pending',
                actionText: 'Upload Evidence',
                actionMode: 'evidence'
            });
        }

        if (summary.nextEvent) {
            actions.push({
                title: `Prepare for ${summary.nextEvent.title}`,
                copy: `${summary.nextEvent.dateLabel} | ${summary.nextEvent.time} | ${summary.nextEvent.location}`,
                badgeLabel: summary.nextEvent.type === 'deadline' ? 'Deadline' : 'Scheduled',
                badgeClass: summary.nextEvent.type === 'deadline' ? 'status-warning' : 'status-approved',
                actionText: 'Open Planner',
                actionMode: 'schedule'
            });
        }

        while (actions.length < 3) {
            actions.push({
                title: 'Library record access',
                copy: getProjectMockConfig().recordAccessNote,
                badgeLabel: 'After approval',
                badgeClass: 'status-pending',
                actionText: getProjectMockConfig().recordAccessLabel,
                actionMode: 'record'
            });
        }

        return actions.slice(0, 3);
    }

    function getProjectMockConfig() {
        const fallback = {
            mode: 'mock',
            sourceLabel: 'Mock Data Preview',
            sourceCopy: 'This page currently uses realistic sample records so the layout and flows can be finalized before live integration.',
            sourceStatus: 'Ready for API mapping',
            sourceTone: 'status-pending',
            recordAccessLabel: 'View access details',
            recordAccessNote: 'The official library record becomes available after final approval and repository endorsement.',
            overviewNote: 'This preview is driven by mock project records with the same structure we can connect to the final database later.',
            adoptionHeadline: 'Partner review ongoing',
            adoptionSupportCopy: 'A sample adoption workflow is shown here so readiness, turnover, and repository handoff can be validated before real records are connected.',
            adoptionBadge: 'Waiting feedback',
            teamMembers: [
                {
                    initials: 'MS',
                    name: 'Maria Santos',
                    subtitle: 'Lead researcher and analytics owner',
                    studentId: '2026-0014',
                    role: 'Project Leader',
                    responsibility: 'Research design, analytics, and adviser coordination',
                    statusLabel: 'Active',
                    statusClass: 'status-approved'
                },
                {
                    initials: 'JR',
                    name: 'John Reyes',
                    subtitle: 'Full-stack implementation and QA',
                    studentId: '2026-0015',
                    role: 'Developer',
                    responsibility: 'Application development, integration, and testing',
                    statusLabel: 'Active',
                    statusClass: 'status-approved'
                },
                {
                    initials: 'AC',
                    name: 'Anna Cruz',
                    subtitle: 'Documentation and deployment files',
                    studentId: '2026-0016',
                    role: 'Documentation Lead',
                    responsibility: 'Manuscript packaging, deployment checklist, and defense files',
                    statusLabel: 'Active',
                    statusClass: 'status-approved'
                }
            ]
        };
        const external = window.studentProjectMockData && typeof window.studentProjectMockData === 'object'
            ? window.studentProjectMockData
            : {};

        return {
            ...fallback,
            ...external,
            teamMembers: Array.isArray(external.teamMembers) && external.teamMembers.length
                ? external.teamMembers
                : fallback.teamMembers
        };
    }

    function getProjectViewModel(summary) {
        const project = workspaceState.project;
        const mockConfig = getProjectMockConfig();

        return {
            sourceLabel: mockConfig.sourceLabel,
            sourceCopy: mockConfig.sourceCopy,
            sourceStatus: mockConfig.sourceStatus,
            sourceTone: mockConfig.sourceTone || 'status-pending',
            recordAccessLabel: mockConfig.recordAccessLabel,
            recordAccessNote: mockConfig.recordAccessNote,
            overviewNote: mockConfig.overviewNote,
            adoptionHeadline: mockConfig.adoptionHeadline || project.potential_adopter,
            adoptionSupportCopy: mockConfig.adoptionSupportCopy,
            adoptionBadge: mockConfig.adoptionBadge || (project.repository_status === 'Created and ready' ? 'Record ready' : 'Needs follow-up'),
            heroChips: [
                {
                    icon: 'fa-graduation-cap',
                    label: project.project_track || 'Capstone Project'
                },
                {
                    icon: 'fa-laptop-code',
                    label: project.project_type || 'Project Type'
                },
                {
                    icon: 'fa-rocket',
                    label: project.deployment_status || 'Prototype Ready'
                }
            ],
            teamMembers: mockConfig.teamMembers.map((member) => ({
                initials: normalizeText(member.initials) || getInitials(member.name),
                name: normalizeText(member.name) || 'Team Member',
                subtitle: normalizeText(member.subtitle) || 'Project contributor',
                studentId: normalizeText(member.studentId) || 'TBD',
                role: normalizeText(member.role) || 'Contributor',
                responsibility: normalizeText(member.responsibility) || 'Project support',
                statusLabel: normalizeText(member.statusLabel) || 'Active',
                statusClass: normalizeText(member.statusClass) || 'status-approved'
            }))
        };
    }

    function renderProjectTeamSection(viewModel) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const body = document.querySelector('[data-project-team-body]');
        const teamBadge = findProjectSectionByHeading('Project Team')?.querySelector('.section-actions .ui-badge');
        if (!body || !viewModel.teamMembers.length) {
            return;
        }

        body.innerHTML = viewModel.teamMembers.map((member) => `
            <tr>
                <td>
                    <div class="person-cell">
                        <span class="person-avatar">${escapeHtml(member.initials)}</span>
                        <div class="person-meta">
                            <strong>${escapeHtml(member.name)}</strong>
                            <span>${escapeHtml(member.subtitle)}</span>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(member.studentId)}</td>
                <td>${escapeHtml(member.role)}</td>
                <td>${escapeHtml(member.responsibility)}</td>
                <td><span class="status-badge ${escapeHtml(member.statusClass)}">${escapeHtml(member.statusLabel)}</span></td>
            </tr>
        `).join('');

        if (teamBadge) {
            teamBadge.textContent = `${viewModel.teamMembers.length} active members`;
        }
    }

    function findProjectSectionByHeading(headingText) {
        return Array.from(document.querySelectorAll('.project-section-head h3'))
            .find((node) => normalizeText(node.textContent).toLowerCase() === normalizeText(headingText).toLowerCase())
            ?.closest('section') || null;
    }

    function getProjectSectionRegistry() {
        return {
            roadmap: document.querySelector('.project-stepper-panel'),
            focus: document.querySelector('.project-focus-grid'),
            files: findProjectSectionByHeading('Uploaded Files'),
            overview: findProjectSectionByHeading('Project Overview'),
            team: findProjectSectionByHeading('Project Team')
        };
    }

    function ensureProjectSectionAnchors() {
        const registry = getProjectSectionRegistry();
        const idMap = {
            roadmap: 'project-roadmap',
            focus: 'project-next-actions',
            files: 'project-files',
            overview: 'project-overview',
            team: 'project-team'
        };

        Object.entries(registry).forEach(([key, section]) => {
            if (!section) {
                return;
            }

            section.id = idMap[key];
            section.dataset.projectAnchor = 'true';
            section.classList.add('is-project-section');
        });

        return registry;
    }

    function upsertProjectInlineMeta(container, className, html) {
        if (!container) {
            return null;
        }

        let element = Array.from(container.children).find((child) => child.classList?.contains(className)) || null;
        if (!element) {
            element = document.createElement('div');
            element.className = className;
            container.appendChild(element);
        }

        element.innerHTML = html;
        return element;
    }

    function openProjectModal(modalId) {
        if (typeof window.showModal === 'function') {
            window.showModal(modalId);
            return;
        }

        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
        }
    }

    function handleProjectWorkspaceShortcut(mode) {
        switch (mode) {
        case 'evidence':
            openProjectModal('evidenceModal');
            break;
        case 'schedule':
            window.location.href = 'schedule.html';
            break;
        case 'record':
            showWorkspaceToast(getProjectMockConfig().recordAccessNote, 'info');
            break;
        case 'edit':
        default:
            openProjectModal('editProjectModal');
            break;
        }
    }

    function renderProjectInsightPanel(summary) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const commandBar = document.querySelector('.project-command-bar');
        if (!commandBar) {
            return;
        }

        let panel = document.querySelector('.student-project-insight-grid');
        if (!panel) {
            panel = document.createElement('section');
            panel.className = 'student-project-insight-grid';
            commandBar.insertAdjacentElement('afterend', panel);
        }

        const verifiedRate = summary.evidence.length
            ? Math.round((summary.verifiedEvidence.length / summary.evidence.length) * 100)
            : 0;
        const nextEventLabel = summary.nextEvent
            ? `${summary.nextEvent.dateLabel} | ${summary.nextEvent.time}`
            : workspaceState.project.next_deadline_note;

        panel.innerHTML = `
            <article class="student-project-insight-card is-primary">
                <span class="student-project-insight-label">Project Health</span>
                <strong class="student-project-insight-value">${workspaceState.project.progress}%</strong>
                <p>${escapeHtml(workspaceState.project.stage_note)}</p>
                <div class="student-project-insight-meta">
                    <span class="student-project-insight-chip"><i class="fas fa-layer-group" aria-hidden="true"></i> ${escapeHtml(workspaceState.project.stage)}</span>
                    <span class="student-project-insight-chip"><i class="fas fa-list-check" aria-hidden="true"></i> ${getOutstandingTaskCount(workspaceState)} active tasks</span>
                </div>
            </article>
            <article class="student-project-insight-card">
                <span class="student-project-insight-label">Submission Flow</span>
                <strong class="student-project-insight-value">${summary.submissions.length}</strong>
                <p>${summary.approvedSubmissions.length} approved, ${summary.pendingSubmissions.length} waiting, ${summary.reviseSubmissions.length} need revision.</p>
                <div class="student-project-insight-meta">
                    <span class="student-project-insight-chip"><i class="fas fa-circle-check" aria-hidden="true"></i> ${summary.approvedSubmissions.length} cleared</span>
                    <span class="student-project-insight-chip"><i class="fas fa-rotate-right" aria-hidden="true"></i> ${summary.reviseSubmissions.length} revise</span>
                </div>
            </article>
            <article class="student-project-insight-card">
                <span class="student-project-insight-label">Evidence Readiness</span>
                <strong class="student-project-insight-value">${verifiedRate}%</strong>
                <p>${summary.verifiedEvidence.length} verified records and ${summary.missingEvidence.length} files still incomplete.</p>
                <div class="student-project-insight-meta">
                    <span class="student-project-insight-chip"><i class="fas fa-shield-check" aria-hidden="true"></i> ${summary.verifiedEvidence.length} verified</span>
                    <span class="student-project-insight-chip"><i class="fas fa-file-circle-plus" aria-hidden="true"></i> ${summary.missingEvidence.length} missing</span>
                </div>
            </article>
            <article class="student-project-insight-card">
                <span class="student-project-insight-label">Next Review Window</span>
                <strong class="student-project-insight-value">${escapeHtml(summary.nextEvent ? summary.nextEvent.title : workspaceState.project.next_deadline_label)}</strong>
                <p>${escapeHtml(nextEventLabel)}</p>
                <div class="student-project-insight-meta">
                    <span class="student-project-insight-chip"><i class="fas fa-calendar-check" aria-hidden="true"></i> ${escapeHtml(workspaceState.project.next_deadline_label)}</span>
                    <span class="student-project-insight-chip"><i class="fas fa-bell" aria-hidden="true"></i> ${workspaceState.notifications.filter((item) => item.status === 'unread').length} unread updates</span>
                </div>
            </article>
            <article class="student-project-activity-panel">
                <div class="student-project-activity-head">
                    <div>
                        <span class="student-project-insight-label">Recent Workspace Activity</span>
                        <h3>What changed around your project</h3>
                    </div>
                    <span class="student-project-activity-sync">${escapeHtml(workspaceState.activity.last_updated_label)}</span>
                </div>
                <div class="student-project-activity-list">
                    ${summary.recentActivity.length ? summary.recentActivity.map((item) => `
                        <article class="student-project-activity-item">
                            <span class="student-project-activity-icon"><i class="fas ${escapeHtml(item.iconClass)}" aria-hidden="true"></i></span>
                            <div class="student-project-activity-copy">
                                <strong>${escapeHtml(item.title)}</strong>
                                <p>${escapeHtml(item.description)}</p>
                            </div>
                            <span class="student-project-activity-time">${escapeHtml(item.timeLabel)}</span>
                        </article>
                    `).join('') : `
                        <article class="student-project-activity-item is-empty">
                            <span class="student-project-activity-icon"><i class="fas fa-inbox" aria-hidden="true"></i></span>
                            <div class="student-project-activity-copy">
                                <strong>No recent activity yet</strong>
                                <p>New uploads, schedule changes, and project updates will appear here automatically.</p>
                            </div>
                        </article>
                    `}
                </div>
            </article>
        `;
    }

    function renderProjectWorkspaceNavigator(summary, priorityState, actionItems) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const commandBar = document.querySelector('.project-command-bar');
        if (!commandBar) {
            return;
        }

        const registry = ensureProjectSectionAnchors();
        const insightGrid = document.querySelector('.student-project-insight-grid');
        const anchor = insightGrid || commandBar;
        const teamCount = registry.team ? registry.team.querySelectorAll('tbody tr').length : 0;
        const verifiedRate = summary.evidence.length
            ? Math.round((summary.verifiedEvidence.length / summary.evidence.length) * 100)
            : 0;
        const outstandingTasks = getOutstandingTaskCount(workspaceState);
        const unreadUpdates = workspaceState.notifications.filter((item) => item.status === 'unread').length;
        const primaryAction = actionItems[0] || {
            actionText: 'Update Project',
            actionMode: 'edit'
        };
        const secondaryAction = actionItems[1] && actionItems[1].actionMode !== primaryAction.actionMode
            ? actionItems[1]
            : {
                actionText: 'Open Planner',
                actionMode: 'schedule'
            };
        const navItems = [
            {
                id: 'project-roadmap',
                label: 'Roadmap',
                value: `${workspaceState.project.progress}% complete`,
                meta: workspaceState.project.stage
            },
            {
                id: 'project-next-actions',
                label: 'Action Queue',
                value: `${outstandingTasks} open tasks`,
                meta: priorityState.badgeLabel
            },
            {
                id: 'project-files',
                label: 'Files',
                value: `${summary.evidence.length} records`,
                meta: `${summary.pendingEvidence.length} waiting review`
            },
            {
                id: 'project-overview',
                label: 'Overview',
                value: workspaceState.project.project_code,
                meta: workspaceState.project.project_type
            },
            {
                id: 'project-team',
                label: 'Team',
                value: `${teamCount} members`,
                meta: workspaceState.profile.adviser || workspaceState.project.adviser
            }
        ].filter((item) => document.getElementById(item.id));

        let navigator = document.querySelector('.project-workspace-navigator');
        if (!navigator) {
            navigator = document.createElement('section');
            navigator.className = 'project-workspace-navigator';
        }

        navigator.innerHTML = `
            <div class="project-focus-banner">
                <div class="project-focus-copy">
                    <span class="project-focus-kicker">Guided Workspace</span>
                    <h3>${escapeHtml(priorityState.title)}</h3>
                    <p>${escapeHtml(priorityState.summary)}</p>
                    <div class="project-focus-inline">
                        <span><i class="fas fa-circle-info" aria-hidden="true"></i> ${escapeHtml(priorityState.meta)}</span>
                        <span><i class="fas fa-arrows-rotate" aria-hidden="true"></i> ${escapeHtml(workspaceState.activity.last_updated_label)}</span>
                    </div>
                </div>
                <div class="project-focus-pulse-grid">
                    <article class="project-focus-pulse-card is-accent">
                        <span>Open tasks</span>
                        <strong>${outstandingTasks}</strong>
                        <small>Focus on the tasks that unlock adviser review and evidence approval.</small>
                    </article>
                    <article class="project-focus-pulse-card">
                        <span>Next checkpoint</span>
                        <strong>${escapeHtml(summary.nextEvent ? summary.nextEvent.title : workspaceState.project.next_deadline_label)}</strong>
                        <small>${escapeHtml(summary.nextEvent ? `${summary.nextEvent.dateLabel} | ${summary.nextEvent.time}` : workspaceState.project.next_deadline_note)}</small>
                    </article>
                    <article class="project-focus-pulse-card">
                        <span>Evidence readiness</span>
                        <strong>${verifiedRate}%</strong>
                        <small>${summary.verifiedEvidence.length} verified and ${summary.pendingEvidence.length} waiting review.</small>
                    </article>
                    <article class="project-focus-pulse-card">
                        <span>Unread updates</span>
                        <strong>${unreadUpdates}</strong>
                        <small>Notifications stay synced with your project, schedule, and evidence pages.</small>
                    </article>
                </div>
                <div class="project-focus-actions">
                    <button class="btn btn-primary" type="button" data-project-shortcut="${escapeHtml(primaryAction.actionMode)}">${escapeHtml(primaryAction.actionText)}</button>
                    <button class="btn btn-outline" type="button" data-project-shortcut="${escapeHtml(secondaryAction.actionMode)}">${escapeHtml(secondaryAction.actionText)}</button>
                </div>
            </div>
            <div class="project-section-nav" aria-label="Project sections">
                ${navItems.map((item) => `
                    <button class="project-nav-link" type="button" data-project-target="${escapeHtml(item.id)}">
                        <span class="project-nav-link-label">${escapeHtml(item.label)}</span>
                        <strong>${escapeHtml(item.value)}</strong>
                        <small>${escapeHtml(item.meta)}</small>
                    </button>
                `).join('')}
            </div>
        `;

        if (anchor.nextElementSibling !== navigator) {
            anchor.insertAdjacentElement('afterend', navigator);
        }
    }

    function getProjectRoadmapItems(summary) {
        const stageIndexMap = {
            'Proposal Review': 0,
            'Chapters 1-3': 1,
            'System Development': 2,
            'Pilot Testing': 3,
            'Final Defense': 4
        };
        const currentIndex = stageIndexMap[workspaceState.project.stage] ?? 2;
        const outstandingTasks = getOutstandingTaskCount(workspaceState);
        const chapterUploads = summary.submissions.filter((item) => /chapter/i.test(item.docLabel || item.docType || '')).length;
        const chapterApproved = summary.approvedSubmissions.filter((item) => /chapter/i.test(item.docLabel || item.docType || '')).length;
        const hasPilotBlocker = summary.missingEvidence.length > 0;
        const nextMilestone = summary.nextEvent;
        const roadmapItems = [
            {
                title: 'Proposal Review',
                state: currentIndex > 0 ? 'complete' : (currentIndex === 0 ? 'current' : 'upcoming'),
                statusLabel: currentIndex > 0 ? 'Completed' : 'In review',
                summary: workspaceState.project.status_label === 'Approved'
                    ? 'Approved proposal and scoped study direction.'
                    : `${workspaceState.project.status_label} project status`,
                meta: workspaceState.project.project_code,
                note: 'The approved proposal locks your project direction so later revisions stay aligned.'
            },
            {
                title: 'Chapters 1-3',
                state: currentIndex > 1 ? 'complete' : (currentIndex === 1 ? 'current' : 'upcoming'),
                statusLabel: currentIndex > 1 ? 'Completed' : (summary.reviseSubmissions.length ? 'Needs revision' : 'Queued'),
                summary: chapterApproved
                    ? `${chapterApproved} approved chapter upload${chapterApproved > 1 ? 's' : ''} recorded.`
                    : 'Waiting for approved manuscript sections.',
                meta: `${chapterUploads || 0} chapter files tracked`,
                note: summary.reviseSubmissions.length
                    ? `${summary.reviseSubmissions.length} submission item${summary.reviseSubmissions.length > 1 ? 's still need' : ' still needs'} revision before the manuscript set is fully aligned.`
                    : 'Your manuscript base is in place, so the project can move smoothly into development.'
            },
            {
                title: 'System Development',
                state: currentIndex > 2 ? 'complete' : (currentIndex === 2 ? 'current' : 'upcoming'),
                statusLabel: currentIndex === 2 ? 'Active now' : (currentIndex > 2 ? 'Completed' : 'Upcoming'),
                summary: `${workspaceState.project.progress}% complete across development, documentation, and review tasks.`,
                meta: `${outstandingTasks} open workspace tasks`,
                note: `Primary focus: ${workspaceState.project.next_action}. ${workspaceState.project.stage_note}`
            },
            {
                title: 'Pilot Testing',
                state: currentIndex > 3 ? 'complete' : (currentIndex === 3 ? 'current' : (hasPilotBlocker ? 'blocked' : 'upcoming')),
                statusLabel: currentIndex > 3 ? 'Completed' : (currentIndex === 3 ? 'In progress' : (hasPilotBlocker ? 'Blocked' : 'Preparing')),
                summary: hasPilotBlocker
                    ? `Waiting for ${summary.missingEvidence.length} missing evidence file${summary.missingEvidence.length > 1 ? 's' : ''}.`
                    : (nextMilestone ? `${nextMilestone.title} is the next readiness checkpoint.` : 'Pilot validation is the next major transition.'),
                meta: `${summary.verifiedEvidence.length} verified | ${summary.pendingEvidence.length} pending review`,
                note: hasPilotBlocker
                    ? 'Upload the remaining supporting files so pilot testing can move from planning into approval.'
                    : workspaceState.project.pilot_status
            },
            {
                title: 'Final Defense',
                state: currentIndex === 4 ? 'current' : 'upcoming',
                statusLabel: currentIndex === 4 ? 'Current focus' : 'Ahead',
                summary: `Target review window: ${workspaceState.project.next_deadline_label}.`,
                meta: workspaceState.project.expected_outputs,
                note: 'Keep the manuscript, manual, source code, and slides aligned so the final defense packet is ready on time.'
            }
        ];

        return {
            currentIndex,
            items: roadmapItems
        };
    }

    function renderProjectRoadmapOverview(summary, roadmap) {
        const panel = document.querySelector('.project-stepper-panel');
        const head = panel?.querySelector('.project-stepper-head');
        if (!panel || !head) {
            return;
        }

        let overview = panel.querySelector('.project-roadmap-overview');
        if (!overview) {
            overview = document.createElement('div');
            overview.className = 'project-roadmap-overview';
            head.insertAdjacentElement('afterend', overview);
        }

        const completedCount = roadmap.items.filter((item) => item.state === 'complete').length;
        const nextFocus = roadmap.items.find((item) => ['current', 'blocked', 'upcoming'].includes(item.state)) || roadmap.items[roadmap.items.length - 1];
        const readinessLabel = summary.missingEvidence.length
            ? `${summary.missingEvidence.length} file${summary.missingEvidence.length > 1 ? 's' : ''} missing`
            : (summary.reviseSubmissions.length ? `${summary.reviseSubmissions.length} revision item${summary.reviseSubmissions.length > 1 ? 's' : ''} pending` : 'Ready for next checkpoint');
        const completionPercent = Math.round((completedCount / roadmap.items.length) * 100);

        overview.innerHTML = `
            <article class="project-roadmap-summary-card is-primary">
                <span>Current phase</span>
                <strong>${escapeHtml(workspaceState.project.stage)}</strong>
                <p>${escapeHtml(workspaceState.project.stage_note)}</p>
            </article>
            <article class="project-roadmap-summary-card">
                <span>Next milestone</span>
                <strong>${escapeHtml(summary.nextEvent ? summary.nextEvent.title : workspaceState.project.next_milestone)}</strong>
                <p>${escapeHtml(summary.nextEvent ? `${summary.nextEvent.dateLabel} | ${summary.nextEvent.time}` : workspaceState.project.next_deadline_note)}</p>
            </article>
            <article class="project-roadmap-summary-card">
                <span>Readiness</span>
                <strong>${escapeHtml(readinessLabel)}</strong>
                <p>${escapeHtml(nextFocus.note)}</p>
            </article>
            <article class="project-roadmap-summary-card is-progress">
                <span>Roadmap completion</span>
                <strong>${completionPercent}%</strong>
                <div class="project-roadmap-progress">
                    <span class="project-roadmap-progress-fill" style="width: ${completionPercent}%;"></span>
                </div>
                <p>${completedCount} of ${roadmap.items.length} phases cleared.</p>
            </article>
        `;
    }

    function syncProjectRoadmap(summary) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const steps = Array.from(document.querySelectorAll('.project-step'));
        if (!steps.length) {
            return;
        }

        const roadmap = getProjectRoadmapItems(summary);

        steps.forEach((step, index) => {
            const config = roadmap.items[index];
            if (!config) {
                return;
            }

            const markerContent = config.state === 'complete'
                ? '<i class="fas fa-check" aria-hidden="true"></i>'
                : (config.state === 'current'
                    ? '<i class="fas fa-bolt" aria-hidden="true"></i>'
                    : (config.state === 'blocked'
                        ? '<i class="fas fa-lock" aria-hidden="true"></i>'
                        : `${index + 1}`));

            step.className = `project-step is-${config.state}`;
            step.setAttribute('data-roadmap-state', config.state);
            step.innerHTML = `
                <span class="project-step-marker" aria-hidden="true">${markerContent}</span>
                <div class="project-step-copy">
                    <div class="project-step-head">
                        <strong>${escapeHtml(config.title)}</strong>
                        <span class="project-step-status">${escapeHtml(config.statusLabel)}</span>
                    </div>
                    <span class="project-step-summary">${escapeHtml(config.summary)}</span>
                </div>
            `;
        });
    }

    function renderProjectEvidenceSection() {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const filesSection = findProjectSectionByHeading('Uploaded Files');
        const summaryCards = filesSection?.querySelectorAll('.evidence-summary-grid .evidence-summary-card strong');
        const tableBody = filesSection?.querySelector('[data-project-files-body]');
        if (!summaryCards.length || !tableBody) {
            return;
        }

        const records = sortByDateDescending(workspaceState.evidence, 'dateValue');
        if (!records.length) {
            return;
        }

        const verifiedCount = records.filter((item) => item.status === 'verified').length;
        const pendingCount = records.filter((item) => item.status === 'pending').length;

        summaryCards[0].textContent = `${records.length} uploaded`;
        summaryCards[1].textContent = `${verifiedCount} verified`;
        summaryCards[2].textContent = `${pendingCount} under review`;

        tableBody.innerHTML = records.slice(0, 4).map((item) => {
            const statusMeta = getEvidenceStatusMeta(item.status);
            const usageLabel = {
                publication: 'Publication proof',
                presentation: 'Presentation evidence',
                award: 'Recognition record',
                clearance: 'Clearance packet',
                permit: 'Implementation permit',
                report: 'Review requirement',
                training: 'Training evidence'
            }[item.category] || 'Supporting file';

            return `
                <tr>
                    <td>
                        <div class="file-cell">
                            <span class="file-icon"><i class="fas ${getEvidenceIcon(item.category)}" aria-hidden="true"></i></span>
                            <div class="file-meta">
                                <strong>${escapeHtml(item.title)}</strong>
                                <span>${escapeHtml(item.description)}</span>
                            </div>
                        </div>
                    </td>
                    <td>${escapeHtml(item.dateValue || item.dateLabel)}</td>
                    <td>${escapeHtml(usageLabel)}</td>
                    <td><span class="status-badge ${statusMeta.badgeClass}">${escapeHtml(statusMeta.label)}</span></td>
                </tr>
            `;
        }).join('');
    }

    function syncProjectWorkspaceDecor(summary, priorityState, actionItems, viewModel) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const project = workspaceState.project;
        const profile = workspaceState.profile;
        const registry = ensureProjectSectionAnchors();
        const outstandingTasks = getOutstandingTaskCount(workspaceState);
        const openScheduleItems = workspaceState.schedule.filter((item) => item.status !== 'completed').length;
        const teamCount = registry.team ? registry.team.querySelectorAll('tbody tr').length : 0;
        const commandTitle = document.querySelector('.project-command-title');
        const commandCopy = document.querySelector('.project-command-subtitle');
        const commandCodeChip = document.querySelector('[data-command-chip="code"]');
        const commandAdviserChip = document.querySelector('[data-command-chip="adviser"]');
        const commandStageChip = document.querySelector('[data-command-chip="stage"]');
        const commandCheckpointChip = document.querySelector('[data-command-chip="checkpoint"]');
        const commandProgressChip = document.querySelector('[data-command-chip="progress"]');
        const sourceLabel = document.querySelector('[data-project-source-label]');
        const sourceCopy = document.querySelector('[data-project-source-copy]');
        const sourceStatus = document.querySelector('[data-project-source-status]');
        const roadmapCopy = document.querySelector('.project-stepper-copy p');
        const overviewFriendlyCopy = document.querySelector('[data-project-overview-note]');

        if (commandTitle) {
            commandTitle.textContent = project.title;
        }

        if (commandCopy) {
            commandCopy.textContent = `A focused workspace for tracking progress, deliverables, and adviser guidance. ${workspaceState.activity.last_updated_label}.`;
        }

        if (commandCodeChip) {
            commandCodeChip.innerHTML = `<i class="fas fa-hashtag" aria-hidden="true"></i> Project code: ${escapeHtml(project.project_code)}`;
        }

        if (commandAdviserChip) {
            commandAdviserChip.innerHTML = `<i class="fas fa-user-tie" aria-hidden="true"></i> Adviser: ${escapeHtml(profile.adviser || project.adviser)}`;
        }

        if (commandStageChip) {
            commandStageChip.innerHTML = `<i class="fas fa-diagram-project" aria-hidden="true"></i> Current phase: ${escapeHtml(project.stage)}`;
        }

        if (commandCheckpointChip) {
            commandCheckpointChip.innerHTML = `<i class="fas fa-calendar-check" aria-hidden="true"></i> Next checkpoint: ${escapeHtml(summary.nextEvent ? summary.nextEvent.dateLabel : project.next_deadline_label)}`;
        }

        if (commandProgressChip) {
            commandProgressChip.innerHTML = `<i class="fas fa-chart-line" aria-hidden="true"></i> Progress: ${project.progress}% complete`;
        }

        if (sourceLabel) {
            sourceLabel.className = `ui-badge ${viewModel.sourceTone}`;
            sourceLabel.textContent = viewModel.sourceLabel;
        }

        if (sourceCopy) {
            sourceCopy.textContent = viewModel.sourceCopy;
        }

        if (sourceStatus) {
            sourceStatus.textContent = viewModel.sourceStatus;
        }

        if (roadmapCopy) {
            roadmapCopy.textContent = `You are currently in ${project.stage}. ${priorityState.summary}`;
        }

        if (overviewFriendlyCopy) {
            overviewFriendlyCopy.textContent = viewModel.overviewNote;
        }

        const primaryCard = document.querySelector('.overview-highlight-card.is-primary');
        if (primaryCard) {
            const label = primaryCard.querySelector('.overview-highlight-copy span');
            const value = primaryCard.querySelector('.overview-highlight-copy strong');
            const copy = primaryCard.querySelector('.overview-highlight-copy small');
            const badge = primaryCard.querySelector('.overview-highlight-badge');
            const metaPills = primaryCard.querySelectorAll('.overview-mini-pill');
            const kpis = primaryCard.querySelectorAll('.overview-highlight-kpi strong');

            if (label) label.textContent = 'Current stage';
            if (value) value.textContent = project.stage;
            if (copy) copy.textContent = project.stage_note;
            if (badge) badge.textContent = project.status_label || priorityState.badgeLabel;
            if (metaPills[0]) metaPills[0].innerHTML = `<i class="fas fa-list-check" aria-hidden="true"></i> ${outstandingTasks} important tasks left`;
            if (metaPills[1]) metaPills[1].innerHTML = `<i class="fas fa-circle-check" aria-hidden="true"></i> ${summary.approvedSubmissions.length} uploads cleared`;
            if (kpis[0]) kpis[0].textContent = project.next_milestone;
            if (kpis[1]) kpis[1].textContent = actionItems[0]?.title || project.next_action;
        }

        const deadlineCard = document.querySelector('.overview-highlight-card.is-deadline');
        if (deadlineCard) {
            const label = deadlineCard.querySelector('.overview-highlight-copy span');
            const value = deadlineCard.querySelector('.overview-highlight-copy strong');
            const copy = deadlineCard.querySelector('.overview-highlight-copy small');
            const badge = deadlineCard.querySelector('.overview-highlight-badge');
            const metaPills = deadlineCard.querySelectorAll('.overview-mini-pill');
            const note = deadlineCard.querySelector('.overview-highlight-note span');

            if (label) label.textContent = summary.nextEvent ? 'Nearest checkpoint' : 'Big deadline';
            if (value) value.textContent = summary.nextEvent ? summary.nextEvent.dateLabel : project.next_deadline_label;
            if (copy) {
                copy.textContent = summary.nextEvent
                    ? `${summary.nextEvent.title} | ${summary.nextEvent.time}${summary.nextEvent.location ? ` | ${summary.nextEvent.location}` : ''}`
                    : project.next_deadline_note;
            }
            if (badge) {
                badge.textContent = summary.nextEvent
                    ? (summary.nextEvent.type === 'deadline' ? 'Due next' : 'Scheduled')
                    : 'Coming up';
            }
            if (metaPills[0]) metaPills[0].innerHTML = `<i class="fas fa-calendar-check" aria-hidden="true"></i> ${escapeHtml(summary.nextEvent ? summary.nextEvent.title : 'Final defense window')}`;
            if (metaPills[1]) metaPills[1].innerHTML = `<i class="fas fa-hourglass-half" aria-hidden="true"></i> ${openScheduleItems} calendar items open`;
            if (note) {
                note.textContent = summary.nextEvent
                    ? `Prepare the files and presentation materials connected to ${summary.nextEvent.title}.`
                    : project.next_deadline_note;
            }
        }

        const adoptionCard = document.querySelector('.overview-highlight-card.is-adoption');
        if (adoptionCard) {
            const label = adoptionCard.querySelector('.overview-highlight-copy span');
            const value = adoptionCard.querySelector('.overview-highlight-copy strong');
            const copy = adoptionCard.querySelector('.overview-highlight-copy small');
            const badge = adoptionCard.querySelector('.overview-highlight-badge');
            const metaPills = adoptionCard.querySelectorAll('.overview-mini-pill');
            const note = adoptionCard.querySelector('.overview-highlight-note span');

            if (label) label.textContent = 'Adoption readiness';
            if (value) value.textContent = viewModel.adoptionHeadline;
            if (copy) copy.textContent = `Possible adopter: ${project.potential_adopter}. ${viewModel.adoptionSupportCopy}`;
            if (badge) badge.textContent = viewModel.adoptionBadge;
            if (metaPills[0]) metaPills[0].innerHTML = `<i class="fas fa-clipboard-check" aria-hidden="true"></i> ${escapeHtml(project.pilot_status)}`;
            if (metaPills[1]) metaPills[1].innerHTML = `<i class="fas fa-database" aria-hidden="true"></i> ${escapeHtml(project.repository_status)}`;
            if (note) note.textContent = `Primary implementation site: ${project.implementation_site}.`;
        }

        const filesHead = registry.files?.querySelector('.project-section-head > div');
        const overviewHead = registry.overview?.querySelector('.project-section-head > div');
        const teamHead = registry.team?.querySelector('.project-section-head > div');

        upsertProjectInlineMeta(
            filesHead,
            'project-section-summary',
            `<span><i class="fas fa-folder-open" aria-hidden="true"></i> ${summary.evidence.length} files tracked</span><span><i class="fas fa-shield-check" aria-hidden="true"></i> ${summary.verifiedEvidence.length} verified</span><span><i class="fas fa-hourglass-half" aria-hidden="true"></i> ${summary.pendingEvidence.length} waiting review</span>`
        );
        upsertProjectInlineMeta(
            overviewHead,
            'project-section-summary',
            `<span><i class="fas fa-hashtag" aria-hidden="true"></i> ${escapeHtml(project.project_code)}</span><span><i class="fas fa-location-dot" aria-hidden="true"></i> ${escapeHtml(project.implementation_site)}</span><span><i class="fas fa-laptop-code" aria-hidden="true"></i> ${escapeHtml(project.project_type)}</span>`
        );
        upsertProjectInlineMeta(
            teamHead,
            'project-section-summary',
            `<span><i class="fas fa-users" aria-hidden="true"></i> ${teamCount} contributors aligned</span><span><i class="fas fa-user-tie" aria-hidden="true"></i> Adviser: ${escapeHtml(profile.adviser || project.adviser)}</span><span><i class="fas fa-people-group" aria-hidden="true"></i> Shared responsibilities active</span>`
        );
    }

    function refreshProjectNavigationState() {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const sections = Array.from(document.querySelectorAll('[data-project-anchor="true"]')).filter((section) => section.id);
        const navLinks = Array.from(document.querySelectorAll('.project-nav-link'));
        if (!sections.length || !navLinks.length) {
            return;
        }

        let activeId = sections[0].id;
        const threshold = 190;

        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= threshold) {
                activeId = section.id;
            }
        });

        navLinks.forEach((link) => {
            const isActive = link.dataset.projectTarget === activeId;
            link.classList.toggle('is-active', isActive);
            link.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
    }

    function activateProjectTab(tabName) {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const buttons = Array.from(document.querySelectorAll('[data-project-tab-target]'));
        const panels = Array.from(document.querySelectorAll('[data-project-tab-panel]'));
        if (!buttons.length || !panels.length) {
            return;
        }

        const fallbackTab = buttons[0].dataset.projectTabTarget;
        const resolvedTab = buttons.some((button) => button.dataset.projectTabTarget === tabName) ? tabName : fallbackTab;

        buttons.forEach((button) => {
            const isActive = button.dataset.projectTabTarget === resolvedTab;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        panels.forEach((panel) => {
            panel.classList.toggle('active', panel.dataset.projectTabPanel === resolvedTab);
        });
    }

    function bindProjectTabs() {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        const tabShell = document.querySelector('.project-detail-tabs');
        if (!tabShell) {
            return;
        }

        if (tabShell.dataset.projectTabsBound !== 'true') {
            tabShell.dataset.projectTabsBound = 'true';
            tabShell.addEventListener('click', (event) => {
                const button = event.target.closest('[data-project-tab-target]');
                if (!button) {
                    return;
                }

                event.preventDefault();
                activateProjectTab(button.dataset.projectTabTarget);
            });
        }

        const activeButton = tabShell.querySelector('[data-project-tab-target].active');
        activateProjectTab(activeButton?.dataset.projectTabTarget || 'overview');
    }

    function applyProjectStateToPage() {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        document.querySelector('.student-project-insight-grid')?.remove();
        document.querySelector('.project-workspace-navigator')?.remove();
        document.querySelector('.project-roadmap-overview')?.remove();

        const project = workspaceState.project;
        const profile = workspaceState.profile;
        const summary = getProjectWorkspaceSummary();
        const priorityState = getProjectPriorityState(summary);
        const actionItems = getProjectActionItems(summary);
        const viewModel = getProjectViewModel(summary);
        const titleNode = document.querySelector('[data-project-hero-title]');
        const descriptionNode = document.querySelector('[data-project-hero-description]');
        const chipRow = document.querySelector('[data-project-hero-chips]');
        const tagList = document.querySelector('[data-project-hero-tags]');
        const statusSummaryChips = document.querySelectorAll('.project-status-summary .ui-badge');
        const metaCode = document.querySelector('[data-project-meta="code"]');
        const metaAdviser = document.querySelector('[data-project-meta="adviser"]');
        const metaCoAdviser = document.querySelector('[data-project-meta="co-adviser"]');
        const progressStrong = document.querySelector('.overview-progress-label strong');
        const progressFill = document.querySelector('.overview-progress-fill');
        const noteTitle = document.querySelector('.adviser-note-card h3');
        const noteSummary = document.querySelector('.note-summary');
        const noteMeta = document.querySelector('.note-meta');
        const noteBadge = document.querySelector('.adviser-note-card .ui-badge');
        const recordAccessButton = document.querySelector('[data-project-record-access-button]');
        const libraryRecordLink = document.querySelector('[data-project-library-record]');
        const quickItems = Array.from(document.querySelectorAll('.action-list .action-item'));
        const reviewBadgeClass = summary.nextEvent && summary.nextEvent.type === 'deadline'
            ? 'status-warning'
            : 'status-approved';

        if (titleNode) titleNode.textContent = project.title;
        if (descriptionNode) descriptionNode.textContent = project.description;
        if (chipRow) {
            chipRow.innerHTML = viewModel.heroChips.map((item) => `
                <span class="overview-chip"><i class="fas ${escapeHtml(item.icon)}" aria-hidden="true"></i> ${escapeHtml(item.label)}</span>
            `).join('');
        }
        if (tagList) {
            tagList.innerHTML = project.keywords.map((keyword) => `<span class="tag">${escapeHtml(keyword)}</span>`).join('');
        }
        if (statusSummaryChips[0]) {
            statusSummaryChips[0].className = `ui-badge ${priorityState.badgeClass}`;
            statusSummaryChips[0].innerHTML = `<i class="fas fa-bolt" aria-hidden="true"></i> ${escapeHtml(priorityState.badgeLabel)}`;
        }
        if (statusSummaryChips[1]) {
            statusSummaryChips[1].className = `ui-badge ${reviewBadgeClass}`;
            statusSummaryChips[1].innerHTML = `<i class="fas fa-calendar-check" aria-hidden="true"></i> ${escapeHtml(summary.nextEvent ? summary.nextEvent.dateLabel : project.next_deadline_label)}`;
        }
        if (metaCode) metaCode.textContent = project.project_code;
        if (metaAdviser) metaAdviser.textContent = profile.adviser || project.adviser;
        if (metaCoAdviser) metaCoAdviser.textContent = project.co_adviser;
        if (progressStrong) progressStrong.textContent = `${project.progress}%`;
        if (progressFill) progressFill.style.width = `${project.progress}%`;
        if (recordAccessButton) {
            recordAccessButton.textContent = viewModel.recordAccessLabel;
            recordAccessButton.title = viewModel.recordAccessNote;
            recordAccessButton.disabled = false;
            recordAccessButton.removeAttribute('aria-disabled');
            recordAccessButton.onclick = (event) => {
                event.preventDefault();
                handleProjectWorkspaceShortcut('record');
            };
        }
        if (libraryRecordLink) {
            libraryRecordLink.textContent = viewModel.recordAccessLabel;
            libraryRecordLink.title = viewModel.recordAccessNote;
            libraryRecordLink.removeAttribute('aria-disabled');
            libraryRecordLink.onclick = (event) => {
                event.preventDefault();
                handleProjectWorkspaceShortcut('record');
            };
        }
        if (noteTitle) noteTitle.textContent = priorityState.title;
        if (noteSummary) noteSummary.textContent = priorityState.summary;
        if (noteMeta) noteMeta.textContent = `From ${profile.adviser || project.adviser} | ${priorityState.meta}`;
        if (noteBadge) {
            noteBadge.className = `ui-badge ${priorityState.badgeClass}`;
            noteBadge.textContent = priorityState.badgeLabel;
        }

        quickItems.forEach((item, index) => {
            const config = actionItems[index];
            if (!config) {
                return;
            }

            const strong = item.querySelector('.action-item-main strong');
            const copy = item.querySelector('.action-item-main span');
            const badge = item.querySelector('.action-item-actions .ui-badge');
            const button = item.querySelector('.action-item-actions .mini-action-btn');
            const link = item.querySelector('.action-item-actions a.mini-action-btn');

            if (strong) strong.textContent = config.title;
            if (copy) copy.textContent = config.copy;
            if (badge) {
                badge.className = `ui-badge ${config.badgeClass}`;
                badge.textContent = config.badgeLabel;
            }

            if (button) {
                button.textContent = config.actionText;
                button.removeAttribute('onclick');
                button.onclick = null;
                button.disabled = false;
                button.classList.remove('is-disabled');
                button.removeAttribute('aria-disabled');
                button.title = '';

                if (config.actionMode === 'evidence') {
                    button.onclick = () => openProjectModal('evidenceModal');
                } else if (config.actionMode === 'schedule') {
                    button.onclick = () => {
                        window.location.href = 'schedule.html';
                    };
                } else if (config.actionMode === 'record') {
                    button.textContent = viewModel.recordAccessLabel;
                    button.title = viewModel.recordAccessNote;
                    button.onclick = (event) => {
                        event.preventDefault();
                        handleProjectWorkspaceShortcut('record');
                    };
                } else {
                    button.onclick = () => openProjectModal('editProjectModal');
                }
            }

            if (link) {
                if (config.actionMode === 'record') {
                    link.textContent = viewModel.recordAccessLabel;
                    link.title = viewModel.recordAccessNote;
                    link.classList.remove('is-disabled');
                    link.removeAttribute('aria-disabled');
                    link.setAttribute('href', '#');
                    link.onclick = (event) => {
                        event.preventDefault();
                        handleProjectWorkspaceShortcut('record');
                    };
                } else {
                    link.textContent = config.actionText;
                    link.href = 'schedule.html';
                    link.classList.remove('is-disabled');
                    link.removeAttribute('aria-disabled');
                    link.onclick = null;
                }
            }
        });

        Array.from(document.querySelectorAll('.overview-detail-row')).forEach((row) => {
            const label = normalizeText(row.querySelector('.overview-detail-label')?.textContent).toLowerCase();
            const valueNode = row.querySelector('.overview-detail-value');
            if (!valueNode) {
                return;
            }

            if (label === 'study format') valueNode.textContent = project.project_type;
            if (label === 'where it will be used') valueNode.textContent = project.implementation_site;
            if (label === 'pilot status') valueNode.textContent = project.pilot_status;
            if (label === 'who will benefit') valueNode.textContent = project.benefit_group;
            if (label === 'research group') valueNode.textContent = project.research_group;
            if (label === 'title similarity check') valueNode.textContent = project.title_similarity;
            if (label === 'possible adopter') valueNode.textContent = project.potential_adopter;
            if (label === 'repository record') valueNode.textContent = project.repository_status;
            if (label === 'expected outputs') valueNode.textContent = project.expected_outputs;
        });

        renderProjectTeamSection(viewModel);

        const modal = document.getElementById('editProjectModal');
        if (modal) {
            const fields = modal.querySelectorAll('.form-group input, .form-group textarea');
            if (fields[0]) fields[0].value = project.title;
            if (fields[1]) fields[1].value = project.keywords.join(', ');
            if (fields[2]) fields[2].value = project.description;
            if (fields[3]) fields[3].value = project.implementation_site;
            if (fields[4]) fields[4].value = project.potential_adopter;
        }

        syncProjectWorkspaceDecor(summary, priorityState, actionItems, viewModel);
        syncProjectRoadmap(summary);
        renderProjectEvidenceSection();
    }

    function bindProjectPageActions() {
        if (getCurrentPageName() !== 'project.html') {
            return;
        }

        applyProjectStateToPage();
        bindProjectTabs();

        const editModal = document.getElementById('editProjectModal');
        const saveButton = editModal?.querySelector('.modal-footer .btn-primary');
        if (saveButton && saveButton.dataset.workspaceBound !== 'true') {
            saveButton.dataset.workspaceBound = 'true';
            saveButton.addEventListener('click', () => {
                const fields = editModal.querySelectorAll('.form-group input, .form-group textarea');
                const title = normalizeText(fields[0]?.value);
                const keywords = normalizeText(fields[1]?.value).split(',').map((item) => normalizeText(item)).filter(Boolean);
                const description = normalizeText(fields[2]?.value);
                const implementationSite = normalizeText(fields[3]?.value);
                const potentialAdopter = normalizeText(fields[4]?.value);

                if (!title || !description || !implementationSite || !potentialAdopter) {
                    showWorkspaceToast('Complete the project details before saving.', 'error');
                    return;
                }

                updateWorkspaceState('project-saved', (draft) => {
                    draft.project = {
                        ...draft.project,
                        title,
                        short_title: title.length > 34 ? `${title.slice(0, 31)}...` : title,
                        keywords: keywords.length ? keywords : draft.project.keywords,
                        description,
                        implementation_site: implementationSite,
                        potential_adopter: potentialAdopter
                    };
                });

                addNotification({
                    title: 'Project details updated',
                    description: title,
                    category: 'project',
                    categoryLabel: 'Project Update',
                    source: 'Project Workspace',
                    priority: 'normal',
                    nextStep: 'Review the dashboard and submissions workspace to make sure your study details are still aligned.',
                    actionKind: 'project',
                    actionLabel: 'Open Project',
                    iconClass: 'fa-folder-open'
                });

                editModal.classList.remove('show');
                applyProjectStateToPage();
                showWorkspaceToast('Project details saved successfully.', 'success');
            });
        }

        const evidenceModal = document.getElementById('evidenceModal');
        const evidenceSaveButton = evidenceModal?.querySelector('.modal-footer .btn-primary');
        if (evidenceSaveButton && evidenceSaveButton.dataset.workspaceBound !== 'true') {
            evidenceSaveButton.dataset.workspaceBound = 'true';
            evidenceSaveButton.addEventListener('click', () => {
                const type = normalizeText(evidenceModal.querySelector('select')?.value).toLowerCase() || 'report';
                const eventTitle = normalizeText(evidenceModal.querySelectorAll('input')[0]?.value);
                const fileInput = evidenceModal.querySelector('input[type="file"]');
                const fileName = normalizeText(fileInput?.files?.[0]?.name);
                const notes = normalizeText(evidenceModal.querySelector('textarea')?.value);

                if (!eventTitle) {
                    showWorkspaceToast('Add an activity or evidence title before uploading.', 'error');
                    return;
                }

                const evidenceRecord = {
                    id: createIdentifier('ev'),
                    category: type,
                    categoryLabel: toTitleCase(type),
                    title: eventTitle,
                    description: notes || 'Supporting project file uploaded from the project workspace.',
                    status: fileName ? 'pending' : 'missing',
                    dateValue: new Date().toISOString().slice(0, 10),
                    dateLabel: formatShortDate(new Date().toISOString()),
                    tags: [toTitleCase(type), fileName ? 'File attached' : 'Awaiting file'],
                    actionKind: fileName ? 'view' : 'upload'
                };

                updateWorkspaceState('project-evidence-saved', (draft) => {
                    draft.evidence.unshift(evidenceRecord);
                });

                addNotification({
                    title: `Evidence added: ${eventTitle}`,
                    description: fileName || 'Supporting file queued for adviser review.',
                    category: 'evidence',
                    categoryLabel: 'Evidence',
                    source: 'Project Workspace',
                    priority: fileName ? 'normal' : 'high',
                    nextStep: fileName
                        ? 'Open the evidence page if you want to track the review and verification status.'
                        : 'Return to the project page and attach the missing evidence file.',
                    actionKind: 'evidence',
                    actionLabel: 'Open Evidence',
                    iconClass: getEvidenceIcon(type)
                });

                evidenceModal.classList.remove('show');
                evidenceModal.querySelectorAll('input, textarea').forEach((field) => {
                    field.value = '';
                });
                evidenceModal.querySelector('select').value = 'Certificate';
                applyProjectStateToPage();
                showWorkspaceToast('Project evidence saved successfully.', 'success');
            });
        }
    }

    function updateDashboardProjectRow() {
        if (getCurrentPageName() !== 'dashboard.html') {
            return;
        }

        const firstRow = document.querySelector('#projectTableBody tr');
        if (!firstRow) {
            return;
        }

        const cells = firstRow.querySelectorAll('td');
        const project = workspaceState.project;
        const openButton = firstRow.querySelector('.project-action-btn');

        const titleStrong = cells[0]?.querySelector('strong');
        const titleSmall = cells[0]?.querySelector('small');
        const departmentBadge = cells[1]?.querySelector('.dept-badge');
        const statusBadge = cells[2]?.querySelector('.status-badge');
        const progressStrong = cells[3]?.querySelector('strong');
        const progressBar = cells[3]?.querySelector('.progress-fill');

        if (titleStrong) titleStrong.textContent = project.short_title;
        if (titleSmall) titleSmall.textContent = project.description;
        if (departmentBadge) departmentBadge.textContent = workspaceState.profile.department_badge.replace(' Department', '');
        if (statusBadge) {
            statusBadge.textContent = project.status_label;
            statusBadge.className = `status-badge ${project.status_class}`;
        }
        if (progressStrong) progressStrong.textContent = `${project.progress}% complete`;
        if (progressBar) progressBar.style.width = `${project.progress}%`;
        if (cells[4]) cells[4].textContent = workspaceState.profile.adviser;

        if (openButton) {
            openButton.dataset.title = project.short_title;
            openButton.dataset.adviser = workspaceState.profile.adviser;
            openButton.dataset.status = project.status_label;
            openButton.dataset.statusClass = project.status_class;
            openButton.dataset.description = project.description;
            openButton.dataset.milestone = project.next_milestone;
        }
    }

    function renderDashboardDeadlines() {
        if (getCurrentPageName() !== 'dashboard.html' || !workspaceState.schedule.length) {
            return;
        }

        const list = document.querySelector('.deadline-list');
        const priorityPill = document.querySelector('.dashboard-panel .priority-pill');
        const openItems = sortByDateAscending(workspaceState.schedule.filter((item) => item.status !== 'completed'), 'dateValue').slice(0, 3);

        if (!list || !openItems.length) {
            return;
        }

        list.innerHTML = openItems.map((item) => {
            const date = parseDateValue(item.dateValue);
            return `
                <article class="deadline-item">
                    <div class="deadline-date">
                        <strong>${String(date.getDate()).padStart(2, '0')}</strong>
                        <span>${date.toLocaleDateString('en-US', { month: 'short' })}</span>
                    </div>
                    <div class="deadline-copy">
                        <strong>${escapeHtml(item.title)}</strong>
                        <p>${escapeHtml(item.description)}</p>
                        <div class="deadline-meta">
                            <span class="due-chip ${item.type === 'deadline' ? 'is-critical' : ''}">${escapeHtml(item.statusLabel || toTitleCase(item.status))}</span>
                            <span class="feedback-time">${escapeHtml(item.time)}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        if (priorityPill) {
            priorityPill.textContent = `${openItems.length} deadline${openItems.length === 1 ? '' : 's'}`;
        }
    }

    function renderDashboardFeedback() {
        if (getCurrentPageName() !== 'dashboard.html') {
            return;
        }

        const feedbackList = document.querySelector('.feedback-list');
        const pill = document.querySelectorAll('.dashboard-panel .priority-pill')[1];
        const feedbackItems = workspaceState.notifications
            .filter((item) => item.category === 'feedback')
            .slice(0, 2);

        if (!feedbackList || !feedbackItems.length) {
            return;
        }

        feedbackList.innerHTML = feedbackItems.map((item) => `
            <article class="feedback-entry">
                <strong>${escapeHtml(item.title)}</strong>
                <p>${escapeHtml(item.description)}</p>
                <div class="feedback-meta">
                    <span class="feedback-chip">${escapeHtml(item.categoryLabel)}</span>
                    <span class="feedback-time">${escapeHtml(item.timeLabel)}</span>
                </div>
            </article>
        `).join('');

        if (pill) {
            const unreadFeedback = feedbackItems.filter((item) => item.status === 'unread').length;
            pill.textContent = `${unreadFeedback || feedbackItems.length} new note${(unreadFeedback || feedbackItems.length) === 1 ? '' : 's'}`;
        }
    }

    function renderDashboardTasks() {
        if (getCurrentPageName() !== 'dashboard.html') {
            return;
        }

        const todoList = document.querySelector('.todo-list');
        const summaryTitle = document.querySelector('.panel-summary strong');
        const summaryText = document.querySelector('.panel-summary p');
        if (!todoList) {
            return;
        }

        const tasks = [];
        const reviseSubmission = workspaceState.submissions.find((item) => item.status === 'revise');
        const missingEvidence = workspaceState.evidence.find((item) => item.status === 'missing');
        const nextSchedule = sortByDateAscending(workspaceState.schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0];

        if (reviseSubmission) {
            tasks.push({
                title: `Revise ${reviseSubmission.docLabel}`,
                description: reviseSubmission.nextAction || reviseSubmission.feedback,
                className: 'is-warning',
                icon: 'fa-pen'
            });
        }

        if (missingEvidence) {
            tasks.push({
                title: `Upload ${missingEvidence.title}`,
                description: missingEvidence.description,
                className: '',
                icon: 'fa-file-arrow-up'
            });
        }

        if (nextSchedule) {
            tasks.push({
                title: `Prepare for ${nextSchedule.title}`,
                description: `${nextSchedule.dateLabel} | ${nextSchedule.time} | ${nextSchedule.location}`,
                className: 'is-success',
                icon: 'fa-calendar-check'
            });
        }

        while (tasks.length < 3) {
            tasks.push({
                title: workspaceState.project.next_action,
                description: workspaceState.project.stage_note,
                className: '',
                icon: 'fa-circle-check'
            });
        }

        todoList.innerHTML = tasks.slice(0, 3).map((task) => `
            <article class="todo-item">
                <span class="todo-check ${task.className}"><i class="fas ${task.icon}" aria-hidden="true"></i></span>
                <div>
                    <strong>${escapeHtml(task.title)}</strong>
                    <p>${escapeHtml(task.description)}</p>
                </div>
            </article>
        `).join('');

        if (summaryTitle) {
            summaryTitle.textContent = 'Weekly focus';
        }
        if (summaryText) {
            summaryText.textContent = `Keep ${workspaceState.project.short_title} moving by handling the highest-impact task first: ${workspaceState.project.next_action}.`;
        }
    }

    function applyDashboardState() {
        if (getCurrentPageName() !== 'dashboard.html') {
            return;
        }

        const primaryStats = document.querySelector('.main-content > .stats-grid');
        const cards = primaryStats ? primaryStats.querySelectorAll('.stat-card') : [];
        const project = workspaceState.project;
        const nextSchedule = sortByDateAscending(workspaceState.schedule.filter((item) => item.status !== 'completed'), 'dateValue')[0];
        const unreadFeedbackCount = getUnreadFeedbackCount();

        if (cards[0]) {
            const heading = cards[0].querySelector('h2');
            const copy = cards[0].querySelector('p');
            if (heading) heading.textContent = project.short_title;
            if (copy) copy.innerHTML = `Status: <span class="status-badge ${project.status_class}">${escapeHtml(project.status_label)}</span>`;
        }

        if (cards[1]) {
            const heading = cards[1].querySelector('h2');
            const progressFill = cards[1].querySelector('.progress-fill');
            const copy = cards[1].querySelector('p');
            if (heading) heading.textContent = `${project.progress}%`;
            if (progressFill) progressFill.style.width = `${project.progress}%`;
            if (copy) copy.textContent = project.stage_note;
        }

        if (cards[2]) {
            const heading = cards[2].querySelector('h2');
            const copy = cards[2].querySelector('p');
            if (heading) heading.textContent = nextSchedule ? nextSchedule.dateLabel : project.next_deadline_label;
            if (copy) copy.textContent = nextSchedule ? nextSchedule.title : project.next_deadline_note;
        }

        if (cards[3]) {
            const heading = cards[3].querySelector('h2');
            if (heading) heading.textContent = `${unreadFeedbackCount} New`;
        }

        const modalTitle = document.getElementById('projectModalTitle');
        const modalAdviser = document.getElementById('projectModalAdviser');
        const modalStatus = document.getElementById('projectModalStatus');
        const modalDescription = document.getElementById('projectModalDescription');
        const modalMilestone = document.getElementById('projectModalMilestone');

        if (modalTitle) modalTitle.textContent = project.short_title;
        if (modalAdviser) modalAdviser.textContent = workspaceState.profile.adviser;
        if (modalStatus) {
            modalStatus.textContent = project.status_label;
            modalStatus.className = `status-badge ${project.status_class}`;
        }
        if (modalDescription) modalDescription.textContent = project.description;
        if (modalMilestone) modalMilestone.textContent = project.next_milestone;

        updateDashboardProjectRow();
        renderDashboardDeadlines();
        renderDashboardFeedback();
        renderDashboardTasks();
    }

    function bindDashboardActions() {
        if (getCurrentPageName() !== 'dashboard.html') {
            return;
        }

        applyDashboardState();

        const dashboardEditModal = document.getElementById('editProfileModal');
        const editProfileSave = dashboardEditModal?.querySelector('.modal-footer .btn-primary');
        if (editProfileSave && editProfileSave.dataset.workspaceBound !== 'true') {
            editProfileSave.dataset.workspaceBound = 'true';
            editProfileSave.addEventListener('click', () => {
                const fields = dashboardEditModal.querySelectorAll('input, textarea');
                const fullName = normalizeText(fields[0]?.value);
                const email = normalizeText(fields[1]?.value);
                const contactNumber = normalizeText(fields[2]?.value);
                const address = normalizeText(fields[3]?.value);

                if (!fullName || !email || !contactNumber || !address) {
                    showWorkspaceToast('Complete the profile fields before saving.', 'error');
                    return;
                }

                updateWorkspaceState('dashboard-profile-saved', (draft) => {
                    draft.profile.full_name = fullName;
                    draft.profile.display_name = deriveDisplayName(fullName);
                    draft.profile.email = email;
                    draft.profile.contact_number = contactNumber;
                    draft.profile.address = address;
                    draft.profile.last_updated = formatLastUpdated(new Date());
                });

                dashboardEditModal.classList.remove('show');
                addNotification({
                    title: 'Profile quick update saved',
                    description: 'Your dashboard profile summary was updated.',
                    category: 'profile',
                    categoryLabel: 'Profile',
                    source: 'Dashboard',
                    priority: 'normal',
                    nextStep: 'Open the profile page if you want to review or complete the rest of your details.',
                    actionKind: 'profile',
                    actionLabel: 'Open Profile',
                    iconClass: 'fa-user-pen'
                });
                applySharedProfileIdentity();
                applyDashboardState();
                showWorkspaceToast('Profile details updated from the dashboard.', 'success');
            });
        }

        const feedbackModal = document.getElementById('requestFeedbackModal');
        const feedbackSendButton = feedbackModal?.querySelector('.modal-footer .btn-primary');
        if (feedbackSendButton && feedbackSendButton.dataset.workspaceBound !== 'true') {
            feedbackSendButton.dataset.workspaceBound = 'true';
            feedbackSendButton.addEventListener('click', () => {
                const fields = feedbackModal.querySelectorAll('input, textarea, select');
                const topic = normalizeText(fields[0]?.value);
                const question = normalizeText(fields[1]?.value);
                const recipient = normalizeText(fields[2]?.value);

                if (!topic || !question) {
                    showWorkspaceToast('Add a topic and a specific question before sending your feedback request.', 'error');
                    return;
                }

                feedbackModal.classList.remove('show');
                addNotification({
                    title: `Feedback request sent: ${topic}`,
                    description: `Recipient: ${recipient || 'Adviser'} | ${question}`,
                    category: 'feedback',
                    categoryLabel: 'Feedback',
                    source: 'Dashboard',
                    priority: 'high',
                    nextStep: 'Watch the notifications page for adviser updates and follow-up remarks.',
                    actionKind: 'feedback',
                    actionLabel: 'Open Feedback',
                    iconClass: 'fa-paper-plane'
                });
                showWorkspaceToast('Feedback request sent successfully.', 'success');
                fields.forEach((field) => {
                    if (field.tagName === 'SELECT') {
                        field.selectedIndex = 0;
                    } else {
                        field.value = '';
                    }
                });
                applyDashboardState();
            });
        }

        const uploadButton = document.getElementById('confirmUploadBtn');
        if (uploadButton && uploadButton.dataset.workspaceBound !== 'true') {
            uploadButton.dataset.workspaceBound = 'true';
            uploadButton.addEventListener('click', () => {
                const modal = document.getElementById('uploadModal');
                const docType = normalizeText(modal?.querySelector('select')?.value).toLowerCase() || 'proposal';
                const notes = normalizeText(modal?.querySelector('textarea')?.value) || 'Uploaded from the dashboard workspace.';
                const fileInput = document.getElementById('fileInput');
                const fileName = normalizeText(fileInput?.files?.[0]?.name) || `${slugify(`${docType}-${workspaceState.project.short_title}`)}.pdf`;

                window.setTimeout(() => {
                    const record = buildSubmissionRecord({
                        docType,
                        title: `${toTitleCase(docType)} Upload - ${workspaceState.project.short_title}`,
                        notes,
                        fileName
                    });

                    updateWorkspaceState('dashboard-submission-saved', (draft) => {
                        draft.submissions.unshift(record);
                    });

                    addNotification({
                        title: `Submission added: ${record.docLabel}`,
                        description: record.title,
                        category: 'submission',
                        categoryLabel: 'Submission',
                        source: 'Dashboard',
                        priority: 'normal',
                        nextStep: record.nextAction,
                        actionKind: 'submission',
                        actionLabel: 'Open Submissions',
                        iconClass: 'fa-file-arrow-up'
                    });

                    applyDashboardState();
                }, 0);
            }, true);
        }
    }

    function bindNotificationBadgeRefresh() {
        window.addEventListener('student-workspace:updated', () => {
            syncNotificationBadgeCount();
            applySharedProfileIdentity();

            if (getCurrentPageName() === 'dashboard.html') {
                applyDashboardState();
            }

            if (getCurrentPageName() === 'project.html') {
                applyProjectStateToPage();
            }

            if (getCurrentPageName() === 'profile.html') {
                applyProfileStateToProfilePage();
            }

            if (getCurrentPageName() === 'submissions.html') {
                renderSubmissionsFromState();
            }

            if (getCurrentPageName() === 'evidence.html') {
                renderEvidenceFromState();
            }

            if (getCurrentPageName() === 'schedule.html') {
                renderScheduleFromState();
            }
        });
    }

    function bindWorkspaceStorageSync() {
        window.addEventListener('storage', (event) => {
            if (event.key !== WORKSPACE_STORAGE_KEY) {
                return;
            }

            workspaceState = normalizeWorkspaceState(readStorageItem(WORKSPACE_STORAGE_KEY, null));
            syncNotificationBadgeCount();
            renderWorkspaceSummaryBar();
            applySharedProfileIdentity();
            dispatchWorkspaceEvent('storage-sync');
        });
    }

    function seedCollectionsFromCurrentPage() {
        const pageName = getCurrentPageName();
        if (pageName === 'submissions.html' && !workspaceState.submissions.length) {
            updateWorkspaceState('submissions-seeded', (draft) => {
                draft.submissions = captureSubmissionStateFromPage();
            });
        }

        if (pageName === 'evidence.html' && !workspaceState.evidence.length) {
            updateWorkspaceState('evidence-seeded', (draft) => {
                draft.evidence = captureEvidenceStateFromPage();
            });
        }

        if (pageName === 'schedule.html' && !workspaceState.schedule.length) {
            updateWorkspaceState('schedule-seeded', (draft) => {
                draft.schedule = captureScheduleStateFromPage();
            });
        }
    }

    function init() {
        suppressLegacyDropdownBindings();
        enhanceSidebarNavigationLabels();
        ensureAdviserLikeTopNav();
        syncActiveNavigation();
        seedCollectionsFromCurrentPage();
        syncNotificationBadgeCount();
        bindWorkspaceStorageSync();
        bindNotificationBadgeRefresh();
        renderWorkspaceSummaryBar();
        applySharedProfileIdentity();
        applyProfileStateToProfilePage();
        bindProfilePagePersistence();
        bindProjectPageActions();
        bindSubmissionsPagePersistence();
        bindEvidencePagePersistence();
        bindSchedulePagePersistence();
        bindDashboardActions();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
