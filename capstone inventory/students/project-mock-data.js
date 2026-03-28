(function () {
    window.studentProjectMockData = Object.freeze({
        mode: 'mock',
        sourceLabel: 'Mock Data Preview',
        sourceCopy: 'This page currently uses realistic sample records so the layout and flows can be finalized before live integration.',
        sourceStatus: 'Ready for API mapping',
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
    });
}());
