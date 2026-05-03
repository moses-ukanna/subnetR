/**
 * SubnetR — App Controller
 * State, screens, localStorage, leaderboard.
 */

var Store = {

  LEADERBOARD_KEY: "subnetr_leaderboard",
  PLAYER_KEY: "subnetr_player",

  getLeaderboard: function() {
    try {
      var data = localStorage.getItem(this.LEADERBOARD_KEY);
      return data ? JSON.parse(data) : [];
    } catch(e) { return []; }
  },

  saveEntry: function(entry) {
    var lb = this.getLeaderboard();
    lb.push(entry);
    // Sort by score descending, then accuracy descending
    lb.sort(function(a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.accuracy - a.accuracy;
    });
    // Keep top 50 per difficulty
    var counts = {};
    var filtered = [];
    for (var i = 0; i < lb.length; i++) {
      var d = lb[i].difficulty;
      counts[d] = (counts[d] || 0) + 1;
      if (counts[d] <= 50) filtered.push(lb[i]);
    }
    try {
      localStorage.setItem(this.LEADERBOARD_KEY, JSON.stringify(filtered));
    } catch(e) {}
  },

  getByDifficulty: function(diff) {
    return this.getLeaderboard().filter(function(e) { return e.difficulty === diff; }).slice(0, 10);
  },

  getLastPlayer: function() {
    try { return localStorage.getItem(this.PLAYER_KEY) || ""; }
    catch(e) { return ""; }
  },

  setLastPlayer: function(name) {
    try { localStorage.setItem(this.PLAYER_KEY, name); }
    catch(e) {}
  },
};


