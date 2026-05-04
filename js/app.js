/**
 * SubnetR — App Controller
 * State, screens, localStorage, leaderboard.
 */

var Store = {

  PLAYER_KEY: "subnetr_player",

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

  get total()    { return this.score + this.wrong; },
  get accuracy() { return this.total > 0 ? Math.round((this.score / this.total) * 100) : 0; },
  get isPast()   { return this.viewPast !== null; },

  getPastEntry: function() { return this.isPast ? this.history[this.viewPast] : null; },
  getDisplayQ: function() { return this.isPast ? this.getPastEntry().question : this.question; },

  /* ─── Boot ─── */

  start: function() {
    UI.init();
    this.bindLanding();
    this.bindQuiz();

    // Restore last player name
    var last = Store.getLastPlayer();
    if (last) UI.setPlayerName(last);

    UI.showScreen("landing");
  },

  /* ─── Landing Events ─── */

  bindLanding: function() {
    var self = this;

    // Difficulty buttons — store chosen difficulty directly in App.difficulty on click
    var diffBtns = document.querySelectorAll(".diff-btn");
    for (var i = 0; i < diffBtns.length; i++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          for (var j = 0; j < diffBtns.length; j++) {
            diffBtns[j].classList.remove("diff-btn--active");
          }
          btn.classList.add("diff-btn--active");
          self.difficulty = btn.getAttribute("data-diff");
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
      // Always read difficulty from whichever button is active right now
      var activeBtn = document.querySelector(".diff-btn--active");
      self.difficulty = activeBtn ? activeBtn.getAttribute("data-diff") : "medium";
      Store.setLastPlayer(name);
      self.startQuiz();
    });

    // Enter key to start
    document.getElementById("player-name").addEventListener("keydown", function(e) {
      if (e.key === "Enter") document.getElementById("btn-start").click();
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
    Store.setLastPlayer(this.playerName);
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
    UI.renderQuestion(dq.q, dq.category, this.total + 1);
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

}; /* ── end App ── */


/* ─── Boot ─── */
document.addEventListener("DOMContentLoaded", function() {
  App.start();
});