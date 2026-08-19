// =========================================================
// SPEECHCARE - SUPERVISOR DASHBOARD
// Dynamic Registered Users Only
// =========================================================


// =========================================================
// PAGE LOAD
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    protectSupervisorPage();

    loadSupervisor();

    loadOverview();

    loadPatients();

    loadTherapists();

    loadSessions();

    loadProgress();

    loadReports();

    setupNavigation();

    setupMobileMenu();

});


// =========================================================
// GET CURRENT LOGGED-IN USER
// Uses the SAME key as auth.js
// =========================================================

function getCurrentUser() {

    const data =
        localStorage.getItem("speechcareUser");

    if (!data) {
        return null;
    }

    try {

        const user =
            JSON.parse(data);

        if (
            user &&
            typeof user === "object"
        ) {
            return user;
        }

    } catch (error) {

        console.error(
            "Unable to read speechcareUser:",
            error
        );

    }

    return null;
}


// =========================================================
// GET ALL REGISTERED USERS
//
// auth.js stores each account as:
//
// speechcare_user_<email>
//
// We scan localStorage for those accounts.
// =========================================================

function getRegisteredUsers() {

    const users = [];

    for (
        let i = 0;
        i < localStorage.length;
        i++
    ) {

        const key =
            localStorage.key(i);

        if (
            !key ||
            !key.startsWith("speechcare_user_")
        ) {
            continue;
        }

        try {

            const data =
                localStorage.getItem(key);

            const user =
                JSON.parse(data);

            if (
                user &&
                typeof user === "object"
            ) {

                users.push(user);

            }

        } catch (error) {

            console.error(
                "Unable to read registered user:",
                key,
                error
            );

        }

    }

    return users;
}


// =========================================================
// PAGE PROTECTION
// =========================================================

function protectSupervisorPage() {

    const user =
        getCurrentUser();

    if (!user) {

        window.location.href =
            "../login.html";

        return;

    }

    const role =
        String(
            user.role || ""
        ).trim().toLowerCase();


    if (role !== "supervisor") {

        console.warn(
            "Unauthorized dashboard access."
        );

        redirectAccordingToRole(
            role
        );

    }

}


// =========================================================
// ROLE REDIRECT
// =========================================================

function redirectAccordingToRole(role) {

    if (role === "admin") {

        window.location.href =
            "administrator.html";

        return;
    }


    if (role === "therapist") {

        window.location.href =
            "therapist.html";

        return;
    }


    if (role === "patient") {

        window.location.href =
            "patient.html";

        return;
    }


    window.location.href =
        "../login.html";
}


// =========================================================
// LOAD SUPERVISOR
// =========================================================

function loadSupervisor() {

    const supervisor =
        getCurrentUser();

    if (!supervisor) {
        return;
    }


    const name =
        supervisor.name ||
        supervisor.email ||
        "Supervisor";


    const welcome =
        document.getElementById(
            "welcomeMessage"
        );


    const supervisorName =
        document.getElementById(
            "supervisorName"
        );


    const avatar =
        document.getElementById(
            "profileAvatar"
        );


    if (welcome) {

        welcome.textContent =
            `Welcome, ${name}`;

    }


    if (supervisorName) {

        supervisorName.textContent =
            name;

    }


    if (avatar) {

        avatar.textContent =
            getInitials(name);

    }

}


// =========================================================
// LOAD OVERVIEW
// =========================================================

function loadOverview() {

    const users =
        getRegisteredUsers();


    // ---------------------------------------------
    // PATIENT COUNT
    // ---------------------------------------------

    const patients =
        users.filter(user =>
            getRole(user) === "patient"
        );


    const totalPatients =
        document.getElementById(
            "totalPatients"
        );


    if (totalPatients) {

        totalPatients.textContent =
            patients.length;

    }


    // ---------------------------------------------
    // THERAPIST COUNT
    // ---------------------------------------------

    const therapists =
        users.filter(user =>
            getRole(user) === "therapist"
        );


    const totalTherapists =
        document.getElementById(
            "totalTherapists"
        );


    if (totalTherapists) {

        totalTherapists.textContent =
            therapists.length;

    }


    // ---------------------------------------------
    // SESSION COUNT
    // ---------------------------------------------

    const sessions =
        getStoredSessions();


    const activeSessions =
        document.getElementById(
            "activeSessions"
        );


    if (activeSessions) {

        activeSessions.textContent =
            sessions.length;

    }


    // ---------------------------------------------
    // REPORT COUNT
    // ---------------------------------------------

    const reports =
        getStoredReports();


    const totalReports =
        document.getElementById(
            "totalReports"
        );


    if (totalReports) {

        totalReports.textContent =
            reports.length;

    }

}


// =========================================================
// LOAD PATIENTS
// =========================================================

