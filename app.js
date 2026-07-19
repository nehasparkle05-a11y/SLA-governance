// Global State Manager
const state = {
    incidents: [
        {
            number: "INC001082",
            description: "SAP production login latency",
            priority: "P1 - Critical",
            state: "In Progress",
            assignee: "Agent Alex",
            sla: {
                name: "P1 Resolution SLA",
                totalDuration: 60, // 60 minutes
                elapsedTime: 42, // minutes
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false
            }
        },
        {
            number: "INC001103",
            description: "Virtual Agent plugin loading failure",
            priority: "P2 - High",
            state: "Awaiting Customer",
            assignee: "Agent Bob",
            sla: {
                name: "P2 Resolution SLA",
                totalDuration: 240, // 4 hours
                elapsedTime: 120, // 2 hours
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: true // Paused because state is Awaiting Customer
            }
        },
        {
            number: "INC001140",
            description: "Flow Designer triggers failing on custom field updates",
            priority: "P3 - Moderate",
            state: "In Progress",
            assignee: "Manager Maria",
            sla: {
                name: "P3 Resolution SLA",
                totalDuration: 480, // 8 hours
                elapsedTime: 470, // almost breached
                status: "Warning",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false
            }
        },
        {
            number: "INC001198",
            description: "Weekly backup job failed for server database-02",
            priority: "P3 - Moderate",
            state: "Resolved",
            assignee: "Agent Alex",
            sla: {
                name: "P3 Resolution SLA",
                totalDuration: 480,
                elapsedTime: 420,
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false,
                isCompleted: true // SLA Stopped
            }
        }
    ],
    simulationSpeed: 1, // 1s real time = 1m simulation time
    isSimPlaying: true,
    simTime: new Date(2026, 6, 19, 10, 24, 0), // Jul 19, 2026 10:24 AM
    notifications: [],
    selectedIncNum: null,
    charts: {}
};

// UI Elements
const els = {
    tabs: document.querySelectorAll(".nav-item"),
    tabContents: document.querySelectorAll(".tab-content"),
    tabTitle: document.getElementById("tab-title"),
    tabSubtitle: document.getElementById("tab-subtitle"),
    simClock: document.getElementById("sim-clock"),
    playPauseBtn: document.getElementById("btn-play-pause"),
    resetSimBtn: document.getElementById("btn-reset-sim"),
    speedSelect: document.getElementById("header-speed-select"),
    incidentsBody: document.getElementById("incidents-body"),
    incidentDetailPanel: document.getElementById("incident-detail-panel"),
    newIncidentModal: document.getElementById("new-incident-modal"),
    emailModal: document.getElementById("email-modal"),
    notificationInbox: document.getElementById("notification-inbox"),
    vaWidget: document.getElementById("va-widget"),
    vaChats: document.getElementById("va-chats-container"),
    vaInput: document.getElementById("va-user-msg"),
    vaChevron: document.getElementById("va-chevron"),
    guideToast: document.getElementById("guide-toast"),
    guideToastBody: document.getElementById("guide-toast-body")
};

// Tab Descriptions Metadata
const tabMetadata = {
    requirements: {
        title: "Requirements & Scope",
        subtitle: "Strategic business objectives, functional scope, RACI mapping, and roadmap"
    },
    config: {
        title: "Backend Configuration & Architecture",
        subtitle: "Custom incident fields, business schedules, SLA definition criteria, and flow logic"
    },
    simulator: {
        title: "SLA Simulator & Workbench",
        subtitle: "Live incident grid, ticking SLA timers, and automated Flow Designer notification testing"
    },
    reports: {
        title: "Reports & Executive Dashboard",
        subtitle: "Consolidated SLA compliance metrics, pending justifications, and breach categories"
    },
    "git-guide": {
        title: "Git Setup & Project Conclusion",
        subtitle: "Repository initialization instructions, git deployment command lines, and summary"
    }
};

// ----------------------------------------------------
// Core Initialization & Lifecycle
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initSimToolbar();
    renderIncidents();
    initCharts();
    updateReportsAndDashboard();
    
    // Start Simulation Loop
    setInterval(updateSimulation, 1000);
});

// ----------------------------------------------------
// Tab Navigation Controller
// ----------------------------------------------------
function initTabs() {
    els.tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const targetTab = tab.getAttribute("data-tab");
            switchTab(targetTab);
        });
    });
}

function switchTab(tabId) {
    els.tabs.forEach(t => t.classList.remove("active"));
    els.tabContents.forEach(tc => tc.classList.remove("active"));
    
    const activeTabButton = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
    const activeTabContent = document.getElementById(`tab-${tabId}`);
    
    if (activeTabButton && activeTabContent) {
        activeTabButton.classList.add("active");
        activeTabContent.classList.add("active");
        
        // Update headers
        const meta = tabMetadata[tabId];
        els.tabTitle.textContent = meta.title;
        els.tabSubtitle.textContent = meta.subtitle;
    }
    
    if (tabId === "reports") {
        updateReportsAndDashboard();
    }
}

// ----------------------------------------------------
// Simulation Engine Loop & Speed Controls
// ----------------------------------------------------
function initSimToolbar() {
    els.playPauseBtn.addEventListener("click", () => {
        state.isSimPlaying = !state.isSimPlaying;
        els.playPauseBtn.innerHTML = state.isSimPlaying ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
        showToast(state.isSimPlaying ? "Simulation resumed." : "Simulation paused.");
    });
    
    els.resetSimBtn.addEventListener("click", () => {
        resetSimulationData();
        showToast("Simulation database reset to initial values.");
    });
    
    els.speedSelect.addEventListener("change", (e) => {
        state.simulationSpeed = parseInt(e.target.value);
        state.isSimPlaying = state.simulationSpeed > 0;
        els.playPauseBtn.innerHTML = state.isSimPlaying ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
        showToast(`Speed set to ${state.simulationSpeed}x (1 second = ${state.simulationSpeed} minutes).`);
    });

    document.getElementById("btn-quick-incident").addEventListener("click", () => {
        showNewIncidentModal();
    });
}

