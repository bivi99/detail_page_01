/* 해남청년농부 · 군고구마 상세페이지 인터랙션
   - 타임세일 실시간 카운트다운
   - 쿠폰 받기 (브라우저에 받은 상태 저장)
   - 옵션 담기 / 구매하기
   - FAQ 아코디언
   - 이미지가 없을 때 자리 표시 */
(function () {
  "use strict";

  /* ---------- 공통: 토스트 메시지 ---------- */
  var toastEl = document.querySelector(".toast");
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-show");
    }, 2200);
  }

  /* ---------- 저장소 (사용 불가 환경 대비) ---------- */
  var store = {
    get: function (key) {
      try { return JSON.parse(window.localStorage.getItem(key)); } catch (e) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 시 무시 */ }
    }
  };

  /* ---------- 1. 타임세일 카운트다운 ---------- */
  function initCountdown() {
    var box = document.querySelector(".timesale");
    if (!box) return;
    var deadline = new Date(box.getAttribute("data-deadline")).getTime();
    var units = {
      d: box.querySelector('[data-unit="d"]'),
      h: box.querySelector('[data-unit="h"]'),
      m: box.querySelector('[data-unit="m"]'),
      s: box.querySelector('[data-unit="s"]')
    };
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    var timer = null;

    function render() {
      var left = Math.max(0, deadline - Date.now());
      var sec = Math.floor(left / 1000);
      units.d.textContent = String(Math.floor(sec / 86400));
      units.h.textContent = pad(Math.floor((sec % 86400) / 3600));
      units.m.textContent = pad(Math.floor((sec % 3600) / 60));
      units.s.textContent = pad(sec % 60);
      if (left <= 0) {
        box.classList.add("is-ended");
        var label = box.querySelector(".timesale__label strong");
        if (label) label.textContent = "타임세일이 종료되었어요";
        clearInterval(timer);
      }
    }
    render();
    timer = setInterval(render, 1000);
  }

  /* ---------- 2. 쿠폰 받기 ---------- */
  function initCoupons() {
    var KEY = "goguma_coupons";
    var owned = store.get(KEY) || {};
    var buttons = document.querySelectorAll(".coupon");

    function markDone(btn) {
      btn.classList.add("is-done");
      btn.setAttribute("aria-pressed", "true");
      var state = btn.querySelector(".coupon__state");
      if (state) state.textContent = "받기 완료";
    }

    Array.prototype.forEach.call(buttons, function (btn) {
      var id = btn.getAttribute("data-coupon");
      var title = btn.querySelector(".coupon__title").textContent;
      btn.setAttribute("aria-label", title + " 쿠폰 받기");
      btn.setAttribute("aria-pressed", "false");
      if (owned[id]) markDone(btn);

      btn.addEventListener("click", function () {
        if (owned[id]) {
          toast("이미 받은 쿠폰이에요.");
          return;
        }
        owned[id] = Date.now();
        store.set(KEY, owned);
        markDone(btn);
        toast(title + " 쿠폰을 받았어요!");
      });
    });
  }

  /* ---------- 4. FAQ 아코디언 ---------- */
  function initFaq() {
    var questions = document.querySelectorAll(".faq-q");
    Array.prototype.forEach.call(questions, function (q) {
      q.addEventListener("click", function () {
        var open = q.getAttribute("aria-expanded") === "true";
        var panel = document.getElementById(q.getAttribute("aria-controls"));
        q.setAttribute("aria-expanded", String(!open));
        if (panel) panel.hidden = open;
      });
    });
  }

  /* ---------- 5. 이미지가 없을 때 라벨 표시 ---------- */
  function initImageFallback() {
    var imgs = document.querySelectorAll(".ph img");
    Array.prototype.forEach.call(imgs, function (img) {
      var mark = function () { img.closest(".ph").classList.add("is-missing"); };
      if (img.complete && img.naturalWidth === 0) mark();
      img.addEventListener("error", mark);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initImageFallback();
    initCountdown();
    initCoupons();
    initFaq();
  });
})();
