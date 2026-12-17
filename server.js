
// =================================
// ENVIRONMENT AND AI SETUP
// =================================

require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const db = require("./database");
const express = require("express");
const path = require("path");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// =================================
// EXPRESS SERVER SETUP
// =================================

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

// =================================
// TEST BACKEND CONNECTION
// =================================

app.get("/api/test", (req, res) => {
    res.json({
        message: "StudyFlow backend connected successfully!"
    });
});

// =================================
// SUBJECT MANAGEMENT
// =================================

// Add subject
app.post("/api/subjects", (req, res) => {
    const { name } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: "Subject name is required"
        });
    }

    const result = db.prepare(
        "INSERT INTO subjects (name) VALUES (?)"
    ).run(name.trim());

    res.json({
        message: "Subject added successfully!",
        id: result.lastInsertRowid
    });
});

// Get subjects
app.get("/api/subjects", (req, res) => {
    const subjects = db.prepare(
        "SELECT * FROM subjects"
    ).all();

    res.json(subjects);
});

// =================================
// TASK MANAGEMENT
// =================================

// Add task
app.post("/api/tasks", (req, res) => {
    const { title, subject_id, deadline } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            error: "Task title is required"
        });
    }

    const result = db.prepare(`
        INSERT INTO tasks (title, subject_id, deadline)
        VALUES (?, ?, ?)
    `).run(title.trim(), subject_id || null, deadline || null);

    res.json({
        message: "Task added successfully!",
        id: result.lastInsertRowid
    });
});

// Get tasks
app.get("/api/tasks", (req, res) => {
    const tasks = db.prepare(`
        SELECT * FROM tasks
        ORDER BY
            completed ASC,
            CASE WHEN deadline IS NULL THEN 1 ELSE 0 END,
            deadline ASC
    `).all();

    res.json(tasks);
});

// Update task completion
app.patch("/api/tasks/:id", (req, res) => {
    const { completed } = req.body;
    const taskId = req.params.id;

    db.prepare(
        "UPDATE tasks SET completed = ? WHERE id = ?"
    ).run(completed ? 1 : 0, taskId);

    res.json({
        message: "Task updated successfully!"
    });
});

// =================================
// AI STUDY PLANNER
// =================================

app.post("/api/generate-plan", async (req, res) => {
    try {

        // Get subjects and pending tasks
        const subjects = db.prepare(
            "SELECT * FROM subjects"
        ).all();

        const tasks = db.prepare(
            "SELECT * FROM tasks WHERE completed = 0"
        ).all();

        // Prepare AI prompt
        const prompt = `
        You are an intelligent academic study planner.

        Create a realistic weekly study timetable.

        Student's subjects:
        ${JSON.stringify(subjects)}

        Pending tasks:
        ${JSON.stringify(tasks)}

        Organise the subjects and pending tasks into
        a practical weekly timetable.

        Include study sessions, breaks and priorities.
        Make the timetable easy to understand.
        `;

        // =================================
        // TRY GEMINI UP TO 2 TIMES
        // =================================

        let response;
        let attempts = 0;

        while (attempts < 2) {

            try {

                attempts++;

                console.log(`Gemini attempt ${attempts}...`);

                // Stop waiting after 12 seconds
                response = await Promise.race([

                    ai.models.generateContent({
                        model: "gemini-3.8-flash",
                        contents: prompt
                    }),

                    new Promise((_, reject) =>
                        setTimeout(() =>
                            reject(new Error("Gemini request timed out")),
                            12000
                        )
                    )

                ]);

                break;

            } catch (error) {

                console.log(
                    `Gemini attempt ${attempts} failed:`,
                    error.status || error.message
                );

                if (attempts >= 2) {
                    break;
                }

                await new Promise(resolve =>
                    setTimeout(resolve, 1000)
                );

            }
        }

        // =================================
        // IF GEMINI WORKS
        // =================================

        if (response && response.text) {

            return res.json({
                plan: response.text,
                source: "gemini"
            });

        }

        // =================================
        // SMART BACKUP STUDY PLANNER
        // =================================

        console.log("Using smart backup planner...");

        const days = [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday"
        ];

        let plan = "YOUR SMART WEEKLY STUDY PLAN\n\n";

        if (subjects.length === 0 && tasks.length === 0) {

            plan += "You haven't added any subjects or tasks yet.";

        } else {

            days.forEach((day, index) => {

                plan += `${day}\n`;
                plan += "------------------------------\n";

                if (tasks[index]) {

                    plan += `9:00 AM - Priority Task: ${tasks[index].title}\n`;

                    if (tasks[index].deadline) {
                        plan += `Deadline: ${tasks[index].deadline}\n`;
                    }

                } else {

                    plan += "9:00 AM - Complete pending work\n";

                }

                plan += "10:00 AM - Short break\n";

                if (subjects.length > 0) {

                    const subject = subjects[index % subjects.length];

                    plan += `10:15 AM - Study: ${subject.name}\n`;

                } else {

                    plan += "10:15 AM - Revise previous lessons\n";

                }

                plan += "11:15 AM - Practice and revision\n\n";

            });

        }

        res.json({
            plan: plan,
            source: "backup"
        });

    } catch (error) {

        console.error("AI PLANNER ERROR:", error);

        res.status(500).json({
            error: "Could not generate study plan."
        });

    }
});

// =================================
// START SERVER
// =================================

app.listen(PORT, () => {
    console.log(
        `StudyFlow AI running at http://localhost:${PORT}`
    );
});