function loadPatients() {

    const container =
        document.getElementById(
            "patientsContent"
        );


    if (!container) {
        return;
    }


    const users =
        getRegisteredUsers();


    const patients =
        users.filter(user =>
            getRole(user) === "patient"
        );


    if (patients.length === 0) {

        showEmptyState(
            container,
            "fa-user-group",
            "No registered patients",
            "Patients who register for SpeechCare will appear here."
        );

        return;

    }


    container.innerHTML = "";


    patients.forEach(patient => {

        const therapist =
            getAssignedTherapist(
                patient
            );


        const element =
            createPatientElement(
                patient,
                therapist
            );


        container.appendChild(
            element
        );

    });

}


// =========================================================
// CREATE PATIENT ELEMENT
// =========================================================

function createPatientElement(
    patient,
    therapist
) {

    const div =
        document.createElement("div");


    div.className =
        "patient-item";


    const name =
        getUserName(patient);


    const email =
        patient.email ||
        "Registered patient";


    const progress =
        getProgress(patient);


    const therapistName =
        therapist
            ? getUserName(therapist)
            : "Not assigned";


    div.innerHTML = `

        <div class="patient-avatar">
            ${escapeHTML(
                getInitials(name)
            )}
        </div>


        <div class="patient-info">

            <h4>
                ${escapeHTML(name)}
            </h4>

            <p>
                ${escapeHTML(email)}
            </p>

        </div>


        <div class="patient-therapist">

            <span>
                Assigned Therapist
            </span>

            <strong>
                ${escapeHTML(
                    therapistName
                )}
            </strong>

        </div>


        <div class="patient-progress">

            <strong>
                ${progress}%
            </strong>

            <span>
                Progress
            </span>

        </div>

    `;


    div.addEventListener(
        "click",
        () => {

            showPatientDetails(
                patient,
                therapist
            );

        }
    );


    return div;
}


// =========================================================
// LOAD THERAPISTS
// =========================================================

function loadTherapists() {

    const container =
        document.getElementById(
            "therapistsContent"
        );


    if (!container) {
        return;
    }


    const users =
        getRegisteredUsers();


    const therapists =
        users.filter(user =>
            getRole(user) === "therapist"
        );


    if (therapists.length === 0) {

        showEmptyState(
            container,
            "fa-user-doctor",
            "No registered therapists",
            "Registered therapists will appear here."
        );

        return;

    }


    container.innerHTML = "";


    therapists.forEach(therapist => {

        const patients =
            getPatientsForTherapist(
                therapist
            );


        const element =
            createTherapistElement(
                therapist,
                patients
            );


        container.appendChild(
            element
        );

    });

}


// =========================================================
// CREATE THERAPIST ELEMENT
// =========================================================

function createTherapistElement(
    therapist,
    patients
) {

    const div =
        document.createElement("div");


    div.className =
        "therapist-item";


    const name =
        getUserName(therapist);


    const email =
        therapist.email ||
        "Registered therapist";


    div.innerHTML = `

        <div class="therapist-avatar">
            ${escapeHTML(
                getInitials(name)
            )}
        </div>


        <div class="therapist-info">

            <h4>
                ${escapeHTML(name)}
            </h4>

            <p>
                ${escapeHTML(email)}
            </p>

        </div>


        <div class="therapist-patients">

            <strong>
                ${patients.length}
            </strong>

            <span>
                Assigned Patients
            </span>

        </div>

    `;


    return div;
}


// =========================================================
// ASSIGNMENT SYSTEM
//
// Expected structure:
//
// speechcareAssignments
//
// [
//     {
//         therapistEmail: "...",
//         patientEmail: "..."
//     }
// ]
//
// =========================================================

function getAssignments() {

    const data =
        localStorage.getItem(
            "speechcareAssignments"
        );


    if (!data) {
        return [];
    }


    try {

        const assignments =
            JSON.parse(data);


        if (
            Array.isArray(
                assignments
            )
        ) {

            return assignments;

        }

    } catch (error) {

        console.error(
            "Unable to read assignments:",
            error
        );

    }


    return [];
}


// =========================================================
// GET ASSIGNED THERAPIST
// =========================================================

function getAssignedTherapist(patient) {

    const assignments =
        getAssignments();


    const patientEmail =
        String(
            patient.email || ""
        ).toLowerCase();


    const assignment =
        assignments.find(item => {

            return (
                String(
                    item.patientEmail || ""
                ).toLowerCase() ===
                patientEmail
            );

        });


    if (!assignment) {
        return null;
    }


    const therapistEmail =
        String(
            assignment.therapistEmail || ""
        ).toLowerCase();


    if (!therapistEmail) {
        return null;
    }


    const users =
        getRegisteredUsers();


    return (
        users.find(user =>
            getRole(user) === "therapist" &&
            String(
                user.email || ""
            ).toLowerCase() ===
            therapistEmail
        ) || null
    );

}


