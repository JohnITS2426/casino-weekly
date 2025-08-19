let balance = 0;
let currentUser = "";
let playerCards = [];
let dealerCards = [];
let gameActive = false;
let selectedRouletteBet = "";
let selectedRouletteAmount = 5;

// 🔐 Login
function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      currentUser = username;
      balance = data.balance;
      document.getElementById("balance").textContent = `${balance}€`;
      document.getElementById("login-section").style.display = "none";
      document.getElementById("main-content").classList.remove("hidden");
      document.getElementById("user-info").textContent = username;
      applyTheme(username); // 👈 Tema dinamico
      alert(`Benvenuto ${username}!`);
    } else {
      alert(data.message);
    }
  });
}


function applyTheme(username) {
  document.body.classList.remove("theme-john", "theme-giulia");
  if (username === "john") {
    document.body.classList.add("theme-john");
  } else if (username === "giulia") {
    document.body.classList.add("theme-giulia");
  }
}

// 🚪 Logout
function logout() {
  currentUser = "";
  balance = 0;
  document.getElementById("login-section").style.display = "block";
  document.getElementById("main-content").classList.add("hidden");
  document.querySelectorAll("section").forEach(sec => sec.classList.add("hidden"));
}


const gridContainer = document.querySelector(".roulette-grid");
const selectedBetDisplay = document.getElementById("selected-bet");
let selectedBet = null;
let selectedAmount = 5;
let totalBet = 0;

function setRouletteAmount(amount) {
  selectedAmount = amount;
  document.getElementById("selected-amount").textContent = `Puntata: ${amount}€`;
}

function selectBet(value) {
  if (totalBet + selectedAmount > 500) {
    alert("Puntata massima per turno: 500€");
    return;
  }

  selectedBet = value;
  selectedBetDisplay.textContent = `Hai selezionato: ${value}`;

  // Rimuovi fish precedenti
  document.querySelectorAll(".roulette-cell .fish").forEach(f => f.remove());

  // Aggiungi fish sulla cella selezionata
  const cell = [...document.querySelectorAll(".roulette-cell")].find(c => c.textContent === value || c.dataset.bet === value);
  if (cell) {
    const chip = document.createElement("div");
    chip.className = "fish";
    chip.textContent = `${selectedAmount}€`;
    cell.appendChild(chip);
    totalBet += selectedAmount;
  }
}

function generateRouletteGrid() {
  for (let i = 1; i <= 36; i += 3) {
    const row = document.createElement("div");
    row.className = "roulette-row";

    for (let j = 0; j < 3; j++) {
      const num = i + j;
      const cell = document.createElement("div");
      cell.className = "roulette-cell";
      cell.textContent = num;
      cell.setAttribute("onclick", `selectBet('${num}')`);

      // Colore
      if (num === 0) cell.classList.add("green");
      else if ([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num)) {
        cell.classList.add("red");
      } else {
        cell.classList.add("black");
      }

      row.appendChild(cell);
    }

    gridContainer.appendChild(row);
  }
}

generateRouletteGrid();


// 💰 Aggiorna saldo
function updateBalance(amount) {
  balance += amount;
  document.getElementById("balance").textContent = `${balance}€`;

  fetch("/update-balance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: currentUser, amount })
  });
}

function setRouletteAmount(amount) {
  selectedRouletteAmount = amount;
  document.getElementById("selected-amount").textContent = `Puntata: ${amount}€`;
}

function selectBet(value) {
  selectedRouletteBet = value;
  document.getElementById("selected-bet").textContent = `Hai selezionato: ${value}`;
}

