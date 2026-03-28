(function () {
    function setPageMode(mode) {
        const listView = document.getElementById('repositoryListView');
        const detailView = document.getElementById('repositoryDetailView');
        const heading = document.getElementById('pageTitleHeading');
        const copy = document.getElementById('pageTitleCopy');

        if (listView) {
            listView.classList.toggle('is-hidden', mode !== 'list');
        }
        if (detailView) {
            detailView.classList.toggle('is-hidden', mode !== 'detail');
        }
        if (heading) {
            heading.textContent = mode === 'detail' ? 'Published Study Record' : 'Published Studies Repository';
        }
        if (copy) {
            copy.textContent = mode === 'detail'
                ? 'Review the final repository entry, approved files, and research gap summary before preparing your own project updates.'
                : 'Search approved capstone records, compare research gaps, and keep a working reading list for your project planning.';
        }
    }

(function () {
    const repositoryRecords = [
        {
            id: 1,
            repositoryId: "REP-2024-IT-001",
            title: "AI-Powered Learning Management System with Predictive Analytics",
            authorsLabel: "Santos, M., Reyes, J., Cruz, A.",
            authors: [
                { name: "Maria Santos", role: "Project Leader" },
                { name: "John Reyes", role: "Lead Developer" },
                { name: "Anna Cruz", role: "Researcher" }
            ],
            dept: "IT",
            deptLabel: "IT Department",
            year: 2024,
            academicYear: "2023-2024",
            adviser: "Dr. Ricardo Cruz",
            type: "AI/ML System",
            focusArea: "Education Analytics",
            keywords: [
                "Artificial Intelligence",
                "Machine Learning",
                "Education Technology",
                "Predictive Analytics",
                "Learning Management System"
            ],
            abstract: "An intelligent learning management system that uses predictive models to detect at-risk learners and recommend personalized interventions.",
            researchGap: "Many campus LMS tools capture performance data, but few give advisers a practical early-warning layer that supports intervention planning before final grading.",
            status: "Published",
            statusDetail: "Completed 2024",
            defenseDate: "March 30, 2024",
            defenseVenue: "CEA Research Hall",
            rating: "92% (Excellent)",
            accessLevel: "Open to students",
            citations: 14,
            downloads: 128,
            lastUpdated: "March 18, 2026",
            implementationLocation: "BSIT pilot classes",
            highlights: [
                "Best Research Paper - National Research Symposium 2024",
                "Featured in University Research Showcase",
                "Piloted in two BSIT sections"
            ],
            technologies: "Python, Django, React, PostgreSQL, TensorFlow, Docker",
            transferPartner: "TechCorp Inc.",
            transferStatus: "Deployed and operational",
            impact: "25% improvement in pilot learning outcomes after eight weeks of guided use.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "2.4 MB", category: "manuscript" },
                { label: "Defense Presentation", type: "PPTX", size: "14.7 MB", category: "presentation" },
                { label: "Certificate of Completion", type: "PDF", size: "410 KB", category: "certificate" }
            ]
        },
        {
            id: 2,
            repositoryId: "REP-2024-MET-002",
            title: "Smart Solar Energy Monitoring System",
            authorsLabel: "Carlos, R., Tan, L.",
            authors: [
                { name: "Rafael Carlos", role: "Project Leader" },
                { name: "Liza Tan", role: "Instrumentation Lead" }
            ],
            dept: "MET",
            deptLabel: "MET Department",
            year: 2024,
            academicYear: "2023-2024",
            adviser: "Prof. Maria Ramos",
            type: "IoT System",
            focusArea: "Renewable Energy Monitoring",
            keywords: [
                "Solar Monitoring",
                "IoT",
                "Energy Analytics",
                "Smart Grid"
            ],
            abstract: "A real-time solar panel monitoring platform that measures output efficiency, alerts operators to abnormal drops, and summarizes maintenance trends.",
            researchGap: "Most small-scale campus solar installations lack affordable monitoring tools that combine sensor telemetry with simple maintenance dashboards.",
            status: "Published",
            statusDetail: "Completed 2024",
            defenseDate: "April 5, 2024",
            defenseVenue: "Engineering Seminar Room",
            rating: "90% (Very Good)",
            accessLevel: "Open to students",
            citations: 9,
            downloads: 94,
            lastUpdated: "March 12, 2026",
            implementationLocation: "Rooftop solar pilot site",
            highlights: [
                "Presented in the College Engineering Expo",
                "Validated using live rooftop solar readings"
            ],
            technologies: "ESP32, Node-RED, InfluxDB, Grafana",
            transferPartner: "Facilities and Energy Office",
            transferStatus: "For campus scaling review",
            impact: "Reduced time spent on manual panel checks during pilot implementation.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "2.1 MB", category: "manuscript" },
                { label: "Sensor Wiring Guide", type: "PDF", size: "1.1 MB", category: "appendix" }
            ]
        },
        {
            id: 3,
            repositoryId: "REP-2023-TCM-003",
            title: "Herbal Medicine Database and Recommendation Portal",
            authorsLabel: "Cruz, A., Santos, M.",
            authors: [
                { name: "Angela Cruz", role: "Research Coordinator" },
                { name: "Mia Santos", role: "Content Curator" }
            ],
            dept: "TCM",
            deptLabel: "TCM Department",
            year: 2023,
            academicYear: "2022-2023",
            adviser: "Dr. Anna Reyes",
            type: "Web-Based System",
            focusArea: "Traditional Knowledge Systems",
            keywords: [
                "Herbal Medicine",
                "Knowledge Base",
                "Recommendation System"
            ],
            abstract: "A searchable digital repository of traditional herbal medicine profiles with symptom-based recommendation support and reference validation.",
            researchGap: "Many herbal references are scattered across print materials, making it difficult for students to compare sources and validate commonly cited treatments.",
            status: "Published",
            statusDetail: "Completed 2023",
            defenseDate: "March 22, 2023",
            defenseVenue: "TCM Innovation Hub",
            rating: "91% (Excellent)",
            accessLevel: "Open to students",
            citations: 11,
            downloads: 73,
            lastUpdated: "February 25, 2026",
            implementationLocation: "TCM skills lab",
            highlights: [
                "Used as a demonstration resource in TCM methods classes",
                "Included verified source tagging for each herbal entry"
            ],
            technologies: "Laravel, MySQL, Bootstrap",
            transferPartner: "Community Wellness Center",
            transferStatus: "Community briefing completed",
            impact: "Improved access to validated herbal references for student researchers.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "1.8 MB", category: "manuscript" },
                { label: "Poster Presentation", type: "PDF", size: "830 KB", category: "presentation" }
            ]
        },
        {
            id: 4,
            repositoryId: "REP-2024-ESM-004",
            title: "Sustainable Agriculture IoT Irrigation System",
            authorsLabel: "Tan, M., Lim, S.",
            authors: [
                { name: "Miguel Tan", role: "Systems Integrator" },
                { name: "Sofia Lim", role: "Field Testing Lead" }
            ],
            dept: "ESM",
            deptLabel: "ESM Department",
            year: 2024,
            academicYear: "2023-2024",
            adviser: "Prof. Jose Lopez",
            type: "IoT System",
            focusArea: "Sustainable Agriculture",
            keywords: [
                "Sustainability",
                "Agriculture",
                "Soil Monitoring",
                "Automation"
            ],
            abstract: "An automated irrigation and soil monitoring system that optimizes water usage using soil moisture thresholds and crop-based watering logic.",
            researchGap: "Small farming pilots often rely on manual irrigation schedules that do not adapt well to changing soil conditions and localized weather patterns.",
            status: "Published",
            statusDetail: "Completed 2024",
            defenseDate: "April 12, 2024",
            defenseVenue: "Environmental Systems Lab",
            rating: "89% (Very Good)",
            accessLevel: "Open to students",
            citations: 8,
            downloads: 81,
            lastUpdated: "March 8, 2026",
            implementationLocation: "Demo vegetable plot",
            highlights: [
                "Field-tested in a demo vegetable plot",
                "Documented water savings in pilot runs"
            ],
            technologies: "Arduino, LoRa, Firebase, PHP",
            transferPartner: "Barangay Agriculture Office",
            transferStatus: "Ready for deployment package",
            impact: "Supported more consistent irrigation timing during the test cycle.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "2.0 MB", category: "manuscript" },
                { label: "Field Test Logbook", type: "PDF", size: "970 KB", category: "appendix" }
            ]
        },
        {
            id: 5,
            repositoryId: "REP-2023-NAME-005",
            title: "Marine Pollution Detection Drone",
            authorsLabel: "Lim, S., Rivera, M.",
            authors: [
                { name: "Sean Lim", role: "Flight Systems Lead" },
                { name: "Mark Rivera", role: "Computer Vision Lead" }
            ],
            dept: "NAME",
            deptLabel: "NAME Department",
            year: 2023,
            academicYear: "2022-2023",
            adviser: "Dr. Elena Aquino",
            type: "AI/ML System",
            focusArea: "Marine Monitoring",
            keywords: [
                "Drone",
                "Marine Pollution",
                "Computer Vision"
            ],
            abstract: "An autonomous drone concept for coastal litter detection that uses image classification to flag visible pollution patterns during shoreline surveys.",
            researchGap: "Coastal clean-up efforts often lack lightweight monitoring tools that can generate preliminary visual evidence before manual validation starts.",
            status: "Published",
            statusDetail: "Completed 2023",
            defenseDate: "March 28, 2023",
            defenseVenue: "Naval Architecture Demo Room",
            rating: "93% (Excellent)",
            accessLevel: "Open to students",
            citations: 15,
            downloads: 66,
            lastUpdated: "February 14, 2026",
            implementationLocation: "Coastal survey simulation site",
            highlights: [
                "Recognized for innovation in marine monitoring",
                "Prototype flight path model documented"
            ],
            technologies: "Python, OpenCV, DJI SDK",
            transferPartner: "City Environment Office",
            transferStatus: "Concept note endorsed",
            impact: "Helped demonstrate a faster pre-survey process for shoreline monitoring.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "2.6 MB", category: "manuscript" },
                { label: "Prototype Demo Images", type: "ZIP", size: "12.2 MB", category: "appendix" }
            ]
        },
        {
            id: 6,
            repositoryId: "REP-2023-IT-006",
            title: "Blockchain-Based Grade Management Portal",
            authorsLabel: "Reyes, J., Santos, M.",
            authors: [
                { name: "Janelle Reyes", role: "Backend Lead" },
                { name: "Miko Santos", role: "Security Analyst" }
            ],
            dept: "IT",
            deptLabel: "IT Department",
            year: 2023,
            academicYear: "2022-2023",
            adviser: "Dr. Ricardo Cruz",
            type: "Web-Based System",
            focusArea: "Academic Records Security",
            keywords: [
                "Blockchain",
                "Academic Records",
                "Integrity",
                "Security"
            ],
            abstract: "A blockchain-inspired grade management portal focused on audit visibility, tamper evidence, and secure grade release workflows.",
            researchGap: "Many academic record systems focus on convenience but do not expose enough audit transparency for institutions reviewing grade history changes.",
            status: "Published",
            statusDetail: "Completed 2023",
            defenseDate: "April 2, 2023",
            defenseVenue: "BSIT Innovation Room",
            rating: "90% (Very Good)",
            accessLevel: "Open to students",
            citations: 10,
            downloads: 88,
            lastUpdated: "January 30, 2026",
            implementationLocation: "Registrar process simulation",
            highlights: [
                "Finalist in the campus software innovation fair",
                "Security review summary included in appendix"
            ],
            technologies: "Node.js, Express, PostgreSQL, Ethereum test tools",
            transferPartner: "Registrar Process Review Team",
            transferStatus: "For internal assessment",
            impact: "Improved demonstration of audit-trail concepts for academic systems.",
            documents: [
                { label: "Full Manuscript", type: "PDF", size: "2.3 MB", category: "manuscript" },
                { label: "Architecture Appendix", type: "PDF", size: "1.4 MB", category: "appendix" }
            ]
        }
    ];

    window.studentRepositoryData = repositoryRecords;
})();


    function initRepositoryListView() {
// Student repository list interactions

        const READING_LIST_KEY = "capstoneSyncStudentReadingList";
        const STATE_KEY = "capstoneSyncStudentRepositoryStateV2";
        const repositoryData = Array.isArray(window.studentRepositoryData) ? window.studentRepositoryData : [];
        const state = {
            search: "",
            dept: "all",
            year: "all",
            type: "all",
            sort: "latest",
            view: "card",
            savedOnly: false,
            keyword: ""
        };

        function readJson(key, fallback) {
            try {
                return JSON.parse(window.localStorage.getItem(key) || JSON.stringify(fallback));
            } catch (error) {
                return fallback;
            }
        }

        function writeJson(key, value) {
            try {
                window.localStorage.setItem(key, JSON.stringify(value));
            } catch (error) {}
        }

        function escapeHtml(value) {
            return String(value ?? "").replace(/[&<>\"']/g, (character) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "\"": "&quot;",
                "'": "&#39;"
            }[character]));
        }

        function readSavedIds() {
            return readJson(READING_LIST_KEY, []);
        }

        function writeSavedIds(ids) {
            writeJson(READING_LIST_KEY, ids);
        }

        function readState() {
            return readJson(STATE_KEY, state);
        }

        function writeState() {
            writeJson(STATE_KEY, state);
        }

        // Shared toast presentation for repository list interactions.
        function showToast(message, type = "success") {
            const toast = document.createElement("div");
            toast.className = "toast-message show";
            toast.dataset.tone = type;
            toast.textContent = message;
            document.body.appendChild(toast);
            window.setTimeout(() => {
                toast.classList.remove("show");
                window.setTimeout(() => toast.remove(), 220);
            }, 2400);
        }

        function getTopKeywords(limit = 8) {
            const counts = {};
            repositoryData.forEach((record) => {
                record.keywords.forEach((keyword) => {
                    counts[keyword] = (counts[keyword] || 0) + 1;
                });
            });

            return Object.entries(counts)
                .sort((left, right) => right[1] - left[1])
                .slice(0, limit)
                .map((entry) => entry[0]);
        }

        function updateControls() {
            document.getElementById("searchInput").value = state.search;
            document.getElementById("deptFilter").value = state.dept;
            document.getElementById("yearFilter").value = state.year;
            document.getElementById("typeFilter").value = state.type;
            document.getElementById("sortFilter").value = state.sort;
            document.getElementById("savedOnlyBtn").classList.toggle("is-active", state.savedOnly);
            const savedOnlyHeroBtn = document.getElementById("savedOnlyHeroBtn");
            if (savedOnlyHeroBtn) {
                savedOnlyHeroBtn.classList.toggle("is-active", state.savedOnly);
            }
            document.getElementById("cardViewBtn").classList.toggle("is-active", state.view === "card");
            document.getElementById("tableViewBtn").classList.toggle("is-active", state.view === "table");
        }

        function matchesFilters(record) {
            const search = state.search.trim().toLowerCase();
            if (state.dept !== "all" && record.dept !== state.dept) return false;
            if (state.year !== "all" && String(record.year) !== state.year) return false;
            if (state.type !== "all" && record.type !== state.type) return false;
            if (state.savedOnly && !readSavedIds().includes(record.id)) return false;
            if (state.keyword && !record.keywords.includes(state.keyword)) return false;

            if (!search) return true;

            const haystack = [
                record.title,
                record.authorsLabel,
                record.adviser,
                record.dept,
                record.focusArea,
                record.type,
                record.abstract,
                record.researchGap,
                record.keywords.join(" ")
            ].join(" ").toLowerCase();

            return haystack.includes(search);
        }

        function sortRecords(records) {
            const sorted = [...records];
            switch (state.sort) {
                case "rating":
                    sorted.sort((left, right) => parseFloat(right.rating) - parseFloat(left.rating));
                    break;
                case "citations":
                    sorted.sort((left, right) => right.citations - left.citations);
                    break;
                case "downloads":
                    sorted.sort((left, right) => right.downloads - left.downloads);
                    break;
                case "title":
                    sorted.sort((left, right) => left.title.localeCompare(right.title));
                    break;
                case "latest":
                default:
                    sorted.sort((left, right) => right.year - left.year || right.id - left.id);
                    break;
            }
            return sorted;
        }

        function getRecords() {
            return sortRecords(repositoryData.filter(matchesFilters));
        }

        function renderKeywordChips() {
            const chips = getTopKeywords();
            document.getElementById("keywordChips").innerHTML = chips.map((keyword) => `
                <button class="keyword-chip ${state.keyword === keyword ? "is-active" : ""}" type="button" data-keyword="${escapeHtml(keyword)}">
                    <i class="fas fa-hashtag"></i> ${escapeHtml(keyword)}
                </button>
            `).join("");
        }

        function renderActiveFilters() {
            const pills = [];
            if (state.search.trim()) pills.push(["Search", state.search.trim(), "search"]);
            if (state.dept !== "all") pills.push(["Department", state.dept]);
            if (state.year !== "all") pills.push(["Year", state.year]);
            if (state.type !== "all") pills.push(["Type", state.type]);
            if (state.keyword) pills.push(["Keyword", state.keyword]);
            if (state.savedOnly) pills.push(["Mode", "Reading list only"]);

            document.getElementById("activeFilterPills").innerHTML = pills.length
                ? pills.map((pill) => `
                    <button class="filter-chip is-active filter-chip-action" type="button" data-clear-filter="${escapeHtml(pill[2] || pill[0].toLowerCase())}">
                        <i class="fas fa-filter"></i>
                        <span>${escapeHtml(pill[0])}: ${escapeHtml(pill[1])}</span>
                        <i class="fas fa-xmark"></i>
                    </button>
                `).join("")
                : `<span class="filter-chip"><i class="fas fa-circle-check"></i> No narrow filters active</span>`;
        }

        function renderResultsMeta(records) {
            const resultMetrics = [
                `<span class="repository-result-metric"><i class="fas fa-list-check"></i> ${records.length} shown</span>`,
                `<span class="repository-result-metric"><i class="fas fa-bookmark"></i> ${readSavedIds().length} saved</span>`,
                `<span class="repository-result-metric"><i class="fas fa-arrow-down-wide-short"></i> ${escapeHtml(document.getElementById("sortFilter").selectedOptions[0].textContent.replace("Sort: ", ""))}</span>`
            ];
            document.getElementById("resultsMetrics").innerHTML = resultMetrics.join("");
            document.getElementById("resultsHeading").textContent = records.length
                ? `${records.length} published stud${records.length === 1 ? "y" : "ies"} ready for review`
                : "No records matched the current filters";
            document.getElementById("resultsCopy").textContent = state.savedOnly
                ? "Reading list mode is active. Only your saved studies are shown."
                : "Use preview for a quick scan, or open the full record for deeper review.";
        }

        function renderCards(records) {
            const savedIds = readSavedIds();
            document.getElementById("cardView").innerHTML = records.map((record) => `
                <article class="feature-card">
                    <div class="repository-card-top">
                        <span class="dept-badge">${escapeHtml(record.deptLabel)}</span>
                        <button class="btn btn-outline small" type="button" onclick="toggleSave(${record.id})">
                            <i class="fas fa-bookmark"></i> ${savedIds.includes(record.id) ? "Saved" : "Save"}
                        </button>
                    </div>
                    <div>
                        <h3>${escapeHtml(record.title)}</h3>
                        <p><strong>${escapeHtml(record.focusArea)}</strong></p>
                        <p><small>${escapeHtml(record.authorsLabel)} | Adviser: ${escapeHtml(record.adviser)}</small></p>
                    </div>
                    <div class="repository-card-metrics">
                        <span class="repository-card-metric"><i class="fas fa-calendar-check"></i> ${record.year}</span>
                        <span class="repository-card-metric"><i class="fas fa-quote-right"></i> ${record.citations} citations</span>
                        <span class="repository-card-metric"><i class="fas fa-download"></i> ${record.downloads} downloads</span>
                    </div>
                    <p class="repository-card-summary">${escapeHtml(record.abstract)}</p>
                    <div class="repository-card-gap">
                        <strong>Research Gap</strong>
                        <p>${escapeHtml(record.researchGap)}</p>
                    </div>
                    <div class="repository-keywords">
                        ${record.keywords.slice(0, 3).map((keyword) => `<span class="keyword-chip">${escapeHtml(keyword)}</span>`).join("")}
                    </div>
                    <div class="repository-card-footer">
                        <span class="status-badge status-approved">${escapeHtml(record.status)} | ${escapeHtml(record.statusDetail)}</span>
                    </div>
                    <div class="repository-card-actions">
                        <button class="btn btn-outline small" type="button" onclick="openPreviewModal(${record.id})"><i class="fas fa-eye"></i> Preview</button>
                        <a class="btn btn-primary small" href="repository.html?id=${record.id}"><i class="fas fa-arrow-right"></i> Open Record</a>
                    </div>
                </article>
            `).join("");
        }

        function renderTable(records) {
            document.getElementById("tableViewBody").innerHTML = records.map((record) => `
                <tr>
                    <td>
                        <div class="table-title">
                            <strong>${escapeHtml(record.title)}</strong>
                            <small>${escapeHtml(record.authorsLabel)}</small>
                            <small>${escapeHtml(record.focusArea)}</small>
                        </div>
                    </td>
                    <td><span class="dept-badge">${escapeHtml(record.dept)}</span></td>
                    <td>${record.year}</td>
                    <td>
                        <div class="table-title">
                            <strong>${record.citations} citations</strong>
                            <small>${record.downloads} downloads</small>
                            <small>${escapeHtml(record.rating)}</small>
                        </div>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn btn-outline small" type="button" onclick="openPreviewModal(${record.id})">Preview</button>
                            <a class="btn btn-primary small" href="repository.html?id=${record.id}">Open</a>
                        </div>
                    </td>
                </tr>
            `).join("");
        }

        function updateView() {
            document.getElementById("cardView").style.display = state.view === "card" ? "grid" : "none";
            document.getElementById("tableView").style.display = state.view === "table" ? "block" : "none";
        }

        function renderRepository() {
            const records = getRecords();
            writeState();
            updateControls();
            renderKeywordChips();
            renderActiveFilters();
            renderResultsMeta(records);

            if (!records.length) {
                document.getElementById("emptyState").style.display = "block";
                document.getElementById("cardView").style.display = "none";
                document.getElementById("tableView").style.display = "none";
                return;
            }

            document.getElementById("emptyState").style.display = "none";
            renderCards(records);
            renderTable(records);
            updateView();
        }

        function resetFilters() {
            state.search = "";
            state.dept = "all";
            state.year = "all";
            state.type = "all";
            state.sort = "latest";
            state.savedOnly = false;
            state.keyword = "";
            renderRepository();
        }

        function clearFilter(filterKey) {
            switch (filterKey) {
                case "search":
                    state.search = "";
                    break;
                case "department":
                    state.dept = "all";
                    break;
                case "year":
                    state.year = "all";
                    break;
                case "type":
                    state.type = "all";
                    break;
                case "keyword":
                    state.keyword = "";
                    break;
                case "mode":
                    state.savedOnly = false;
                    break;
                default:
                    return;
            }

            renderRepository();
        }

        function toggleSave(id) {
            const savedIds = readSavedIds();
            const nextIds = savedIds.includes(id) ? savedIds.filter((value) => value !== id) : savedIds.concat(id);
            writeSavedIds(nextIds);
            renderRepository();
            showToast(nextIds.includes(id) ? "Study added to your reading list." : "Study removed from your reading list.");
        }

        function closeModal(id) {
            const modal = document.getElementById(id);
            if (modal) {
                modal.classList.remove("show");
            }
        }

        function openPreviewModal(id) {
            const record = repositoryData.find((item) => item.id === id);
            if (!record) {
                return;
            }

            document.getElementById("previewModalTitle").textContent = record.title;
            document.getElementById("previewModalSubtitle").textContent = `${record.deptLabel} | ${record.year} | ${record.type}`;
            document.getElementById("previewOpenRecordBtn").href = `repository.html?id=${record.id}`;
            document.getElementById("previewModalBody").innerHTML = `
                <section class="preview-panel">
                    <h4>Abstract Preview</h4>
                    <p>${escapeHtml(record.abstract)}</p>
                </section>
                <section class="preview-panel">
                    <h4>Research Gap</h4>
                    <p>${escapeHtml(record.researchGap)}</p>
                </section>
                <section class="preview-panel">
                    <h4>Repository Signal</h4>
                    <p>${record.citations} citations, ${record.downloads} downloads, last updated ${escapeHtml(record.lastUpdated)}.</p>
                </section>
            `;
            document.getElementById("previewModal").classList.add("show");
        }

        function bindEvents() {
            document.getElementById("searchInput").addEventListener("input", (event) => {
                state.search = event.target.value;
                renderRepository();
            });
            document.getElementById("deptFilter").addEventListener("change", (event) => {
                state.dept = event.target.value;
                renderRepository();
            });
            document.getElementById("yearFilter").addEventListener("change", (event) => {
                state.year = event.target.value;
                renderRepository();
            });
            document.getElementById("typeFilter").addEventListener("change", (event) => {
                state.type = event.target.value;
                renderRepository();
            });
            document.getElementById("sortFilter").addEventListener("change", (event) => {
                state.sort = event.target.value;
                renderRepository();
            });
            document.getElementById("savedOnlyBtn").addEventListener("click", () => {
                state.savedOnly = !state.savedOnly;
                renderRepository();
            });
            const savedOnlyHeroBtn = document.getElementById("savedOnlyHeroBtn");
            if (savedOnlyHeroBtn) {
                savedOnlyHeroBtn.addEventListener("click", () => {
                    state.savedOnly = !state.savedOnly;
                    renderRepository();
                });
            }
            document.getElementById("cardViewBtn").addEventListener("click", () => {
                state.view = "card";
                renderRepository();
            });
            document.getElementById("tableViewBtn").addEventListener("click", () => {
                state.view = "table";
                renderRepository();
            });
            document.getElementById("resetFiltersBtn").addEventListener("click", resetFilters);
            document.getElementById("emptyResetBtn").addEventListener("click", resetFilters);
            document.getElementById("keywordChips").addEventListener("click", (event) => {
                const button = event.target.closest("[data-keyword]");
                if (!button) return;
                const keyword = button.dataset.keyword;
                state.keyword = state.keyword === keyword ? "" : keyword;
                renderRepository();
            });
            document.getElementById("activeFilterPills").addEventListener("click", (event) => {
                const button = event.target.closest("[data-clear-filter]");
                if (!button) return;
                clearFilter(button.dataset.clearFilter);
            });
            document.querySelectorAll("[data-close-modal]").forEach((button) => {
                button.addEventListener("click", () => closeModal(button.dataset.closeModal));
            });
            document.getElementById("previewModal").addEventListener("click", (event) => {
                if (event.target.id === "previewModal") {
                    closeModal("previewModal");
                }
            });
        }

        Object.assign(window, { toggleSave, openPreviewModal });

        Object.assign(state, readState());
        bindEvents();
        renderRepository();

    }

    function initRepositoryDetailView() {
// Student repository detail interactions

        const READING_LIST_KEY = "capstoneSyncStudentReadingList";
        const repositoryData = Array.isArray(window.studentRepositoryData) ? window.studentRepositoryData : [];
        const params = new URLSearchParams(window.location.search);
        const recordId = Number(params.get("id"));
        let currentRecord = repositoryData.find((item) => item.id === recordId) || null;
        let activeDocumentIndex = null;

        function escapeHtml(value) {
            return String(value)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        function readJson(key, fallback) {
            try {
                const value = window.localStorage.getItem(key);
                return value ? JSON.parse(value) : fallback;
            } catch (error) {
                return fallback;
            }
        }

        function writeJson(key, value) {
            window.localStorage.setItem(key, JSON.stringify(value));
        }

        function readSavedIds() {
            return readJson(READING_LIST_KEY, []);
        }

        function writeSavedIds(ids) {
            writeJson(READING_LIST_KEY, ids);
        }

        function isSaved(id) {
            return readSavedIds().includes(id);
        }

        function sanitizeFilename(value) {
            return String(value)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
        }

        // Detail view reuses the same toast styling for a consistent feedback pattern.
        function showToast(message) {
            let toast = document.getElementById("pageToast");
            if (!toast) {
                toast = document.createElement("div");
                toast.id = "pageToast";
                toast.className = "toast-message";
                document.body.appendChild(toast);
            }

            toast.dataset.tone = "success";
            toast.textContent = message;
            toast.classList.add("show");
            window.clearTimeout(showToast.timeoutId);
            showToast.timeoutId = window.setTimeout(() => {
                toast.classList.remove("show");
            }, 2200);
        }

        function downloadTextFile(filename, content) {
            const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
        }

        function buildCitation(record) {
            const names = record.authors.map((author) => author.name).join(", ");
            return `${names} (${record.year}). ${record.title}. ${record.deptLabel} CapstoneSync Repository. ${record.academicYear}. Adviser: ${record.adviser}.`;
        }

        function getDocumentIcon(document) {
            const iconMap = {
                manuscript: "fa-file-lines",
                presentation: "fa-display",
                certificate: "fa-award",
                appendix: "fa-folder-open"
            };
            return iconMap[document.category] || "fa-file";
        }

        function getDocumentGuidance(document) {
            const guidance = {
                manuscript: {
                    heading: "Full Manuscript Focus",
                    summary: "Review the final problem statement, methodology, findings, and conclusion flow before deciding whether this study is a strong reference for your own topic.",
                    points: [
                        "Check whether the research gap overlaps with your planned scope.",
                        "Look at the technology stack and implementation context before reusing the same approach.",
                        "Use the final recommendations section to identify limitations you can improve on."
                    ]
                },
                presentation: {
                    heading: "Defense Presentation Focus",
                    summary: "This preview represents the condensed defense deck used during presentation and oral review.",
                    points: [
                        "Scan the objectives, architecture, and results sections for the most presentation-ready summary.",
                        "Compare how the team framed the value proposition against the full manuscript.",
                        "Review the key metrics and visuals to improve your own defense preparation."
                    ]
                },
                certificate: {
                    heading: "Completion Certificate Focus",
                    summary: "This document summarizes the study's completion and recognition trail inside the repository workflow.",
                    points: [
                        "Use this as proof that the repository entry already passed the publication stage.",
                        "Review the dates and completion status before citing the record as a finished study.",
                        "Check any award or milestone references tied to the record."
                    ]
                },
                appendix: {
                    heading: "Appendix Focus",
                    summary: "This supporting document usually contains implementation evidence, logs, architecture appendices, or supplementary artifacts.",
                    points: [
                        "Check whether the appendix includes evidence that helps you validate the practical setup.",
                        "Use supplementary diagrams or logs to understand the implementation limits.",
                        "Treat appendix materials as support for the main manuscript, not as a replacement for it."
                    ]
                }
            };

            return guidance[document.category] || {
                heading: "Repository Document Focus",
                summary: "This repository attachment provides additional context for the published study record.",
                points: [
                    "Review the document in relation to the manuscript and repository metadata.",
                    "Use the document only as a read-only student reference inside the repository.",
                    "Check the record details page for the full research summary."
                ]
            };
        }

        function buildDocumentPreview(record, document) {
            const guidance = getDocumentGuidance(document);
            const highlights = record.highlights.slice(0, 3);

            return `
                <div class="document-preview-shell">
                    <div class="preview-meta-row">
                        <span class="preview-meta-chip"><i class="fas ${getDocumentIcon(document)}"></i> ${escapeHtml(document.label)}</span>
                        <span class="preview-meta-chip"><i class="fas fa-file"></i> ${escapeHtml(document.type)}</span>
                        <span class="preview-meta-chip"><i class="fas fa-weight-scale"></i> ${escapeHtml(document.size)}</span>
                        <span class="preview-meta-chip"><i class="fas fa-lock"></i> Student read-only preview</span>
                    </div>
                    <section class="document-preview-panel">
                        <h4>Repository Context</h4>
                        <p><strong>${escapeHtml(record.title)}</strong> is filed under ${escapeHtml(record.deptLabel)} for academic year ${escapeHtml(record.academicYear)}. Adviser: ${escapeHtml(record.adviser)}. Repository ID: ${escapeHtml(record.repositoryId)}.</p>
                    </section>
                    <section class="document-preview-panel">
                        <h4>${escapeHtml(guidance.heading)}</h4>
                        <p>${escapeHtml(guidance.summary)}</p>
                    </section>
                    <section class="document-preview-panel">
                        <h4>What To Review</h4>
                        <ul>
                            ${guidance.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}
                        </ul>
                    </section>
                    <section class="document-preview-panel">
                        <h4>Research Signals</h4>
                        <ul>
                            <li>${record.citations} citations and ${record.downloads} repository downloads as of ${escapeHtml(record.lastUpdated)}.</li>
                            <li>Defense completed on ${escapeHtml(record.defenseDate)} at ${escapeHtml(record.defenseVenue)} with a rating of ${escapeHtml(record.rating)}.</li>
                            <li>Implementation context: ${escapeHtml(record.implementationLocation)}.</li>
                        </ul>
                    </section>
                    <section class="document-preview-panel">
                        <h4>Highlights</h4>
                        <ul>
                            ${highlights.map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join("")}
                        </ul>
                    </section>
                </div>
            `;
        }

        function buildRecordSummary(record) {
            const documentList = record.documents.map((document) => `- ${document.label} (${document.type}, ${document.size})`).join("\r\n");
            const highlightList = record.highlights.map((highlight) => `- ${highlight}`).join("\r\n");
            const keywordList = record.keywords.join(", ");

            return [
                `CAPSTONESYNC STUDY RECORD`,
                ``,
                `Title: ${record.title}`,
                `Repository ID: ${record.repositoryId}`,
                `Department: ${record.deptLabel}`,
                `Academic Year: ${record.academicYear}`,
                `Type: ${record.type}`,
                `Focus Area: ${record.focusArea}`,
                `Authors: ${record.authors.map((author) => `${author.name} (${author.role})`).join("; ")}`,
                `Adviser: ${record.adviser}`,
                `Defense: ${record.defenseDate} at ${record.defenseVenue}`,
                `Rating: ${record.rating}`,
                `Access Level: ${record.accessLevel}`,
                `Status: ${record.status} - ${record.statusDetail}`,
                `Citations: ${record.citations}`,
                `Downloads: ${record.downloads}`,
                `Last Updated: ${record.lastUpdated}`,
                `Implementation Location: ${record.implementationLocation}`,
                `Transfer Partner: ${record.transferPartner}`,
                `Transfer Status: ${record.transferStatus}`,
                `Impact: ${record.impact}`,
                `Technologies: ${record.technologies}`,
                `Keywords: ${keywordList}`,
                ``,
                `Abstract:`,
                record.abstract,
                ``,
                `Research Gap:`,
                record.researchGap,
                ``,
                `Highlights:`,
                highlightList,
                ``,
                `Available Documents:`,
                documentList,
                ``,
                `Citation:`,
                buildCitation(record)
            ].join("\r\n");
        }

        function buildDocumentSummary(record, document) {
            const guidance = getDocumentGuidance(document);
            return [
                `CAPSTONESYNC REPOSITORY DOCUMENT SUMMARY`,
                ``,
                `Study Title: ${record.title}`,
                `Repository ID: ${record.repositoryId}`,
                `Document: ${document.label}`,
                `Category: ${document.category}`,
                `Type: ${document.type}`,
                `Size: ${document.size}`,
                `Department: ${record.deptLabel}`,
                `Academic Year: ${record.academicYear}`,
                `Adviser: ${record.adviser}`,
                ``,
                `${guidance.heading}:`,
                guidance.summary,
                ``,
                `What To Review:`,
                guidance.points.map((point) => `- ${point}`).join("\r\n"),
                ``,
                `Research Gap:`,
                record.researchGap,
                ``,
                `Impact:`,
                record.impact
            ].join("\r\n");
        }

        function getRelatedRecords(record) {
            return repositoryData
                .filter((item) => item.id !== record.id)
                .map((item) => {
                    const keywordOverlap = item.keywords.filter((keyword) => record.keywords.includes(keyword)).length;
                    let score = keywordOverlap;
                    if (item.dept === record.dept) score += 3;
                    if (item.type === record.type) score += 2;
                    if (item.focusArea === record.focusArea) score += 2;
                    return { item, score };
                })
                .filter((entry) => entry.score > 0)
                .sort((left, right) => right.score - left.score || right.item.year - left.item.year)
                .slice(0, 4)
                .map((entry) => entry.item);
        }

        function getAdjacentRecords(id) {
            const index = repositoryData.findIndex((item) => item.id === id);
            return {
                previous: index > 0 ? repositoryData[index - 1] : null,
                next: index >= 0 && index < repositoryData.length - 1 ? repositoryData[index + 1] : null
            };
        }

        function renderNotFound() {
            document.getElementById("recordContent").innerHTML = `
                <section class="detail-empty">
                    <div class="section-kicker"><i class="fas fa-circle-exclamation"></i> Record unavailable</div>
                    <h2>Study record not found</h2>
                    <p>The requested repository record does not exist in the current student dataset or the link is missing a valid record ID.</p>
                    <div class="record-hero-actions">
                        <a class="btn btn-primary" href="repository.html"><i class="fas fa-arrow-left"></i> Back to Repository</a>
                    </div>
                </section>
            `;
        }

        function renderRecord() {
            if (!currentRecord) {
                renderNotFound();
                return;
            }

            const relatedRecords = getRelatedRecords(currentRecord);
            const adjacent = getAdjacentRecords(currentRecord.id);
            const saved = isSaved(currentRecord.id);
            const technologyChips = currentRecord.technologies.split(",").map((item) => item.trim()).filter(Boolean);

            document.title = `CapstoneSync | ${currentRecord.title}`;
            document.getElementById("recordContent").innerHTML = `
                <div class="record-shell">
                    <a class="record-back-link" href="repository.html"><i class="fas fa-arrow-left"></i> Back to Repository</a>

                    <section class="record-hero">
                        <article class="record-hero-card is-primary">
                            <div class="section-kicker"><i class="fas fa-book-open-reader"></i> Published Student Reference</div>
                            <div class="record-badge-row">
                                <span class="record-badge"><i class="fas fa-building"></i> ${escapeHtml(currentRecord.deptLabel)}</span>
                                <span class="status-badge status-approved"><i class="fas fa-circle-check"></i> ${escapeHtml(currentRecord.status)} | ${escapeHtml(currentRecord.statusDetail)}</span>
                                <span class="record-badge"><i class="fas fa-shield-halved"></i> ${escapeHtml(currentRecord.accessLevel)}</span>
                            </div>
                            <h2>${escapeHtml(currentRecord.title)}</h2>
                            <p class="record-subtitle">${escapeHtml(currentRecord.abstract)}</p>
                            <div class="record-hero-meta">
                                <span class="record-meta-pill"><i class="fas fa-barcode"></i> ${escapeHtml(currentRecord.repositoryId)}</span>
                                <span class="record-meta-pill"><i class="fas fa-layer-group"></i> ${escapeHtml(currentRecord.focusArea)}</span>
                                <span class="record-meta-pill"><i class="fas fa-calendar-days"></i> ${escapeHtml(currentRecord.academicYear)}</span>
                                <span class="record-meta-pill"><i class="fas fa-diagram-project"></i> ${escapeHtml(currentRecord.type)}</span>
                            </div>
                            <div class="record-hero-actions">
                                <button class="btn ${saved ? "btn-primary" : "btn-outline"}" type="button" data-action="toggle-save">
                                    <i class="fas fa-bookmark"></i> ${saved ? "Saved to Reading List" : "Save to Reading List"}
                                </button>
                                <button class="btn btn-outline" type="button" data-action="copy-citation">
                                    <i class="fas fa-quote-right"></i> Copy Citation
                                </button>
                                <button class="btn btn-outline" type="button" data-action="download-record">
                                    <i class="fas fa-download"></i> Download Summary
                                </button>
                            </div>
                        </article>

                        <aside class="hero-side-stack">
                            <article class="hero-side-card">
                                <h3>Repository Signal</h3>
                                <p>Use repository activity and defense context to decide whether this study is a strong reference for your own topic.</p>
                                <div class="record-stat-list">
                                    <div class="record-stat-item">
                                        <strong>${currentRecord.citations}</strong>
                                        <span>Citations logged</span>
                                    </div>
                                    <div class="record-stat-item">
                                        <strong>${currentRecord.downloads}</strong>
                                        <span>Repository downloads</span>
                                    </div>
                                    <div class="record-stat-item">
                                        <strong>${escapeHtml(currentRecord.rating)}</strong>
                                        <span>Defense rating</span>
                                    </div>
                                    <div class="record-stat-item">
                                        <strong>${escapeHtml(currentRecord.lastUpdated)}</strong>
                                        <span>Last metadata update</span>
                                    </div>
                                </div>
                            </article>
                            <article class="hero-side-card">
                                <h3>Quick Review Notes</h3>
                                <ul class="detail-list">
                                    <li>Read the research gap before reusing the same problem framing.</li>
                                    <li>Compare the implementation location and partner context with your own project environment.</li>
                                    <li>Start from the manuscript, then use appendices or presentations for proof and supporting detail.</li>
                                </ul>
                            </article>
                        </aside>
                    </section>

                    <section class="record-stat-grid">
                        <article class="record-stat-card">
                            <div class="record-stat-card-top">
                                <span class="record-stat-icon"><i class="fas fa-calendar-check"></i></span>
                                <span class="record-stat-label">Defense completion</span>
                            </div>
                            <strong>${escapeHtml(currentRecord.defenseDate)}</strong>
                            <span>Final defense date recorded in the repository entry</span>
                        </article>
                        <article class="record-stat-card">
                            <div class="record-stat-card-top">
                                <span class="record-stat-icon"><i class="fas fa-location-dot"></i></span>
                                <span class="record-stat-label">Defense venue</span>
                            </div>
                            <strong>${escapeHtml(currentRecord.defenseVenue)}</strong>
                            <span>Venue logged for the completed defense session</span>
                        </article>
                        <article class="record-stat-card">
                            <div class="record-stat-card-top">
                                <span class="record-stat-icon"><i class="fas fa-diagram-project"></i></span>
                                <span class="record-stat-label">Transfer status</span>
                            </div>
                            <strong>${escapeHtml(currentRecord.transferStatus)}</strong>
                            <span>Current transfer, deployment, or review position</span>
                        </article>
                        <article class="record-stat-card">
                            <div class="record-stat-card-top">
                                <span class="record-stat-icon"><i class="fas fa-folder-open"></i></span>
                                <span class="record-stat-label">Approved files</span>
                            </div>
                            <strong>${currentRecord.documents.length} file${currentRecord.documents.length === 1 ? "" : "s"}</strong>
                            <span>Published repository attachments available to students</span>
                        </article>
                    </section>

                    <section class="record-layout">
                        <div class="detail-column">
                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Record Profile</span>
                                        <h3>Study Snapshot</h3>
                                    </div>
                                    <p class="detail-panel-copy">Core metadata for quick reference, scoping, and citation checking.</p>
                                </div>
                                <dl class="meta-definition-list">
                                    <div>
                                        <dt>Repository ID</dt>
                                        <dd>${escapeHtml(currentRecord.repositoryId)}</dd>
                                    </div>
                                    <div>
                                        <dt>Department</dt>
                                        <dd>${escapeHtml(currentRecord.deptLabel)}</dd>
                                    </div>
                                    <div>
                                        <dt>Focus Area</dt>
                                        <dd>${escapeHtml(currentRecord.focusArea)}</dd>
                                    </div>
                                    <div>
                                        <dt>System Type</dt>
                                        <dd>${escapeHtml(currentRecord.type)}</dd>
                                    </div>
                                    <div>
                                        <dt>Academic Year</dt>
                                        <dd>${escapeHtml(currentRecord.academicYear)}</dd>
                                    </div>
                                    <div>
                                        <dt>Adviser</dt>
                                        <dd>${escapeHtml(currentRecord.adviser)}</dd>
                                    </div>
                                    <div>
                                        <dt>Implementation</dt>
                                        <dd>${escapeHtml(currentRecord.implementationLocation)}</dd>
                                    </div>
                                    <div>
                                        <dt>Access Level</dt>
                                        <dd>${escapeHtml(currentRecord.accessLevel)}</dd>
                                    </div>
                                </dl>
                            </article>

                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Research Framing</span>
                                        <h3>Research Abstract and Gap</h3>
                                    </div>
                                    <p class="detail-panel-copy">Read these first before reusing the same problem framing or methodology.</p>
                                </div>
                                <div class="panel-grid detail-reading-grid">
                                    <div class="detail-reading-card">
                                        <h4>Abstract</h4>
                                        <p>${escapeHtml(currentRecord.abstract)}</p>
                                    </div>
                                    <div class="detail-reading-card detail-reading-card--accent">
                                        <h4>Research Gap</h4>
                                        <p>${escapeHtml(currentRecord.researchGap)}</p>
                                    </div>
                                </div>
                            </article>

                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Repository Files</span>
                                        <h3>Available Documents</h3>
                                    </div>
                                    <span class="panel-count">${currentRecord.documents.length} file${currentRecord.documents.length === 1 ? "" : "s"}</span>
                                </div>
                                <p class="support-copy">Documents remain read-only in the student workspace. Preview opens a repository reader panel and download exports a structured summary for note-taking.</p>
                                <ul class="document-list">
                                    ${currentRecord.documents.map((document, index) => `
                                        <li class="document-card">
                                            <div class="document-card-top">
                                                <div>
                                                    <strong><i class="fas ${getDocumentIcon(document)}"></i> ${escapeHtml(document.label)}</strong>
                                                    <p class="document-hint">Category: ${escapeHtml(document.category)} | Format: ${escapeHtml(document.type)}</p>
                                                </div>
                                                <span class="status-badge status-approved"><i class="fas fa-circle-check"></i> Approved</span>
                                            </div>
                                            <div class="document-meta">
                                                <span><i class="fas fa-weight-scale"></i> ${escapeHtml(document.size)}</span>
                                                <span><i class="fas fa-calendar"></i> ${escapeHtml(currentRecord.lastUpdated)}</span>
                                                <span><i class="fas fa-book-open"></i> Student preview enabled</span>
                                            </div>
                                            <div class="document-actions">
                                                <button class="btn btn-outline" type="button" data-action="open-document" data-doc-index="${index}">
                                                    <i class="fas fa-eye"></i> Preview
                                                </button>
                                                <button class="btn btn-primary" type="button" data-action="download-document" data-doc-index="${index}">
                                                    <i class="fas fa-download"></i> Download Summary
                                                </button>
                                            </div>
                                        </li>
                                    `).join("")}
                                </ul>
                            </article>

                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Cross-Reference</span>
                                        <h3>Related Studies</h3>
                                    </div>
                                    <span class="panel-count">${relatedRecords.length} match${relatedRecords.length === 1 ? "" : "es"}</span>
                                </div>
                                <p class="support-copy">These records share the same department, type, focus area, or keyword profile.</p>
                                ${relatedRecords.length ? `
                                    <div class="related-grid">
                                        ${relatedRecords.map((record) => `
                                            <article class="related-card">
                                                <div class="related-card-top">
                                                    <div>
                                                        <strong>${escapeHtml(record.title)}</strong>
                                                        <div class="related-meta">
                                                            <span><i class="fas fa-building"></i> ${escapeHtml(record.dept)}</span>
                                                            <span><i class="fas fa-layer-group"></i> ${escapeHtml(record.type)}</span>
                                                            <span><i class="fas fa-calendar-days"></i> ${record.year}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p>${escapeHtml(record.researchGap)}</p>
                                                <div class="related-actions">
                                                    <a class="btn btn-outline" href="repository.html?id=${record.id}">
                                                        <i class="fas fa-arrow-right"></i> Open Record
                                                    </a>
                                                </div>
                                            </article>
                                        `).join("")}
                                    </div>
                                ` : `<p>No related studies were matched in the current mock dataset.</p>`}
                            </article>
                        </div>

                        <aside class="detail-side-column">
                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Project Team</span>
                                        <h3>Authors and Adviser</h3>
                                    </div>
                                    <span class="panel-count">${currentRecord.authors.length + 1} people</span>
                                </div>
                                <ul class="author-list">
                                    ${currentRecord.authors.map((author) => `
                                        <li class="author-item">
                                            <strong>${escapeHtml(author.name)}</strong>
                                            <div class="author-role">${escapeHtml(author.role)}</div>
                                        </li>
                                    `).join("")}
                                    <li class="author-item">
                                        <strong>${escapeHtml(currentRecord.adviser)}</strong>
                                        <div class="author-role">Adviser</div>
                                    </li>
                                </ul>
                            </article>

                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Research Tags</span>
                                        <h3>Keywords and Technology Stack</h3>
                                    </div>
                                    <p class="detail-panel-copy">Use these to compare overlap with your own title, tools, and implementation scope.</p>
                                </div>
                                <div class="stack-block">
                                    <span class="detail-inline-label">Keywords</span>
                                    <div class="chip-list">
                                        ${currentRecord.keywords.map((keyword) => `
                                            <span class="keyword-chip"><i class="fas fa-hashtag"></i> ${escapeHtml(keyword)}</span>
                                        `).join("")}
                                    </div>
                                </div>
                                <div class="stack-block">
                                    <span class="detail-inline-label">Technology Stack</span>
                                    <div class="chip-list">
                                        ${technologyChips.map((item) => `
                                            <span class="focus-chip"><i class="fas fa-microchip"></i> ${escapeHtml(item)}</span>
                                        `).join("")}
                                    </div>
                                </div>
                            </article>

                            <article class="detail-panel">
                                <div class="detail-panel-head">
                                    <div>
                                        <span class="detail-panel-kicker">Outcomes</span>
                                        <h3>Highlights and Impact</h3>
                                    </div>
                                    <p class="detail-panel-copy">Use these notes to judge maturity, deployment context, and institutional relevance.</p>
                                </div>
                                <div class="impact-grid">
                                    <div class="impact-card">
                                        <span class="detail-inline-label">Project Highlights</span>
                                        <ul class="detail-list">
                                            ${currentRecord.highlights.map((highlight) => `
                                                <li>${escapeHtml(highlight)}</li>
                                            `).join("")}
                                        </ul>
                                    </div>
                                    <div class="impact-card">
                                        <span class="detail-inline-label">Transfer and Impact Summary</span>
                                        <div class="meta-definition-list meta-definition-list--single">
                                            <div>
                                                <dt>Transfer Partner</dt>
                                                <dd>${escapeHtml(currentRecord.transferPartner)}</dd>
                                            </div>
                                            <div>
                                                <dt>Transfer Status</dt>
                                                <dd>${escapeHtml(currentRecord.transferStatus)}</dd>
                                            </div>
                                            <div>
                                                <dt>Measured Impact</dt>
                                                <dd>${escapeHtml(currentRecord.impact)}</dd>
                                            </div>
                                            <div>
                                                <dt>Authors Label</dt>
                                                <dd>${escapeHtml(currentRecord.authorsLabel)}</dd>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </article>

                            <article class="record-nav-card ${adjacent.previous ? "" : "disabled"}">
                                <div class="record-nav-header">
                                    <div>
                                        <strong>Previous Record</strong>
                                        <p>${adjacent.previous ? escapeHtml(adjacent.previous.title) : "This is the first record in the current dataset."}</p>
                                    </div>
                                </div>
                                <div class="record-nav-actions">
                                    ${adjacent.previous ? `
                                        <a class="btn btn-outline" href="repository.html?id=${adjacent.previous.id}">
                                            <i class="fas fa-arrow-left"></i> Open Previous
                                        </a>
                                    ` : `
                                        <button class="btn btn-outline" type="button" disabled>
                                            <i class="fas fa-arrow-left"></i> No Previous Record
                                        </button>
                                    `}
                                </div>
                            </article>

                            <article class="record-nav-card ${adjacent.next ? "" : "disabled"}">
                                <div class="record-nav-header">
                                    <div>
                                        <strong>Next Record</strong>
                                        <p>${adjacent.next ? escapeHtml(adjacent.next.title) : "This is the last record in the current dataset."}</p>
                                    </div>
                                </div>
                                <div class="record-nav-actions">
                                    ${adjacent.next ? `
                                        <a class="btn btn-primary" href="repository.html?id=${adjacent.next.id}">
                                            <i class="fas fa-arrow-right"></i> Open Next
                                        </a>
                                    ` : `
                                        <button class="btn btn-primary" type="button" disabled>
                                            <i class="fas fa-arrow-right"></i> No Next Record
                                        </button>
                                    `}
                                </div>
                            </article>
                        </aside>
                    </section>
                </div>
            `;
        }

        function toggleSave() {
            if (!currentRecord) {
                return;
            }

            const savedIds = readSavedIds();
            const nextIds = savedIds.includes(currentRecord.id)
                ? savedIds.filter((id) => id !== currentRecord.id)
                : savedIds.concat(currentRecord.id);

            writeSavedIds(nextIds);
            renderRecord();
            showToast(nextIds.includes(currentRecord.id) ? "Study added to your reading list." : "Study removed from your reading list.");
        }

        async function copyCitation() {
            if (!currentRecord) {
                return;
            }

            const citation = buildCitation(currentRecord);

            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(citation);
                } else {
                    const helper = document.createElement("textarea");
                    helper.value = citation;
                    document.body.appendChild(helper);
                    helper.select();
                    document.execCommand("copy");
                    helper.remove();
                }
                showToast("Citation copied to clipboard.");
            } catch (error) {
                showToast("Clipboard copy is not available in this browser.");
            }
        }

        function downloadRecordSummary() {
            if (!currentRecord) {
                return;
            }

            downloadTextFile(
                `${sanitizeFilename(currentRecord.title)}-record-summary.txt`,
                buildRecordSummary(currentRecord)
            );
            showToast("Study record summary downloaded.");
        }

        function closeModal(id) {
            const modal = document.getElementById(id);
            if (modal) {
                modal.classList.remove("show");
            }
        }

        function openDocumentModal(index) {
            if (!currentRecord || !currentRecord.documents[index]) {
                return;
            }

            const documentRecord = currentRecord.documents[index];
            activeDocumentIndex = index;
            document.getElementById("documentModalTitle").textContent = documentRecord.label;
            document.getElementById("documentModalSubtitle").textContent = `${currentRecord.repositoryId} | ${currentRecord.deptLabel} | ${documentRecord.type}`;
            document.getElementById("documentModalBody").innerHTML = buildDocumentPreview(currentRecord, documentRecord);
            document.getElementById("documentDownloadBtn").textContent = `Download ${documentRecord.label} Summary`;
            document.getElementById("documentModal").classList.add("show");
        }

        function downloadDocumentSummary(index) {
            if (!currentRecord || !currentRecord.documents[index]) {
                return;
            }

            const documentRecord = currentRecord.documents[index];
            downloadTextFile(
                `${sanitizeFilename(currentRecord.title)}-${sanitizeFilename(documentRecord.label)}-summary.txt`,
                buildDocumentSummary(currentRecord, documentRecord)
            );
            showToast(`${documentRecord.label} summary downloaded.`);
        }

        function bindEvents() {
            document.getElementById("recordContent").addEventListener("click", (event) => {
                const actionTarget = event.target.closest("[data-action]");
                if (!actionTarget) {
                    return;
                }

                const action = actionTarget.dataset.action;
                const docIndex = Number(actionTarget.dataset.docIndex);

                if (action === "toggle-save") {
                    toggleSave();
                }
                if (action === "copy-citation") {
                    copyCitation();
                }
                if (action === "download-record") {
                    downloadRecordSummary();
                }
                if (action === "open-document") {
                    openDocumentModal(docIndex);
                }
                if (action === "download-document") {
                    downloadDocumentSummary(docIndex);
                }
            });

            document.querySelectorAll("[data-close-modal]").forEach((button) => {
                button.addEventListener("click", () => closeModal(button.dataset.closeModal));
            });

            document.getElementById("documentModal").addEventListener("click", (event) => {
                if (event.target.id === "documentModal") {
                    closeModal("documentModal");
                }
            });

            document.getElementById("documentDownloadBtn").addEventListener("click", () => {
                if (activeDocumentIndex !== null) {
                    downloadDocumentSummary(activeDocumentIndex);
                }
            });
        }

        bindEvents();
        renderRecord();

    }

    const activeId = new URLSearchParams(window.location.search).get('id');
    const mode = activeId ? 'detail' : 'list';
    setPageMode(mode);

    if (mode === 'detail') {
        initRepositoryDetailView();
    } else {
        initRepositoryListView();
    }
})();