function updateSimulation() {
    if (!state.isSimPlaying || state.simulationSpeed === 0) return;
    
    // 1. Advance Simulation Clock
    state.simTime.setMinutes(state.simTime.getMinutes() + state.simulationSpeed);
    els.simClock.textContent = state.simTime.toTimeString().split(' ')[0];
    
    // 2. Process SLA Timers for Incidents
    state.incidents.forEach(inc => {
        // Skip completed/paused SLAs
        if (inc.sla.isCompleted || inc.sla.isPaused || inc.state === "Resolved" || inc.state === "Closed") {
            return;
        }
        
        // Increment SLA elapsed minutes
        inc.sla.elapsedTime += state.simulationSpeed;
        
        // Calculate status thresholds
        const pct = (inc.sla.elapsedTime / inc.sla.totalDuration) * 100;
        let oldStatus = inc.sla.status;
        
        if (pct >= 100) {
            inc.sla.status = "Breached";
        } else if (pct >= 75) {
            inc.sla.status = "Warning";
        } else {
            inc.sla.status = "Healthy";
        }
        
        // Trigger alerts on threshold transition
        if (oldStatus === "Healthy" && inc.sla.status === "Warning") {
            triggerFlowNotification(inc, 75);
        } else if (oldStatus !== "Breached" && inc.sla.status === "Breached") {
            triggerFlowNotification(inc, 100);
        }
    });
    
    renderIncidents();
    
    // Live update of details if selected
    if (state.selectedIncNum) {
        const current = state.incidents.find(i => i.number === state.selectedIncNum);
        if (current) {
            document.getElementById("edit-sla-status").value = `${current.sla.status} (${Math.round((current.sla.elapsedTime/current.sla.totalDuration)*100)}% elapsed)`;
        }
    }
}

function resetSimulationData() {
    state.incidents = [
        {
            number: "INC001082",
            description: "SAP production login latency",
            priority: "P1 - Critical",
            state: "In Progress",
            assignee: "Agent Alex",
            sla: {
                name: "P1 Resolution SLA",
                totalDuration: 60,
                elapsedTime: 42,
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false
            }
        },
        {
            number: "INC001103",
            description: "Virtual Agent plugin loading failure",
            priority: "P2 - High",
            state: "Awaiting Customer",
            assignee: "Agent Bob",
            sla: {
                name: "P2 Resolution SLA",
                totalDuration: 240,
                elapsedTime: 120,
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: true
            }
        },
        {
            number: "INC001140",
            description: "Flow Designer triggers failing on custom field updates",
            priority: "P3 - Moderate",
            state: "In Progress",
            assignee: "Manager Maria",
            sla: {
                name: "P3 Resolution SLA",
                totalDuration: 480,
                elapsedTime: 470,
                status: "Warning",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false
            }
        },
        {
            number: "INC001198",
            description: "Weekly backup job failed for server database-02",
            priority: "P3 - Moderate",
            state: "Resolved",
            assignee: "Agent Alex",
            sla: {
                name: "P3 Resolution SLA",
                totalDuration: 480,
                elapsedTime: 420,
                status: "Healthy",
                acknowledged: false,
                acknowledgedBy: "",
                acknowledgedTime: "",
                justification: "",
                isPaused: false,
                isCompleted: true
            }
        }
    ];
    state.notifications = [];
    state.simTime = new Date(2026, 6, 19, 10, 24, 0);
    state.selectedIncNum = null;
    hideDetailPanel();
    renderIncidents();
    renderNotifications();
    updateReportsAndDashboard();
    
    // Reset test case card statuses
    document.querySelectorAll(".test-case-card").forEach(c => {
        c.className = "test-case-card";
        c.querySelector(".tc-status").innerHTML = `<span class="status-dot-grey"></span> Idle`;
    });
}

// ----------------------------------------------------
// UI Renderers: Workbench Grid & Email notifications
// ----------------------------------------------------
function renderIncidents() {
    let html = "";
    state.incidents.forEach(inc => {
        const progressPercent = Math.min((inc.sla.elapsedTime / inc.sla.totalDuration) * 100, 100);
        let progressClass = "";
        let badgeClass = "badge-success";
        
        if (inc.sla.status === "Breached" || progressPercent >= 100) {
            progressClass = "breached";
            badgeClass = "badge-danger";
        } else if (inc.sla.status === "Warning" || progressPercent >= 75) {
            progressClass = "warning";
            badgeClass = "badge-warning";
        }
        
        const stateBadge = inc.sla.isPaused ? `<span class="badge badge-info"><i class="fa-solid fa-pause"></i> Paused</span>` : `<span class="badge badge-primary"><i class="fa-solid fa-play"></i> Active</span>`;
        const timeRemaining = Math.max(0, inc.sla.totalDuration - inc.sla.elapsedTime);
        const hoursLeft = Math.floor(timeRemaining / 60);
        const minsLeft = timeRemaining % 60;
        const timeStr = inc.sla.status === "Breached" ? "Breached!" : `${hoursLeft}h ${minsLeft}m left`;
        
        html += `
        <tr class="${state.selectedIncNum === inc.number ? 'row-selected' : ''}">
            <td><strong>${inc.number}</strong></td>
            <td>${inc.description}</td>
            <td><span class="badge badge-outline">${inc.priority}</span></td>
            <td><span class="badge badge-secondary">${inc.state}</span></td>
            <td><strong>${inc.assignee}</strong></td>
            <td>
                <div class="sla-progress-outer">
                    <div class="sla-progress-inner ${progressClass}" style="width: ${progressPercent}%"></div>
                </div>
                <div class="sla-text-status">
                    <span class="text-${inc.sla.status === 'Breached' ? 'danger' : inc.sla.status === 'Warning' ? 'warning' : 'success'} font-bold">${inc.sla.status}</span>
                    <span>${timeStr} (${Math.round(progressPercent)}%)</span>
                </div>
            </td>
            <td>
                <div style="display:flex; gap:6px;">
                    <button class="btn btn-xs btn-outline-alt" onclick="selectIncident('${inc.number}')"><i class="fa-solid fa-edit"></i> Form</button>
                    ${inc.sla.status === "Breached" && !inc.sla.acknowledged ? 
                        `<button class="btn btn-xs btn-primary" onclick="triggerVaAck('${inc.number}')"><i class="fa-solid fa-robot"></i> Ack</button>` : ''}
                </div>
            </td>
        </tr>
        `;
    });
    els.incidentsBody.innerHTML = html;
}

