// =================================
// STUDYFLOW AI — FRONTEND
// =================================


// =================================
// AI STUDY PLANNER
// =================================

const generateBtn = document.getElementById("generateBtn");
const aiResult = document.getElementById("aiResult");
const aiStatus = document.getElementById("aiStatus");


function renderStudyPlan(planText) {

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    const lines = planText.split("\n");

    const schedule = [];
    let currentDay = null;

    lines.forEach(line => {

        const cleaned = line
            .replace(/[*#]/g, "")
            .replace(/^\s*[-•]\s*/, "")
            .trim();

        const matchedDay = days.find(day =>
            cleaned.replace(/:$/, "").toLowerCase() === day.toLowerCase()
        );

        if (matchedDay) {

            currentDay = {
                day: matchedDay,
                sessions: []
            };

            schedule.push(currentDay);

        } else if (currentDay && cleaned !== "" && !/^[-_]{3,}$/.test(cleaned)) {

            currentDay.sessions.push(cleaned);

        }

    });


    aiResult.innerHTML = "";


    // If the AI response contains weekday headings
    if (schedule.length > 0) {

        schedule.forEach(day => {

            const card = document.createElement("div");
            card.className = "schedule-card";

            const heading = document.createElement("h3");
            heading.textContent = day.day;

            const sessions = document.createElement("div");
            sessions.className = "schedule-sessions";

            day.sessions.forEach(session => {

                const paragraph = document.createElement("p");
                paragraph.textContent = session;

                sessions.appendChild(paragraph);

            });

            card.appendChild(heading);
            card.appendChild(sessions);

            aiResult.appendChild(card);

        });

    } else {

        // Fallback for plans without weekday headings

        const card = document.createElement("div");
        card.className = "schedule-card";

        const heading = document.createElement("h3");
        heading.textContent = "Your Study Plan";

        const sessions = document.createElement("div");
        sessions.className = "schedule-sessions";

        lines.forEach(line => {

            if (line.trim() !== "") {

                const paragraph = document.createElement("p");
                paragraph.textContent = line;

                sessions.appendChild(paragraph);

            }

        });

        card.appendChild(heading);
        card.appendChild(sessions);

        aiResult.appendChild(card);

    }

}


generateBtn.addEventListener("click", function () {

    aiResult.textContent = "✦ Preparing your study schedule...";

    aiStatus.textContent = "Connecting to AI Study Planner...";

    generateBtn.disabled = true;

    fetch("/api/generate-plan", {
        method: "POST"
    })

    .then(response => response.json())

    .then(data => {

        if (data.error) {
            throw new Error(data.error);
        }

        renderStudyPlan(data.plan);

        if (data.source === "gemini") {

            aiStatus.textContent =
                "✓ Your plan was generated using Gemini AI.";

        } else {

            aiStatus.textContent =
                "✓ Your plan was generated using the backup planner.";

        }

        document.getElementById("schedule").scrollIntoView({
            behavior: "smooth"
        });

    })

    .catch(error => {

        aiResult.textContent =
            "Unable to generate study plan. Please try again.";

        aiStatus.textContent = "Something went wrong.";

        console.log("AI Error:", error);

    })

    .finally(() => {

        generateBtn.disabled = false;

    });

});


// =================================
// SUBJECT MANAGEMENT
// =================================

const subjectList = document.getElementById("subjectList");
const subjectCount = document.getElementById("subjectCount");
const addSubjectBtn = document.getElementById("addSubjectBtn");


function loadSubjects() {

    fetch("/api/subjects")

    .then(response => response.json())

    .then(subjects => {

        subjectList.innerHTML = "";

        subjectCount.textContent = subjects.length;

        if (subjects.length === 0) {

            subjectList.innerHTML =
                '<p class="empty">No subjects added yet.</p>';

            return;

        }

        subjects.forEach(subject => {

            const item = document.createElement("div");

            item.textContent = "📚 " + subject.name;

            subjectList.appendChild(item);

        });

    })

    .catch(error => {
        console.log("Subject Error:", error);
    });

}


addSubjectBtn.addEventListener("click", function () {

    const name = prompt("Enter subject name:");

    if (!name || !name.trim()) {
        return;
    }

    fetch("/api/subjects", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name: name.trim()
        })

    })

    .then(response => response.json())

    .then(() => {
        loadSubjects();
    })

    .catch(error => {
        console.log("Add Subject Error:", error);
    });

});


// =================================
// TASK MANAGEMENT
// =================================

const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");

const completedCount = document.getElementById("completedCount");
const progressPercent = document.getElementById("progressPercent");


function loadTasks() {

    fetch("/api/tasks")

    .then(response => response.json())

    .then(tasks => {

        displayTasks(tasks);

    })

    .catch(error => {
        console.log("Task Error:", error);
    });

}


function displayTasks(tasks) {

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        taskList.innerHTML =
            '<p class="empty">No tasks yet. Add your first task!</p>';

        completedCount.textContent = 0;
        progressPercent.textContent = "0%";

        return;

    }

    let completed = 0;

    tasks.forEach(task => {

        const item = document.createElement("div");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);

        checkbox.style.marginRight = "10px";
        checkbox.style.accentColor = "#e00028";

        const title = document.createElement("span");

        title.textContent = task.title;

        if (task.completed) {

            completed++;

            title.style.textDecoration = "line-through";
            title.style.opacity = "0.55";

        }

        checkbox.addEventListener("change", function () {

            fetch(`/api/tasks/${task.id}`, {

                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    completed: checkbox.checked
                })

            })

            .then(response => response.json())

            .then(() => {
                loadTasks();
            })

            .catch(error => {
                console.log("Update Task Error:", error);
            });

        });

        item.appendChild(checkbox);
        item.appendChild(title);

        taskList.appendChild(item);

    });


    completedCount.textContent = completed;

    const percentage = Math.round(
        (completed / tasks.length) * 100
    );

    progressPercent.textContent = percentage + "%";

}


addTaskBtn.addEventListener("click", function () {

    const title = prompt("Enter your task:");

    if (!title || !title.trim()) {
        return;
    }

    fetch("/api/tasks", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            title: title.trim()
        })

    })

    .then(response => response.json())

    .then(() => {
        loadTasks();
    })

    .catch(error => {
        console.log("Add Task Error:", error);
    });

});


// =================================
// BACKEND CONNECTION TEST
// =================================

fetch("/api/test")

.then(response => response.text())

.then(message => {
    console.log(message);
})

.catch(error => {
    console.log("Backend connection failed:", error);
});


// =================================
// INITIAL LOAD
// =================================

loadSubjects();
loadTasks();``