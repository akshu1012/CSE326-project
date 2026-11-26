
/* =========================================
   CONFERO 2.0 - JAVASCRIPT
   Conference Management Platform
========================================= */

document.body.classList.add("js-ready");

/* =========================================
1. CONFERENCE COUNTDOWN
========================================= */

// Updated to a future date so the countdown runs (change to your desired date)
const eventDate = new Date("December 25, 2026 09:00:00").getTime();

let countdownTimer;

function updateCountdown() {
    const now = new Date().getTime();
    const difference = eventDate - now;

    if (difference <= 0) {
        document.getElementById("countdown").innerHTML =
            "<h3>The conference has started!</h3>";
        if (countdownTimer) clearInterval(countdownTimer);
        return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    document.getElementById("days").textContent = String(days).padStart(2, "0");
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
countdownTimer = setInterval(updateCountdown, 1000);
/* =========================================
   2. RIGHT SIDE NAVIGATION
========================================= */

const sideLinks = document.querySelectorAll(".side-link");

const sections = document.querySelectorAll(
    "#home, #about, #speakers, #sessions, #rooms, #schedule, #dashboard, #updates"
);

// Highlight the clicked navigation item

sideLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        sideLinks.forEach(function(item) {

            item.classList.remove("active");

        });

        link.classList.add("active");

    });

});


// Automatically highlight the visible section

if ("IntersectionObserver" in window) {

    const navObserver = new IntersectionObserver(
        function(entries) {

            entries.forEach(function(entry) {

                if (entry.isIntersecting) {

                    sideLinks.forEach(function(link) {

                        link.classList.toggle(
                            "active",
                            link.getAttribute("href") ===
                            "#" + entry.target.id
                        );

                    });

                }

            });

        },
        {
            threshold: 0.35
        }
    );

    sections.forEach(function(section) {

        navObserver.observe(section);

    });

}


/* =========================================
   3. SESSION INFORMATION
========================================= */

const sessions = {

    ai: {
        name: "Artificial Intelligence",
        time: "09:00 AM",
        room: "Room A",
        capacity: 200,
        initial: 150
    },

    web: {
        name: "Modern Web Development",
        time: "11:00 AM",
        room: "Room B",
        capacity: 100,
        initial: 75
    },

    business: {
        name: "Digital Business Innovation",
        time: "02:00 PM",
        room: "Room C",
        capacity: 80,
        initial: 60
    },

    data: {
        name: "Data Science and Analytics",
        time: "03:00 PM",
        room: "Room A",
        capacity: 200,
        initial: 40
    },

    design: {
        name: "Creative UI and UX Design",
        time: "04:00 PM",
        room: "Room B",
        capacity: 100,
        initial: 55
    },

    startup: {
        name: "Startup Innovation",
        time: "05:00 PM",
        room: "Room C",
        capacity: 80,
        initial: 30
    }

};


/* =========================================
   4. LOAD SAVED DATA
========================================= */

function getSavedData(key, defaultValue) {

    try {

        const saved = localStorage.getItem(key);

        return saved === null
            ? defaultValue
            : JSON.parse(saved);

    } catch (error) {

        return defaultValue;

    }

}

let bookedSeats = getSavedData(
    "conferoSeats",
    {}
);

let selectedAgenda = getSavedData(
    "conferoAgenda",
    []
);

let attendee = getSavedData(
    "conferoAttendee",
    null
);


// Check and correct saved information

Object.keys(sessions).forEach(function(id) {

    const value = bookedSeats[id];

    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < sessions[id].initial ||
        value > sessions[id].capacity
    ) {

        bookedSeats[id] = sessions[id].initial;

    }

});

selectedAgenda = Array.isArray(selectedAgenda)
    ? selectedAgenda.filter(function(id, index, array) {

        return sessions[id] && array.indexOf(id) === index;

    })
    : [];

if (
    !attendee ||
    typeof attendee !== "object" ||
    Array.isArray(attendee) ||
    typeof attendee.name !== "string" ||
    !sessions[attendee.session]
) {

    attendee = null;

}


/* =========================================
   5. SAVE WEBSITE DATA
========================================= */

function saveData() {

    localStorage.setItem(
        "conferoSeats",
        JSON.stringify(bookedSeats)
    );

    localStorage.setItem(
        "conferoAgenda",
        JSON.stringify(selectedAgenda)
    );

    localStorage.setItem(
        "conferoAttendee",
        JSON.stringify(attendee)
    );

}


