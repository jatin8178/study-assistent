const darkToggle = document.getElementById("darkModeToggle");

function setTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark");
        if (darkToggle) darkToggle.checked = true;
    } else {
        document.body.classList.remove("dark");
        if (darkToggle) darkToggle.checked = false;
    }
    localStorage.setItem("theme", theme);
}

if (darkToggle) {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);

    darkToggle.addEventListener("change", () => {
        setTheme(darkToggle.checked ? "dark" : "light");
    });
}

let notes = JSON.parse(localStorage.getItem("notes")) || [];
let todos = JSON.parse(localStorage.getItem("todos")) || [];

function updateDashboardStats() {
    const openTasks = todos.filter(todo => !todo.done).length;
    document.getElementById("openTaskCount").innerText = openTasks;
    document.getElementById("noteCount").innerText = notes.length;
    document.getElementById("courseCount").innerText = document.querySelectorAll("#courseList .course-row").length;
    document.getElementById("todayLabel").innerText = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
    document.getElementById("taskSummary").innerText = `${openTasks} tasks due`;
}

function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
}

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function addTodo(task, due = "", priority = "Medium") {
    todos.push({
        id: Date.now(),
        task,
        due,
        priority,
        done: false
    });
    saveTodos();
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(item => item.id === id);
    if (!todo) return;
    todo.done = !todo.done;
    saveTodos();
    renderTodos();
}

function renderTodos(filter = "all") {
    const tasksList = document.getElementById("tasksList");
    if (!tasksList) return;

    const filtered = todos.filter(todo => {
        if (filter === "done") return todo.done;
        if (filter === "open") return !todo.done;
        return true;
    });

    tasksList.innerHTML = filtered.map(todo => `
        <div class="list-item">
            <div>
                <h4 style="margin:0; text-decoration: ${todo.done ? 'line-through' : 'none'};">
                    ${todo.task}
                </h4>
                <p style="margin:4px 0 0; color: var(--muted); font-size:0.92rem;">
                    ${todo.due ? `Due: ${todo.due} · ` : ""}${todo.priority}
                </p>
            </div>
            <div class="task-actions" style="display:inline-flex; gap:8px;">
                <button type="button" onclick="toggleTodo(${todo.id})">${todo.done ? "Undo" : "Done"}</button>
                <button type="button" onclick="deleteTodo(${todo.id})" class="ghost-btn">Delete</button>
            </div>
        </div>
    `).join("");

    updateDashboardStats();
}

