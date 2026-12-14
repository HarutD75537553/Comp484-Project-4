let map;
let currentQuestion = 0;
let correctCount = 0;
let wrongCount = 0;
let seconds = 0;
let timerId;
let answerLocked = false;
let rectangles = [];

const locations = [
  {
    name: "Arbor Grill",
    bounds: {
      north: 34.24130,
      south: 34.24104,
      east: -118.52945,
      west: -118.52987
    }
  },
  {
    name: "Bayramian Hall",
    bounds: {
      north: 34.24073,
      south: 34.23987,
      east: -118.53034,
      west: -118.53130
    }
  },
  {
    name: "Jacaranda Hall",
    bounds: {
      north: 34.24192,
      south: 34.24134,
      east: -118.52886,
      west: -118.52958
    }
  },
  {
    name: "Manzanita Hall",
    bounds: {
      north: 34.23788,
      south: 34.23675,
      east: -118.52948,
      west: -118.53072
    }
  },
  {
    name: "Citrus Hall",
    bounds: {
      north: 34.23955,
      south: 34.23902,
      east: -118.52655,
      west: -118.52725
    }
  }
];

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.23934, lng: -118.52893 },
    zoom: 16,
    mapTypeId: "roadmap",
    disableDefaultUI: true,
    gestureHandling: "none",
    keyboardShortcuts: false,
    clickableIcons: false
  });

  map.addListener("dblclick", checkAnswer);
  document.getElementById("restart-button").addEventListener("click", restartQuiz);
  startQuiz();
}

function startQuiz() {
  currentQuestion = 0;
  correctCount = 0;
  wrongCount = 0;
  seconds = 0;
  answerLocked = false;

  clearInterval(timerId);
  timerId = setInterval(updateTimer, 1000);

  document.getElementById("history").innerHTML = "";
  document.getElementById("final-score").classList.add("hidden");
  document.getElementById("restart-button").classList.add("hidden");
  document.getElementById("message").className = "message";
  document.getElementById("message").textContent = "Good luck!";

  showQuestion();
}

function showQuestion() {
  document.getElementById("question").textContent =
    "Where is " + locations[currentQuestion].name + "?";
  document.getElementById("progress").textContent =
    "Question " + (currentQuestion + 1) + " of " + locations.length;
}

function checkAnswer(event) {
  if (answerLocked || currentQuestion >= locations.length) {
    return;
  }

  answerLocked = true;
  const location = locations[currentQuestion];
  const answerBounds = new google.maps.LatLngBounds(
    { lat: location.bounds.south, lng: location.bounds.west },
    { lat: location.bounds.north, lng: location.bounds.east }
  );
  const isCorrect = answerBounds.contains(event.latLng);

  if (isCorrect) {
    correctCount++;
    showResult("Correct!", "correct-message", "correct-answer");
    drawRectangle(location.bounds, "#1c8b36");
  } else {
    wrongCount++;
    showResult("Sorry, wrong location.", "wrong-message", "wrong-answer");
    drawRectangle(location.bounds, "#e02b2b");
  }

  setTimeout(nextQuestion, 900);
}

function showResult(text, messageClass, historyClass) {
  const message = document.getElementById("message");
  message.className = "message " + messageClass;
  message.textContent = text;

  const result = document.createElement("p");
  result.className = historyClass;
  result.textContent = locations[currentQuestion].name + ": " + text;
  document.getElementById("history").appendChild(result);
}

function drawRectangle(bounds, color) {
  const rectangle = new google.maps.Rectangle({
    map: map,
    bounds: bounds,
    strokeColor: color,
    strokeOpacity: 0.9,
    strokeWeight: 2,
    fillColor: color,
    fillOpacity: 0.3,
    clickable: false
  });

  rectangles.push(rectangle);
}

function nextQuestion() {
  currentQuestion++;
  answerLocked = false;

  if (currentQuestion < locations.length) {
    showQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  clearInterval(timerId);
  document.getElementById("question").textContent = "Quiz complete!";
  document.getElementById("progress").textContent = "All 5 locations answered";
  document.getElementById("message").className = "message";
  document.getElementById("message").textContent = "Nice job finishing the map quiz.";

  const finalScore = document.getElementById("final-score");
  finalScore.innerHTML =
    correctCount + " Correct, " + wrongCount + " Incorrect<br>Time: " + seconds + " seconds";
  finalScore.classList.remove("hidden");
  document.getElementById("restart-button").classList.remove("hidden");
}

function updateTimer() {
  seconds++;
  document.getElementById("timer").textContent = "Time: " + seconds + " seconds";
}

function restartQuiz() {
  rectangles.forEach(function(rectangle) {
    rectangle.setMap(null);
  });
  rectangles = [];
  startQuiz();
}

window.initMap = initMap;
