// FitLife - Meals page
// Data flow:
// meals.json -> loadMeals() -> applyFilter() -> renderMeals()
//            -> bindMealEvents() -> showMeal(id)


// =====================================
// Application Data
// =====================================

let meals = [];   // filled from data/meals.json


// =====================================
// Page Elements
// =====================================

const mealContainer = document.getElementById("mealContainer");
const statusMessage = document.getElementById("statusMessage");
const goalFilter = document.getElementById("goalFilter");
const filterCount = document.getElementById("filterCount");
const detailsModal = document.getElementById("detailsModal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.getElementById("closeModal");


// =====================================
// Loading the Meals
// =====================================

async function loadMeals() {
  statusMessage.textContent = "Loading meals...";

  try {
    const response = await fetch("data/meals.json");

    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }

    meals = await response.json();

    statusMessage.textContent = "";
    goalFilter.disabled = false;
    applyFilter();
  } catch (error) {
    console.error(error);
    statusMessage.textContent = "Could not load the meals. " + error.message;
  }
}


// =====================================
// Generating the Meal Cards
// =====================================

function createMealCard(meal) {
  return `
    <article class="card">
      <img class="picture picture-full" src="${meal.image}" alt="">
      <div class="card-text">
        <h3>${meal.name}</h3>
        <p>${meal.goal}, ${meal.type.toLowerCase()}, ${meal.minutes} min</p>
        <p class="small">${meal.kcal} kcal, ${meal.protein} g protein</p>
        <button type="button" class="details-btn" data-id="${meal.id}">View recipe</button>
      </div>
    </article>
  `;
}

function renderMeals(list) {
  const cards = list.map(function (meal) {
    return createMealCard(meal);
  });

  mealContainer.innerHTML = cards.join("");
  bindMealEvents();   // the buttons were just created
}

function bindMealEvents() {
  const buttons = mealContainer.querySelectorAll(".details-btn");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      const id = Number(buttons[i].dataset.id);
      showMeal(id);
    });
  }
}


// =====================================
// Filtering by Goal
// =====================================

function applyFilter() {
  const goal = goalFilter.value;
  let visibleMeals;

  if (goal === "All") {
    visibleMeals = meals;
  } else {
    visibleMeals = meals.filter(function (meal) {
      return meal.goal === goal;
    });
  }

  renderMeals(visibleMeals);
  filterCount.textContent =
    "Showing " + visibleMeals.length + " of " + meals.length + " meals";
}

goalFilter.addEventListener("change", applyFilter);


// =====================================
// Recipe Window
// =====================================

// Turns an array of texts into <li> elements
function createListItems(texts) {
  const items = texts.map(function (text) {
    return "<li>" + text + "</li>";
  });
  return items.join("");
}

function showMeal(id) {
  const meal = meals.find(function (item) {
    return item.id === id;
  });

  if (meal === undefined) {
    console.error("No meal with ID " + id);
    return;
  }

  modalImage.src = meal.image;

  document.getElementById("modalTitle").textContent = meal.name;
  document.getElementById("modalWhy").textContent = meal.why;
  document.getElementById("modalNutrition").textContent =
    meal.kcal + " kcal, " + meal.protein + " g protein, " +
    meal.carbs + " g carbs, " + meal.fat + " g fat";
  document.getElementById("modalIngredients").innerHTML = createListItems(meal.ingredients);
  document.getElementById("modalSteps").innerHTML = createListItems(meal.steps);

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


// =====================================
// Initialization
// =====================================

loadMeals();
