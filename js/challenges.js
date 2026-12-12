// FitLife - Challenges and Leaderboard
// Data flow:
// challenges.json + members.json -> loadData() -> renderAll()
// renderAll() -> renderChallenges(), renderLeaderboard(), renderProfile()


// =====================================
// Application Data
// =====================================

let challenges = [];   // from data/challenges.json
let members = [];      // from data/members.json (sample players)

// Saved in localStorage: ids of the ticked challenges, and the points
let doneIds = JSON.parse(localStorage.getItem("fitlife.doneChallenges") || "[]");
let points = Number(localStorage.getItem("fitlife.totalPoints"));


// =====================================
// Page Elements
// =====================================

const dailyList = document.getElementById("dailyList");
const weeklyList = document.getElementById("weeklyList");
const statusMessage = document.getElementById("statusMessage");
const playerName = document.getElementById("playerName");


// =====================================
// Saving
// =====================================

function saveProgress() {
  localStorage.setItem("fitlife.doneChallenges", JSON.stringify(doneIds));
  localStorage.setItem("fitlife.totalPoints", points);
}

function getName() {
  const name = localStorage.getItem("fitlife.playerName");

  if (name === null) {
    return "You";
  }
  return name;
}


// =====================================
// Loading the Data
// =====================================

async function loadData() {
  statusMessage.textContent = "Loading challenges...";

  try {
    const challengeResponse = await fetch("data/challenges.json");
    const memberResponse = await fetch("data/members.json");

    if (!challengeResponse.ok || !memberResponse.ok) {
      throw new Error("HTTP error while loading the data");
    }

    challenges = await challengeResponse.json();
    members = await memberResponse.json();

    statusMessage.textContent = "";
    startNewDay();
    renderAll();   // only AFTER the data has arrived
  } catch (error) {
    console.error(error);
    statusMessage.textContent = "Could not load the challenges. " + error.message;
  }
}


// =====================================
// New Day and New Week
// =====================================

// Removes the ticks of one period ("Daily" or "Weekly"), the points stay
function clearTicks(period) {
  const stillDone = challenges.filter(function (challenge) {
    return doneIds.includes(challenge.id) && challenge.period !== period;
  });

  doneIds = stillDone.map(function (challenge) {
    return challenge.id;
  });

  saveProgress();
}

// Compares today's date with the date of the last visit
function startNewDay() {
  const today = new Date().toLocaleDateString();

  if (localStorage.getItem("fitlife.challengeDay") !== today) {
    clearTicks("Daily");
    localStorage.setItem("fitlife.challengeDay", today);
  }
}

document.getElementById("newWeekBtn").addEventListener("click", function () {
  clearTicks("Weekly");
  renderAll();
});


// =====================================
// Challenge List
// =====================================

function createChallengeCard(challenge) {
  let doneClass = "";
  let buttonClass = "";
  let buttonText = "Mark complete";

  if (doneIds.includes(challenge.id)) {
    doneClass = " is-done";
    buttonClass = " btn-light";
    buttonText = "Undo";
  }

  return `
    <div class="challenge${doneClass}">
      <div class="challenge-text">
        <h3>${challenge.title}</h3>
        <p>${challenge.text}</p>
      </div>
      <span class="points">+${challenge.points}</span>
      <button type="button" class="challenge-btn${buttonClass}" data-id="${challenge.id}">${buttonText}</button>
    </div>
  `;
}

function renderChallenges() {
  const daily = challenges.filter(function (challenge) {
    return challenge.period === "Daily";
  });
  const weekly = challenges.filter(function (challenge) {
    return challenge.period === "Weekly";
  });

  dailyList.innerHTML = daily.map(createChallengeCard).join("");
  weeklyList.innerHTML = weekly.map(createChallengeCard).join("");

  bindChallengeEvents();   // the buttons were just created
}

function bindChallengeEvents() {
  const buttons = document.querySelectorAll(".challenge-btn");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      const id = Number(buttons[i].dataset.id);
      toggleChallenge(id);
    });
  }
}

// Complete a challenge, or undo it if it is already completed
function toggleChallenge(id) {
  const challenge = challenges.find(function (item) {
    return item.id === id;
  });

  if (doneIds.includes(id)) {
    doneIds = doneIds.filter(function (doneId) {
      return doneId !== id;
    });
    points = points - challenge.points;
  } else {
    doneIds.push(id);
    points = points + challenge.points;
  }

  saveProgress();
  renderAll();
}


// =====================================
// Leaderboard
// =====================================

function getLevel(points) {
  if (points >= 500) {
    return "Platinum";
  } else if (points >= 250) {
    return "Gold";
  } else if (points >= 100) {
    return "Silver";
  } else {
    return "Bronze";
  }
}

// members.json is already ordered from most to fewest points,
// so the user goes before the first member with fewer points.
function createBoard() {
  const user = { name: "", points: points, isUser: true };
  const board = [];
  let userAdded = false;

  for (let i = 0; i < members.length; i++) {
    if (!userAdded && points > members[i].points) {
      board.push(user);
      userAdded = true;
    }
    board.push(members[i]);
  }

  if (!userAdded) {
    board.push(user);
  }

  return board;
}

function renderLeaderboard() {
  const board = createBoard();
  let rows = "";
  let userRank = 0;

  for (let i = 0; i < board.length; i++) {
    const rank = i + 1;
    let rowClass = "";
    let nameCell = "<td>" + board[i].name + "</td>";

    if (board[i].isUser) {
      rowClass = "is-user";
      nameCell = '<td id="userName"></td>';
      userRank = rank;
    }

    rows = rows + `
      <tr class="${rowClass}">
        <td>${rank}</td>
        ${nameCell}
        <td>${getLevel(board[i].points)}</td>
        <td>${board[i].points}</td>
      </tr>
    `;
  }

  document.getElementById("leaderboardBody").innerHTML = rows;

  // The name is typed by the user, so textContent is used (not innerHTML)
  document.getElementById("userName").textContent = getName();

  return userRank;
}


// =====================================
// Profile
// =====================================

function renderProfile(rank) {
  document.getElementById("pointsTotal").textContent = points;
  document.getElementById("levelName").textContent = getLevel(points);
  document.getElementById("rankText").textContent =
    "level, rank " + rank + " of " + (members.length + 1);

  // Where the current level starts and where the next one starts
  let start = 0;
  let next = 100;

  if (points >= 250) {
    start = 250;
    next = 500;
  } else if (points >= 100) {
    start = 100;
    next = 250;
  }

  let percent = (points - start) / (next - start) * 100;
  let nextText = (next - points) + " points to " + getLevel(next);

  if (points >= 500) {
    percent = 100;
    nextText = "You reached the top level.";
  }

  document.getElementById("levelFill").style.width = percent + "%";
  document.getElementById("levelNext").textContent = nextText;
}

function renderAll() {
  renderChallenges();
  const rank = renderLeaderboard();
  renderProfile(rank);
}


// =====================================
// Name and Reset
// =====================================

document.getElementById("saveNameBtn").addEventListener("click", function () {
  const name = playerName.value.trim();

  if (name === "") {
    return;
  }

  localStorage.setItem("fitlife.playerName", name);
  renderAll();
});

document.getElementById("resetBtn").addEventListener("click", function () {
  doneIds = [];
  points = 0;
  saveProgress();
  renderAll();
});


// =====================================
// Initialization
// =====================================

if (localStorage.getItem("fitlife.playerName") !== null) {
  playerName.value = localStorage.getItem("fitlife.playerName");
}

loadData();