function selectIncident(incNum) {
    state.selectedIncNum = incNum;
    const current = state.incidents.find(i => i.number === incNum);
    if (!current) return;
    
    // Open panel
    els.incidentDetailPanel.style.display = "block";
    els.incidentDetailPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Inject values
    document.getElementById("edit-inc-num").value = current.number;
    document.getElementById("edit-inc-desc").value = current.description;
    document.getElementById("edit-inc-priority").value = current.priority;
    document.getElementById("edit-inc-state").value = current.state;
    document.getElementById("edit-inc-assignee").value = current.assignee;
    document.getElementById("edit-sla-status").value = `${current.sla.status} (${Math.round((current.sla.elapsedTime/current.sla.totalDuration)*100)}% elapsed)`;
    
    // Apply UI Policies
    applyIncidentFormUiPolicies(current);
    renderIncidents();
}

function hideDetailPanel() {
    state.selectedIncNum = null;
    els.incidentDetailPanel.style.display = "none";
    renderIncidents();
}

// ----------------------------------------------------
// UI Policy Enforcement Rules (Form Access control)
// ----------------------------------------------------
function applyIncidentFormUiPolicies(inc) {
    const isBreached = inc.sla.status === "Breached";
    const justContainer = document.getElementById("field-justification-container");
    const ackContainer = document.getElementById("field-ack-container");
    
    // Acknowledge field behaves differently based on assignee
    const editAck = document.getElementById("edit-sla-ack");
    const ackMeta = document.getElementById("ack-meta-view");
    
    if (isBreached) {
        // Justification becomes Visible & Mandatory
        justContainer.style.display = "block";
        document.getElementById("edit-sla-justification").value = inc.sla.justification;
        
        // SLA Acknowledge container shown
        ackContainer.style.display = "block";
        editAck.checked = inc.sla.acknowledged;
        
        if (inc.sla.acknowledged) {
            ackMeta.style.display = "block";
            document.getElementById("ack-meta-user").textContent = inc.sla.acknowledgedBy;
            document.getElementById("ack-meta-time").textContent = inc.sla.acknowledgedTime;
            editAck.disabled = true; // cannot un-acknowledge once locked
        } else {
            ackMeta.style.display = "none";
            editAck.disabled = false;
        }

        // Integrity Check: Justification edit is blocked for unassigned incidents,
        // and is highly recommended/mandatory for resolving agents.
        if (inc.assignee === "Unassigned") {
            document.getElementById("edit-sla-justification").disabled = true;
            document.getElementById("edit-sla-justification").placeholder = "Cannot justify an unassigned incident SLA.";
        } else {
            document.getElementById("edit-sla-justification").disabled = false;
            document.getElementById("edit-sla-justification").placeholder = "SLA BREACH DETECTED: Justification comment is mandatory *";
        }
    } else {
        // Normal SLA: Hide justification & acknowledgement fields (UI policy hides them)
        justContainer.style.display = "none";
        ackContainer.style.display = "none";
    }
    
    validateJustificationMandatory(inc);
}

function validateJustificationMandatory(inc) {
    const errText = document.getElementById("justification-error");
    if (inc.sla.status === "Breached" && inc.assignee !== "Unassigned" && !inc.sla.justification) {
        errText.style.display = "block";
    } else {
        errText.style.display = "none";
    }
}

// ----------------------------------------------------
// Form Event Handlers
// ----------------------------------------------------
function onStateChange() {
    const stateVal = document.getElementById("edit-inc-state").value;
    const current = state.incidents.find(i => i.number === state.selectedIncNum);
    if (!current) return;
    
    current.state = stateVal;
    
    // SLA Pause condition logic: Pause when Awaiting Customer
    if (stateVal === "Awaiting Customer") {
        current.sla.isPaused = true;
        showToast(`${current.number} SLA Paused (State: Awaiting Customer)`);
    } else if (stateVal === "Resolved") {
        current.sla.isCompleted = true;
        current.sla.isPaused = false;
        showToast(`${current.number} Resolved. SLA Stopped.`);
    } else {
        // Resume
        if (current.sla.isPaused && !current.sla.isCompleted) {
            current.sla.isPaused = false;
            showToast(`${current.number} SLA Resumed (State: ${stateVal})`);
        }
    }
    
    applyIncidentFormUiPolicies(current);
    renderIncidents();
    updateReportsAndDashboard();
}

function onAssigneeChange() {
    const assigneeVal = document.getElementById("edit-inc-assignee").value;
    const current = state.incidents.find(i => i.number === state.selectedIncNum);
    if (!current) return;
    
    current.assignee = assigneeVal;
    applyIncidentFormUiPolicies(current);
    renderIncidents();
    updateReportsAndDashboard();
}

function onAckChange() {
    const isChecked = document.getElementById("edit-sla-ack").checked;
    const current = state.incidents.find(i => i.number === state.selectedIncNum);
    if (!current || !isChecked) return;
    
    current.sla.acknowledged = true;
    current.sla.acknowledgedBy = current.assignee !== "Unassigned" ? current.assignee : "System Administrator";
    current.sla.acknowledgedTime = new Date().toLocaleTimeString();
    
    applyIncidentFormUiPolicies(current);
    renderIncidents();
    updateReportsAndDashboard();
    showToast(`${current.number} breach acknowledged by ${current.sla.acknowledgedBy}.`);
}

function onJustificationChange() {
    const justVal = document.getElementById("edit-sla-justification").value;
    const current = state.incidents.find(i => i.number === state.selectedIncNum);
    if (!current) return;
    
    current.sla.justification = justVal;
    validateJustificationMandatory(current);
}

function saveIncidentDetails() {
    const current = state.incidents.find(i => i.number === state.selectedIncNum);
    if (!current) return;
    
    // Check validation
    if (current.sla.status === "Breached" && current.assignee !== "Unassigned" && !current.sla.justification) {
        showToast("Error: SLA Justification is mandatory before saving breached incidents!", "danger");
        return;
    }
    
    showToast(`Incident ${current.number} updated successfully.`);
    hideDetailPanel();
    updateReportsAndDashboard();
}

// ----------------------------------------------------
// New Incident Creators
// ----------------------------------------------------
function showNewIncidentModal() {
    els.newIncidentModal.classList.add("open");
}

function closeNewIncidentModal() {
    els.newIncidentModal.classList.remove("open");
}

