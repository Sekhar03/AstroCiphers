const key = "project-dashboard-state";

const themeToggle = document.getElementById("themeToggle");
const progressInput = document.getElementById("progressInput");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const notes = document.getElementById("notes");

function loadState() {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) {
      console.log('📝 No stored state found, using defaults');
      return { theme: "light", progress: 35, tasks: [], notes: "" };
    }
    
    const parsed = JSON.parse(stored);
    console.log('✅ State loaded successfully');
    return {
      theme: parsed.theme || "light",
      progress: typeof parsed.progress === 'number' ? parsed.progress : 35,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      notes: typeof parsed.notes === 'string' ? parsed.notes : ""
    };
  } catch (error) {
    console.error('❌ Error loading state:', error);
    return { theme: "light", progress: 35, tasks: [], notes: "" };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    console.log('💾 State saved successfully');
  } catch (error) {
    console.error('❌ Error saving state:', error);
    // Fallback: try to save with reduced data
    try {
      const minimalState = {
        theme: state.theme,
        progress: state.progress,
        tasks: state.tasks.slice(0, 50), // Limit tasks to prevent overflow
        notes: state.notes.substring(0, 1000) // Limit notes length
      };
      localStorage.setItem(key, JSON.stringify(minimalState));
      console.log('⚠️ State saved with reduced data');
    } catch (fallbackError) {
      console.error('❌ Critical error saving state:', fallbackError);
      alert('Unable to save data. Local storage may be full.');
    }
  }
}

function renderTasks(state) {
  taskList.innerHTML = "";
  state.tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${task}</span><button data-index="${index}" type="button">Remove</button>`;
    taskList.appendChild(li);
  });
}

const state = loadState();
if (state.theme === "dark") document.body.classList.add("dark");
progressInput.value = state.progress;
progressBar.style.width = `${state.progress}%`;
progressLabel.textContent = String(state.progress);
notes.value = state.notes;
renderTasks(state);

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  state.theme = document.body.classList.contains("dark") ? "dark" : "light";
  saveState(state);
});

progressInput.addEventListener("input", () => {
  state.progress = Number(progressInput.value);
  progressBar.style.width = `${state.progress}%`;
  progressLabel.textContent = String(state.progress);
  saveState(state);
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const task = taskInput.value.trim();
  if (!task) return;
  state.tasks.push(task);
  taskInput.value = "";
  renderTasks(state);
  saveState(state);
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.getAttribute("data-index"));
  state.tasks.splice(index, 1);
  renderTasks(state);
  saveState(state);
});

notes.addEventListener("input", () => {
  state.notes = notes.value;
  saveState(state);
});
