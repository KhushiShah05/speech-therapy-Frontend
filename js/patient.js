// =====================================================
// SPEECHCARE - PATIENT DASHBOARD
// =====================================================


// =====================================================
// GET LOGGED-IN PATIENT
// =====================================================

function getLoggedInPatient() {

    const storedUser =
        localStorage.getItem("speechcareUser");

    if (!storedUser) {

        console.warn("No logged-in user found.");

        // If nobody is logged in, return to login
        window.location.href = "../login.html";

        return null;
    }


    try {

        return JSON.parse(storedUser);

    } catch (error) {

        console.error(
            "Unable to read logged-in user:",
            error
        );

        localStorage.removeItem("speechcareUser");

        window.location.href = "../login.html";

        return null;
    }
}


// =====================================================
// DISPLAY PATIENT INFORMATION
// =====================================================

function loadPatientInformation() {

    const user = getLoggedInPatient();

    if (!user) {
        return;
    }


    console.log("Logged-in patient:", user);


    // -------------------------------------------------
    // Patient Name
    // -------------------------------------------------

    const patientName =
        document.getElementById("patientName");

    if (patientName) {

        patientName.textContent =
            user.name || "Patient";

    }


    // -------------------------------------------------
    // Welcome Message
    // -------------------------------------------------

    const welcomeMessage =
        document.getElementById("welcomeMessage");

    if (welcomeMessage) {

        welcomeMessage.textContent =
            `Welcome, ${user.name || "Patient"}`;

    }


    // -------------------------------------------------
    // Profile Avatar
    // -------------------------------------------------

    const profileAvatar =
        document.getElementById("profileAvatar");

    if (profileAvatar) {

        const name =
            user.name || "Patient";

        profileAvatar.textContent =
            name.charAt(0).toUpperCase();

    }

}


// =====================================================
// LOGOUT
// =====================================================

function logoutPatient() {

    localStorage.removeItem("speechcareUser");

    window.location.href = "../login.html";

}


// =====================================================
// PAGE LOAD
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadPatientInformation();

    }
);