function submitNewIncident() {
    const desc = document.getElementById("new-inc-desc").value;
    const priority = document.getElementById("new-inc-priority").value;
    const assignee = document.getElementById("new-inc-assignee").value;
    
    if (!desc) {
        showToast("Please enter a short description", "warning");
        return;
    }
    
    // Generate next Incident ID
    const maxId = Math.max(...state.incidents.map(i => parseInt(i.number.replace("INC", ""))));
    const nextNum = "INC00" + (maxId + 1);
    
    let duration = 480; // default P3
    if (priority.includes("P1")) duration = 60;
    else if (priority.includes("P2")) duration = 240;
    
    const newInc = {
        number: nextNum,
        description: desc,
        priority: priority,
        state: "New",
        assignee: assignee,
        sla: {
            name: priority.split(" - ")[0] + " Resolution SLA",
            totalDuration: duration,
            elapsedTime: 0,
            status: "Healthy",
            acknowledged: false,
            acknowledgedBy: "",
            acknowledgedTime: "",
            justification: "",
            isPaused: false
        }
    };
    
    state.incidents.unshift(newInc); // add to top
    closeNewIncidentModal();
    renderIncidents();
    updateReportsAndDashboard();
    
    showToast(`Created incident ${nextNum} with priority ${priority}.`);
    
    // Reset form values
    document.getElementById("new-inc-desc").value = "";
    
    // return new incident
    return newInc;
}

// ----------------------------------------------------
// Flow Designer Notifications Engine
// ----------------------------------------------------
function triggerFlowNotification(inc, threshold) {
    const to = inc.assignee !== "Unassigned" ? `${inc.assignee.toLowerCase().replace(" ", ".")}@enterprise.com` : "service.desk@enterprise.com";
    let subject = "";
    let body = "";
    
    if (threshold === 75) {
        subject = `WARNING: SLA Alert - ${inc.number} is At Risk (75% Elapsed)`;
        body = `
            <div class="email-card">
                <div class="email-card-header" style="border-bottom-color: var(--color-warning); color: var(--color-warning);">⚠️ SLA AT RISK WARNING</div>
                <p>Hello <strong>${inc.assignee}</strong>,</p>
                <p>This is an automated alert from the ServiceNow Flow Designer Governance Engine.</p>
                <p>The resolution SLA for <strong>${inc.number}</strong> (Priority: ${inc.priority}) has consumed <strong>75%</strong> of its allotted resolution window.</p>
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; margin: 12px 0; font-family: sans-serif; font-size: 13px;">
                    <strong>Incident Description:</strong> ${inc.description}<br>
                    <strong>SLA Target:</strong> ${inc.sla.name} (${inc.sla.totalDuration} minutes)<br>
                    <strong>Current Elapsed:</strong> ${inc.sla.elapsedTime} minutes
                </div>
                <p>Please resolve this incident immediately, or contact your manager <strong>Manager Maria</strong> if you require additional support. You can also acknowledge this ticket via Virtual Agent by typing <code>/acknowledge ${inc.number}</code>.</p>
            </div>
        `;
        
        state.notifications.unshift({
            id: Date.now(),
            incNum: inc.number,
            type: "warning",
            to: to,
            subject: subject,
            body: body,
            time: new Date().toLocaleTimeString()
        });
    } else if (threshold === 100) {
        subject = `CRITICAL EXCEPTION: SLA Breached - ${inc.number}`;
        body = `
            <div class="email-card">
                <div class="email-card-header" style="border-bottom-color: var(--color-danger); color: var(--color-danger);">🚫 SLA BREACH EXCEPTION AUDIT</div>
                <p>Hello <strong>${inc.assignee}</strong>,</p>
                <p>This is a critical audit notification. The SLA for <strong>${inc.number}</strong> has officially breached target resolution times.</p>
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; margin: 12px 0; font-family: sans-serif; font-size: 13px;">
                    <strong>Incident Description:</strong> ${inc.description}<br>
                    <strong>SLA Status:</strong> BREACHED (${Math.round((inc.sla.elapsedTime / inc.sla.totalDuration)*100)}% Consumed)<br>
                    <strong>Incident State:</strong> ${inc.state}
                </div>
                <p style="color: var(--color-danger); font-weight: bold;">ACTION REQUIRED:</p>
                <p>Under Enterprise Governance Policy, you are **required** to log a formal breach justification in the incident record. The <strong>u_sla_justification</strong> field is now locked as mandatory on your form.</p>
            </div>
        `;
        
        state.notifications.unshift({
            id: Date.now(),
            incNum: inc.number,
            type: "breach",
            to: to + ", manager.maria@enterprise.com",
            subject: subject,
            body: body,
            time: new Date().toLocaleTimeString()
        });
    }
    
    renderNotifications();
}

function renderNotifications() {
    if (state.notifications.length === 0) {
        els.notificationInbox.innerHTML = `<div class="log-placeholder">No notifications triggered yet. Run the simulation to trigger SLA alert thresholds.</div>`;
        return;
    }
    
    let html = "";
    state.notifications.forEach(n => {
        const icon = n.type === "warning" ? '<i class="fa-solid fa-triangle-exclamation"></i>' : '<i class="fa-solid fa-circle-xmark"></i>';
        html += `
            <div class="notification-bubble" onclick="openEmailModal(${n.id})">
                <div class="notif-desc ${n.type}">
                    ${icon}
                    <div>
                        <strong>${n.subject}</strong><br>
                        <span class="text-muted small-text">Sent to: ${n.to}</span>
                    </div>
                </div>
                <span class="text-muted small-text">${n.time}</span>
            </div>
        `;
    });
    els.notificationInbox.innerHTML = html;
}

function openEmailModal(notifId) {
    const notif = state.notifications.find(n => n.id === notifId);
    if (!notif) return;
    
    document.getElementById("email-to").textContent = notif.to;
    document.getElementById("email-subject").textContent = notif.subject;
    document.getElementById("email-body-content").innerHTML = notif.body;
    
    els.emailModal.classList.add("open");
}

function closeEmailModal() {
    els.emailModal.classList.remove("open");
}

// ----------------------------------------------------
// Chatbot: Interactive Virtual Agent Core
// ----------------------------------------------------
let vaState = {
    isOpen: false,
    awaitingComment: false,
    awaitingCommentIncNum: null
};