var App = {

  /* ─── State ─── */
  playerName: "",
  difficulty: "medium",
  question: null,
  selected: null,
  showResult: false,
  score: 0,
  wrong: 0,
  history: [],
  viewPast: null,
  lbDifficulty: "easy",

  get total()    { return this.score + this.wrong; },
  get accuracy() { return this.total > 0 ? Math.round((this.score / this.total) * 100) : 0; },
  get isPast()   { return this.viewPast !== null; },

  getPastEntry: function() { return this.isPast ? this.history[this.viewPast] : null; },
  getDisplayQ: function() { return this.isPast ? this.getPastEntry().question : this.question; },

  /* ─── Boot ─── */

  start: function() {
    UI.init();
    this.bindLanding();
    this.bindLeaderboard();
    this.bindQuiz();

    // Restore last player name
    var last = Store.getLastPlayer();
    if (last) UI.setPlayerName(last);

    UI.showScreen("landing");
  },

  /* ─── Landing Events ─── */

  bindLanding: function() {
    var self = this;

    // Difficulty buttons
    var diffBtns = document.querySelectorAll(".diff-btn");
    for (var i = 0; i < diffBtns.length; i++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          for (var j = 0; j < diffBtns.length; j++) diffBtns[j].classList.remove("diff-btn--active");
          btn.classList.add("diff-btn--active");
        });
      })(diffBtns[i]);
    }

    // Start button
    document.getElementById("btn-start").addEventListener("click", function() {
      var name = UI.getPlayerName();
      if (!name) {
        document.getElementById("player-name").style.borderColor = "var(--red)";
        document.getElementById("player-name").focus();
        setTimeout(function() {
          document.getElementById("player-name").style.borderColor = "";
        }, 1500);
        return;
      }
      self.playerName = name;
      self.difficulty = UI.getSelectedDifficulty();
      Store.setLastPlayer(name);
      self.startQuiz();
    });

    // Enter key to start
    document.getElementById("player-name").addEventListener("keydown", function(e) {
      if (e.key === "Enter") document.getElementById("btn-start").click();
    });

    // Leaderboard button
    document.getElementById("btn-leaderboard").addEventListener("click", function() {
      self.showLeaderboard();
    });
  },

  /* ─── Quiz ─── */

  startQuiz: function() {
    this.question = Generators.generate(this.difficulty);
    this.selected = null;
    this.showResult = false;
    this.score = 0;
    this.wrong = 0;
    this.history = [];
    this.viewPast = null;
    UI.setPlayerInfo(this.playerName, this.difficulty);
    UI.showScreen("quiz");
    this.render();
  },

  bindQuiz: function() {
    var self = this;

    document.getElementById("btn-save-quit").addEventListener("click", function() {
      self.saveAndQuit();
    });

    document.getElementById("btn-home").addEventListener("click", function() {
      self.saveAndQuit();
    });
  },

  saveAndQuit: function() {
    if (this.total > 0) {
      Store.saveEntry({
        name: this.playerName,
        difficulty: this.difficulty,
        score: this.score,
        wrong: this.wrong,
        accuracy: this.accuracy,
        date: new Date().toLocaleDateString(),
      });
    }
    UI.showScreen("landing");
  },

  selectOption: function(idx) {
    if (this.showResult || this.isPast) return;
    this.selected = idx;
    this.render();
  },

  submit: function() {
    if (this.selected === null) { UI.shakeCard(); return; }
    this.showResult = true;
    var correct = this.selected === this.question.answer;
    if (correct) this.score++;
    else this.wrong++;
    this.history.push({
      question: JSON.parse(JSON.stringify(this.question)),
      chosen: this.selected,
      correct: correct,
    });
    this.render();
  },

  nextQuestion: function() {
    var self = this;
    UI.fadeOut(function() {
      self.question = Generators.generate(self.difficulty);
      self.selected = null;
      self.showResult = false;
      self.render();
    });
  },

  goBack: function() {
    if (this.isPast) { if (this.viewPast > 0) this.viewPast--; }
    else if (this.history.length > 0) this.viewPast = this.history.length - 1;
    this.render();
  },

  goForward: function() {
    if (this.isPast && this.viewPast < this.history.length - 1) this.viewPast++;
    else this.viewPast = null;
    this.render();
  },

  resume: function() {
    this.viewPast = null;
    this.render();
  },

  render: function() {
    var dq = this.getDisplayQ();
    var pe = this.getPastEntry();
    var revealed = this.isPast || this.showResult;
    var chosenIdx = this.isPast ? pe.chosen : this.selected;
    var wasCorrect = this.isPast ? pe.correct : (this.selected === this.question.answer);
    var self = this;

    UI.renderStats(this.total, this.accuracy, this.score, this.wrong);
    UI.renderBadges(dq.category, this.difficulty, this.isPast, this.viewPast, this.total + 1);
    UI.renderNavButtons(this.history.length, this.isPast, this.viewPast,
      function() { self.goBack(); },
      function() { self.goForward(); }
    );
    UI.renderQuestion(dq.q);
    UI.renderOptions(dq.options, {
      revealed: revealed,
      selected: this.isPast ? null : this.selected,
      correctIdx: dq.answer,
      wasCorrect: wasCorrect,
      chosenIdx: chosenIdx,
      onSelect: function(idx) { self.selectOption(idx); },
    });
    UI.renderExplanation(revealed, wasCorrect, dq.explain);

    if (this.isPast) {
      UI.renderActionButton("Resume Quiz →", function() { self.resume(); });
    } else if (!this.showResult) {
      UI.renderActionButton("Submit Answer", function() { self.submit(); });
    } else {
      UI.renderActionButton("Next Question →", function() { self.nextQuestion(); });
    }
  },

  /* ─── Leaderboard ─── */

  showLeaderboard: function() {
    this.lbDifficulty = "easy";
    UI.showScreen("leaderboard");
    this.renderLeaderboard();
    this.bindLeaderboardTabs();
  },

  bindLeaderboard: function() {
    var self = this;
    document.getElementById("btn-lb-back").addEventListener("click", function() {
      UI.showScreen("landing");
    });
  },

  bindLeaderboardTabs: function() {
    var self = this;
    var tabs = document.querySelectorAll(".lb-tab");
    for (var i = 0; i < tabs.length; i++) {
      (function(tab) {
        // Remove old listeners by cloning
        var newTab = tab.cloneNode(true);
        tab.parentNode.replaceChild(newTab, tab);
        newTab.addEventListener("click", function() {
          var allTabs = document.querySelectorAll(".lb-tab");
          for (var j = 0; j < allTabs.length; j++) allTabs[j].classList.remove("lb-tab--active");
          newTab.classList.add("lb-tab--active");
          self.lbDifficulty = newTab.getAttribute("data-diff");
          self.renderLeaderboard();
        });
      })(tabs[i]);
    }
  },

  renderLeaderboard: function() {
    var entries = Store.getByDifficulty(this.lbDifficulty);
    UI.renderLeaderboard(entries);
  },
};


/* ─── Boot ─── */
document.addEventListener("DOMContentLoaded", function() {
  App.start();
});