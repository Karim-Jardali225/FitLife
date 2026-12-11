// FitLife - Exercises page
// Data flow:
// exercises.json -> loadExercises() -> applyFilter() -> renderExercises()
//                -> bindExerciseEvents() -> showExercise(id)


// =====================================
// Application Data
// =====================================

let exercises = [];   // filled from data/exercises.json


// =====================================
// Page Elements
// =====================================

const exerciseContainer = document.getElementById("exerciseContainer");
const statusMessage = document.getElementById("statusMessage");
const groupFilter = document.getElementById("groupFilter");
const nameSearch = document.getElementById("nameSearch");
const filterCount = document.getElementById("filterCount");
const detailsModal = document.getElementById("detailsModal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.getElementById("closeModal");


// =====================================
// Loading the Exercises
// =====================================

async function loadExercises() {
  statusMessage.textContent = "Loading exercises...";

  try {
    const response = await fetch("data/exercises.json");

    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }

    exercises = await response.json();

    statusMessage.textContent = "";
    groupFilter.disabled = false;

    // Display only AFTER the data has arrived
    applyFilter();
  } catch (error) {
    console.error(error);
    statusMessage.textContent = "Could not load the exercises. " + error.message;
  }
}


// =====================================
// Generating the Exercise Cards
// =====================================

// Returns the HTML of ONE card as a string.
// The button stores the exercise's permanent ID in data-id.
function createExerciseCard(exercise) {
  return `
    <article class="card">
      <img class="picture" src="${exercise.image}" alt="Muscles worked by the ${exercise.name}">
      <div class="card-text">
        <h3>${exercise.name}</h3>
        <p>${exercise.group}, ${exercise.level.toLowerCase()}</p>
        <p class="small">${exercise.equipment}</p>
        <button type="button" class="details-btn" data-id="${exercise.id}">View details</button>
      </div>
    </article>
  `;
}

// map() turns each record into an HTML string, join("") makes one string.
function renderExercises(list) {
  if (list.length === 0) {
    exerciseContainer.innerHTML = "<p>No exercises match your search.</p>";
    return;
  }

  const cards = list.map(function (exercise) {
    return createExerciseCard(exercise);
  });

  exerciseContainer.innerHTML = cards.join("");
  bindExerciseEvents();   // the buttons were just created
}

// New buttons have no listeners, so connect them after every display.
function bindExerciseEvents() {
  const buttons = exerciseContainer.querySelectorAll(".details-btn");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      // dataset values are strings, the IDs in the JSON file are numbers
      const id = Number(buttons[i].dataset.id);
      showExercise(id);
    });
  }
}


// =====================================
// Filter and Search
// =====================================

function applyFilter() {
  const group = groupFilter.value;
  const searchText = nameSearch.value.trim().toLowerCase();

  // filter() returns a NEW array, exercises itself is not changed
  const visibleExercises = exercises.filter(function (exercise) {
    const groupMatches = group === "All" || exercise.group === group;
    const nameMatches = exercise.name.toLowerCase().includes(searchText);
    return groupMatches && nameMatches;
  });

  renderExercises(visibleExercises);
  filterCount.textContent =
    "Showing " + visibleExercises.length + " of " + exercises.length + " exercises";
}

// Registered once: these elements are never regenerated
groupFilter.addEventListener("change", applyFilter);
nameSearch.addEventListener("input", applyFilter);


// =====================================
// Details Window
// =====================================

// find() returns the first matching record, or undefined
function findExerciseById(id) {
  return exercises.find(function (exercise) {
    return exercise.id === id;
  });
}

// Turns an array of texts into <li> elements
function createListItems(texts) {
  const items = texts.map(function (text) {
    return "<li>" + text + "</li>";
  });
  return items.join("");
}

function showExercise(id) {
  const exercise = findExerciseById(id);

  if (exercise === undefined) {
    console.error("No exercise with ID " + id);
    return;
  }

  modalImage.src = exercise.image;
  modalImage.alt = "Muscles worked by the " + exercise.name;

  document.getElementById("modalTitle").textContent = exercise.name;
  document.getElementById("modalGroup").textContent = exercise.group;
  document.getElementById("modalPrimary").textContent = exercise.primary;
  document.getElementById("modalSecondary").textContent = exercise.secondary || "None";
  document.getElementById("modalEquipment").textContent = exercise.equipment;
  document.getElementById("modalSetsReps").textContent = exercise.setsReps;
  document.getElementById("modalTip").textContent = exercise.tip;
  document.getElementById("modalSteps").innerHTML = createListItems(exercise.steps);
  document.getElementById("modalMistakes").innerHTML = createListItems(exercise.mistakes);

  detailsModal.classList.add("open");
}

function closeDetailsModal() {
  detailsModal.classList.remove("open");
}

closeModal.addEventListener("click", closeDetailsModal);

// Clicking the dark background also closes the window
detailsModal.addEventListener("click", function (event) {
  if (event.target === detailsModal) {
    closeDetailsModal();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeDetailsModal();
  }
});

// The Workout Log page reads this name and selects the exercise
document.getElementById("logLink").addEventListener("click", function () {
  localStorage.setItem("fitlife.exerciseToLog", document.getElementById("modalTitle").textContent);
});


// =====================================
// Initialization
// =====================================

// Group chosen on the home page, used once
const chosenGroup = localStorage.getItem("fitlife.chosenGroup");

if (chosenGroup !== null) {
  groupFilter.value = chosenGroup;
  localStorage.removeItem("fitlife.chosenGroup");
}

loadExercises();