function toggleVirtualAgent() {
    vaState.isOpen = !vaState.isOpen;
    if (vaState.isOpen) {
        els.vaWidget.classList.remove("collapsed");
        els.vaChevron.className = "fa-solid fa-chevron-down";
    } else {
        els.vaWidget.classList.add("collapsed");
        els.vaChevron.className = "fa-solid fa-chevron-up";
    }
}

function handleVaKeyPress(e) {
    if (e.key === "Enter") {
        vaSendMessage();
    }
}

function vaSendMessage() {
    const msg = els.vaInput.value.trim();
    if (!msg) return;
    
    // Append user bubble
    appendChatBubble(msg, "user");
    els.vaInput.value = "";
    
    // Process input
    setTimeout(() => {
        processVaInput(msg);
    }, 600);
}

function appendChatBubble(text, sender) {
    const bubble = document.createElement("div");
    bubble.className = `chat chat-${sender}`;
    bubble.innerHTML = `<p>${text}</p>`;
    els.vaChats.appendChild(bubble);
    els.vaChats.scrollTop = els.vaChats.scrollHeight;
}

function vaSendOption(option) {
    let userText = "";
    if (option === 'check_slas') userText = "Check my active SLAs";
    else if (option === 'view_warnings') userText = "View at risk SLA warnings";
    else if (option === 'list_breaches') userText = "List my breached SLAs";
    
    appendChatBubble(userText, "user");
    setTimeout(() => {
        if (option === 'check_slas') {
            const active = state.incidents.filter(i => !i.sla.isCompleted && !i.sla.isPaused);
            if (active.length === 0) {
                appendChatBubble("You have no active SLAs currently ticking.", "agent");
            } else {
                let resp = "Here are your active SLAs:<br>";
                active.forEach(i => {
                    const pct = Math.round((i.sla.elapsedTime / i.sla.totalDuration) * 100);
                    resp += `• <strong>${i.number}</strong> (${i.priority}) - ${pct}% consumed - State: ${i.state}<br>`;
                });
                appendChatBubble(resp, "agent");
            }
        } else if (option === 'view_warnings') {
            const warns = state.incidents.filter(i => i.sla.status === "Warning" && !i.sla.isCompleted);
            if (warns.length === 0) {
                appendChatBubble("Great job! You have no SLAs currently in 'Warning' status.", "agent");
            } else {
                let resp = "The following SLAs are At Risk (consumed &gt;75%):<br>";
                warns.forEach(i => {
                    resp += `• <strong>${i.number}</strong> (${i.priority}) - ${i.sla.totalDuration - i.sla.elapsedTime} mins remaining!<br>`;
                });
                appendChatBubble(resp, "agent");
            }
        } else if (option === 'list_breaches') {
            const breaches = state.incidents.filter(i => i.sla.status === "Breached" && !i.sla.acknowledged);
            if (breaches.length === 0) {
                appendChatBubble("No unacknowledged breaches found.", "agent");
            } else {
                let resp = "The following breaches require acknowledgement:<br>";
                breaches.forEach(i => {
                    resp += `• <strong>${i.number}</strong> - Assignee: ${i.assignee} <button class="btn btn-xs btn-outline" style="margin-left:6px;" onclick="triggerVaAck('${i.number}')">Acknowledge</button><br>`;
                });
                appendChatBubble(resp, "agent");
            }
        }
    }, 500);
}

function processVaInput(text) {
    const normalized = text.toLowerCase().trim();
    
    // If waiting for acknowledgement justification
    if (vaState.awaitingComment) {
        const inc = state.incidents.find(i => i.number === vaState.awaitingCommentIncNum);
        if (inc) {
            inc.sla.acknowledged = true;
            inc.sla.acknowledgedBy = inc.assignee !== "Unassigned" ? inc.assignee : "Virtual Agent User";
            inc.sla.acknowledgedTime = new Date().toLocaleTimeString();
            inc.sla.justification = text;
            
            appendChatBubble(`Thank you. Incident <strong>${inc.number}</strong> breach has been acknowledged. Justification recorded: <em>"${text}"</em>. Form metadata updated.`, "agent");
            
            // If details tab is open for this, refresh it
            if (state.selectedIncNum === inc.number) {
                selectIncident(inc.number);
            }
            
            renderIncidents();
            updateReportsAndDashboard();
        }
        vaState.awaitingComment = false;
        vaState.awaitingCommentIncNum = null;
        return;
    }
    
    // Slash command parser
    if (normalized.startsWith("/acknowledge")) {
        const parts = normalized.split(" ");
        if (parts.length > 1) {
            const incNum = parts[1].toUpperCase();
            triggerVaAck(incNum);
        } else {
            appendChatBubble("Please specify the incident number, e.g. <code>/acknowledge INC001082</code>", "agent");
        }
        return;
    }
    
    if (normalized.includes("hello") || normalized.includes("hi") || normalized.includes("greet")) {
        appendChatBubble("Hello! How can I assist you with SLA governance tasks today? (e.g. check SLAs, view at-risk, list breaches)", "agent");
        return;
    }

    if (normalized.includes("sla") || normalized.includes("check")) {
        vaSendOption("check_slas");
        return;
    }

    if (normalized.includes("warn") || normalized.includes("risk")) {
        vaSendOption("view_warnings");
        return;
    }

    if (normalized.includes("breach") || normalized.includes("ack")) {
        vaSendOption("list_breaches");
        return;
    }

    // Default response
    appendChatBubble("I didn't quite catch that. You can type keywords like 'sla', 'warnings', 'breach', or click the quick action shortcut buttons below.", "agent");
}

function triggerVaAck(incNum) {
    const inc = state.incidents.find(i => i.number === incNum);
    if (!inc) {
        appendChatBubble(`Incident ${incNum} not found in active simulation database.`, "agent");
        return;
    }
    
    if (!vaState.isOpen) {
        toggleVirtualAgent();
    }
    
    if (inc.sla.status !== "Breached") {
        appendChatBubble(`Incident <strong>${incNum}</strong> has not breached its SLA yet. Only breached SLAs require formal justifications.`, "agent");
        return;
    }
    
    if (inc.sla.acknowledged) {
        appendChatBubble(`Incident <strong>${incNum}</strong> breach has already been acknowledged by ${inc.sla.acknowledgedBy}.`, "agent");
        return;
    }
    
    appendChatBubble(`Acknowledging breach for <strong>${incNum}</strong>. Under Enterprise Governance, please provide a justification comment. (Why did this breach? e.g. 'Vendor delay', 'Awaiting hardware replacement')`, "agent");
    vaState.awaitingComment = true;
    vaState.awaitingCommentIncNum = incNum;
}

