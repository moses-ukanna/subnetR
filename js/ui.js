/**
 * SubnetR — UI Renderer
 * Handles all DOM manipulation: screens, quiz, leaderboard.
 */

var UI = {

  els: {},

  categoryColors: {
    "Subnet Masks":"#5e5aff","CIDR Notation":"#ff6b9d","Host Counting":"#22c997",
    "Network Address":"#ffa348","Broadcast Address":"#f06060","Host Range":"#47c8ff",
    "Wildcard Masks":"#c47aff","Subnetting":"#5e5aff","Subnet Membership":"#ff6b9d",
    "Binary Math":"#ffd43b","Fundamentals":"#22c997","Design":"#47c8ff",
  },

  init: function() {
    var ids = [
      "screen-landing","screen-quiz","screen-leaderboard",
      "player-name","diff-group","btn-start","btn-leaderboard",
      "quiz-player-info","btn-home","btn-save-quit",
      "stat-answered","stat-accuracy","stat-correct","stat-incorrect",
      "badge-area","nav-buttons","question-text","options-list",
      "explain-box","explain-verdict","explain-text","action-btn","card",
      "lb-tabs","lb-body","lb-empty","btn-lb-back","lb-table"
    ];
    for (var i = 0; i < ids.length; i++) {
      this.els[ids[i]] = document.getElementById(ids[i]);
    }
  },

  /* ─── Screen Switching ─── */

  showScreen: function(name) {
    this.els["screen-landing"].classList.add("hidden");
    this.els["screen-quiz"].classList.add("hidden");
    this.els["screen-leaderboard"].classList.add("hidden");
    this.els["screen-" + name].classList.remove("hidden");
    window.scrollTo(0, 0);
  },

  /* ─── Landing ─── */

  getPlayerName: function() {
    return this.els["player-name"].value.trim();
  },

  setPlayerName: function(name) {
    this.els["player-name"].value = name;
  },

  getSelectedDifficulty: function() {
    var active = document.querySelector(".diff-btn--active");
    return active ? active.getAttribute("data-diff") : "medium";
  },

  /* ─── Quiz Header ─── */

  setPlayerInfo: function(name, difficulty) {
    var emoji = difficulty === "easy" ? "🟢" : difficulty === "hard" ? "🔴" : "🟡";
    this.els["quiz-player-info"].textContent = name + " · " + emoji + " " + difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  },

  /* ─── Stats ─── */

  renderStats: function(total, accuracy, correct, incorrect) {
    this.els["stat-answered"].textContent = total;
    this.els["stat-accuracy"].textContent = accuracy + "%";
    this.els["stat-correct"].textContent = correct;
    this.els["stat-incorrect"].textContent = incorrect;
  },

  /* ─── Badges ─── */

  renderBadges: function(category, difficulty, isPast, viewPastIdx, questionNumber) {
    var area = this.els["badge-area"];
    area.innerHTML = "";

    // Difficulty badge
    var diffBadge = document.createElement("span");
    diffBadge.className = "badge badge--" + difficulty;
    var emoji = difficulty === "easy" ? "🟢" : difficulty === "hard" ? "🔴" : "🟡";
    diffBadge.textContent = emoji + " " + difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    area.appendChild(diffBadge);

    if (category) {
      var cat = document.createElement("span");
      cat.className = "badge";
      var color = this.categoryColors[category] || "#5e5aff";
      cat.style.background = color + "18";
      cat.style.color = color;
      cat.textContent = category;
      area.appendChild(cat);
    }

    if (isPast) {
      var rev = document.createElement("span");
      rev.className = "badge badge--review";
      rev.textContent = "reviewing #" + (viewPastIdx + 1);
      area.appendChild(rev);
    } else {
      var num = document.createElement("span");
      num.className = "badge";
      num.style.background = "var(--accent-soft)";
      num.style.color = "var(--accent)";
      num.textContent = "#" + questionNumber;
      area.appendChild(num);
    }
  },

  /* ─── Nav Buttons ─── */

  renderNavButtons: function(historyLen, isPast, viewPastIdx, onBack, onForward) {
    var c = this.els["nav-buttons"];
    c.innerHTML = "";
    if (historyLen > 0) {
      var back = document.createElement("button");
      back.className = "nav-btn";
      back.textContent = "←";
      back.disabled = isPast && viewPastIdx === 0;
      if (back.disabled) back.style.opacity = "0.3";
      back.addEventListener("click", onBack);
      c.appendChild(back);
    }
    if (isPast) {
      var fwd = document.createElement("button");
      fwd.className = "nav-btn";
      fwd.textContent = viewPastIdx >= historyLen - 1 ? "Resume" : "→";
      fwd.addEventListener("click", onForward);
      c.appendChild(fwd);
    }
  },

  /* ─── Question & Options ─── */

  renderQuestion: function(text) {
    this.els["question-text"].textContent = text;
  },

  renderOptions: function(options, state) {
    var list = this.els["options-list"];
    list.innerHTML = "";
    var letters = ["A","B","C","D"];
    for (var idx = 0; idx < options.length; idx++) {
      (function(idx) {
        var btn = document.createElement("button");
        btn.className = "opt-btn";
        var cls = "";
        if (state.revealed) {
          if (idx === state.correctIdx) cls = "opt-btn--correct";
          else if (idx === state.chosenIdx && !state.wasCorrect) cls = "opt-btn--wrong";
        } else if (idx === state.selected) {
          cls = "opt-btn--selected";
        }
        if (cls) btn.classList.add(cls);
        if (state.revealed) btn.style.cursor = "default";

        var key = document.createElement("span");
        key.className = "opt-key";
        if (cls) key.classList.add(cls);
        key.textContent = letters[idx];
        btn.appendChild(key);

        var label = document.createElement("span");
        label.className = "opt-label";
        label.textContent = options[idx];
        btn.appendChild(label);

        if (state.revealed) {
          var ind = document.createElement("span");
          ind.className = "opt-indicator";
          if (idx === state.correctIdx) { ind.textContent = "✓"; ind.style.color = "var(--green)"; }
          else if (idx === state.chosenIdx && !state.wasCorrect) { ind.textContent = "✗"; ind.style.color = "var(--red)"; }
          btn.appendChild(ind);
        }

        if (!state.revealed) {
          btn.addEventListener("click", function() { state.onSelect(idx); });
        }
        list.appendChild(btn);
      })(idx);
    }
  },

  /* ─── Explanation ─── */

  renderExplanation: function(show, isCorrect, text) {
    var box = this.els["explain-box"];
    if (!show) { box.classList.add("hidden"); return; }
    box.classList.remove("hidden");
    box.className = "explain-box " + (isCorrect ? "explain-box--correct" : "explain-box--wrong");
    this.els["explain-verdict"].textContent = isCorrect ? "✓ Correct!" : "✗ Incorrect";
    this.els["explain-verdict"].style.color = isCorrect ? "var(--green)" : "var(--red)";
    this.els["explain-text"].textContent = text;
  },

  /* ─── Action Button ─── */

  renderActionButton: function(label, onClick) {
    var btn = this.els["action-btn"];
    var newBtn = btn.cloneNode(true);
    newBtn.textContent = label;
    btn.parentNode.replaceChild(newBtn, btn);
    this.els["action-btn"] = newBtn;
    newBtn.addEventListener("click", onClick);
  },

  /* ─── Card Animations ─── */

  shakeCard: function() {
    var card = this.els["card"];
    card.classList.add("shake");
    setTimeout(function() { card.classList.remove("shake"); }, 500);
  },

  fadeOut: function(callback) {
    var card = this.els["card"];
    card.classList.add("fade-out");
    setTimeout(function() {
      callback();
      card.classList.remove("fade-out");
      card.classList.add("fade-in");
      setTimeout(function() { card.classList.remove("fade-in"); }, 200);
    }, 150);
  },

  /* ─── Leaderboard ─── */

  renderLeaderboard: function(entries) {
    var body = this.els["lb-body"];
    var empty = this.els["lb-empty"];
    var table = this.els["lb-table"];
    body.innerHTML = "";

    if (!entries || entries.length === 0) {
      table.classList.add("hidden");
      empty.classList.remove("hidden");
      return;
    }
    table.classList.remove("hidden");
    empty.classList.add("hidden");

    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var tr = document.createElement("tr");

      var rankTd = document.createElement("td");
      rankTd.className = "lb-rank" + (i === 0 ? " lb-rank--gold" : i === 1 ? " lb-rank--silver" : i === 2 ? " lb-rank--bronze" : "");
      rankTd.textContent = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1);
      tr.appendChild(rankTd);

      var nameTd = document.createElement("td");
      nameTd.className = "lb-name";
      nameTd.textContent = e.name;
      tr.appendChild(nameTd);

      var scoreTd = document.createElement("td");
      scoreTd.className = "lb-score";
      scoreTd.textContent = e.score;
      tr.appendChild(scoreTd);

      var accTd = document.createElement("td");
      accTd.className = "lb-acc";
      accTd.textContent = e.accuracy + "%";
      tr.appendChild(accTd);

      var dateTd = document.createElement("td");
      dateTd.className = "lb-date";
      dateTd.textContent = e.date;
      tr.appendChild(dateTd);

      body.appendChild(tr);
    }
  },
};