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

  /* ---------- 6. 상품 주문창 (갤러리 · 옵션 · 수량 · 장바구니 · 구매) ---------- */
  var won = function (n) { return n.toLocaleString("ko-KR"); };

  function initGallery() {
    var main = document.getElementById("productMainImg");
    var thumbs = document.querySelectorAll(".product__thumb");
    if (!main) return;
    Array.prototype.forEach.call(thumbs, function (t) {
      t.addEventListener("click", function () {
        setMainImage(t.getAttribute("data-src"));
      });
    });
  }
  function setMainImage(src) {
    var main = document.getElementById("productMainImg");
    if (!main || !src) return;
    main.closest(".ph").classList.remove("is-missing");
    main.src = src;
    Array.prototype.forEach.call(document.querySelectorAll(".product__thumb"), function (t) {
      t.classList.toggle("is-active", t.getAttribute("data-src") === src);
    });
  }

  function initOrder() {
    var select = document.getElementById("optSelect");
    var qtyInput = document.getElementById("qtyInput");
    if (!select || !qtyInput) return;
    var priceEl = document.querySelector("[data-price]");
    var originEl = document.querySelector("[data-origin]");
    var rateEl = document.querySelector("[data-rate]");
    var totalEl = document.querySelector("[data-total]");
    var cartCount = document.querySelector(".site-cart__count");
    var CART_KEY = "goguma_cart";

    function current() { return select.options[select.selectedIndex]; }
    function qty() {
      var n = parseInt(qtyInput.value, 10);
      if (isNaN(n) || n < 1) n = 1;
      if (n > 20) n = 20;
      return n;
    }
    function render() {
      qtyInput.value = qty();
      var opt = current();
      if (!opt.value) { totalEl.textContent = "0"; return; }
      var price = Number(opt.getAttribute("data-price"));
      var origin = Number(opt.getAttribute("data-origin"));
      priceEl.textContent = won(price) + "원";
      originEl.textContent = won(origin) + "원";
      rateEl.textContent = Math.round((1 - price / origin) * 100) + "%";
      totalEl.textContent = won(price * qty());
    }
    function renderCart() {
      var cart = store.get(CART_KEY) || {};
      var count = 0;
      for (var k in cart) if (cart.hasOwnProperty(k)) count += cart[k];
      cartCount.textContent = String(count);
      cartCount.hidden = count === 0;
    }

    select.addEventListener("change", function () {
      render();
      setMainImage(current().getAttribute("data-img"));
    });
    qtyInput.addEventListener("change", render);
    Array.prototype.forEach.call(document.querySelectorAll(".qty__btn"), function (b) {
      b.addEventListener("click", function () {
        qtyInput.value = qty() + Number(b.getAttribute("data-qty"));
        render();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".order__btn"), function (b) {
      b.addEventListener("click", function () {
        var opt = current();
        if (!opt.value) {
          toast("옵션을 선택해 주세요.");
          select.focus();
          return;
        }
        if (b.getAttribute("data-action") === "cart") {
          var cart = store.get(CART_KEY) || {};
          cart[opt.value] = (cart[opt.value] || 0) + qty();
          store.set(CART_KEY, cart);
          renderCart();
          toast(opt.value + " " + qty() + "개를 장바구니에 담았어요.");
        } else {
          // 실제 결제 페이지 주소를 연결하세요. 예) location.href = "https://.../order?opt=" + opt.value + "&qty=" + qty();
          toast("총 " + totalEl.textContent + "원 · 결제 페이지로 이동합니다.");
        }
      });
    });

    // 상세 안의 옵션 카드를 누르면 주문창에서 해당 옵션이 선택돼요
    Array.prototype.forEach.call(document.querySelectorAll(".option[data-option]"), function (card) {
      card.style.cursor = "pointer";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      var pick = function () {
        select.value = card.getAttribute("data-option");
        select.dispatchEvent(new Event("change"));
        document.getElementById("product").scrollIntoView({ behavior: "smooth" });
      };
      card.addEventListener("click", pick);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
      });
    });

    render();
    renderCart();
  }

  /* ---------- 7. 탑 버튼 ---------- */
  function initTopButton() {
    var btn = document.querySelector(".top-btn");
    if (!btn) return;
    var onScroll = function () { btn.classList.toggle("is-show", window.scrollY > 600); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initImageFallback();
    initGallery();
    initOrder();
    initTopButton();
    initCountdown();
    initCoupons();
    initFaq();
  });
})();