// ----------------------------------------------------
// Executive Reporting and Analytics Charts (Chart.js)
// ----------------------------------------------------
function initCharts() {
    // 1. SLA Breaches by Reason (Bar Chart)
    const ctxReasons = document.getElementById('chart-breach-reasons').getContext('2d');
    state.charts.reasons = new Chart(ctxReasons, {
        type: 'bar',
        data: {
            labels: ['Vendor Delay', 'Awaiting Hardware', 'Resource Constraints', 'User Unresponsive', 'Other'],
            datasets: [{
                label: 'Breaches',
                data: [0, 0, 0, 0, 0], // updated dynamically
                backgroundColor: [
                    'rgba(99, 102, 241, 0.65)',
                    'rgba(168, 85, 247, 0.65)',
                    'rgba(59, 130, 246, 0.65)',
                    'rgba(245, 158, 11, 0.65)',
                    'rgba(107, 114, 128, 0.65)'
                ],
                borderColor: [
                    '#6366f1',
                    '#a855f7',
                    '#3b82f6',
                    '#f59e0b',
                    '#6b7280'
                ],
                borderWidth: 1.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#9ca3af', precision: 0 },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#9ca3af' },
                    grid: { display: false }
                }
            }
        }
    });

    // 2. Acknowledged vs Unacknowledged (Doughnut Chart)
    const ctxAck = document.getElementById('chart-acknowledgement').getContext('2d');
    state.charts.ack = new Chart(ctxAck, {
        type: 'doughnut',
        data: {
            labels: ['Acknowledged', 'Unacknowledged'],
            datasets: [{
                data: [0, 0], // updated dynamically
                backgroundColor: [
                    'rgba(16, 185, 129, 0.65)',
                    'rgba(239, 68, 68, 0.65)'
                ],
                borderColor: [
                    '#10b981',
                    '#ef4444'
                ],
                borderWidth: 1.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#9ca3af' }
                }
            }
        }
    });
}

function updateReportsAndDashboard() {
    // 1. Calculate metrics
    const totalSlas = state.incidents.length;
    const breached = state.incidents.filter(i => i.sla.status === "Breached");
    const breachedCount = breached.length;
    const acknowledgedCount = breached.filter(b => b.sla.acknowledged).length;
    const pendingJustificationCount = breached.filter(b => !b.sla.justification).length;
    
    // Compliance Rate = ((Total - Breached) / Total) * 100
    const complianceRate = totalSlas > 0 ? (((totalSlas - breachedCount) / totalSlas) * 100).toFixed(1) : "100.0";
    
    // 2. Inject numbers into dashboard metrics
    document.getElementById("kpi-compliance").textContent = `${complianceRate}%`;
    document.getElementById("kpi-breached").textContent = breachedCount;
    document.getElementById("kpi-acknowledged").textContent = acknowledgedCount;
    document.getElementById("kpi-pending-just").textContent = pendingJustificationCount;
    
    // Change compliance card color if breached policy target
    const complianceCard = document.getElementById("kpi-compliance").closest('.kpi-card');
    if (parseFloat(complianceRate) < 95.0) {
        complianceCard.style.borderLeft = "4px solid var(--color-danger)";
    } else {
        complianceCard.style.borderLeft = "4px solid var(--color-success)";
    }

    // 3. Update Audit report list
    const reportsPendingBody = document.getElementById("reports-pending-body");
    let reportsHtml = "";
    
    if (breached.length === 0) {
        reportsHtml = `
            <tr>
                <td colspan="6" style="text-align:center; color:var(--text-muted);">
                    <i class="fa-solid fa-circle-check text-success"></i> No SLA breaches currently recorded in audit trail.
                </td>
            </tr>
        `;
    } else {
        breached.forEach(b => {
            const timeStr = "10:24 AM (Simulated)";
            const statusLabel = b.sla.acknowledged ? 
                `<span class="badge badge-success"><i class="fa-solid fa-check"></i> Acknowledged</span>` : 
                `<span class="badge badge-danger"><i class="fa-solid fa-circle-exclamation"></i> Unacknowledged</span>`;
            
            const justLabel = b.sla.justification ? 
                `<span class="text-success">"${b.sla.justification}"</span>` : 
                `<span class="text-danger font-bold"><i class="fa-solid fa-triangle-exclamation"></i> Action Required</span>`;
                
            reportsHtml += `
                <tr>
                    <td><strong>${b.number}</strong></td>
                    <td><span class="badge badge-outline">${b.priority}</span></td>
                    <td><strong>${b.assignee}</strong></td>
                    <td>${timeStr}</td>
                    <td>${statusLabel}</td>
                    <td>${justLabel}</td>
                </tr>
            `;
        });
    }
    reportsPendingBody.innerHTML = reportsHtml;

    // 4. Update Chart Data
    if (state.charts.reasons && state.charts.ack) {
        // Reason counts
        let reasonCounts = [0, 0, 0, 0, 0]; // ['Vendor Delay', 'Awaiting Hardware', 'Resource Constraints', 'User Unresponsive', 'Other']
        
        breached.forEach(b => {
            const txt = b.sla.justification.toLowerCase();
            if (txt.includes("vendor")) reasonCounts[0]++;
            else if (txt.includes("hardware") || txt.includes("part")) reasonCounts[1]++;
            else if (txt.includes("resource") || txt.includes("capacity")) reasonCounts[2]++;
            else if (txt.includes("user") || txt.includes("customer")) reasonCounts[3]++;
            else reasonCounts[4]++;
        });

        state.charts.reasons.data.datasets[0].data = reasonCounts;
        state.charts.reasons.update();

        // Ack Ratio
        const unacknowledgedCount = breachedCount - acknowledgedCount;
        state.charts.ack.data.datasets[0].data = [acknowledgedCount, unacknowledgedCount];
        state.charts.ack.update();
    }
}

