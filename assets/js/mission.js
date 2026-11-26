// WSC Mission Path engine. No accounts, no tracking: progress is saved only in this browser (localStorage).
(function () {
  var D = window.WSC_MISSION;
  var root = document.getElementById("mission-app");
  if (!D || !root) return;

  // ---------- state ----------
  function blank() { return { done: {}, steps: {}, quiz: {}, streak: { last: "", count: 0 }, name: "", who: "ALL" }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(D.storageKey)); return s && s.done ? Object.assign(blank(), s) : blank(); } catch (e) { return blank(); } }
  var S = load();
  function save() { try { localStorage.setItem(D.storageKey, JSON.stringify(S)); } catch (e) { /* private mode */ } }

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function phaseMissions(pid) { return D.missions.filter(function (m) { return m.phase === pid; }); }
  function maxXP() { return D.missions.reduce(function (a, m) { return a + m.xp + 20; }, 0); }
  function xp() { return Object.keys(S.done).reduce(function (a, k) { return a + (S.done[k].xp || 0); }, 0); }
  function share() { return xp() / maxXP(); }
  function rank() {
    var r = D.ranks[0], next = null, s = share();
    D.ranks.forEach(function (x, i) { if (s >= x.at - 1e-9) { r = x; next = D.ranks[i + 1] || null; } });
    return { r: r, next: next };
  }
  function gateOpen() { return !!S.done[D.gateMission]; }
  function phaseDone(pid) { var ms = phaseMissions(pid); return ms.length && ms.every(function (m) { return S.done[m.id]; }); }
  function today() { var d = new Date(); return d.toISOString().slice(0, 10); }
  function bumpStreak() {
    var t = today(); if (S.streak.last === t) return;
    var y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1; S.streak.last = t;
  }
  function toast(msg) {
    var el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.innerHTML = msg;
    document.body.appendChild(el); setTimeout(function () { el.classList.add("show"); }, 10);
    setTimeout(function () { el.classList.remove("show"); setTimeout(function () { el.remove(); }, 400); }, 3400);
  }
  var WHO = { TSM: "Transitioning", VET: "Veteran", FAM: "Family" };

  // ---------- render ----------
  function dashboard() {
    var rk = rank(), pct = Math.round(share() * 100);
    var nextTxt = rk.next ? "Next rank: <b>" + esc(rk.next.name) + "</b> at " + Math.round(rk.next.at * 100) + "%" : "Top rank reached. Outstanding.";
    var badges = D.phases.map(function (p) {
      var got = phaseDone(p.id);
      return '<li class="badge' + (got ? " got" : "") + '" title="' + esc(p.badge) + (got ? " earned" : " (locked)") + '"><span>' + p.icon + "</span>" + esc(p.badge) + "</li>";
    }).join("");
    return '<div class="dash">' +
      '<div class="dash-main"><div class="rank-name"><small>Your rank</small>' + esc(rk.r.name) + "</div>" +
      '<div class="xpbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="dash-row"><span><b>' + xp() + "</b> / " + maxXP() + " XP</span><span>" + pct + "% complete</span><span>🔥 " + (S.streak.count || 0) + "-day streak</span></div>" +
      '<p class="small">' + nextTxt + "</p></div>" +
      '<div class="dash-side"><h4>Badges</h4><ul class="badges">' + badges + "</ul></div></div>";
  }

  function filterBar() {
    var opts = [["ALL", "Everyone"], ["TSM", "Transitioning service member"], ["VET", "Veteran"], ["FAM", "Family / survivor / caregiver"]];
    return '<div class="who" role="group" aria-label="Show missions for">' + opts.map(function (o) {
      return '<button type="button" data-who="' + o[0] + '" aria-pressed="' + (S.who === o[0]) + '">' + o[1] + "</button>";
    }).join("") + "</div>";
  }

  function missionCard(m, locked) {
    var done = !!S.done[m.id];
    var stepsDone = (S.steps[m.id] || []);
    var allSteps = m.steps.every(function (_, i) { return stepsDone[i]; });
    var quizOk = S.quiz[m.id] === true;
    var hide = S.who !== "ALL" && m.who.indexOf(S.who) < 0;
    var who = m.who.map(function (w) { return '<span class="who-tag">' + WHO[w] + "</span>"; }).join("");
    var pill = m.pillars.map(function (p) { return '<a class="chip" href="../benefits.html#' + p + '">' + esc(PILLAR_NAMES[p] || p) + "</a>"; }).join("");
    var steps = m.steps.map(function (s, i) {
      return '<li><label><input type="checkbox" data-step="' + m.id + '" data-i="' + i + '"' + (stepsDone[i] || done ? " checked" : "") + (locked ? " disabled" : "") + "> <span>" + esc(s) + "</span></label></li>";
    }).join("");
    var links = m.links.map(function (l) { var ext = /^https?:/.test(l[1]); return '<li><a href="' + esc(l[1]) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(l[0]) + (ext ? " ↗" : "") + "</a></li>"; }).join("");
    var quiz = '<fieldset class="quiz"' + (locked ? " disabled" : "") + '><legend>Knowledge check (+20 XP)</legend><p>' + esc(m.quiz.q) + "</p>" + m.quiz.options.map(function (o, i) {
      return '<label class="opt"><input type="radio" name="q-' + m.id + '" value="' + i + '"' + ((quizOk || done) && i === m.quiz.answer ? " checked" : "") + "> " + esc(o) + "</label>";
    }).join("") + '<p class="qfb" id="qfb-' + m.id + '" aria-live="polite">' + ((quizOk || done) ? "✔ " + esc(m.quiz.explain) : "") + "</p></fieldset>";
    var btn = done ? '<span class="done-flag">✔ Mission complete · +' + S.done[m.id].xp + " XP</span>" :
      '<button type="button" class="btn star complete" data-complete="' + m.id + '"' + (locked || !(allSteps && quizOk) ? " disabled" : "") + ">Complete mission (+" + (m.xp + 20) + " XP)</button>" +
      (locked ? "" : '<span class="small muted need">' + (allSteps ? "" : "Check off every step. ") + (quizOk ? "" : "Answer the knowledge check.") + "</span>");
    return '<details class="mcard' + (done ? " is-done" : "") + (m.priority ? " is-priority" : "") + (hide ? " hidden" : "") + '" id="' + m.id + '"' + (m.priority && !done && !locked ? " open" : "") + ">" +
      "<summary><span class=\"mstatus\">" + (done ? "✔" : locked ? "🔒" : "○") + "</span><span class=\"mtitle\">" + (m.priority ? '<span class="prio">Priority mission</span>' : "") + esc(m.title) +
      '<small>' + m.minutes + " min · " + (m.xp + 20) + " XP</small></span></summary>" +
      '<div class="mbody"><p class="why">' + esc(m.why) + '</p><div class="who-row">' + who + "</div>" +
      '<div class="mcols"><div><h4>Your steps</h4><ol class="steps">' + steps + "</ol>" + quiz + "</div>" +
      '<div><h4>Official links</h4><ul class="mlinks">' + links + '</ul><h4>Benefit pillars</h4><div class="chips">' + pill + "</div></div></div>" +
      '<div class="mfoot">' + btn + "</div></div></details>";
  }

  function phases() {
    return D.phases.map(function (p) {
      var ms = phaseMissions(p.id);
      var locked = p.n > 1 && !gateOpen();
      var d = ms.filter(function (m) { return S.done[m.id]; }).length;
      return '<section class="phase' + (locked ? " locked" : "") + (phaseDone(p.id) ? " complete" : "") + '" id="' + p.id + '" aria-labelledby="' + p.id + '-h">' +
        '<div class="phase-head"><div class="phase-icon">' + p.icon + "</div><div><div class=\"phase-n\">Phase " + p.n + " · " + esc(p.tag) + "</div>" +
        '<h3 id="' + p.id + '-h">' + esc(p.name) + "</h3><p>" + esc(p.story) + "</p></div>" +
        '<div class="phase-prog"><b>' + d + "/" + ms.length + "</b><span>missions</span></div></div>" +
        (locked ? '<div class="lock-note">🔒 Unlocks when you complete <a href="#' + D.gateMission + '">Enroll in VA health care</a> in Phase 1.</div>' : "") +
        '<div class="mlist">' + ms.map(function (m) { return missionCard(m, locked); }).join("") + "</div></section>";
    }).join("");
  }

  function certificate() {
    var all = D.missions.every(function (m) { return S.done[m.id]; });
    var gate = gateOpen();
    return '<section class="cert-box" id="certificate"><h3>Your certificate</h3>' +
      (gate ? '<p>Completed the VA health care mission? You can print a <b>"Veteran Training Complete"</b> certificate now, and a full <b>Mission Complete</b> certificate when you finish every mission.</p>' :
        "<p>Complete Phase 1's priority mission, <b>Enroll in VA health care</b>, to earn your first certificate.</p>") +
      '<label class="namefield">Name on certificate <input type="text" id="cert-name" maxlength="60" value="' + esc(S.name) + '" placeholder="Your name"></label>' +
      '<div class="actions"><button type="button" class="btn navy" id="print-cert"' + (gate ? "" : " disabled") + ">Print " + (all ? "Mission Complete" : "Veteran Training Complete") + " certificate</button>" +
      '<button type="button" class="btn ghost" id="reset">Reset my progress</button></div>' +
      '<div class="cert" id="cert-print" aria-hidden="true"><div class="cert-inner"><img src="../assets/img/wsc-mark.png" alt=""><p class="c1">Warrior Summit Coalition</p><p class="c2">Certificate of Achievement</p><p class="c3">This certifies that</p><p class="c4" id="cert-name-out">' + esc(S.name || "______________________") + "</p><p class=\"c3\">has completed the</p><p class=\"c5\">" + (all ? "WSC Mission Path · Mission Complete" : "WSC Mission Path · Veteran Training Complete") + "</p><p class=\"c3\">Rank achieved: " + esc(rank().r.name) + " · " + xp() + " XP · " + new Date().toLocaleDateString() + "</p><p class=\"c6\">From Service to Stronger Tomorrows</p><p class=\"c7\">Issued by Warrior Summit Coalition for completing its educational Mission Path. This is not a VA document and does not confirm VA enrollment or eligibility.</p></div></div></section>";
  }

  var PILLAR_NAMES = window.WSC_PILLAR_NAMES || {};
  function render() {
    root.innerHTML = dashboard() + filterBar() + phases() + certificate();
  }

  // ---------- events ----------
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset.step) {
      var id = t.dataset.step, i = +t.dataset.i;
      S.steps[id] = S.steps[id] || []; S.steps[id][i] = t.checked; save(); refreshCard(id);
    } else if (t.name && t.name.indexOf("q-") === 0) {
      var mid = t.name.slice(2), m = D.missions.filter(function (x) { return x.id === mid; })[0];
      var ok = +t.value === m.quiz.answer; S.quiz[mid] = ok; save();
      var fb = document.getElementById("qfb-" + mid);
      fb.className = "qfb " + (ok ? "ok" : "no");
      fb.textContent = ok ? "✔ Correct. " + m.quiz.explain : "Not quite. Try again.";
      refreshCard(mid, true);
    } else if (t.id === "cert-name") { S.name = t.value; save(); var o = document.getElementById("cert-name-out"); if (o) o.textContent = t.value || "______________________"; }
  });
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.who) { S.who = t.dataset.who; save(); render(); return; }
    if (t.dataset.complete) {
      var m = D.missions.filter(function (x) { return x.id === t.dataset.complete; })[0];
      var before = rank().r.name, gateBefore = gateOpen();
      S.done[m.id] = { xp: m.xp + 20, at: today() }; bumpStreak(); save(); render();
      var after = rank().r.name;
      toast("★ +" + (m.xp + 20) + " XP · " + esc(m.title));
      if (after !== before) setTimeout(function () { toast("🎖️ Promoted to <b>" + esc(after) + "</b>!"); }, 900);
      if (!gateBefore && gateOpen()) setTimeout(function () { toast("🔓 All phases unlocked. VA health care enrollment opens the door."); }, 1800);
      var p = D.phases.filter(function (x) { return x.id === m.phase; })[0];
      if (phaseDone(m.phase)) setTimeout(function () { toast(p.icon + " Badge earned: <b>" + esc(p.badge) + "</b>"); }, 2600);
      var el = document.getElementById(m.id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (t.id === "print-cert") { window.print(); return; }
    if (t.id === "reset") { if (confirmReset()) { S = blank(); save(); render(); toast("Progress reset."); } }
  });
  var resetArmed = 0;
  function confirmReset() {
    // Two-click confirmation (no browser dialogs).
    var b = document.getElementById("reset");
    if (Date.now() - resetArmed < 4000) return true;
    resetArmed = Date.now(); if (b) b.textContent = "Click again to confirm reset";
    setTimeout(function () { var x = document.getElementById("reset"); if (x) x.textContent = "Reset my progress"; }, 4000);
    return false;
  }
  // Update only the mission's footer so focus stays where the user is (keyboard and screen-reader friendly).
  function refreshCard(id) {
    var m = D.missions.filter(function (x) { return x.id === id; })[0];
    var el = document.getElementById(id); if (!el || S.done[id]) return;
    var stepsDone = S.steps[id] || [];
    var allSteps = m.steps.every(function (_, i) { return stepsDone[i]; });
    var quizOk = S.quiz[id] === true;
    var btn = el.querySelector("[data-complete]"), need = el.querySelector(".need");
    if (btn) btn.disabled = !(allSteps && quizOk);
    if (need) need.textContent = (allSteps ? "" : "Check off every step. ") + (quizOk ? "" : "Answer the knowledge check.");
  }

  render();
  if (location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target && target.tagName === "DETAILS") target.open = true; }
})();
