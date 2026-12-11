// FitLife - Calculators page
// The last results are saved in localStorage as JSON text.


// =====================================
// Page Elements
// =====================================

const bmiResult = document.getElementById("bmiResult");
const bmiRange = document.getElementById("bmiRange");
const bmiError = document.getElementById("bmiError");
const bmiRows = document.querySelectorAll(".bmi-row");
const calResult = document.getElementById("calResult");
const calDetails = document.getElementById("calDetails");
const calError = document.getElementById("calError");


// Rounds to one decimal, for example 22.857 becomes 22.9
function roundToOne(number) {
  return Math.round(number * 10) / 10;
}


// =====================================
// BMI Calculator
// =====================================

function getBmiCategory(bmi) {
  if (bmi < 18.5) {
    return "Underweight";
  } else if (bmi < 25) {
    return "Healthy weight";
  } else if (bmi < 30) {
    return "Overweight";
  } else {
    return "Obesity";
  }
}

function showBmi(result) {
  const category = getBmiCategory(result.bmi);
  bmiResult.textContent = "BMI " + roundToOne(result.bmi) + ", " + category.toLowerCase();

  // Healthy weights for this height (BMI 18.5 to 24.9)
  const meters = result.height / 100;
  const lowest = 18.5 * meters * meters;
  const highest = 24.9 * meters * meters;
  bmiRange.textContent = "A healthy weight for " + result.height + " cm is " +
    roundToOne(lowest) + " to " + roundToOne(highest) + " kg.";

  // Highlight the matching row of the table
  for (let i = 0; i < bmiRows.length; i++) {
    if (bmiRows[i].dataset.category === category) {
      bmiRows[i].classList.add("is-user");
    } else {
      bmiRows[i].classList.remove("is-user");
    }
  }
}

function calculateBmi() {
  const height = Number(document.getElementById("bmiHeight").value);
  const weight = Number(document.getElementById("bmiWeight").value);

  // Validation
  if (height < 100 || height > 250) {
    bmiError.textContent = "Height must be between 100 and 250 cm.";
    return;
  }
  if (weight < 25 || weight > 300) {
    bmiError.textContent = "Weight must be between 25 and 300 kg.";
    return;
  }
  bmiError.textContent = "";

  const meters = height / 100;

  // An object holding the whole result
  const result = {
    height: height,
    weight: weight,
    bmi: weight / (meters * meters)
  };

  showBmi(result);

  // Objects must be turned into text before they are stored
  localStorage.setItem("fitlife.bmiResult", JSON.stringify(result));
}

document.getElementById("bmiBtn").addEventListener("click", calculateBmi);


// =====================================
// Daily Calorie Calculator
// =====================================

function showCalories(result) {
  calResult.textContent = "About " + Math.round(result.target) + " kcal a day";
  calDetails.textContent = "BMR " + Math.round(result.bmr) +
    " kcal, maintenance " + Math.round(result.maintenance) + " kcal.";
}

function calculateCalories() {
  const sex = document.getElementById("calSex").value;
  const age = Number(document.getElementById("calAge").value);
  const height = Number(document.getElementById("calHeight").value);
  const weight = Number(document.getElementById("calWeight").value);

  // select values are strings, so convert them to numbers
  const activity = Number(document.getElementById("calActivity").value);
  const change = Number(document.getElementById("calGoal").value);

  // Validation
  if (age < 18 || age > 100) {
    calError.textContent = "Age must be between 18 and 100.";
    return;
  }
  if (height < 100 || height > 250) {
    calError.textContent = "Height must be between 100 and 250 cm.";
    return;
  }
  if (weight < 25 || weight > 300) {
    calError.textContent = "Weight must be between 25 and 300 kg.";
    return;
  }
  calError.textContent = "";

  // Mifflin-St Jeor equation
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  if (sex === "male") {
    bmr = bmr + 5;
  } else {
    bmr = bmr - 161;
  }

  const maintenance = bmr * activity;

  const result = {
    sex: sex,
    age: age,
    height: height,
    weight: weight,
    activity: activity,
    change: change,
    bmr: bmr,
    maintenance: maintenance,
    target: maintenance + change
  };

  showCalories(result);
  localStorage.setItem("fitlife.caloriePlan", JSON.stringify(result));
}

document.getElementById("calBtn").addEventListener("click", calculateCalories);


// =====================================
// Restoring and Clearing Saved Results
// =====================================

function restoreResults() {
  const savedBmi = localStorage.getItem("fitlife.bmiResult");

  // getItem() returns null when nothing was saved yet
  if (savedBmi !== null) {
    const result = JSON.parse(savedBmi);
    document.getElementById("bmiHeight").value = result.height;
    document.getElementById("bmiWeight").value = result.weight;
    showBmi(result);
  }

  const savedCalories = localStorage.getItem("fitlife.caloriePlan");

  if (savedCalories !== null) {
    const result = JSON.parse(savedCalories);
    document.getElementById("calSex").value = result.sex;
    document.getElementById("calAge").value = result.age;
    document.getElementById("calHeight").value = result.height;
    document.getElementById("calWeight").value = result.weight;
    document.getElementById("calActivity").value = result.activity;
    document.getElementById("calGoal").value = result.change;
    showCalories(result);
  }
}

// removeItem() removes only our keys, clear() would remove everything
document.getElementById("clearBtn").addEventListener("click", function () {
  localStorage.removeItem("fitlife.bmiResult");
  localStorage.removeItem("fitlife.caloriePlan");

  bmiResult.textContent = "Your BMI appears here";
  bmiRange.textContent = "";
  calResult.textContent = "Your daily calories appear here";
  calDetails.textContent = "";

  for (let i = 0; i < bmiRows.length; i++) {
    bmiRows[i].classList.remove("is-user");
  }
});

restoreResults();