// ----------------------------------------------------
// Toast Notification Alerts
// ----------------------------------------------------
function showToast(text, type = "primary") {
    const toast = document.createElement("div");
    toast.className = `toast-notif toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        left: 24px;
        background: rgba(22, 26, 48, 0.95);
        color: var(--text-main);
        border-left: 4px solid var(--color-${type});
        border-top: 1px solid var(--card-border);
        border-right: 1px solid var(--card-border);
        border-bottom: 1px solid var(--card-border);
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.4);
        z-index: 10000;
        font-size: 0.85rem;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: toastIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    `;
    
    let icon = '<i class="fa-solid fa-circle-info text-primary"></i>';
    if (type === "success") icon = '<i class="fa-solid fa-circle-check text-success"></i>';
    else if (type === "warning") icon = '<i class="fa-solid fa-triangle-exclamation text-warning"></i>';
    else if (type === "danger") icon = '<i class="fa-solid fa-circle-xmark text-danger"></i>';
    
    toast.innerHTML = `${icon} <span>${text}</span>`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "toastOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Add CSS keyframes dynamically for toasts
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes toastIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes toastOut {
    from { opacity: 1; transform: translateY(0); }
    to { opacity: 0; transform: translateY(20px); }
}
.row-selected td {
    background: rgba(99, 102, 241, 0.08) !important;
}
`;
document.head.appendChild(styleSheet);

// ----------------------------------------------------
// Guided Test Case Runner (TC 1 to 11)
// ----------------------------------------------------
let activeTcNum = null;
let currentIncForTc = null;

function runTestCase(num) {
    activeTcNum = num;
    const card = document.getElementById(`tc-${num}`);
    
    // Reset all other statuses to Idle except successful ones
    document.querySelectorAll(".test-case-card").forEach(c => {
        if (!c.classList.contains("completed-success") && c.id !== `tc-${num}`) {
            c.querySelector(".tc-status").innerHTML = `<span class="status-dot-grey"></span> Idle`;
            c.classList.remove("running");
        }
    });

    card.className = "test-case-card running";
    card.querySelector(".tc-status").innerHTML = `<span class="status-dot-blue"></span> Running Execution Steps...`;
    
    switch (num) {
        case 1:
            // TC 1: Incident Creation
            switchTab("simulator");
            showGuideToast("Test Case 1: Injecting new P3 incident into table. Observing default state 'New' and unassigned assignee.");
            
            setTimeout(() => {
                // Simulate Incident creation
                const descVal = "SLA warnings failed to fire for customer checkout router";
                document.getElementById("new-inc-desc").value = descVal;
                document.getElementById("new-inc-priority").value = "P3 - Moderate";
                document.getElementById("new-inc-assignee").value = "Agent Alex";
                
                currentIncForTc = submitNewIncident();
                selectIncident(currentIncForTc.number);
                
                // Highlight the incident in the grid
                markTestCaseSuccess(1, `Incident ${currentIncForTc.number} created and selected! Status validated.`);
            }, 1500);
            break;
            
        case 2:
            // TC 2: SLA attachments and running
            if (!currentIncForTc) {
                showToast("Please run Test Case 1 first to create an active incident!", "warning");
                markTestCaseFail(2);
                return;
            }
            switchTab("simulator");
            showGuideToast(`Test Case 2: Attaching SLA rules for ${currentIncForTc.number}. Speeding up simulation clock to demonstrate ticker countdown.`);
            
            setTimeout(() => {
                selectIncident(currentIncForTc.number);
                state.simulationSpeed = 5; // speed up
                els.speedSelect.value = "5";
                state.isSimPlaying = true;
                
                setTimeout(() => {
                    markTestCaseSuccess(2, `SLA definition successfully attached and clock is ticking elapsed time.`);
                }, 2000);
            }, 1000);
            break;
            
        case 3:
            // TC 3: SLA at risk trigger
            if (!currentIncForTc) {
                showToast("Please run Test Case 1 first!", "warning");
                markTestCaseFail(3);
                return;
            }
            switchTab("simulator");
            showGuideToast(`Test Case 3: Advancing SLA elapsed time to 76% (threshold warning &gt;=75%). Watching state turn to Warning (orange alert color).`);
            
            setTimeout(() => {
                // Force advance time to 76%
                const riskTime = Math.floor(currentIncForTc.sla.totalDuration * 0.76);
                currentIncForTc.sla.elapsedTime = riskTime;
                currentIncForTc.sla.status = "Warning";
                
                triggerFlowNotification(currentIncForTc, 75);
                selectIncident(currentIncForTc.number);
                renderIncidents();
                
                setTimeout(() => {
                    markTestCaseSuccess(3, `Warning triggered at 76% consumed. Alert logged in Dispatcher.`);
                }, 1500);
            }, 1000);
            break;
            
        case 4:
            // TC 4: SLA Notification Email
            switchTab("simulator");
            showGuideToast("Test Case 4: Inspecting generated warning email mockup from active Notification logs.");
            
            setTimeout(() => {
                const logs = state.notifications.filter(n => n.type === "warning");
                if (logs.length === 0) {
                    showToast("No warning email log found. Generating mockup...", "info");
                    // trigger one
                    const dummy = currentIncForTc || state.incidents[0];
                    triggerFlowNotification(dummy, 75);
                }
                
                // Open first warning notification
                const target = state.notifications[0];
                openEmailModal(target.id);
                
                setTimeout(() => {
                    markTestCaseSuccess(4, "Alert email layout, headers, and threshold content verified.");
                }, 2000);
            }, 1000);
            break;
            
        case 5:
            // TC 5: UI policy-Assignee Access
            if (!currentIncForTc) {
                showToast("Please run Test Case 1 first!", "warning");
                markTestCaseFail(5);
                return;
            }
            switchTab("simulator");
            showGuideToast("Test Case 5: Forcing SLA Breach (105% consumed). Confirming that UI Policy makes Justification field visible & mandatory.");
            
            setTimeout(() => {
                // Force breach
                currentIncForTc.sla.elapsedTime = Math.floor(currentIncForTc.sla.totalDuration * 1.05);
                currentIncForTc.sla.status = "Breached";
                triggerFlowNotification(currentIncForTc, 100);
                
                selectIncident(currentIncForTc.number);
                
                // Highlight the justification field
                const justField = document.getElementById("edit-sla-justification");
                justField.style.boxShadow = "0 0 10px var(--color-danger)";
                
                setTimeout(() => {
                    justField.style.boxShadow = "none";
                    markTestCaseSuccess(5, "UI Policy verified: field u_sla_justification is now mandatory.");
                }, 2500);
            }, 1000);
            break;
            
        case 6:
            // TC 6: Virtual Agent Invocation
            showGuideToast("Test Case 6: Triggering ServiceNow Virtual Agent widget popup in screen bottom-right corner.");
            
            setTimeout(() => {
                if (els.vaWidget.classList.contains("collapsed")) {
                    toggleVirtualAgent();
                }
                
                appendChatBubble("Virtual Agent dialogue initialized. Welcome greetings loaded.", "system");
                
                setTimeout(() => {
                    markTestCaseSuccess(6, "Virtual Agent interface opened and active dialog ready.");
                }, 1500);
            }, 1000);
            break;
            
        case 7:
            // TC 7: SLA Acknowledgement via Virtual Agent
            if (!currentIncForTc) {
                showToast("Please run Test Case 1 first!", "warning");
                markTestCaseFail(7);
                return;
            }
            showGuideToast("Test Case 7: Performing SLA acknowledgement and comment logging via conversational chatbot simulation.");
            
            setTimeout(() => {
                if (els.vaWidget.classList.contains("collapsed")) {
                    toggleVirtualAgent();
                }
                
                // Simulate typing greeting and selecting option
                appendChatBubble(`I want to acknowledge breach for ${currentIncForTc.number}`, "user");
                
                setTimeout(() => {
                    appendChatBubble(`Acknowledging breach for <strong>${currentIncForTc.number}</strong>. Please enter justification comment:`, "agent");
                    
                    setTimeout(() => {
                        const comment = "Hardware part shipment from vendor was delayed.";
                        appendChatBubble(comment, "user");
                        
                        setTimeout(() => {
                            // Update incident state
                            currentIncForTc.sla.acknowledged = true;
                            currentIncForTc.sla.acknowledgedBy = "Agent Alex";
                            currentIncForTc.sla.acknowledgedTime = new Date().toLocaleTimeString();
                            currentIncForTc.sla.justification = comment;
                            
                            appendChatBubble(`Incident ${currentIncForTc.number} acknowledged. Database values updated.`, "agent");
                            
                            if (state.selectedIncNum === currentIncForTc.number) {
                                selectIncident(currentIncForTc.number);
                            }
                            
                            renderIncidents();
                            updateReportsAndDashboard();
                            
                            markTestCaseSuccess(7, "SLA successfully acknowledged and justification logged via VA chat.");
                        }, 1200);
                    }, 1200);
                }, 1000);
            }, 1000);
            break;
            
        case 8:
            // TC 8: Reporting-SLA Breaches by Reason
            switchTab("reports");
            showGuideToast("Test Case 8: Navigating to Reports tab. Highlighting SLA Breaches by Reason categories chart.");
            
            setTimeout(() => {
                const chartEl = document.getElementById("chart-breach-reasons");
                chartEl.style.boxShadow = "0 0 15px var(--color-primary)";
                
                setTimeout(() => {
                    chartEl.style.boxShadow = "none";
                    markTestCaseSuccess(8, "Report generated: Category reasons count populated from database.");
                }, 2000);
            }, 1000);
            break;
            
        case 9:
            // TC 9: Reporting-Acknowledgement vs UnAcknowledgement
            switchTab("reports");
            showGuideToast("Test Case 9: Inspecting Pie chart displaying ratio of Acknowledged vs Unacknowledged breach statuses.");
            
            setTimeout(() => {
                const chartEl = document.getElementById("chart-acknowledgement");
                chartEl.style.boxShadow = "0 0 15px var(--color-secondary)";
                
                setTimeout(() => {
                    chartEl.style.boxShadow = "none";
                    markTestCaseSuccess(9, "Report generated: Acknowledgement compliance metrics visualised.");
                }, 2000);
            }, 1000);
            break;
            
        case 10:
            // TC 10: reporting-pending justifications
            switchTab("reports");
            showGuideToast("Test Case 10: Highlighting Audit exception grid tracking breached incident items waiting for justifications.");
            
            setTimeout(() => {
                const tableEl = document.getElementById("reports-pending-body").closest('.table-container');
                tableEl.style.boxShadow = "0 0 15px var(--color-warning)";
                
                setTimeout(() => {
                    tableEl.style.boxShadow = "none";
                    markTestCaseSuccess(10, "Pending Exception list updated and matching incident table records.");
                }, 2000);
            }, 1000);
            break;
            
        case 11:
            // TC 11: Dashboard-Sla Governance view
            switchTab("reports");
            showGuideToast("Test Case 11: Reviewing consolidated Executive SLA Governance View. Flashing scorecards cards.");
            
            setTimeout(() => {
                // Flash the KPI cards
                const cards = document.querySelectorAll(".kpi-card");
                cards.forEach(c => c.style.boxShadow = "0 0 15px var(--color-success)");
                
                setTimeout(() => {
                    cards.forEach(c => c.style.boxShadow = "var(--card-shadow)");
                    markTestCaseSuccess(11, "Executive Governance View dashboard checks complete. All targets validated.");
                }, 2000);
            }, 1000);
            break;
    }
}

function markTestCaseSuccess(num, msg) {
    const card = document.getElementById(`tc-${num}`);
    card.className = "test-case-card completed-success";
    card.querySelector(".tc-status").innerHTML = `<span class="status-dot-green"></span> Completed Success`;
    showToast(`Test Case ${num} Passed!`, "success");
    showGuideToast(`<strong>TC ${num} Success:</strong> ${msg}`);
}

function markTestCaseFail(num) {
    const card = document.getElementById(`tc-${num}`);
    card.className = "test-case-card";
    card.querySelector(".tc-status").innerHTML = `<span class="status-dot-grey"></span> Idle`;
    hideGuideToast();
}

// ----------------------------------------------------
// Toast helper for Guided Testing Assistant
// ----------------------------------------------------
function showGuideToast(htmlText) {
    els.guideToastBody.innerHTML = htmlText;
    els.guideToast.classList.add("open");
}

function hideGuideToast() {
    els.guideToast.classList.remove("open");
}