// =========================================================
// GET PATIENTS FOR THERAPIST
// =========================================================

function getPatientsForTherapist(
    therapist
) {

    const assignments =
        getAssignments();


    const therapistEmail =
        String(
            therapist.email || ""
        ).toLowerCase();


    const patientEmails =
        assignments
            .filter(item =>
                String(
                    item.therapistEmail || ""
                ).toLowerCase() ===
                therapistEmail
            )
            .map(item =>
                String(
                    item.patientEmail || ""
                ).toLowerCase()
            );


    if (patientEmails.length === 0) {
        return [];
    }


    const users =
        getRegisteredUsers();


    return users.filter(user => {

        return (
            getRole(user) === "patient" &&
            patientEmails.includes(
                String(
                    user.email || ""
                ).toLowerCase()
            )
        );

    });

}


// =========================================================
// LOAD SESSIONS
// =========================================================

function loadSessions() {

    const container =
        document.getElementById(
            "sessionsContent"
        );


    if (!container) {
        return;
    }


    const sessions =
        getStoredSessions();


    if (sessions.length === 0) {

        showEmptyState(
            container,
            "fa-calendar-days",
            "No sessions available",
            "Scheduled therapy sessions will appear here."
        );

        return;

    }


    container.innerHTML = "";


    sessions.forEach(session => {

        container.appendChild(
            createSessionElement(
                session
            )
        );

    });

}


// =========================================================
// GET STORED SESSIONS
// =========================================================

function getStoredSessions() {

    return getStoredData([
        "sessions",
        "therapySessions",
        "speechcareSessions"
    ]);

}


// =========================================================
// CREATE SESSION
// =========================================================

function createSessionElement(session) {

    const div =
        document.createElement("div");


    div.className =
        "session-item";


    const patientName =
        session.patientName ||
        session.patientEmail ||
        "Patient";


    const type =
        session.type ||
        "Therapy Session";


    const time =
        session.time ||
        session.date ||
        "Scheduled";


    div.innerHTML = `

        <div class="session-icon">

            <i class="fa-solid fa-calendar-check"></i>

        </div>


        <div class="session-info">

            <h4>
                ${escapeHTML(
                    patientName
                )}
            </h4>

            <p>
                ${escapeHTML(type)}
            </p>

        </div>


        <div class="session-time">

            ${escapeHTML(time)}

        </div>

    `;


    return div;
}


// =========================================================
// LOAD PROGRESS
// =========================================================

function loadProgress() {

    const container =
        document.getElementById(
            "progressContent"
        );


    if (!container) {
        return;
    }


    const users =
        getRegisteredUsers();


    const patients =
        users.filter(user =>
            getRole(user) === "patient"
        );


    if (patients.length === 0) {

        showEmptyState(
            container,
            "fa-chart-line",
            "No progress data",
            "Patient recovery data will appear here once therapy data is recorded."
        );

        return;

    }


    container.innerHTML = "";


    patients.forEach(patient => {

        const name =
            getUserName(patient);


        const progress =
            getProgress(patient);


        const item =
            document.createElement("div");


        item.className =
            "progress-item";


        item.innerHTML = `

            <div class="progress-header">

                <div class="progress-patient">

                    <div class="progress-patient-avatar">

                        ${escapeHTML(
                            getInitials(name)
                        )}

                    </div>

                    <strong>
                        ${escapeHTML(name)}
                    </strong>

                </div>


                <span class="progress-percent">

                    ${progress}%

                </span>

            </div>


            <div class="progress-bar">

                <div
                    class="progress-fill"
                    style="width: ${progress}%"
                ></div>

            </div>


            <div class="progress-footer">

                <span>
                    Recovery Progress
                </span>

                <span>
                    ${progress}%
                </span>

            </div>

        `;


        container.appendChild(item);

    });

}


// =========================================================
// LOAD REPORTS
// =========================================================

function loadReports() {

    const container =
        document.getElementById(
            "reportsContent"
        );


    if (!container) {
        return;
    }


    const reports =
        getStoredReports();


    if (reports.length === 0) {

        showEmptyState(
            container,
            "fa-file-medical",
            "No reports available",
            "Clinical reports will appear here when they are created."
        );

        return;

    }


    container.innerHTML = "";


    reports.forEach(report => {

        const item =
            document.createElement("div");


        item.className =
            "report-item";


        item.innerHTML = `

            <div class="report-icon">

                <i class="fa-solid fa-file-medical"></i>

            </div>


            <div class="report-info">

                <h4>

                    ${escapeHTML(
                        report.patientName ||
                        report.patientEmail ||
                        "Patient"
                    )}

                </h4>


                <p>

                    ${escapeHTML(
                        report.date ||
                        "Clinical Report"
                    )}

                </p>

            </div>


            <span class="report-status">

                ${escapeHTML(
                    report.status ||
                    "Available"
                )}

            </span>

        `;


        container.appendChild(item);

    });

}