function initializeFilePreviews() {
    const imageUpload = document.getElementById("imageUpload");
    const videoUpload = document.getElementById("videoUpload");

    if (imageUpload) {
        imageUpload.addEventListener("change", function() {
            const file = this.files[0];
            const preview = document.getElementById("imagePreview");
            if (!file || !preview) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Uploaded image preview" width="250">`;
            };
            reader.readAsDataURL(file);
        });
    }

    if (videoUpload) {
        videoUpload.addEventListener("change", function() {
            const file = this.files[0];
            const preview = document.getElementById("videoPreview");
            if (!file || !preview) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<video src="${e.target.result}" controls width="250"></video>`;
            };
            reader.readAsDataURL(file);
        });
    }
}

function analyzeProblem() {
    const statement = document.getElementById("problemInput").value.trim();
    const subject = document.getElementById("problemSubject").value;
    const mode = document.getElementById("problemMode").value;
    const output = document.getElementById("problemOutput");

    if (!output) return;
    if (!statement) {
        output.innerHTML = `<p>Please enter a problem statement to analyze.</p>`;
        return;
    }

    output.innerHTML = `
        <h4>Subject:</h4>
        <p>${subject}</p>
        <h4>Help Type:</h4>
        <p>${mode}</p>
        <h4>Analysis:</h4>
        <ol>
            <li>Read the problem carefully and identify the goal.</li>
            <li>Highlight the given values and formulas for ${subject}.</li>
            <li>Choose the most suitable approach for ${mode.toLowerCase()} help.</li>
            <li>Perform the solution step-by-step.</li>
            <li>Verify your final answer and write it clearly.</li>
        </ol>
        <h4>Problem:</h4>
        <p>${statement}</p>
    `;
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    saveNotes();
    renderNotes();
}

function saveNote(title, content) {
    if (!title.trim() && !content.trim()) return;
    notes.push({
        id: Date.now(),
        title: title.trim(),
        content: content.trim()
    });
    saveNotes();
    renderNotes();
    updateDashboardStats();
}

function renderNotes(filter = "") {
    const notesList = document.getElementById("notesList");
    if (!notesList) return;
    const query = filter.trim().toLowerCase();

    const filteredNotes = notes.filter(note => {
        return note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query);
    });

    notesList.innerHTML = filteredNotes.map(note => `
        <div class="list-item">
            <h4>${note.title}</h4>
            <p>${note.content}</p>
            <button type="button" onclick="deleteNote(${note.id})">Delete</button>
        </div>
    `).join("");
}

function resetNoteForm() {
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteBody").value = "";
}

function addCourseRow() {
    const courseList = document.getElementById("courseList");
    if (!courseList) return;
    const row = document.createElement("div");
    row.className = "course-row";
    row.innerHTML = `
        <label>
            Course
            <input type="text" class="course-name" placeholder="Subject name">
        </label>
        <label>
            Credits
            <input type="number" class="course-credits" min="0" step="0.5" value="3">
        </label>
        <label>
            Grade Point
            <input type="number" class="course-grade" min="0" step="0.1" value="4">
        </label>
        <button type="button" class="ghost-btn remove-course-btn">Remove</button>
    `;
    row.querySelector(".remove-course-btn").addEventListener("click", () => {
        row.remove();
        updateDashboardStats();
    });
    courseList.appendChild(row);
    updateDashboardStats();
}

function addSemesterRow() {
    const semesterList = document.getElementById("semesterList");
    if (!semesterList) return;
    const row = document.createElement("div");
    row.className = "semester course-row";
    row.innerHTML = `
        <label>
            Semester
            <input type="text" class="semester-name" placeholder="Semester name">
        </label>
        <label>
            SGPA
            <input type="number" class="sgpa" min="0" max="10" step="0.01" value="8.0">
        </label>
        <label>
            Credits
            <input type="number" class="credits" min="0" step="0.5" value="20">
        </label>
        <button type="button" class="ghost-btn remove-semester-btn">Remove</button>
    `;
    row.querySelector(".remove-semester-btn").addEventListener("click", () => row.remove());
    semesterList.appendChild(row);
}

function calculateCGPA() {
    const semesters = document.querySelectorAll(".semester");
    let totalCredits = 0;
    let totalPoints = 0;

    semesters.forEach(sem => {
        const sgpa = parseFloat(sem.querySelector(".sgpa").value) || 0;
        const credits = parseFloat(sem.querySelector(".credits").value) || 0;
        totalCredits += credits;
        totalPoints += sgpa * credits;
    });

    const cgpa = totalCredits ? totalPoints / totalCredits : 0;
    document.getElementById("cgpaResult").innerText = cgpa.toFixed(2);
    return cgpa;
}

function calculateAcademicScores() {
    const courseRows = document.querySelectorAll("#courseList .course-row");
    let totalCredits = 0;
    let totalPoints = 0;

    courseRows.forEach(row => {
        const credits = parseFloat(row.querySelector(".course-credits").value) || 0;
        const gradePoint = parseFloat(row.querySelector(".course-grade").value) || 0;
        totalCredits += credits;
        totalPoints += credits * gradePoint;
    });

    const gpa = totalCredits ? totalPoints / totalCredits : 0;
    document.getElementById("gpaResult").innerText = gpa.toFixed(2);
    document.getElementById("sgpaResult").innerText = gpa.toFixed(2);
    calculateCGPA();
}

function initializeAcademicSection() {
    if (!document.querySelector("#courseList .course-row")) {
        addCourseRow();
    }
    if (!document.querySelector("#semesterList .semester")) {
        addSemesterRow();
    }
}

function appendChatMessage(type, text) {
    const chatWindow = document.getElementById("chatMessages");
    if (!chatWindow) return;
    const message = document.createElement("div");
    message.className = `message ${type}`;
    message.textContent = text;
    chatWindow.appendChild(message);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function handleChatSubmit(event) {
    event.preventDefault();
    const input = document.getElementById("chatInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    appendChatMessage("user", text);
    input.value = "";
    setTimeout(() => {
        appendChatMessage("ai", `Thanks! I heard: ${text}. Try asking for a study plan, formula, or a summary.`);
    }, 250);
}

function updateSectionTitle(sectionId) {
    const titles = {
        chat: "Chat Interface",
        solver: "Problem Solver",
        notes: "Notes Manager",
        tasks: "To-Do List",
        attendance: "Attendance Calculator",
        gpa: "Academic Score Calculator"
    };
    const title = titles[sectionId] || "Study Assistant";
    document.getElementById("sectionTitle").innerText = title;
}

function setupNavTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(item => item.classList.remove("active"));
            tab.classList.add("active");
            const section = tab.dataset.section;
            document.querySelectorAll(".section-panel").forEach(panel => {
                panel.classList.toggle("active", panel.id === section);
            });
            updateSectionTitle(section);
        });
    });
}

function loadApiSettings() {
    const endpoint = localStorage.getItem("apiEndpoint") || "";
    const apiKey = localStorage.getItem("apiKey") || "";
    const model = localStorage.getItem("apiModel") || "";
    const endpointInput = document.getElementById("apiEndpoint");
    const apiKeyInput = document.getElementById("apiKey");
    const modelInput = document.getElementById("apiModel");
    if (endpointInput) endpointInput.value = endpoint;
    if (apiKeyInput) apiKeyInput.value = apiKey;
    if (modelInput) modelInput.value = model;
}

function calculateAttendance(event) {
    if (event) event.preventDefault();
    const classesHeld = parseFloat(document.getElementById("classesHeld").value) || 0;
    const classesAttended = parseFloat(document.getElementById("classesAttended").value) || 0;
    const requiredAttendance = parseFloat(document.getElementById("requiredAttendance").value) || 0;
    const percentEl = document.getElementById("attendancePercent");
    const adviceEl = document.getElementById("attendanceAdvice");

    if (!percentEl || !adviceEl) return;
    if (classesHeld === 0) {
        percentEl.innerText = "0%";
        adviceEl.innerText = "No classes held yet.";
        return;
    }

    const currentPercent = (classesAttended / classesHeld) * 100;
    percentEl.innerText = `${currentPercent.toFixed(2)}%`;

    if (currentPercent >= requiredAttendance) {
        adviceEl.innerText = `✓ Your attendance (${currentPercent.toFixed(2)}%) meets the required ${requiredAttendance}%.`;
    } else {
        const classesNeeded = Math.max(0, Math.ceil((requiredAttendance / 100) * classesHeld - classesAttended));
        adviceEl.innerText = `⚠️ You need to attend ${classesNeeded} more class${classesNeeded === 1 ? "" : "es"} to reach ${requiredAttendance}% attendance.`;
    }
}

function sendProblemToChat() {
    const chatWindow = document.getElementById("chatMessages");
    const output = document.getElementById("problemOutput");
    if (!chatWindow || !output) return;
    const planText = output.innerText.trim();
    appendChatMessage("user", planText || "Problem analysis sent to chat.");
}

const solveProblemBtn = document.getElementById("solveProblemBtn");
const noteForm = document.getElementById("noteForm");
const resetNoteBtn = document.getElementById("resetNoteBtn");
const noteSearch = document.getElementById("noteSearch");
const addCourseBtn = document.getElementById("addCourseBtn");
const addSemesterBtn = document.getElementById("addSemesterBtn");
const calculateGpaBtn = document.getElementById("calculateGpaBtn");
const sendProblemToChatBtn = document.getElementById("sendProblemToChatBtn");
const clearChatBtn = document.getElementById("clearChatBtn");
const saveApiBtn = document.getElementById("saveApiBtn");
const expressionForm = document.getElementById("expressionForm");
const quadraticForm = document.getElementById("quadraticForm");
const linearSystemForm = document.getElementById("linearSystemForm");
const taskForm = document.getElementById("taskForm");
const attendanceForm = document.getElementById("attendanceForm");
const chatForm = document.getElementById("chatForm");
const taskFilter = document.getElementById("taskFilter");

if (solveProblemBtn) {
    solveProblemBtn.addEventListener("click", analyzeProblem);
}

if (noteForm) {
    noteForm.addEventListener("submit", function(event) {
        event.preventDefault();
        saveNote(document.getElementById("noteTitle").value, document.getElementById("noteBody").value);
        resetNoteForm();
    });
}

if (resetNoteBtn) {
    resetNoteBtn.addEventListener("click", resetNoteForm);
}

if (noteSearch) {
    noteSearch.addEventListener("input", function() {
        renderNotes(this.value);
    });
}

if (addCourseBtn) {
    addCourseBtn.addEventListener("click", addCourseRow);
}

if (addSemesterBtn) {
    addSemesterBtn.addEventListener("click", addSemesterRow);
}

if (calculateGpaBtn) {
    calculateGpaBtn.addEventListener("click", calculateAcademicScores);
}

if (sendProblemToChatBtn) {
    sendProblemToChatBtn.addEventListener("click", sendProblemToChat);
}

if (clearChatBtn) {
    clearChatBtn.addEventListener("click", function() {
        const chatWindow = document.getElementById("chatMessages");
        if (chatWindow) chatWindow.innerHTML = "";
    });
}

if (saveApiBtn) {
    saveApiBtn.addEventListener("click", function() {
        const endpoint = document.getElementById("apiEndpoint").value;
        const apiKey = document.getElementById("apiKey").value;
        const model = document.getElementById("apiModel").value;
        localStorage.setItem("apiEndpoint", endpoint);
        localStorage.setItem("apiKey", apiKey);
        localStorage.setItem("apiModel", model);
        alert("API settings saved!");
    });
}

if (expressionForm) {
    expressionForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const expr = document.getElementById("expressionInput").value;
        try {
            const result = eval(expr);
            document.getElementById("expressionResult").innerText = `Result: ${result}`;
        } catch (e) {
            document.getElementById("expressionResult").innerText = `Error: Invalid expression`;
        }
    });
}

if (quadraticForm) {
    quadraticForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const a = parseFloat(document.getElementById("quadA").value);
        const b = parseFloat(document.getElementById("quadB").value);
        const c = parseFloat(document.getElementById("quadC").value);
        const discriminant = b * b - 4 * a * c;
        let result = "";

        if (discriminant > 0) {
            const root1 = (-b + Math.sqrt(discriminant)) / (2 * a);
            const root2 = (-b - Math.sqrt(discriminant)) / (2 * a);
            result = `x₁ = ${root1.toFixed(4)}, x₂ = ${root2.toFixed(4)}`;
        } else if (discriminant === 0) {
            const root = -b / (2 * a);
            result = `x = ${root.toFixed(4)} (Double root)`;
        } else {
            result = `No real roots (Δ = ${discriminant.toFixed(2)})`;
        }

        document.getElementById("quadraticResult").innerText = result;
    });
}

if (linearSystemForm) {
    linearSystemForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const a1 = parseFloat(document.getElementById("sysA1").value);
        const b1 = parseFloat(document.getElementById("sysB1").value);
        const c1 = parseFloat(document.getElementById("sysC1").value);
        const a2 = parseFloat(document.getElementById("sysA2").value);
        const b2 = parseFloat(document.getElementById("sysB2").value);
        const c2 = parseFloat(document.getElementById("sysC2").value);
        const det = a1 * b2 - a2 * b1;
        let result = "";

        if (det !== 0) {
            const x = (c1 * b2 - c2 * b1) / det;
            const y = (a1 * c2 - a2 * c1) / det;
            result = `x = ${x.toFixed(4)}, y = ${y.toFixed(4)}`;
        } else {
            result = `No unique solution (Determinant = 0)`;
        }

        document.getElementById("linearSystemResult").innerText = result;
    });
}

if (taskForm) {
    taskForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const taskText = document.getElementById("taskText").value.trim();
        const taskDue = document.getElementById("taskDue").value;
        const taskPriority = document.getElementById("taskPriority").value;
        if (!taskText) return;
        addTodo(taskText, taskDue, taskPriority);
        document.getElementById("taskText").value = "";
        document.getElementById("taskDue").value = "";
    });
}

if (attendanceForm) {
    attendanceForm.addEventListener("submit", calculateAttendance);
}

if (chatForm) {
    chatForm.addEventListener("submit", handleChatSubmit);
}

if (taskFilter) {
    taskFilter.addEventListener("change", function() {
        renderTodos(this.value);
    });
}

initializeFilePreviews();
loadApiSettings();
initializeAcademicSection();
renderNotes();
renderTodos();
updateDashboardStats();
setupNavTabs();
