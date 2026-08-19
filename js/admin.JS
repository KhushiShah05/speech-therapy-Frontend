// ============================================================
// SPEECHCARE ADMINISTRATOR DASHBOARD
// DYNAMIC REGISTERED USERS ONLY
// ============================================================


// ============================================================
// STORAGE KEYS
// ============================================================

const STORAGE = {

    assignments: "speechcareAssignments",
    sessions: "speechcare_sessions",
    plans: "speechcare_plans",
    appointments: "speechcare_appointments"

};


// ============================================================
// GET JSON DATA
// ============================================================

function getStorageData(key) {

    const data = localStorage.getItem(key);

    if (!data) {
        return [];
    }

    try {

        const parsed = JSON.parse(data);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        console.error(
            `Invalid localStorage data for ${key}`,
            error
        );

        return [];

    }

}


// ============================================================
// SAVE JSON DATA
// ============================================================

function saveStorageData(key, data) {

    localStorage.setItem(
        key,
        JSON.stringify(data)
    );

}


// ============================================================
// GET ALL REGISTERED USERS
// ============================================================

function getRegisteredUsers() {

    const users = [];

    for (let i = 0; i < localStorage.length; i++) {

        const key =
            localStorage.key(i);

        if (
            !key ||
            !key.startsWith("speechcare_user_")
        ) {
            continue;
        }

        try {

            const user =
                JSON.parse(
                    localStorage.getItem(key)
                );

            if (
                user &&
                typeof user === "object"
            ) {

                users.push(user);

            }

        } catch (error) {

            console.warn(
                "Could not read registered user:",
                key
            );

        }

    }

    return users;

}


// ============================================================
// GET USERS BY ROLE
// ============================================================

function getUsersByRole(role) {

    const users =
        getRegisteredUsers();

    return users.filter(user => {

        const userRole =
            String(
                user.role || ""
            )
            .trim()
            .toLowerCase();

        return userRole ===
            String(role)
                .trim()
                .toLowerCase();

    });

}


// ============================================================
// CURRENT LOGGED-IN USER
// ============================================================

function getCurrentUser() {

    const storedUser =
        localStorage.getItem(
            "speechcareUser"
        );

    if (!storedUser) {

        return null;

    }

    try {

        return JSON.parse(
            storedUser
        );

    } catch (error) {

        console.error(
            "Invalid speechcareUser data",
            error
        );

        return null;

    }

}


// ============================================================
// ASSIGNMENTS
// ============================================================

