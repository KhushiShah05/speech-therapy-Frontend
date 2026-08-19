// =========================================================
// SPEECHCARE - THERAPIST DASHBOARD
// Dynamic Registered Users Only
// =========================================================


// =========================================================
// PAGE LOAD
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    loadTherapist();

    loadPatients();

    loadSessions();

    loadProgress();

    loadVoiceAnalysis();

    loadReports();

    loadExercises();

});


// =========================================================
// GET REGISTERED USERS
// =========================================================

function getRegisteredUsers() {

    /*
        Your registration system should store users
        inside localStorage.

        We try multiple common storage names so this
        can work with your existing authentication.
    */

    const possibleKeys = [
        "users",
        "registeredUsers",
        "speechcareUsers"
    ];

    for (const key of possibleKeys) {

        const data = localStorage.getItem(key);

        if (!data) {
            continue;
        }

        try {

            const users = JSON.parse(data);

            if (Array.isArray(users)) {
                return users;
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
// GET CURRENT LOGGED-IN USER
// =========================================================

function getCurrentUser() {

    const data = localStorage.getItem("speechcareUser");

    if (!data) {
        console.warn("No logged-in SpeechCare user found.");
        return null;
    }

    try {

        const user = JSON.parse(data);

        if (user && typeof user === "object") {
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
// LOAD THERAPIST
// =========================================================

function loadTherapist() {

    const currentUser = getCurrentUser();

    if (!currentUser) {

        console.warn(
            "No logged-in user found."
        );

        showTherapistNotFound();

        return;
    }


    // -----------------------------------------------------
    // CHECK ROLE
    // -----------------------------------------------------

    const role = String(
        currentUser.role || ""
    ).toLowerCase();


    if (
        role !== "therapist" &&
        role !== "speech therapist"
    ) {

        console.warn(
            "Current user is not a therapist."
        );

        showTherapistNotFound();

        return;
    }


    // -----------------------------------------------------
    // GET NAME
    // -----------------------------------------------------

    const therapistName =
        currentUser.name ||
        currentUser.fullName ||
        currentUser.username ||
        currentUser.email ||
        "Therapist";


    // -----------------------------------------------------
    // WELCOME MESSAGE
    // -----------------------------------------------------

    const welcomeMessage =
        document.getElementById(
            "welcomeMessage"
        );


    if (welcomeMessage) {

        welcomeMessage.textContent =
            `Welcome, ${therapistName}`;
    }


    // -----------------------------------------------------
    // PROFILE NAME
    // -----------------------------------------------------

    const therapistNameElement =
        document.getElementById(
            "therapistName"
        );


    if (therapistNameElement) {

        therapistNameElement.textContent =
            therapistName;
    }


    // -----------------------------------------------------
    // PROFILE AVATAR
    // -----------------------------------------------------

    const avatar =
        document.getElementById(
            "profileAvatar"
        );


    if (avatar) {

        avatar.textContent =
            getInitials(therapistName);
    }
}


// =========================================================
// INITIALS
// =========================================================

function getInitials(name) {

    if (!name) {
        return "-";
    }

    const words =
        name
            .trim()
            .split(/\s+/)
            .filter(Boolean);


    if (words.length === 1) {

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
// SHOW THERAPIST NOT FOUND
// =========================================================

function showTherapistNotFound() {

    const welcome =
        document.getElementById(
            "welcomeMessage"
        );

    const name =
        document.getElementById(
            "therapistName"
        );

    const avatar =
        document.getElementById(
            "profileAvatar"
        );


    if (welcome) {

        welcome.textContent =
            "Therapist account not found";
    }


    if (name) {

        name.textContent =
            "Unknown";
    }


    if (avatar) {

        avatar.textContent =
            "?";
    }
}


// =========================================================
// LOAD PATIENTS
// =========================================================

function loadPatients() {

    const patientsContainer =
        document.getElementById(
            "patientsContent"
        );

    const totalPatients =
        document.getElementById(
            "totalPatients"
        );


    if (!patientsContainer) {
        return;
    }


    const currentTherapist =
        getCurrentUser();


    if (!currentTherapist) {

        showEmptyState(
            patientsContainer,
            "fa-user-group",
            "No patients assigned",
            "Your assigned patients will appear here."
        );

        return;
    }


    const users =
        getRegisteredUsers();


    // -----------------------------------------------------
    // ONLY REGISTERED PATIENTS
    // -----------------------------------------------------

    let patients =
        users.filter(user => {

            const role =
                String(
                    user.role || ""
                ).toLowerCase();

            return role === "patient";
        });


    // -----------------------------------------------------
    // ONLY PATIENTS ASSIGNED TO CURRENT THERAPIST
    // -----------------------------------------------------

    patients =
        patients.filter(patient => {

            return isPatientAssignedToTherapist(
                patient,
                currentTherapist
            );

        });


    // -----------------------------------------------------
    // UPDATE COUNT
    // -----------------------------------------------------

    if (totalPatients) {

        totalPatients.textContent =
            patients.length;
    }


    // -----------------------------------------------------
    // EMPTY
    // -----------------------------------------------------

    if (patients.length === 0) {

        showEmptyState(
            patientsContainer,
            "fa-user-group",
            "No patients assigned",
            "Patients assigned to your therapist account will appear here."
        );

        return;
    }


    // -----------------------------------------------------
    // DISPLAY PATIENTS
    // -----------------------------------------------------

    patientsContainer.innerHTML = "";


    patients.forEach(patient => {

        const patientElement =
            createPatientCard(patient);


        patientsContainer.appendChild(
            patientElement
        );

    });
}


// =========================================================
// CHECK PATIENT ASSIGNMENT
// =========================================================

function isPatientAssignedToTherapist(
    patient,
    therapist
) {

    /*
        Supports different possible assignment fields.

        Example:

        patient.therapistId

        OR

        patient.assignedTherapistId

        OR

        patient.therapistEmail

        OR

        patient.assignedTherapistEmail
    */


    const therapistId =
        therapist.id ||
        therapist.userId ||
        therapist.email;


    const patientTherapistId =
        patient.therapistId ||
        patient.assignedTherapistId;


    if (
        patientTherapistId &&
        therapistId
    ) {

        return String(
            patientTherapistId
        ) === String(
            therapistId
        );
    }


    const therapistEmail =
        String(
            therapist.email || ""
        ).toLowerCase();


    const patientTherapistEmail =
        String(
            patient.therapistEmail ||
            patient.assignedTherapistEmail ||
            ""
        ).toLowerCase();


    if (
        therapistEmail &&
        patientTherapistEmail
    ) {

        return (
            therapistEmail ===
            patientTherapistEmail
        );
    }


    return false;
}


// =========================================================
// CREATE PATIENT CARD
// =========================================================

function createPatientCard(patient) {

    const div =
        document.createElement("div");


    div.className =
        "patient-item";


    const name =
        patient.name ||
        patient.fullName ||
        patient.username ||
        patient.email ||
        "Patient";


    const progress =
        Number(
            patient.progress ||
            patient.overallProgress ||
            0
        );


    const email =
        patient.email ||
        "Registered patient";


    div.innerHTML = `

        <div class="patient-avatar">
            ${getInitials(name)}
        </div>

        <div class="patient-info">

            <h4>
                ${escapeHTML(name)}
            </h4>

            <p>
                ${escapeHTML(email)}
            </p>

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

            showPatientDetails(patient);

        }
    );


    return div;
}


// =========================================================
// SHOW PATIENT DETAILS
// =========================================================

function showPatientDetails(patient) {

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
        patient.name ||
        patient.fullName ||
        patient.username ||
        patient.email ||
        "Patient";


    const email =
        patient.email ||
        "Not available";


    const phone =
        patient.phone ||
        patient.mobile ||
        "Not available";


    const progress =
        Number(
            patient.progress ||
            patient.overallProgress ||
            0
        );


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
                Phone
            </span>

            <strong>
                ${escapeHTML(phone)}
            </strong>

        </div>


        <div class="detail-box">

            <span>
                Overall Progress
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
// LOAD SESSIONS
// =========================================================

function loadSessions() {

    const container =
        document.getElementById(
            "sessionsContent"
        );


    const todayCount =
        document.getElementById(
            "todaySessions"
        );


    if (!container) {
        return;
    }


    /*
        Sessions will be populated once your
        registration / appointment system stores
        session data.

        We deliberately DO NOT insert demo sessions.
    */


    const sessions =
        getStoredSessions();


    if (todayCount) {

        const today =
            new Date()
                .toISOString()
                .split("T")[0];


        const count =
            sessions.filter(
                session =>
                    session.date === today
            ).length;


        todayCount.textContent =
            count;
    }


    if (sessions.length === 0) {

        showEmptyState(
            container,
            "fa-calendar",
            "No upcoming sessions",
            "Your scheduled patient sessions will appear here."
        );

        return;
    }


    container.innerHTML = "";


    sessions.forEach(session => {

        container.appendChild(
            createSessionCard(session)
        );

    });
}


// =========================================================
// GET SESSIONS
// =========================================================

function getStoredSessions() {

    const keys = [
        "sessions",
        "therapySessions",
        "speechcareSessions"
    ];


    for (const key of keys) {

        const data =
            localStorage.getItem(key);


        if (!data) {
            continue;
        }


        try {

            const sessions =
                JSON.parse(data);


            if (Array.isArray(sessions)) {

                const therapist =
                    getCurrentUser();


                if (!therapist) {
                    return [];
                }


                return sessions.filter(
                    session => {

                        return (
                            session.therapistId ===
                            therapist.id ||

                            session.therapistEmail ===
                            therapist.email
                        );

                    }
                );
            }

        } catch (error) {

            console.error(
                "Unable to read sessions:",
                error
            );

        }
    }


    return [];
}


// =========================================================
// CREATE SESSION CARD
// =========================================================

function createSessionCard(session) {

    const div =
        document.createElement("div");


    div.className =
        "session-item";


    div.innerHTML = `

        <div class="session-icon">

            <i class="fa-solid fa-calendar-check"></i>

        </div>


        <div class="session-info">

            <h4>
                ${escapeHTML(
                    session.patientName ||
                    "Patient"
                )}
            </h4>

            <p>
                ${escapeHTML(
                    session.type ||
                    "Therapy Session"
                )}
            </p>

        </div>


        <div class="session-time">

            ${escapeHTML(
                session.time ||
                session.date ||
                "Scheduled"
            )}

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


    const therapist =
        getCurrentUser();


    if (!therapist) {
        return;
    }


    const users =
        getRegisteredUsers();


    const patients =
        users.filter(user => {

            return (
                String(
                    user.role || ""
                ).toLowerCase() ===
                "patient"
            );

        }).filter(patient => {

            return isPatientAssignedToTherapist(
                patient,
                therapist
            );

        });


    if (patients.length === 0) {

        showEmptyState(
            container,
            "fa-chart-simple",
            "No progress data",
            "Patient recovery progress will appear here after therapy data is recorded."
        );

        return;
    }


    container.innerHTML = "";


    patients.forEach(patient => {

        const name =
            patient.name ||
            patient.fullName ||
            patient.username ||
            patient.email ||
            "Patient";


        const progress =
            Math.min(
                100,
                Math.max(
                    0,
                    Number(
                        patient.progress ||
                        patient.overallProgress ||
                        0
                    )
                )
            );


        const item =
            document.createElement("div");


        item.className =
            "progress-item";


        item.innerHTML = `

            <div class="progress-header">

                <div class="progress-patient">

                    <div class="progress-patient-avatar">

                        ${getInitials(name)}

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
// LOAD VOICE ANALYSIS
// =========================================================

function loadVoiceAnalysis() {

    const container =
        document.getElementById(
            "voiceAnalysisContent"
        );


    if (!container) {
        return;
    }


    const analyses =
        getStoredData([
            "voiceAnalyses",
            "voiceAnalysis",
            "speechcareVoiceAnalyses"
        ]);


    if (analyses.length === 0) {

        showEmptyState(
            container,
            "fa-wave-square",
            "No voice analysis available",
            "Voice analysis results from your patients will appear here."
        );

        return;
    }


    container.innerHTML = "";


    analyses.forEach(analysis => {

        const item =
            document.createElement("div");


        item.className =
            "voice-analysis-item";


        const score =
            Number(
                analysis.score ||
                analysis.accuracy ||
                0
            );


        item.innerHTML = `

            <div class="voice-analysis-icon">

                <i class="fa-solid fa-microphone-lines"></i>

            </div>


            <div class="voice-analysis-info">

                <h4>

                    ${escapeHTML(
                        analysis.patientName ||
                        "Patient"
                    )}

                </h4>


                <p>

                    ${escapeHTML(
                        analysis.date ||
                        "Voice analysis"
                    )}

                </p>

            </div>


            <div class="analysis-score">

                <strong>
                    ${score}%
                </strong>

                <span>
                    Analysis Score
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


    const totalReports =
        document.getElementById(
            "totalReports"
        );


    if (!container) {
        return;
    }


    const reports =
        getStoredData([
            "reports",
            "clinicalReports",
            "speechcareReports"
        ]);


    if (totalReports) {

        totalReports.textContent =
            reports.length;
    }


    if (reports.length === 0) {

        showEmptyState(
            container,
            "fa-file-lines",
            "No reports available",
            "Clinical reports created for your registered patients will appear here."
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
// LOAD EXERCISES
// =========================================================

function loadExercises() {

    const container =
        document.getElementById(
            "exercisesContent"
        );


    if (!container) {
        return;
    }


    const exercises =
        getStoredData([
            "exercises",
            "therapyExercises",
            "speechcareExercises"
        ]);


    if (exercises.length === 0) {

        showEmptyState(
            container,
            "fa-person-running",
            "No exercises assigned",
            "Exercises assigned to your registered patients will appear here."
        );

        return;
    }


    container.innerHTML = "";


    exercises.forEach(exercise => {

        const item =
            document.createElement("div");


        item.className =
            "exercise-item";


        item.innerHTML = `

            <div class="exercise-icon">

                <i class="fa-solid fa-dumbbell"></i>

            </div>


            <div class="exercise-info">

                <h4>

                    ${escapeHTML(
                        exercise.name ||
                        "Exercise"
                    )}

                </h4>


                <p>

                    Patient:
                    ${escapeHTML(
                        exercise.patientName ||
                        "Assigned Patient"
                    )}

                </p>

            </div>

        `;


        container.appendChild(item);

    });
}


// =========================================================
// GENERIC STORED DATA
// =========================================================

function getStoredData(keys) {

    for (const key of keys) {

        const data =
            localStorage.getItem(key);


        if (!data) {
            continue;
        }


        try {

            const parsed =
                JSON.parse(data);


            if (Array.isArray(parsed)) {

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
// Prevents registered user data from being
// directly interpreted as HTML.
// =========================================================

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// =========================================================
// LOGOUT
// =========================================================

function logoutTherapist() {

    // Remove ONLY the active login session
    // Do NOT remove registered accounts

    localStorage.removeItem("speechcareUser");

    window.location.href = "../login.html";
}

// =========================================================
// SIDEBAR ACTIVE LINK
// =========================================================

document.addEventListener(
    "click",
    event => {

        const navItem =
            event.target.closest(
                ".nav-item"
            );


        if (!navItem) {
            return;
        }


        document
            .querySelectorAll(
                ".sidebar-nav .nav-item"
            )
            .forEach(item => {

                item.classList.remove(
                    "active"
                );

            });


        navItem.classList.add(
            "active"
        );

    }
);