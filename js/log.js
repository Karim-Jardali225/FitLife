// FitLife - Workout Log page
// Application lifecycle: load -> render -> user events -> save
// The log is an array of objects saved in localStorage as JSON text.


// =====================================
// Application Data
// =====================================

let exercises = [];   // names for the select, from data/exercises.json
let entries = [];     // the workout log


// =====================================
// Page Elements
// =====================================

const logExercise = document.getElementById("logExercise");
const logSets = document.getElementById("logSets");
const logReps = document.getElementById("logReps");
const logWeight = document.getElementById("logWeight");
const logError = document.getElementById("logError");
const logBody = document.getElementById("logBody");
const bestList = document.getElementById("bestList");


// =====================================
// Loading the Exercise Names
// =====================================

async function loadExercises() {
  try {
    const response = await fetch("data/exercises.json");

    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }

    exercises = await response.json();

    const options = exercises.map(function (exercise) {
      return `<option value="${exercise.name}">${exercise.name}</option>`;
    });

    logExercise.innerHTML = options.join("");
    logExercise.disabled = false;

    // Exercise chosen in the details window of the Exercises page, used once
    const exerciseToLog = localStorage.getItem("fitlife.exerciseToLog");

    if (exerciseToLog !== null) {
      logExercise.value = exerciseToLog;
      localStorage.removeItem("fitlife.exerciseToLog");
    }
  } catch (error) {
    console.error(error);
    logError.textContent = "Could not load the exercises. " + error.message;
  }
}


// =====================================
// Saving and Loading the Log
// =====================================

function loadEntries() {
  // "[]" is used when nothing was saved yet
  entries = JSON.parse(localStorage.getItem("fitlife.workoutLog") || "[]");
}

function saveEntries() {
  localStorage.setItem("fitlife.workoutLog", JSON.stringify(entries));
}


// =====================================
// Displaying the Log
// =====================================

function createRow(entry) {
  let weightText = entry.weight + " kg";
  if (entry.weight === 0) {
    weightText = "Bodyweight";
  }

  return `
    <tr>
      <td>${entry.date}</td>
      <td>${entry.name}</td>
      <td>${entry.sets} x ${entry.reps}</td>
      <td>${weightText}</td>
      <td><button type="button" class="btn-light delete-btn" data-id="${entry.id}">Delete</button></td>
    </tr>
  `;
}

function renderHistory() {
  if (entries.length === 0) {
    logBody.innerHTML = '<tr><td colspan="5">No exercises logged yet.</td></tr>';
    return;
  }

  let rows = "";

  // Newest first: start from the last entry
  for (let i = entries.length - 1; i >= 0; i--) {
    rows = rows + createRow(entries[i]);
  }

  logBody.innerHTML = rows;
  bindDeleteEvents();   // the buttons were just created
}

function renderTotals() {
  let totalSets = 0;
  let totalVolume = 0;

  for (let i = 0; i < entries.length; i++) {
    totalSets = totalSets + entries[i].sets;
    totalVolume = totalVolume + entries[i].sets * entries[i].reps * entries[i].weight;
  }

  document.getElementById("statEntries").textContent = entries.length;
  document.getElementById("statSets").textContent = totalSets;
  document.getElementById("statVolume").textContent = totalVolume;
}

// The heaviest weight of every exercise
function renderBests() {
  const bests = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const best = bests.find(function (item) {
      return item.name === entry.name;
    });

    if (best === undefined && entry.weight > 0) {
      bests.push({ name: entry.name, weight: entry.weight });
    } else if (best !== undefined && entry.weight > best.weight) {
      best.weight = entry.weight;
    }
  }

  if (bests.length === 0) {
    bestList.innerHTML = "<li>Log an exercise with weight to see your best.</li>";
    return;
  }

  const items = bests.map(function (best) {
    return `<li>${best.name}: <strong>${best.weight} kg</strong></li>`;
  });
  bestList.innerHTML = items.join("");
}

function renderLog() {
  renderHistory();
  renderTotals();
  renderBests();
}

function bindDeleteEvents() {
  const buttons = logBody.querySelectorAll(".delete-btn");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      const id = Number(buttons[i].dataset.id);
      deleteEntry(id);
    });
  }
}


// =====================================
// Add, Delete and Clear
// =====================================

function addEntry() {
  const name = logExercise.value;
  const sets = Number(logSets.value);
  const reps = Number(logReps.value);
  const weight = Number(logWeight.value);

  // Validation
  if (name === "") {
    logError.textContent = "Choose an exercise.";
    return;
  }
  if (logSets.value === "" || sets < 1 || sets > 20) {
    logError.textContent = "Sets must be between 1 and 20.";
    return;
  }
  if (logReps.value === "" || reps < 1 || reps > 100) {
    logError.textContent = "Reps must be between 1 and 100.";
    return;
  }
  if (logWeight.value === "" || weight < 0 || weight > 500) {
    logError.textContent = "Weight must be between 0 and 500 kg.";
    return;
  }
  logError.textContent = "";

  // Every entry gets a permanent id, so it can be deleted safely
  let newId = 1;
  if (entries.length > 0) {
    newId = entries[entries.length - 1].id + 1;
  }

  const entry = {
    id: newId,
    name: name,
    sets: sets,
    reps: reps,
    weight: weight,
    date: new Date().toLocaleDateString()
  };

  entries.push(entry);   // change the data in memory
  saveEntries();         // save it
  renderLog();           // redraw the table

  logSets.value = "";
  logReps.value = "";
  logWeight.value = "";
}

function deleteEntry(id) {
  // keep every entry except the one with this id
  entries = entries.filter(function (entry) {
    return entry.id !== id;
  });

  saveEntries();
  renderLog();
}

document.getElementById("addBtn").addEventListener("click", addEntry);

document.getElementById("clearBtn").addEventListener("click", function () {
  entries = [];
  localStorage.removeItem("fitlife.workoutLog");
  renderLog();
});


// =====================================
// Initialization
// =====================================

loadExercises();
loadEntries();
renderLog();
