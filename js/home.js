// FitLife - Home page


// =====================================
// Muscle Group Links
// =====================================

const bodyMap = document.getElementById("bodyMap");
const groupLinks = document.querySelectorAll(".group-link");

// Shows the picture of one group, for example images/group-legs.svg
function showGroup(group) {
  bodyMap.src = "images/group-" + group.toLowerCase() + ".svg";
}

for (let i = 0; i < groupLinks.length; i++) {
  const group = groupLinks[i].dataset.group;

  groupLinks[i].addEventListener("mouseover", function () {
    showGroup(group);
  });

  groupLinks[i].addEventListener("focus", function () {
    showGroup(group);
  });

  // The Exercises page reads this and filters by the chosen group
  groupLinks[i].addEventListener("click", function () {
    localStorage.setItem("fitlife.chosenGroup", group);
  });
}


// =====================================
// Logbook
// =====================================

// Reads the data saved by the other pages.
// Missing key: getItem() returns null
const savedBmi = localStorage.getItem("fitlife.bmiResult");
const savedCalories = localStorage.getItem("fitlife.caloriePlan");
const savedName = localStorage.getItem("fitlife.playerName");

if (savedBmi !== null) {
  const bmiData = JSON.parse(savedBmi);
  document.getElementById("homeBmi").textContent = Math.round(bmiData.bmi * 10) / 10;
}

if (savedCalories !== null) {
  const calorieData = JSON.parse(savedCalories);
  document.getElementById("homeCalories").textContent = Math.round(calorieData.target);
}

if (savedName !== null) {
  document.getElementById("logbookTitle").textContent = savedName + "'s logbook";
}

// localStorage always returns text, so convert the points with Number()
document.getElementById("homePoints").textContent = Number(localStorage.getItem("fitlife.totalPoints"));

const workouts = JSON.parse(localStorage.getItem("fitlife.workoutLog") || "[]");
document.getElementById("homeWorkouts").textContent = workouts.length;