function spinRoulette() {
  if (!selectedRouletteBet) {
    alert("Seleziona una puntata prima di girare.");
    return;
  }

  if (selectedRouletteAmount > balance) {
    alert("Saldo insufficiente.");
    return;
  }

  const result = Math.floor(Math.random() * 37);
  const resultColor = result === 0 ? "verde" : result % 2 === 0 ? "nero" : "rosso";

  const canvas = document.getElementById("roulette-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 300, 300);

  for (let i = 0; i < 37; i++) {
    const angle = (i / 37) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(150, 150);
    ctx.arc(150, 150, 140, angle, angle + (2 * Math.PI / 37));
    ctx.fillStyle = i === 0 ? "green" : i % 2 === 0 ? "black" : "red";
    ctx.fill();
    ctx.closePath();
  }

  ctx.beginPath();
  ctx.arc(150, 150, 20, 0, 2 * Math.PI);
  ctx.fillStyle = "gold";
  ctx.fill();

  let win = false;
  let payout = 0;

  if (selectedRouletteBet === result.toString()) {
    win = true;
    payout = selectedRouletteAmount * 36;
  } else if (selectedRouletteBet === resultColor) {
    win = true;
    payout = selectedRouletteAmount * 2;
  } else if (selectedRouletteBet === "EVEN" && result !== 0 && result % 2 === 0) {
    win = true;
    payout = selectedRouletteAmount * 2;
  } else if (selectedRouletteBet === "ODD" && result % 2 === 1) {
    win = true;
    payout = selectedRouletteAmount * 2;
  } else if (selectedRouletteBet === "1st 12" && result >= 1 && result <= 12) {
    win = true;
    payout = selectedRouletteAmount * 3;
  } else if (selectedRouletteBet === "2nd 12" && result >= 13 && result <= 24) {
    win = true;
    payout = selectedRouletteAmount * 3;
  } else if (selectedRouletteBet === "3rd 12" && result >= 25 && result <= 36) {
    win = true;
    payout = selectedRouletteAmount * 3;
  }

  const message = win
    ? `Hai vinto ${payout}€! 🎉`
    : `Hai perso ${selectedRouletteAmount}€ 😢`;

  updateBalance(win ? payout : -selectedRouletteAmount);

  document.getElementById("roulette-result").innerHTML = `
    <p>È uscito ${result} (${resultColor}). ${message}</p>
  `;
}

function hideGameAreas() {
  document.getElementById("slot-area").innerHTML = "";
  document.getElementById("blackjack-area").innerHTML = "";
  document.getElementById("roulette-result").innerHTML = "";
  const canvas = document.getElementById("roulette-canvas");
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
}

// 🃏 Blackjack
function drawCard() {
  const suits = ["clubs", "diamonds", "hearts", "spades"];
  const ranks = [
    { name: "2", value: 2 }, { name: "3", value: 3 }, { name: "4", value: 4 },
    { name: "5", value: 5 }, { name: "6", value: 6 }, { name: "7", value: 7 },
    { name: "8", value: 8 }, { name: "9", value: 9 }, { name: "10", value: 10 },
    { name: "jack", value: 10 }, { name: "queen", value: 10 },
    { name: "king", value: 10 }, { name: "ace", value: 11 }
  ];

  const suit = suits[Math.floor(Math.random() * suits.length)];
  const rank = ranks[Math.floor(Math.random() * ranks.length)];

  return {
    value: rank.value,
    img: `${rank.name}_of_${suit}.svg`
  };
}

function calculateTotal(cards) {
  let total = cards.reduce((a, b) => a + b, 0);
  let aces = cards.filter(c => c === 11).length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

function startBlackjack() {
  playerCards = [drawCard(), drawCard()];
  dealerCards = [drawCard(), drawCard()];
  gameActive = true;
  renderBlackjack();
}

function renderBlackjack() {
  const playerTotal = calculateTotal(playerCards.map(c => c.value));
  const dealerVisible = dealerCards[0];

  let playerHTML = playerCards.map(c => `<img src="images/cards/${c.img}" class="card" />`).join("");
  let dealerHTML = `<img src="images/cards/${dealerVisible.img}" class="card" />`;

  let html = `
    <h3>Blackjack</h3>
    <p>Le tue carte: ${playerHTML} (Totale: ${playerTotal})</p>
    <p>Carta visibile del banco: ${dealerHTML}</p>
  `;

  if (playerTotal > 21) {
    html += `<p><strong>Hai sballato! 😢</strong></p>`;
    updateBalance(-10);
    gameActive = false;
  }

  if (gameActive) {
    html += `
      <button onclick="hit()">Pesca</button>
      <button onclick="stand()">Stai</button>
    `;
  }

  document.getElementById("blackjack-area").innerHTML = html;
}

function hit() {
  playerCards.push(drawCard());
  renderBlackjack();
}

function stand() {
  let dealerTotal = calculateTotal(dealerCards.map(c => c.value));
  while (dealerTotal < 17) {
    dealerCards.push(drawCard());
    dealerTotal = calculateTotal(dealerCards.map(c => c.value));
  }

  const playerTotal = calculateTotal(playerCards.map(c => c.value));
  let result = "";

  if (dealerTotal > 21 || playerTotal > dealerTotal) {
    result = "Hai vinto! 🎉";
    updateBalance(20);
  } else if (playerTotal === dealerTotal) {
    result = "Pareggio! 🤝";
  } else {
    result = "Hai perso! 😭";
    updateBalance(-10);
  }

  let dealerHTML = dealerCards.map(c => `<img src="images/cards/${c.img}" class="card" />`).join("");
  let playerHTML = playerCards.map(c => `<img src="images/cards/${c.img}" class="card" />`).join("");

  document.getElementById("blackjack-area").innerHTML = `
    <h3>Blackjack</h3>
    <p>Le tue carte: ${playerHTML} (Totale: ${playerTotal})</p>
    <p>Carte del banco: ${dealerHTML} (Totale: ${dealerTotal})</p>
    <p><strong>${result}</strong></p>
  `;

  gameActive = false;
}

// 🎡 Roulette
function startRoulette() {
  const bet = parseInt(document.getElementById("roulette-number").value);
  if (isNaN(bet) || bet < 0 || bet > 36) {
    alert("Numero non valido.");
    return;
  }

  const result = Math.floor(Math.random() * 37);
  const win = result === bet;

  const canvas = document.getElementById("roulette-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 300, 300);

  for (let i = 0; i < 37; i++) {
    const angle = (i / 37) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(150, 150);
    ctx.arc(150, 150, 140, angle, angle + (2 * Math.PI / 37));
    ctx.fillStyle = i % 2 === 0 ? "red" : "black";
    ctx.fill();
    ctx.closePath();
  }

  ctx.beginPath();
  ctx.arc(150, 150, 20, 0, 2 * Math.PI);
  ctx.fillStyle = "gold";
  ctx.fill();

  document.getElementById("roulette-area").innerHTML = `
    <p>È uscito ${result}. ${win ? "Hai vinto! 🎉" : "Hai perso 😢"}</p>
  `;

  updateBalance(win ? 36 : -5);
}

// 🎰 Slot Machine
function startSlot() {
  const puntata = parseInt(prompt("Quanto vuoi puntare? (es. 5)"));
  if (isNaN(puntata) || puntata <= 0 || puntata > balance) {
    alert("Puntata non valida.");
    return;
  }

  const symbols = ["🍒", "🍋", "🔔", "💎", "7️⃣"];
  let spin = ["", "", ""];
  let counter = 0;

  const interval = setInterval(() => {
    spin = [
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)]
    ];

    document.getElementById("slot-area").innerHTML = `
      <h3>Slot Machine</h3>
      <p>${spin.join(" | ")}</p>
      <p>Gira in corso...</p>
    `;

    counter++;
    if (counter > 10) {
      clearInterval(interval);
      let result = "";
      let vincita = 0;

      if (spin[0] === spin[1] && spin[1] === spin[2]) {
        result = "Jackpot! 🎉";
        vincita = puntata * 10;
      } else if (spin[0] === spin[1] || spin[1] === spin[2]) {
        result = "Hai vinto qualcosa! 😄";
        vincita = puntata * 2;
      } else {
        result = "Niente fortuna stavolta 😢";
               vincita = -puntata;
      }

      updateBalance(vincita);

      document.getElementById("slot-area").innerHTML = `
        <h3>Slot Machine</h3>
        <p>${spin.join(" | ")}</p>
        <p><strong>${result}</strong></p>
      `;
    }
  }, 100);
}

// 🏆 Leaderboard settimanale
function showLeaderboard() {
  fetch("/leaderboard")
    .then(res => res.json())
    .then(data => {
      let html = "<h3>🏆 Podio Settimanale</h3><ol>";
      data.forEach(user => {
        html += `<li>${user.username} - ${user.balance}€</li>`;
      });
      html += "</ol>";
      document.getElementById("leaderboard-content").innerHTML = html;
    });
}