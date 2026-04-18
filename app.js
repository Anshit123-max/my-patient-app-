let audioUnlocked = false;
// -------------------- GLOBAL --------------------
let patientCount = 0;
let currentRate = 80;

// -------------------- ADD PATIENT --------------------
function addPatient() {
  patientCount++;

  const container = document.getElementById("patientList");

  const div = document.createElement("div");
  div.className = "card";

  div.innerHTML = `
    <button class="status-btn normal" onclick="toggleStatus(this)">✔</button>

    <input value="Patient ${patientCount}" placeholder="Patient Name">
    <input value="Doctor" placeholder="Doctor Name">
    <input value="Nurse" placeholder="Nurse Name">

    <select onchange="handleDisease(this)">
      <option value="">Select Disease</option>
      <option value="Fever">Fever</option>
      <option value="Cold">Cold</option>
      <option value="Heart Disease">Heart Disease</option>
      <option value="Diabetes">Diabetes</option>
      <option value="Asthma">Asthma</option>
      <option value="Injury">Injury</option>
      <option value="Recovery">Recovery</option>
    </select>

    <span class="heart">❤️ 80 BPM</span>

    <button class="delete-btn" onclick="removePatient(this)">X</button>
  `;

  container.appendChild(div);
}

// -------------------- REMOVE PATIENT --------------------
function removePatient(btn) {
  btn.parentElement.remove();
}

// -------------------- TOGGLE STATUS --------------------
function toggleStatus(btn) {
  if (btn.classList.contains("normal")) {
    btn.classList.remove("normal");
    btn.classList.add("critical");
    btn.innerText = "!";
  } else {
    btn.classList.remove("critical");
    btn.classList.add("normal");
    btn.innerText = "✔";
  }
}

// -------------------- DISEASE LOGIC --------------------
function handleDisease(select) {
  const value = select.value.toLowerCase();
  const card = select.parentElement;
  const statusBtn = card.querySelector(".status-btn");

  if (value.includes("heart") || value.includes("asthma")) {
    statusBtn.classList.remove("normal");
    statusBtn.classList.add("critical");
    statusBtn.innerText = "!";
  }
  else if (value.includes("diabetes") || value.includes("injury")) {
    statusBtn.classList.remove("critical");
    statusBtn.classList.add("normal");
    statusBtn.innerText = "⚠";
  }
  else {
    statusBtn.classList.remove("critical");
    statusBtn.classList.add("normal");
    statusBtn.innerText = "✔";
  }
}

// -------------------- SEARCH --------------------
function searchPatient() {
  const input = document.getElementById("searchInput").value.toLowerCase();
  const cards = document.querySelectorAll(".card");

  cards.forEach(card => {
    const text = card.innerText.toLowerCase();

    if (text.includes(input)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

// -------------------- SOUND --------------------
let audioContext;

function playBeep() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(1000, audioContext.currentTime); // beep tone

  gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.2); // short beep
}
// -------------------- HEART RATE SIMULATION --------------------
function startHeartSimulation() {

  // Initialize audio ON CLICK
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  setInterval(() => {
    const hearts = document.querySelectorAll(".heart");

    let change = Math.floor(Math.random() * 7) - 3;
    currentRate += change;

    if (currentRate < 50) currentRate = 50;
    if (currentRate > 130) currentRate = 130;

    hearts.forEach(el => {
      el.innerText = "❤️ " + currentRate + " BPM";

      if (currentRate >= 60 && currentRate <= 100) {
        el.style.color = "green";
        el.classList.remove("alert");
      } 
      else {
        el.style.color = "red";
        el.classList.add("alert");

        // 🔊 Beep works here
        playBeep();
      }
    });

    if (typeof updateGraph === "function") {
      updateGraph(currentRate);
    }

  }, 1000);
}

// -------------------- BLUETOOTH --------------------
async function connectBluetooth() {
  try {
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true
    });

    await device.gatt.connect();

    alert("Bluetooth Connected ✅");

    startHeartSimulation();

  } catch (error) {
    alert("Connection Failed ❌");
  }
}

// -------------------- SERVICE WORKER --------------------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}
let alertCooldown = false;

if ((currentRate > 100 || currentRate < 60) && !alertCooldown) {
  playBeep("alert");
  alertCooldown = true;

  setTimeout(() => {
    alertCooldown = false;
  }, 3000); // delay between alerts
}