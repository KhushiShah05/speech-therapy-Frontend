// =====================================================
// SPEECHCARE AUTHENTICATION
// =====================================================


// =====================================================
// GOOGLE CLIENT ID
// =====================================================

const GOOGLE_CLIENT_ID =
    "748396372776-d197cil32d9g8it4canibprb3rsgq86a.apps.googleusercontent.com";


// =====================================================
// GOOGLE REGISTRATION / LOGIN
// =====================================================

function handleGoogleCredential(response) {

    console.log(
        "Google credential received:",
        response.credential
    );


    // -----------------------------------------------
    // Decode Google credential
    // -----------------------------------------------

    const data = parseJwt(response.credential);


    const name = data.name;
    const email = data.email;
    const picture = data.picture || "";


    // -----------------------------------------------
    // Check whether this is register page
    // -----------------------------------------------

    const roleElement =
        document.getElementById("role");


    // -----------------------------------------------
    // REGISTER WITH GOOGLE
    // -----------------------------------------------

    if (roleElement) {

        const role = roleElement.value;


        // User must select role first

        if (!role) {

            alert(
                "Please select your role before continuing with Google."
            );

            return;
        }


        // Create user object

        const user = {

            name: name,

            email: email,

            role: role,

            picture: picture,

            provider: "google"

        };


        // Save current logged-in user

        localStorage.setItem(
            "speechcareUser",
            JSON.stringify(user)
        );


        // Save registered user

        localStorage.setItem(
            "speechcare_user_" + email,
            JSON.stringify(user)
        );


        console.log(
            "Google registration successful:",
            user
        );


        // Redirect according to role

        redirectToDashboard(role);

    }

    else {

        // -------------------------------------------
        // GOOGLE LOGIN
        // -------------------------------------------

        const savedUser =
            localStorage.getItem(
                "speechcare_user_" + email
            );


        if (!savedUser) {

            alert(
                "Account not found. Please register first."
            );

            return;
        }


        const user =
            JSON.parse(savedUser);


        // Save current session

        localStorage.setItem(
            "speechcareUser",
            JSON.stringify(user)
        );


        redirectToDashboard(
            user.role
        );

    }

}


// =====================================================
// GOOGLE INITIALIZATION
// =====================================================

window.addEventListener(
    "load",
    function () {

        // Check whether Google library loaded

        if (
            typeof google === "undefined" ||
            !google.accounts
        ) {

            console.error(
                "Google Identity Services did not load."
            );

            return;

        }


        const googleButton =
            document.getElementById(
                "google-register-button"
            );


        // If button doesn't exist,
        // don't initialize register Google button

        if (googleButton) {

            google.accounts.id.initialize({

                client_id:
                    GOOGLE_CLIENT_ID,

                callback:
                    handleGoogleCredential

            });


            google.accounts.id.renderButton(

                googleButton,

                {

                    theme: "outline",

                    size: "large",

                    width: 350,

                    text: "continue_with"

                }

            );

        }

    }
);


// =====================================================
// NORMAL LOGIN
// =====================================================

const loginForm =
    document.getElementById(
        "loginForm"
    );


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();


            const password =
                document
                    .getElementById("password")
                    .value;


            console.log({

                email: email,

                password: password

            });


            // ---------------------------------------
            // Find registered user
            // ---------------------------------------

            const savedUser =
                localStorage.getItem(
                    "speechcare_user_" + email
                );


            if (!savedUser) {

                alert(
                    "Account not found. Please register first."
                );

                return;

            }


            const user =
                JSON.parse(savedUser);


            // ---------------------------------------
            // Save current session
            // ---------------------------------------

            localStorage.setItem(
                "speechcareUser",
                JSON.stringify(user)
            );


            // ---------------------------------------
            // Redirect
            // ---------------------------------------

            redirectToDashboard(
                user.role
            );

        }
    );

}


// =====================================================
// REGISTRATION
// =====================================================

const registerForm =
    document.getElementById(
        "registerForm"
    );


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            // ---------------------------------------
            // Get form values
            // ---------------------------------------

            const name =
                document
                    .getElementById("fullName")
                    .value
                    .trim();


            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();


            const role =
                document
                    .getElementById("role")
                    .value;


            const password =
                document
                    .getElementById("password")
                    .value;


            const confirmPassword =
                document
                    .getElementById(
                        "confirmPassword"
                    )
                    .value;


            // ---------------------------------------
            // Validate password
            // ---------------------------------------

            if (
                password !==
                confirmPassword
            ) {

                alert(
                    "Passwords do not match!"
                );

                return;

            }


            // ---------------------------------------
            // Validate role
            // ---------------------------------------

            if (!role) {

                alert(
                    "Please select your role."
                );

                return;

            }


            // ---------------------------------------
            // Create user
            // ---------------------------------------

            const user = {

                name: name,

                email: email,

                role: role,

                password: password,

                provider: "email",

                picture: ""

            };


            // ---------------------------------------
            // Save user
            // ---------------------------------------

            localStorage.setItem(

                "speechcare_user_" + email,

                JSON.stringify(user)

            );


            // Save active session

            localStorage.setItem(

                "speechcareUser",

                JSON.stringify(user)

            );


            console.log(
                "Registration successful:",
                user
            );


            alert(
                "Registration successful!"
            );


            // Redirect

            redirectToDashboard(
                role
            );

        }
    );

}


// =====================================================
// JWT DECODER
// =====================================================

function parseJwt(token) {

    const base64Url =
        token.split(".")[1];


    const base64 =
        base64Url
            .replace(/-/g, "+")
            .replace(/_/g, "/");


    const jsonPayload =
        decodeURIComponent(

            atob(base64)
                .split("")
                .map(
                    function (c) {

                        return "%" +
                            (
                                "00" +
                                c
                                    .charCodeAt(0)
                                    .toString(16)
                            ).slice(-2);

                    }
                )
                .join("")

        );


    return JSON.parse(
        jsonPayload
    );

}


// =====================================================
// ROLE-BASED DASHBOARD REDIRECT
// =====================================================

function redirectToDashboard(role) {

    const normalizedRole =
        String(role || "")
            .trim()
            .toLowerCase();

    let dashboard = "";


    // ADMINISTRATOR
    if (
        normalizedRole === "administrator" ||
        normalizedRole === "admin"
    ) {

        dashboard = "dashboards/administrator.html";

    }


    // THERAPIST
    else if (
        normalizedRole === "therapist"
    ) {

        dashboard = "dashboards/therapist.html";

    }


    // SUPERVISOR
    else if (
        normalizedRole === "supervisor"
    ) {

        dashboard = "dashboards/supervisor.html";

    }


    // PATIENT
    else if (
        normalizedRole === "patient"
    ) {

        dashboard = "dashboards/patient.html";

    }


    // INVALID ROLE
    if (!dashboard) {

        console.error(
            "Invalid SpeechCare role:",
            role
        );

        alert(
            "Unable to open dashboard. Invalid role."
        );

        return;
    }


    console.log(
        "User role:",
        role
    );

    console.log(
        "Redirecting to:",
        dashboard
    );


    window.location.href = dashboard;
}