// =========================================================
// GET REPORTS
// =========================================================

function getStoredReports() {

    return getStoredData([
        "reports",
        "clinicalReports",
        "speechcareReports"
    ]);

}


// =========================================================
// SHOW PATIENT DETAILS
// =========================================================

function showPatientDetails(
    patient,
    therapist
) {

    const section =
        document.getElementById(
            "patientDetails"
        );


    const title =
        document.getElementById(
            "selectedPatientName"
        );


    const content =
        document.getElementById(
            "selectedPatientContent"
        );


    if (
        !section ||
        !title ||
        !content
    ) {
        return;
    }


    const name =
        getUserName(patient);


    const email =
        patient.email ||
        "Not available";


    const progress =
        getProgress(patient);


    const therapistName =
        therapist
            ? getUserName(therapist)
            : "Not assigned";


    title.textContent =
        name;


    content.innerHTML = `

        <div class="detail-box">

            <span>
                Patient Name
            </span>

            <strong>
                ${escapeHTML(name)}
            </strong>

        </div>


        <div class="detail-box">

            <span>
                Email
            </span>

            <strong>
                ${escapeHTML(email)}
            </strong>

        </div>


        <div class="detail-box">

            <span>
                Assigned Therapist
            </span>

            <strong>
                ${escapeHTML(
                    therapistName
                )}
            </strong>

        </div>


        <div class="detail-box">

            <span>
                Recovery Progress
            </span>

            <strong>
                ${progress}%
            </strong>

        </div>

    `;


    section.style.display =
        "block";


    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// =========================================================
// GENERIC STORED DATA
// =========================================================

function getStoredData(keys) {

    for (
        const key of keys
    ) {

        const data =
            localStorage.getItem(key);


        if (!data) {
            continue;
        }


        try {

            const parsed =
                JSON.parse(data);


            if (
                Array.isArray(
                    parsed
                )
            ) {

                return parsed;

            }

        } catch (error) {

            console.error(
                `Unable to read ${key}:`,
                error
            );

        }

    }


    return [];
}


// =========================================================
// USER HELPERS
// =========================================================

function getRole(user) {

    return String(
        user.role || ""
    )
        .trim()
        .toLowerCase();

}


function getUserName(user) {

    return (
        user.name ||
        user.fullName ||
        user.username ||
        user.email ||
        "User"
    );

}


function getProgress(user) {

    const value =
        Number(
            user.progress ??
            user.overallProgress ??
            0
        );


    return Math.min(
        100,
        Math.max(
            0,
            isNaN(value)
                ? 0
                : value
        )
    );

}


// =========================================================
// INITIALS
// =========================================================

function getInitials(name) {

    if (!name) {
        return "--";
    }


    const words =
        String(name)
            .trim()
            .split(/\s+/)
            .filter(Boolean);


    if (
        words.length === 1
    ) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();

}


// =========================================================
// EMPTY STATE
// =========================================================

function showEmptyState(
    container,
    icon,
    title,
    message
) {

    container.innerHTML = `

        <div class="empty-state">

            <i class="fa-solid ${icon}"></i>

            <h3>
                ${escapeHTML(title)}
            </h3>

            <p>
                ${escapeHTML(message)}
            </p>

        </div>

    `;

}


// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// =========================================================
// NAVIGATION
// =========================================================

function setupNavigation() {

    const navItems =
        document.querySelectorAll(
            ".sidebar-nav .nav-item"
        );


    navItems.forEach(item => {

        item.addEventListener(
            "click",
            () => {

                navItems.forEach(
                    nav => {

                        nav.classList.remove(
                            "active"
                        );

                    }
                );


                item.classList.add(
                    "active"
                );

            }
        );

    });

}


// =========================================================
// MOBILE MENU
// =========================================================

function setupMobileMenu() {

    const button =
        document.getElementById(
            "mobileMenuBtn"
        );


    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (
        !button ||
        !sidebar
    ) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );

        }
    );


    document
        .querySelectorAll(
            ".sidebar-nav .nav-item"
        )
        .forEach(item => {

            item.addEventListener(
                "click",
                () => {

                    sidebar.classList.remove(
                        "open"
                    );

                }
            );

        });

}


// =========================================================
// LOGOUT
// =========================================================

function logoutSupervisor() {

    // Remove ONLY the current login session.
    // Registered accounts remain untouched.

    localStorage.removeItem(
        "speechcareUser"
    );


    window.location.href =
        "../login.html";

}