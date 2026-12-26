/**
 * 遊戲核心模組
 * 管理遊戲狀態機（start / playing / paused / result）、題目進度、
 * 作答鎖定、計分與階級運算、滑鼠左鍵點擊與空白鍵暫停邏輯。
 */
(function () {
  "use strict";

  var DATA = window.QUIZ_DATA;
  if (!DATA || !Array.isArray(DATA.questions) || DATA.questions.length === 0) {
    return;
  }

  var GAME_STATE = {
    START: "start",
    PLAYING: "playing",
    PAUSED: "paused",
    RESULT: "result"
  };

  // 每題專屬溫馨衛教小插圖（純 SVG，無外部相依）
  var ILLUSTRATIONS = {
    hair:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="40" cy="40" r="18" fill="#8C6258"/>' +
      '<circle cx="40" cy="43" r="13" fill="#FFE0CC"/>' +
      '<path d="M26 38C26 28 33 22 42 22C49 22 54 27 54 36C48 31 35 31 26 38Z" fill="#8C6258"/>' +
      '<circle cx="35" cy="43" r="1.8" fill="#58352B"/>' +
      '<circle cx="45" cy="43" r="1.8" fill="#58352B"/>' +
      '<path d="M37 48C38.5 49.5 41.5 49.5 43 48" stroke="#D16B7A" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="24" r="6" fill="#FFFFFF" stroke="#85C7EB" stroke-width="2"/>' +
      '<circle cx="33" cy="18" r="4.5" fill="#FFFFFF" stroke="#85C7EB" stroke-width="2"/>' +
      '<circle cx="53" cy="22" r="5.5" fill="#FFFFFF" stroke="#85C7EB" stroke-width="2"/>' +
      '<path d="M58 45L64 41M60 51L67 50" stroke="#F49DB2" stroke-width="2.4" stroke-linecap="round"/>' +
      "</svg>",
    bath:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M52 14C58 14 63 19 63 25V33" stroke="#8C6258" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M40 24C40 18.477 44.477 14 50 14H52" stroke="#8C6258" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M32 24H48L51 31H29L32 24Z" fill="#F29CB0" stroke="#8C6258" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M33 36L30 43M40 36V44M47 36L50 43" stroke="#6BB6E8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="24" cy="54" r="9" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="38" cy="58" r="11" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="53" cy="54" r="9" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="40" cy="49" r="5" fill="#FFF2F5"/>' +
      "</svg>",
    teeth:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M27 25C27 19.5 31.5 16 36 16C38 16 39.5 17 40 18.2C40.5 17 42 16 44 16C48.5 16 53 19.5 53 25C53 33 49.5 45 46.5 49C45 51 43 49 42 44C41.5 41.5 40.8 40 40 40C39.2 40 38.5 41.5 38 44C37 49 35 51 33.5 49C30.5 45 27 33 27 25Z" fill="#FFFFFF" stroke="#8C6258" stroke-width="2.5"/>' +
      '<path d="M16 59H56C58.2 59 60 60.8 60 63C60 65.2 58.2 67 56 67H16V59Z" fill="#77BFE8" stroke="#8C6258" stroke-width="2.2"/>' +
      '<rect x="44" y="51" width="14" height="8" rx="2" fill="#FFF7FA" stroke="#8C6258" stroke-width="2"/>' +
      '<path d="M48 51V59M52 51V59" stroke="#D9A7B5" stroke-width="1.6"/>' +
      '<path d="M58 20L60 24L64 26L60 28L58 32L56 28L52 26L56 24L58 20Z" fill="#F7C24B"/>' +
      "</svg>",
    face:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="40" cy="40" r="19" fill="#FFE0CC" stroke="#8C6258" stroke-width="2.5"/>' +
      '<circle cx="33" cy="38" r="2" fill="#58352B"/>' +
      '<circle cx="47" cy="38" r="2" fill="#58352B"/>' +
      '<circle cx="29" cy="43" r="3" fill="#F5A6A6" opacity="0.7"/>' +
      '<circle cx="51" cy="43" r="3" fill="#F5A6A6" opacity="0.7"/>' +
      '<path d="M36 45C38 47.5 42 47.5 44 45" stroke="#8C6258" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M21 28C21 22 25 18 30 18C27 22 27 26 21 28Z" fill="#7AC3EE"/>' +
      '<path d="M59 28C59 22 55 18 50 18C53 22 53 26 59 28Z" fill="#7AC3EE"/>' +
      '<path d="M22 56C25 53 31 53 33 58C29 61 24 60 22 56Z" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="1.8"/>' +
      '<path d="M58 56C55 53 49 53 47 58C51 61 56 60 58 56Z" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="1.8"/>' +
      '<path d="M62 16L63.5 19.5L67 21L63.5 22.5L62 26L60.5 22.5L57 21L60.5 19.5L62 16Z" fill="#F7C24B"/>' +
      "</svg>"
  };

  // DOM 節點快取
  var el = {
    screenStart: document.getElementById("screen-start"),
    screenQuiz: document.getElementById("screen-quiz"),
    screenResult: document.getElementById("screen-result"),
    btnStart: document.getElementById("btn-start"),
    btnTrue: document.getElementById("btn-true"),
    btnFalse: document.getElementById("btn-false"),
    btnNext: document.getElementById("btn-next"),
    btnNextLabel: document.getElementById("btn-next-label"),
    btnRestart: document.getElementById("btn-restart"),
    btnShareFb: document.getElementById("btn-share-fb"),
    btnResume: document.getElementById("btn-resume"),
    statusProgress: document.getElementById("status-progress"),
    statusScore: document.getElementById("status-score"),
    progressBar: document.getElementById("progress-bar"),
    questionBadge: document.getElementById("question-badge"),
    questionIllustration: document.getElementById("question-illustration"),
    questionText: document.getElementById("question-text"),
    feedbackBox: document.getElementById("feedback-box"),
    feedbackBadge: document.getElementById("feedback-badge"),
    feedbackAnswer: document.getElementById("feedback-answer"),
    feedbackExplanation: document.getElementById("feedback-explanation"),
    answerControls: document.getElementById("answer-controls"),
    nextControls: document.getElementById("next-controls"),
    finalScore: document.getElementById("final-score"),
    resultRankIcon: document.getElementById("result-rank-icon"),
    resultRankTitle: document.getElementById("result-rank-title"),
    rankLadder: document.getElementById("rank-ladder"),
    finalCorrectCount: document.getElementById("final-correct-count"),
    resultComment: document.getElementById("result-comment"),
    shareFeedback: document.getElementById("share-feedback"),
    pauseHint: document.getElementById("pause-hint"),
    pauseOverlay: document.getElementById("pause-overlay")
  };

  // 遊戲狀態變數
  var state = {
    phase: GAME_STATE.START,
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    isAnswered: false
  };

  function showOnlyScreen(target) {
    el.screenStart.hidden = target !== el.screenStart;
    el.screenQuiz.hidden = target !== el.screenQuiz;
    el.screenResult.hidden = target !== el.screenResult;
  }

  function updatePauseHintVisibility() {
    var inQuiz = state.phase === GAME_STATE.PLAYING || state.phase === GAME_STATE.PAUSED;
    el.pauseHint.hidden = !inQuiz;
  }

  function renderQuestion() {
    var questions = DATA.questions;
    var total = questions.length;
    var q = questions[state.currentIndex];
    var number = state.currentIndex + 1;

    state.isAnswered = false;

    // 更新題數與分數面板
    el.statusProgress.textContent = number + " / " + total;
    el.statusScore.textContent = state.score + " 分";
    el.progressBar.style.width = Math.round((number / total) * 100) + "%";

    // 更新題目與插圖
    el.questionBadge.textContent = "Q" + number;
    el.questionIllustration.innerHTML = ILLUSTRATIONS[q.theme] || "";
    el.questionText.textContent = q.question;

    // 重設選項與解析卡片
    el.feedbackBox.hidden = true;
    el.feedbackBox.classList.remove("is-correct", "is-wrong");

    el.btnTrue.disabled = false;
    el.btnFalse.disabled = false;
    el.btnTrue.classList.remove("is-selected");
    el.btnFalse.classList.remove("is-selected");

    el.answerControls.hidden = false;
    el.nextControls.hidden = true;
    el.btnNextLabel.textContent = "下一題";
  }

  function startGame() {
    state.phase = GAME_STATE.PLAYING;
    state.currentIndex = 0;
    state.score = 0;
    state.correctCount = 0;
    state.isAnswered = false;

    el.pauseOverlay.hidden = true;
    el.shareFeedback.hidden = true;
    showOnlyScreen(el.screenQuiz);
    updatePauseHintVisibility();
    renderQuestion();
  }

  function handleAnswer(userChoice) {
    if (state.phase !== GAME_STATE.PLAYING || state.isAnswered) {
      return;
    }

    state.isAnswered = true;
    var q = DATA.questions[state.currentIndex];
    var isCorrect = userChoice === q.answer;

    // 鎖定並切換操作區為「下一題」按鈕
    el.btnTrue.disabled = true;
    el.btnFalse.disabled = true;
    if (userChoice === true) {
      el.btnTrue.classList.add("is-selected");
    } else {
      el.btnFalse.classList.add("is-selected");
    }

    // 計分與回饋文字
    if (isCorrect) {
      state.score += DATA.pointsPerQuestion;
      state.correctCount += 1;
      el.feedbackBox.classList.remove("is-wrong");
      el.feedbackBox.classList.add("is-correct");
      el.feedbackBadge.textContent = "答對了！+" + DATA.pointsPerQuestion + " 分";
    } else {
      el.feedbackBox.classList.remove("is-correct");
      el.feedbackBox.classList.add("is-wrong");
      el.feedbackBadge.textContent = "答錯了！（+0 分）";
    }

    el.statusScore.textContent = state.score + " 分";
    el.feedbackAnswer.textContent =
      "正確答案：" + (q.answer ? "○ 正確" : "✕ 錯誤");
    el.feedbackExplanation.textContent = q.explanation;
    el.feedbackBox.hidden = false;

    // 作答後切換為「下一題」按鈕
    el.answerControls.hidden = true;
    el.nextControls.hidden = false;
  }

  function getRankByScore(score) {
    var ranks = DATA.ranks || [];
    var matched = ranks[0] || { minScore: 0, icon: "🌱", title: "月子新手" };
    for (var i = 0; i < ranks.length; i += 1) {
      if (score >= ranks[i].minScore) {
        matched = ranks[i];
      }
    }
    return matched;
  }

  function renderRankLadder(currentRank) {
    var ranks = DATA.ranks || [];
    el.rankLadder.innerHTML = "";
    for (var i = 0; i < ranks.length; i += 1) {
      var tier = ranks[i];
      var item = document.createElement("div");
      item.className = "rank-tier" + (tier.minScore === currentRank.minScore ? " is-current" : "");

      var scoreEl = document.createElement("span");
      scoreEl.className = "rank-tier-score";
      scoreEl.textContent = tier.minScore + "分";

      var iconEl = document.createElement("span");
      iconEl.className = "rank-tier-icon";
      iconEl.setAttribute("aria-hidden", "true");
      iconEl.textContent = tier.icon;

      var titleEl = document.createElement("span");
      titleEl.className = "rank-tier-title";
      titleEl.textContent = tier.title;

      item.appendChild(scoreEl);
      item.appendChild(iconEl);
      item.appendChild(titleEl);
      el.rankLadder.appendChild(item);
    }
  }

  function getResultComment(score) {
    if (score === 100) {
      return "太厲害了！滿分晉升「月子知識王」，產後清潔與照護迷思全都難不倒您！";
    }
    if (score >= 75) {
      return "表現很棒喔！榮獲「月子高手」稱號，再複習一題就能成為知識王！";
    }
    if (score >= 50) {
      return "恭喜成為「月子達人」！透過剛剛的解析，相信您對產後日常清潔更有信心了。";
    }
    if (score >= 25) {
      return "恭喜成為「月子學徒」！已經掌握正確方向囉，歡迎再挑戰一次拿更高階級！";
    }
    return "歡迎加入「月子新手」行列！很多傳統禁忌大家都聽過，現在學會正確清潔做法正是時候！";
  }

  function showResult() {
    state.phase = GAME_STATE.RESULT;
    el.pauseOverlay.hidden = true;
    updatePauseHintVisibility();

    var rank = getRankByScore(state.score);
    el.finalScore.textContent = String(state.score);
    el.resultRankIcon.textContent = rank.icon;
    el.resultRankTitle.textContent = rank.title;
    renderRankLadder(rank);

    el.finalCorrectCount.textContent =
      "答對 " + state.correctCount + " / " + DATA.questions.length + " 題";
    el.resultComment.textContent = getResultComment(state.score);
    el.shareFeedback.hidden = true;

    showOnlyScreen(el.screenResult);
  }

  function nextStep() {
    if (state.phase !== GAME_STATE.PLAYING || !state.isAnswered) {
      return;
    }

    if (state.currentIndex + 1 < DATA.questions.length) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      showResult();
    }
  }

  function pauseGame() {
    if (state.phase !== GAME_STATE.PLAYING) {
      return;
    }
    state.phase = GAME_STATE.PAUSED;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    el.pauseOverlay.hidden = false;
    updatePauseHintVisibility();
  }

  function resumeGame() {
    if (state.phase !== GAME_STATE.PAUSED) {
      return;
    }
    state.phase = GAME_STATE.PLAYING;
    el.pauseOverlay.hidden = true;
    updatePauseHintVisibility();
  }

  function togglePause() {
    if (state.phase === GAME_STATE.PLAYING) {
      pauseGame();
    } else if (state.phase === GAME_STATE.PAUSED) {
      resumeGame();
    }
  }

  function shareToFacebook() {
    var rank = getRankByScore(state.score);
    var shareMessage =
      "我在《" +
      DATA.title +
      "》獲得了 " +
      state.score +
      " 分（" +
      rank.icon +
      " " +
      rank.title +
      "，答對 " +
      state.correctCount +
      "/" +
      DATA.questions.length +
      " 題）！快來一起挑戰產後照護是非題，破除坐月子迷思！";

    var isHttp =
      window.location.protocol === "http:" ||
      window.location.protocol === "https:";

    if (isHttp) {
      var targetUrl = encodeURIComponent(window.location.href);
      var quote = encodeURIComponent(shareMessage);
      var fbUrl =
        "https://www.facebook.com/sharer/sharer.php?u=" +
        targetUrl +
        "&quote=" +
        quote;
      window.open(fbUrl, "_blank", "noopener,noreferrer,width=640,height=520");
      el.shareFeedback.textContent = "已開啟 Facebook 分享視窗！";
      el.shareFeedback.hidden = false;
      return;
    }

    // 單機 file:// 測試時提供清楚說明與文案複製
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(shareMessage).catch(function () {});
    }
    el.shareFeedback.textContent =
      "目前為本機單機模式（file://），將專案部署至靜態網站（HTTPS）後即可直接開啟 Facebook 貼文分享！";
    el.shareFeedback.hidden = false;
  }

  // 滑鼠左鍵點擊事件（同時相容手機觸控點擊）
  function onPrimaryClick(button, handler) {
    button.addEventListener("click", handler);
  }

  onPrimaryClick(el.btnStart, startGame);
  onPrimaryClick(el.btnTrue, function () {
    handleAnswer(true);
  });
  onPrimaryClick(el.btnFalse, function () {
    handleAnswer(false);
  });
  onPrimaryClick(el.btnNext, nextStep);
  onPrimaryClick(el.btnRestart, startGame);
  onPrimaryClick(el.btnResume, resumeGame);
  onPrimaryClick(el.btnShareFb, shareToFacebook);

  // 鍵盤事件：空白鍵控制暫停與繼續，並阻止頁面捲動與鍵盤誤觸按鈕
  document.addEventListener("keydown", function (event) {
    var isSpace = event.code === "Space" || event.key === " " || event.keyCode === 32;
    if (isSpace) {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      if (state.phase === GAME_STATE.PLAYING || state.phase === GAME_STATE.PAUSED) {
        togglePause();
      }
      return;
    }

    // 遊戲全程限定以滑鼠點擊作答，避免 Enter 鍵誤觸聚焦中的按鈕
    if (event.key === "Enter" && event.target && event.target.tagName === "BUTTON") {
      event.preventDefault();
    }
  });

  // 初始化為起始畫面
  updatePauseHintVisibility();
  showOnlyScreen(el.screenStart);
})();