/* =========================================
   6. SESSION CAPACITY MANAGEMENT
========================================= */

function updateCapacity() {

    Object.keys(sessions).forEach(function(id) {

        const card = document.querySelector(
            '[data-capacity="' + id + '"]'
        );

        if (!card) return;

        const booked = bookedSeats[id];

        const total = sessions[id].capacity;

        const remaining = total - booked;

        const count = card.querySelector(
            ".booked-count"
        );

        const progress = card.querySelector(
            ".progress-fill"
        );

        const remainingText = card.querySelector(
            ".remaining-text"
        );

        count.textContent = booked;

        progress.style.width =
            (booked / total * 100) + "%";

        if (remaining <= 0) {

            remainingText.textContent =
                "Fully Booked";

            card.classList.add("full");

        } else {

            remainingText.textContent =
                remaining + " seats remaining";

            card.classList.remove("full");

        }

    });


    // Update registration session options

    const sessionSelect = document.getElementById(
        "selectedSession"
    );

    Array.from(sessionSelect.options).forEach(function(option) {

        if (!option.value || !sessions[option.value]) {
            return;
        }

        const id = option.value;

        const full =
            bookedSeats[id] >= sessions[id].capacity;

        option.disabled = full;

        if (full) {

            option.textContent =
                sessions[id].name + " - FULL";

        } else {

            option.textContent =
                sessions[id].name;

        }

    });

}


/* =========================================
   7. SESSION FILTERS
========================================= */

const filterButtons = document.querySelectorAll(
    ".filter-btn"
);

const sessionCards = document.querySelectorAll(
    ".session-card"
);

const emptyFilter = document.getElementById(
    "emptyFilter"
);

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        const category = button.dataset.filter;

        let visibleCount = 0;

        sessionCards.forEach(function(card) {

            const match =
                category === "all" ||
                card.dataset.category === category;

            card.classList.toggle(
                "filtered-out",
                !match
            );

            if (match) {
                visibleCount++;
            }

        });

        emptyFilter.hidden = visibleCount !== 0;

    });

});


/* =========================================
   8. PERSONAL AGENDA
========================================= */

const agendaContainer = document.getElementById(
    "myAgenda"
);


function renderAgenda() {

    agendaContainer.innerHTML = "";

    document.getElementById("agendaCount").textContent =
        selectedAgenda.length;

    document.getElementById("agendaBadge").textContent =
        selectedAgenda.length + " Sessions";


    if (selectedAgenda.length === 0) {

        agendaContainer.innerHTML =
            '<p class="empty-agenda">Your agenda is empty. Add sessions from the Sessions section.</p>';

    } else {

        selectedAgenda.forEach(function(id) {

            const session = sessions[id];

            if (!session) return;

            const entry = document.createElement("div");

            entry.className = "agenda-entry";


            const details = document.createElement("div");

            const title = document.createElement("strong");

            title.textContent = session.name;

            const info = document.createElement("p");

            info.textContent =
                session.time + " | " + session.room;


            details.appendChild(title);

            details.appendChild(info);


            const removeButton = document.createElement("button");

            removeButton.className = "remove-agenda";

            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", function() {

                removeFromAgenda(id);

            });


            entry.appendChild(details);

            entry.appendChild(removeButton);

            agendaContainer.appendChild(entry);

        });

    }


    // Update session buttons

    document.querySelectorAll(".agenda-add").forEach(function(button) {

        const added = selectedAgenda.includes(
            button.dataset.id
        );

        button.classList.toggle("added", added);

        button.textContent = added
            ? "✓ Added to Agenda"
            : "+ Add to Agenda";

    });

    saveData();

}


// Add or remove sessions

function toggleAgenda(id) {

    if (!sessions[id]) return;

    if (selectedAgenda.includes(id)) {

        selectedAgenda = selectedAgenda.filter(function(item) {

            return item !== id;

        });

    } else {

        selectedAgenda.push(id);

    }

    renderAgenda();

}


// Remove a session

function removeFromAgenda(id) {

    selectedAgenda = selectedAgenda.filter(function(item) {

        return item !== id;

    });

    renderAgenda();

}


