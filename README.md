# FitLife

COSC 333 Web Programming project

Team: Rabah Sakka, Karim Jardali, Yehya Khodor

FitLife is a fitness website for beginners: exercises with muscle diagrams, meals, BMI and calorie calculators, challenges with a leaderboard, and a workout log.

## Running it

The pages load their data with `fetch()`, so open the folder in VS Code and start **Live Server**. Opening the HTML files directly (`file://`) will not load the data.

## Files

```
index.html        Home
exercises.html    Exercises: filter, search, details window, beginner plan
meals.html        Meals: filter, recipe window, balanced plate
calculator.html   BMI and daily calorie calculators
challenges.html   Challenges, points, levels and leaderboard
log.html          Workout log, totals and personal bests
css/style.css     One stylesheet for all pages
js/               One script per page, plus menu.js for the phone menu
data/             exercises.json, meals.json, challenges.json, members.json
images/           Muscle diagrams and meal pictures (SVG)
```

## Course concepts used, and where

| Concept | File |
|---|---|
| `fetch()`, `async`/`await`, `response.ok`, `try...catch` | exercises.js, meals.js, challenges.js, log.js |
| Template literals, `map()` and `join("")` to build HTML | exercises.js, meals.js, challenges.js, log.js |
| `filter()` for filters, search, undo and delete | exercises.js, meals.js, challenges.js, log.js |
| `find()` to get one record | exercises.js, meals.js, challenges.js, log.js |
| `data-id` + `dataset` + `Number()` | exercises.js, meals.js, challenges.js, log.js |
| Listeners re-attached after `innerHTML` | `bindExerciseEvents()`, `bindMealEvents()`, `bindChallengeEvents()`, `bindDeleteEvents()` |
| `for` loops and `push()` | challenges.js (`createBoard`), log.js |
| `textContent` for text typed by the user | challenges.js (leaderboard name) |
| `classList` to open and close windows and the menu | exercises.js, meals.js, menu.js |
| Changing an image with `src` | home.js (`showGroup`), exercises.js, meals.js |
| Validation with `if` | calculator.js, log.js |
| `localStorage`, `JSON.stringify()`, `JSON.parse()` | calculator.js, challenges.js, log.js, home.js |

## localStorage keys

| Key | Saved by | Contains |
|---|---|---|
| `fitlife.bmiResult` | calculator.js | object: height, weight, bmi |
| `fitlife.caloriePlan` | calculator.js | object: the inputs and the results |
| `fitlife.workoutLog` | log.js | array of entry objects |
| `fitlife.doneChallenges` | challenges.js | array of ticked challenge ids |
| `fitlife.totalPoints` | challenges.js | number of points |
| `fitlife.challengeDay` | challenges.js | date of the last visit, to clear the daily ticks |
| `fitlife.playerName` | challenges.js | display name |
| `fitlife.chosenGroup` | home.js | muscle group to show on the Exercises page |
| `fitlife.exerciseToLog` | exercises.js | exercise to select on the Workout Log page |

## Sources

- WHO Guidelines on Physical Activity and Sedentary Behaviour (2020)
- WHO adult BMI categories
- Mifflin-St Jeor equation for BMR
- Harvard Healthy Eating Plate

Meal nutrition values are estimates. The other leaderboard members are sample data. Nothing on the site is medical advice.