function getAssignments() {

    const data =
        localStorage.getItem(
            STORAGE.assignments
        );

    if (!data) {

        return [];

    }

    try {

        const parsed =
            JSON.parse(data);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch {

        return [];

    }

}


// ============================================================
// USER FINDERS
// ============================================================

function getUserByEmail(email) {

    if (!email) {
        return null;
    }

    const users =
        getRegisteredUsers();

    return users.find(
        user =>
            String(user.email || "")
                .toLowerCase() ===
            String(email)
                .toLowerCase()
    ) || null;

}


function getUserId(user) {

    if (!user) {
        return null;
    }

    return (
        user.id ||
        user.email ||
        null
    );

}


// ============================================================
// FIND PATIENT ASSIGNMENT
// ============================================================

function getPatientAssignment(patient) {

    if (!patient) {
        return null;
    }

    const assignments =
        getAssignments();

    return assignments.find(
        assignment => {

            return (
                String(
                    assignment.patientEmail || ""
                ).toLowerCase()
                ===
                String(
                    patient.email || ""
                ).toLowerCase()
            );

        }
    ) || null;

}


// ============================================================
// GET ASSIGNED THERAPIST
// ============================================================

function getAssignedTherapist(patient) {

    const assignment =
        getPatientAssignment(
            patient
        );

    if (
        !assignment ||
        !assignment.therapistEmail
    ) {

        return null;

    }

    return getUserByEmail(
        assignment.therapistEmail
    );

}


// ============================================================
// GET ASSIGNED SUPERVISOR
// ============================================================

function getAssignedSupervisor(patient) {

    const assignment =
        getPatientAssignment(
            patient
        );

    if (
        !assignment ||
        !assignment.supervisorEmail
    ) {

        return null;

    }

    return getUserByEmail(
        assignment.supervisorEmail
    );

}


// ============================================================
// HELPERS
// ============================================================

function initials(name) {

    if (!name) {
        return "U";
    }

    return String(name)
        .trim()
        .split(/\s+/)
        .map(word => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();

}


function escapeHTML(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// ============================================================
// GET REGISTERED PATIENTS
// ============================================================

function getPatients() {

    return getUsersByRole(
        "patient"
    );

}


// ============================================================
// GET REGISTERED THERAPISTS
// ============================================================

function getTherapists() {

    return getUsersByRole(
        "therapist"
    );

}


// ============================================================
// GET REGISTERED SUPERVISORS
// ============================================================

function getSupervisors() {

    return getUsersByRole(
        "supervisor"
    );

}


// ============================================================
// LOAD ADMIN
// ============================================================

function loadAdmin() {

    const user =
        getCurrentUser();


    if (!user) {

        window.location.href =
            "../login.html";

        return;

    }


    // --------------------------------------------------------
    // DISPLAY CURRENT ADMIN
    // --------------------------------------------------------

    document.getElementById(
        "adminName"
    ).textContent =
        user.name || "Administrator";


    document.getElementById(
        "adminRole"
    ).textContent =
        user.role || "Administrator";


    document.getElementById(
        "welcomeName"
    ).textContent =
        user.name || "Administrator";


    document.getElementById(
        "roleBadge"
    ).textContent =
        user.role || "Administrator";


    document.getElementById(
        "adminAvatar"
    ).textContent =
        initials(
            user.name
        );


    // --------------------------------------------------------
    // DATE
    // --------------------------------------------------------

    const today =
        new Date();


    document.getElementById(
        "currentDate"
    ).textContent =
        today.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );


    // --------------------------------------------------------
    // RENDER DASHBOARD
    // --------------------------------------------------------

    renderStatistics();

    renderPatients();

    renderTherapists();

    renderSupervisors();

    renderSessions();

    renderProgress();

    renderPlans();

    renderAppointments();

    renderUpcomingSessions();

    renderRecentPlans();

    renderProgressChart();

    renderSessionStatusChart();

    setupPatientForm();

}


// ============================================================
// STATISTICS
// ============================================================

function renderStatistics() {

    const patients =
        getPatients();

    const therapists =
        getTherapists();

    const supervisors =
        getSupervisors();

    const plans =
        getStorageData(
            STORAGE.plans
        );


    const pendingPlans =
        plans.filter(
            plan =>
                plan.status ===
                "Awaiting Review"
        );


    document.getElementById(
        "patientsCount"
    ).textContent =
        patients.length;


    document.getElementById(
        "therapistsCount"
    ).textContent =
        therapists.length;


    document.getElementById(
        "supervisorsCount"
    ).textContent =
        supervisors.length;


    document.getElementById(
        "pendingPlansCount"
    ).textContent =
        pendingPlans.length;

}


// ============================================================
// PATIENT TABLE
// ============================================================

function renderPatients() {

    const patients =
        getPatients();

    const tbody =
        document.getElementById(
            "patientsTable"
        );


    if (!patients.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty">
                    No registered patients yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        patients.map(
            patient => {

                const therapist =
                    getAssignedTherapist(
                        patient
                    );

                const supervisor =
                    getAssignedSupervisor(
                        patient
                    );


                const progress =
                    getPatientProgress(
                        patient
                    );


                return `

                <tr>

                    <td>

                        <div class="patient-cell">

                            <span class="mini-avatar">

                                ${initials(
                                    patient.name
                                )}

                            </span>

                            <div>

                                <strong>
                                    ${escapeHTML(
                                        patient.name ||
                                        "Unnamed Patient"
                                    )}
                                </strong>

                                <small
                                    style="
                                    display:block;
                                    color:var(--muted)
                                    ">

                                    ${escapeHTML(
                                        patient.email
                                    )}

                                </small>

                            </div>

                        </div>

                    </td>


                    <td>

                        ${
                            therapist
                                ? escapeHTML(
                                    therapist.name
                                )
                                : "Not assigned"
                        }

                    </td>


                    <td>

                        ${
                            supervisor
                                ? escapeHTML(
                                    supervisor.name
                                )
                                : "Not assigned"
                        }

                    </td>


                    <td>

                        ${
                            escapeHTML(
                                patient.therapyPlan ||
                                "Not available"
                            )
                        }

                    </td>


                    <td>

                        <div
                            style="
                            display:flex;
                            align-items:center;
                            gap:8px;
                            ">

                            <div class="progress">

                                <span
                                    style="
                                    width:${progress}%
                                    ">
                                </span>

                            </div>

                            <b>
                                ${progress}%
                            </b>

                        </div>

                    </td>


                    <td>

                        <button
                            class="btn secondary"
                            onclick="
                            viewPatient(
                                '${escapeHTML(
                                    patient.email
                                )}'
                            )
                            ">

                            View

                        </button>

                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// PATIENT PROGRESS
// ============================================================

function getPatientProgress(patient) {

    const sessions =
        getStorageData(
            STORAGE.sessions
        )
        .filter(
            session =>
                String(
                    session.patientEmail || ""
                ).toLowerCase()
                ===
                String(
                    patient.email || ""
                ).toLowerCase()
        );


    const scoredSessions =
        sessions.filter(
            session =>
                session.score !== null &&
                session.score !== undefined
        );


    if (!scoredSessions.length) {

        return Number(
            patient.progress || 0
        );

    }


    const total =
        scoredSessions.reduce(
            (sum, session) =>
                sum +
                Number(
                    session.score || 0
                ),
            0
        );


    return Math.round(
        total /
        scoredSessions.length
    );

}


// ============================================================
// THERAPISTS
// ============================================================

function renderTherapists() {

    const therapists =
        getTherapists();

    const patients =
        getPatients();

    const sessions =
        getStorageData(
            STORAGE.sessions
        );


    const tbody =
        document.getElementById(
            "therapistsTable"
        );


    document.getElementById(
        "therapistTotal"
    ).textContent =
        `${therapists.length} therapists`;


    if (!therapists.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty">
                    No registered therapists yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        therapists.map(
            therapist => {

                const patientCount =
                    patients.filter(
                        patient => {

                            const assigned =
                                getAssignedTherapist(
                                    patient
                                );

                            return (
                                assigned &&
                                String(
                                    assigned.email
                                ).toLowerCase()
                                ===
                                String(
                                    therapist.email
                                ).toLowerCase()
                            );

                        }
                    ).length;


                const sessionCount =
                    sessions.filter(
                        session =>
                            String(
                                session.therapistEmail ||
                                ""
                            ).toLowerCase()
                            ===
                            String(
                                therapist.email
                            ).toLowerCase()
                    ).length;


                return `

                <tr>

                    <td>

                        <div class="patient-cell">

                            <span class="mini-avatar">

                                ${initials(
                                    therapist.name
                                )}

                            </span>

                            <strong>
                                ${escapeHTML(
                                    therapist.name
                                )}
                            </strong>

                        </div>

                    </td>


                    <td>
                        ${escapeHTML(
                            therapist.email
                        )}
                    </td>


                    <td>
                        ${patientCount}
                    </td>


                    <td>
                        ${sessionCount}
                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// SUPERVISORS
// ============================================================

function renderSupervisors() {

    const supervisors =
        getSupervisors();

    const patients =
        getPatients();


    document.getElementById(
        "supervisorTotal"
    ).textContent =
        `${supervisors.length} supervisors`;


    const tbody =
        document.getElementById(
            "supervisorsTable"
        );


    if (!supervisors.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="empty">
                    No registered supervisors yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        supervisors.map(
            supervisor => {

                const patientCount =
                    patients.filter(
                        patient => {

                            const assigned =
                                getAssignedSupervisor(
                                    patient
                                );

                            return (
                                assigned &&
                                String(
                                    assigned.email
                                ).toLowerCase()
                                ===
                                String(
                                    supervisor.email
                                ).toLowerCase()
                            );

                        }
                    ).length;


                return `

                <tr>

                    <td>

                        <div class="patient-cell">

                            <span class="mini-avatar">

                                ${initials(
                                    supervisor.name
                                )}

                            </span>

                            <strong>
                                ${escapeHTML(
                                    supervisor.name
                                )}
                            </strong>

                        </div>

                    </td>


                    <td>
                        ${escapeHTML(
                            supervisor.email
                        )}
                    </td>


                    <td>
                        ${patientCount}
                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// SESSIONS
// ============================================================

function renderSessions() {

    const sessions =
        getStorageData(
            STORAGE.sessions
        );


    const tbody =
        document.getElementById(
            "sessionsTable"
        );


    if (!sessions.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty">
                    No sessions available yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        sessions.map(
            session => {

                const patient =
                    session.patientEmail
                        ? getUserByEmail(
                            session.patientEmail
                        )
                        : null;


                const therapist =
                    session.therapistEmail
                        ? getUserByEmail(
                            session.therapistEmail
                        )
                        : null;


                let statusClass =
                    "info";


                if (
                    session.status ===
                    "Completed"
                ) {

                    statusClass =
                        "success";

                }

                else if (
                    session.status ===
                    "Cancelled"
                ) {

                    statusClass =
                        "danger";

                }

                else if (
                    session.status ===
                    "Missed"
                ) {

                    statusClass =
                        "warning";

                }


                return `

                <tr>

                    <td>

                        ${
                            patient
                                ? escapeHTML(
                                    patient.name
                                )
                                : "Registered patient not found"
                        }

                    </td>


                    <td>

                        ${
                            therapist
                                ? escapeHTML(
                                    therapist.name
                                )
                                : "Registered therapist not found"
                        }

                    </td>


                    <td>
                        ${escapeHTML(
                            session.date || "—"
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            session.type || "—"
                        )}
                    </td>


                    <td>

                        <span
                            class="status ${statusClass}">

                            ${escapeHTML(
                                session.status ||
                                "Unknown"
                            )}

                        </span>

                    </td>


                    <td>

                        ${
                            session.score !== null &&
                            session.score !== undefined
                                ? Number(
                                    session.score
                                  ) + "%"
                                : "—"
                        }

                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// PROGRESS TABLE
// ============================================================

function renderProgress() {

    const patients =
        getPatients();


    const tbody =
        document.getElementById(
            "progressTable"
        );


    if (!patients.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="empty">
                    No registered patients yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        patients.map(
            patient => {

                const progress =
                    getPatientProgress(
                        patient
                    );


                let statusClass =
                    "success";

                let status =
                    "Good progress";


                if (progress < 50) {

                    statusClass =
                        "danger";

                    status =
                        "Needs attention";

                }

                else if (progress < 70) {

                    statusClass =
                        "warning";

                    status =
                        "Monitoring";

                }


                return `

                <tr>

                    <td>
                        ${escapeHTML(
                            patient.name
                        )}
                    </td>


                    <td>

                        <div
                            style="
                            display:flex;
                            align-items:center;
                            gap:10px;
                            ">

                            <div class="progress">

                                <span
                                    style="
                                    width:${progress}%
                                    ">
                                </span>

                            </div>

                            <strong>
                                ${progress}%
                            </strong>

                        </div>

                    </td>


                    <td>

                        <span
                            class="
                            status
                            ${statusClass}
                            ">

                            ${status}

                        </span>

                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// THERAPY PLANS
// ============================================================

function renderPlans() {

    const plans =
        getStorageData(
            STORAGE.plans
        );


    const tbody =
        document.getElementById(
            "plansTable"
        );


    if (!plans.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty">
                    No therapy plans available yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        plans.map(
            plan => {

                const patient =
                    plan.patientEmail
                        ? getUserByEmail(
                            plan.patientEmail
                        )
                        : null;


                return `

                <tr>

                    <td>

                        ${
                            patient
                                ? escapeHTML(
                                    patient.name
                                )
                                : "Registered patient not found"
                        }

                    </td>


                    <td>
                        ${escapeHTML(
                            plan.name || "—"
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            plan.duration || "—"
                        )}
                    </td>


                    <td>

                        <span
                            class="
                            status
                            ${
                                plan.status ===
                                "Approved"
                                    ? "success"
                                    : "warning"
                            }
                            ">

                            ${escapeHTML(
                                plan.status ||
                                "Unknown"
                            )}

                        </span>

                    </td>

                </tr>

                `;

            }
        ).join("");

}


// ============================================================
// APPOINTMENTS
// ============================================================

function renderAppointments() {

    const appointments =
        getStorageData(
            STORAGE.appointments
        );


    const container =
        document.getElementById(
            "appointmentsList"
        );


    if (!appointments.length) {

        container.innerHTML = `
            <div class="empty">
                No appointments available yet.
            </div>
        `;

        return;

    }


    container.innerHTML =
        appointments.map(
            appointment => {

                const patient =
                    appointment.patientEmail
                        ? getUserByEmail(
                            appointment.patientEmail
                        )
                        : null;


                const therapist =
                    appointment.therapistEmail
                        ? getUserByEmail(
                            appointment.therapistEmail
                        )
                        : null;


                return `

                <div class="list-item">

                    <div class="item-main">

                        <div class="item-icon">
                            ◷
                        </div>

                        <div>

                            <strong>

                                ${escapeHTML(
                                    appointment.time ||
                                    "Time not set"
                                )}

                                ·

                                ${
                                    patient
                                        ? escapeHTML(
                                            patient.name
                                          )
                                        : "Registered patient not found"
                                }

                            </strong>

                            <small>

                                ${escapeHTML(
                                    appointment.date ||
                                    "Date not set"
                                )}

                                ·

                                ${
                                    therapist
                                        ? escapeHTML(
                                            therapist.name
                                          )
                                        : "Therapist not assigned"
                                }

                            </small>

                        </div>

                    </div>


                    <span class="status info">
                        Scheduled
                    </span>

                </div>

                `;

            }
        ).join("");

}


// ============================================================
// UPCOMING SESSIONS
// ============================================================

function renderUpcomingSessions() {

    const sessions =
        getStorageData(
            STORAGE.sessions
        )
        .filter(
            session =>
                session.status ===
                "Scheduled"
        );


    const container =
        document.getElementById(
            "upcomingSessions"
        );


    if (!sessions.length) {

        container.innerHTML = `
            <div class="empty">
                No upcoming sessions.
            </div>
        `;

        return;

    }


    container.innerHTML =
        sessions.map(
            session => {

                const patient =
                    session.patientEmail
                        ? getUserByEmail(
                            session.patientEmail
                        )
                        : null;


                const therapist =
                    session.therapistEmail
                        ? getUserByEmail(
                            session.therapistEmail
                        )
                        : null;


                return `

                <div class="list-item">

                    <div class="item-main">

                        <div class="item-icon">
                            ◷
                        </div>

                        <div>

                            <strong>

                                ${
                                    patient
                                        ? escapeHTML(
                                            patient.name
                                          )
                                        : "Registered patient not found"
                                }

                            </strong>

                            <small>

                                ${escapeHTML(
                                    session.type ||
                                    "Therapy Session"
                                )}

                                ·

                                ${
                                    therapist
                                        ? escapeHTML(
                                            therapist.name
                                          )
                                        : "Therapist not assigned"
                                }

                            </small>

                        </div>

                    </div>


                    <span class="status info">

                        ${escapeHTML(
                            session.date ||
                            "Date not set"
                        )}

                    </span>

                </div>

                `;

            }
        ).join("");

}


// ============================================================
// RECENT PLANS
// ============================================================

function renderRecentPlans() {

    const plans =
        getStorageData(
            STORAGE.plans
        );


    const container =
        document.getElementById(
            "recentPlans"
        );


    if (!plans.length) {

        container.innerHTML = `
            <div class="empty">
                No therapy plans available yet.
            </div>
        `;

        return;

    }


    container.innerHTML =
        plans.slice(0, 5)
            .map(
                plan => {

                    const patient =
                        plan.patientEmail
                            ? getUserByEmail(
                                plan.patientEmail
                            )
                            : null;


                    const statusClass =
                        plan.status ===
                        "Approved"
                            ? "success"
                            : "warning";


                    return `

                    <div class="list-item">

                        <div>

                            <strong>

                                ${
                                    patient
                                        ? escapeHTML(
                                            patient.name
                                          )
                                        : "Registered patient not found"
                                }

                            </strong>

                            <small>

                                ${escapeHTML(
                                    plan.name ||
                                    "Therapy Plan"
                                )}

                                ·

                                ${escapeHTML(
                                    plan.duration ||
                                    "Duration not set"
                                )}

                            </small>

                        </div>


                        <span
                            class="
                            status
                            ${statusClass}
                            ">

                            ${escapeHTML(
                                plan.status ||
                                "Unknown"
                            )}

                        </span>

                    </div>

                    `;

                }
            )
            .join("");

}


// ============================================================
// PROGRESS GRAPH
// ============================================================

function renderProgressChart() {

    const sessions =
        getStorageData(
            STORAGE.sessions
        )
        .filter(
            session =>
                session.score !== null &&
                session.score !== undefined
        );


    const svg =
        document.getElementById(
            "progressChart"
        );


    const labels =
        document.getElementById(
            "progressLabels"
        );


    if (!sessions.length) {

        svg.innerHTML = "";

        labels.innerHTML = `
            <span>No session data</span>
        `;

        return;

    }


    const lastSessions =
        sessions.slice(-7);


    const width = 600;

    const height = 200;


    const points =
        lastSessions.map(
            (session, index) => {

                const x =
                    lastSessions.length === 1
                        ? width / 2
                        : index *
                          (
                              width /
                              (
                                  lastSessions.length - 1
                              )
                          );


                const score =
                    Math.max(
                        0,
                        Math.min(
                            100,
                            Number(
                                session.score
                            ) || 0
                        )
                    );


                const y =
                    height -
                    (
                        score / 100
                    ) *
                    height;


                return `${x},${y}`;

            }
        ).join(" ");


    svg.innerHTML = `

        <polyline
            points="${points}"
            fill="none"
            stroke="#08a6ad"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round">
        </polyline>

    `;


    labels.innerHTML =
        lastSessions
            .map(
                session =>
                    `<span>
                        ${escapeHTML(
                            session.date || ""
                        )}
                    </span>`
            )
            .join("");

}


// ============================================================
// SESSION STATUS GRAPH
// ============================================================

function renderSessionStatusChart() {

    const sessions =
        getStorageData(
            STORAGE.sessions
        );


    const statuses = {

        Scheduled: 0,
        Completed: 0,
        Cancelled: 0,
        Missed: 0

    };


    sessions.forEach(
        session => {

            if (
                statuses[
                    session.status
                ] !== undefined
            ) {

                statuses[
                    session.status
                ]++;

            }

        }
    );


    const max =
        Math.max(
            ...Object.values(statuses),
            1
        );


    const container =
        document.getElementById(
            "sessionStatusChart"
        );


    if (!sessions.length) {

        container.innerHTML = `
            <div class="empty">
                No session data yet.
            </div>
        `;

        return;

    }


    container.innerHTML =
        Object.entries(statuses)
            .map(
                ([status, count]) => {

                    const height =
                        (
                            count /
                            max
                        ) * 100;


                    return `

                    <div class="bar-wrap">

                        <b class="bar-value">
                            ${count}
                        </b>

                        <div
                            class="bar"
                            style="
                            height:${height}%;
                            ">
                        </div>

                        <span class="bar-label">
                            ${status}
                        </span>

                    </div>

                    `;

                }
            )
            .join("");

}


// ============================================================
// ADD PATIENT MODAL
// ============================================================

function openAddPatientModal() {

    const modal =
        document.getElementById(
            "patientModal"
        );


    populateTherapists();

    populateSupervisors();


    modal.classList.add(
        "open"
    );

}


function closePatientModal() {

    document.getElementById(
        "patientModal"
    ).classList.remove(
        "open"
    );

}


// ============================================================
// REGISTERED THERAPIST SELECT
// ============================================================

function populateTherapists() {

    const therapists =
        getTherapists();


    const select =
        document.getElementById(
            "patientTherapist"
        );


    select.innerHTML = `

        <option value="">
            Select Therapist
        </option>

    `;


    therapists.forEach(
        therapist => {

            select.innerHTML += `

                <option
                    value="${escapeHTML(
                        therapist.email
                    )}">

                    ${escapeHTML(
                        therapist.name
                    )}

                </option>

            `;

        }
    );

}


// ============================================================
// REGISTERED SUPERVISOR SELECT
// ============================================================

function populateSupervisors() {

    const supervisors =
        getSupervisors();


    const select =
        document.getElementById(
            "patientSupervisor"
        );


    select.innerHTML = `

        <option value="">
            Select Supervisor
        </option>

    `;


    supervisors.forEach(
        supervisor => {

            select.innerHTML += `

                <option
                    value="${escapeHTML(
                        supervisor.email
                    )}">

                    ${escapeHTML(
                        supervisor.name
                    )}

                </option>

            `;

        }
    );

}


// ============================================================
// PATIENT FORM
//
// IMPORTANT:
// This no longer creates a fake patient account.
// It only creates an assignment for an already
// registered patient.
// ============================================================

function setupPatientForm() {

    const form =
        document.getElementById(
            "patientForm"
        );


    if (!form) {
        return;
    }


    // Prevent duplicate event listeners

    if (
        form.dataset.initialized ===
        "true"
    ) {

        return;

    }


    form.dataset.initialized =
        "true";


    form.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const email =
                document.getElementById(
                    "patientEmail"
                )
                .value
                .trim();


            const patient =
                getUserByEmail(
                    email
                );


            // ------------------------------------------------
            // PATIENT MUST ALREADY BE REGISTERED
            // ------------------------------------------------

            if (
                !patient ||
                String(
                    patient.role || ""
                ).toLowerCase()
                !==
                "patient"
            ) {

                showToast(
                    "Patient must register first."
                );

                return;

            }


            const therapistEmail =
                document.getElementById(
                    "patientTherapist"
                ).value;


            const supervisorEmail =
                document.getElementById(
                    "patientSupervisor"
                ).value;


            if (
                !therapistEmail ||
                !supervisorEmail
            ) {

                showToast(
                    "Please select therapist and supervisor."
                );

                return;

            }


            const assignments =
                getAssignments();


            const existingIndex =
                assignments.findIndex(
                    assignment =>
                        String(
                            assignment.patientEmail ||
                            ""
                        ).toLowerCase()
                        ===
                        email.toLowerCase()
                );


            const assignment = {

                patientEmail:
                    patient.email,

                therapistEmail:
                    therapistEmail,

                supervisorEmail:
                    supervisorEmail

            };


            if (
                existingIndex >= 0
            ) {

                assignments[
                    existingIndex
                ] = assignment;

            } else {

                assignments.push(
                    assignment
                );

            }


            saveStorageData(
                STORAGE.assignments,
                assignments
            );


            form.reset();

            closePatientModal();


            loadAdmin();


            showToast(
                "Patient assignment saved successfully."
            );

        }
    );

}


// ============================================================
// VIEW PATIENT
// ============================================================

function viewPatient(patientEmail) {

    const patient =
        getUserByEmail(
            patientEmail
        );


    if (!patient) {

        showToast(
            "Registered patient not found."
        );

        return;

    }


    const therapist =
        getAssignedTherapist(
            patient
        );


    const supervisor =
        getAssignedSupervisor(
            patient
        );


    const sessions =
        getStorageData(
            STORAGE.sessions
        )
        .filter(
            session =>
                String(
                    session.patientEmail || ""
                ).toLowerCase()
                ===
                String(
                    patient.email || ""
                ).toLowerCase()
        );


    const progress =
        getPatientProgress(
            patient
        );


    const message = `

Patient: ${patient.name || "—"}

Email: ${patient.email || "—"}

Therapist:
${therapist?.name || "Not assigned"}

Supervisor:
${supervisor?.name || "Not assigned"}

Progress:
${progress}%

Sessions:
${sessions.length}

`;


    alert(message);

}


// ============================================================
// NAVIGATION
// ============================================================

function showSection(section) {

    const element =
        document.getElementById(
            section + "Section"
        );


    if (!element) {
        return;
    }


    element.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// ============================================================
// TOAST
// ============================================================

function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );


    if (!toast) {
        return;
    }


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

        },
        2500
    );

}


// ============================================================
// LOGOUT
// ============================================================

function setupLogout() {

    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );


    if (!logoutBtn) {
        return;
    }


    logoutBtn.addEventListener(
        "click",
        function() {

            localStorage.removeItem(
                "speechcareUser"
            );


            window.location.href =
                "../login.html";

        }
    );

}


// ============================================================
// START
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        loadAdmin();

        setupLogout();

    }
);