// Connect all agenda buttons

document.querySelectorAll(".agenda-add").forEach(function(button) {

    button.addEventListener("click", function() {

        toggleAgenda(button.dataset.id);

    });

});


/* =========================================
   9. REGISTRATION FORM
========================================= */

const registrationForm = document.getElementById(
    "registrationForm"
);

const registrationMessage = document.getElementById(
    "registrationMessage"
);


function showMessage(message, success) {

    registrationMessage.textContent = message;

    registrationMessage.className =
        success ? "success" : "error";

}


registrationForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById(
        "name"
    ).value.trim();

    const email = document.getElementById(
        "email"
    ).value.trim();

    const phone = document.getElementById(
        "phone"
    ).value.trim();

    const type = document.getElementById(
        "attendeeType"
    ).value;

    const sessionId = document.getElementById(
        "selectedSession"
    ).value;


    // Check all fields

    if (!name || !email || !phone || !type || !sessionId) {

        showMessage(
            "Please complete all fields.",
            false
        );

        return;

    }


    // Validate email

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        showMessage(
            "Please enter a valid email address.",
            false
        );

        return;

    }


    // Validate phone

    if (!/^[0-9+\-\s()]{7,15}$/.test(phone)) {

        showMessage(
            "Please enter a valid phone number.",
            false
        );

        return;

    }


    // One demo attendee per browser

    if (attendee) {

        showMessage(
            "You are already registered in this browser. Your dashboard is ready.",
            false
        );

        return;

    }


    // Check available seats

    if (
        !sessions[sessionId] ||
        bookedSeats[sessionId] >=
        sessions[sessionId].capacity
    ) {

        showMessage(
            "This session is fully booked. Please choose another session.",
            false
        );

        updateCapacity();

        return;

    }


    // Store attendee information

    attendee = {

        name: name,
        email: email,
        phone: phone,
        type: type,
        session: sessionId

    };


    // Update seat availability

    bookedSeats[sessionId]++;


    // Add registered session to agenda

    if (!selectedAgenda.includes(sessionId)) {

        selectedAgenda.push(sessionId);

    }


    // Save all information

    saveData();


    // Refresh dashboard

    updateCapacity();

    renderAgenda();

    updateDashboard();


    registrationForm.reset();


    showMessage(
        "Registration successful! Welcome to Confero, " + name + "!",
        true
    );

});


/* =========================================
   10. PERSONAL DASHBOARD
========================================= */

function updateDashboard() {

    const welcome = document.getElementById(
        "dashboardWelcome"
    );

    if (attendee) {

        welcome.querySelector("h3").textContent =
            "Welcome, " + attendee.name + "!";

        welcome.querySelector("p").textContent =
            "Your conference journey is ready. Explore your personal agenda.";

        document.getElementById(
            "dashboardStatus"
        ).textContent = "Registered ✓";

        document.getElementById(
            "dashboardType"
        ).textContent = attendee.type;

    } else {

        welcome.querySelector("h3").textContent =
            "Welcome to Confero!";

        welcome.querySelector("p").textContent =
            "Register for the event to personalize your dashboard.";

        document.getElementById(
            "dashboardStatus"
        ).textContent = "Not Registered";

        document.getElementById(
            "dashboardType"
        ).textContent = "---";

    }

    document.getElementById(
        "agendaCount"
    ).textContent = selectedAgenda.length;

}


/* =========================================
   11. THREE DAY SCHEDULE
========================================= */

const dayButtons = document.querySelectorAll(
    ".day-btn"
);

dayButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        dayButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");


        document.querySelectorAll(".schedule-panel").forEach(function(panel) {

            panel.hidden = true;

        });


        document.getElementById(
            button.dataset.day
        ).hidden = false;

    });

});


/* =========================================
   12. SCROLL REVEAL ANIMATIONS
========================================= */

const revealElements = document.querySelectorAll(
    ".reveal"
);

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(

        function(entries, observer) {

            entries.forEach(function(entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("active");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.12
        }

    );


    revealElements.forEach(function(element) {

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(function(element) {

        element.classList.add("active");

    });

}


/* =========================================
   13. INITIALIZE WEBSITE
========================================= */

saveData();

updateCapacity();

renderAgenda();

updateDashboard();

console.log("Confero 2.0 is running successfully!");

