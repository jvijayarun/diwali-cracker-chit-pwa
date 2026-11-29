(function () {
  const cfg = window.SHOP_CONFIG;
  const items = window.CATALOG_ITEMS || [];
  const combos = window.COMBO_PACKS || {};
  const ITEM_MAP = new Map(items.map((item) => [item.id, item]));

  const STORAGE_KEYS = {
    CART: "dc_chit_cart_v1",
    LOCAL_PAYMENTS: "dc_chit_local_payments_v1"
  };

  let state = {
    activeTab: "schemes",
    search: "",
    category: "All",
    cart: loadJson(STORAGE_KEYS.CART, {}),
    payAmount: 300,
    payPlanLabel: "Silver (₹300/mo)",
    isCustomAmount: false,
    members: [],
    deferredInstallPrompt: null
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2600);
  }

  function buildWhatsAppUrl(text) {
    const cleanPhone = String(cfg.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCategorySvg(category) {
    switch (category) {
      case "Flower Pots":
        return `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
          <path d="M18 14 L10 32 Q18 35 26 32 Z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.2"/>
          <path d="M18 13 V4 M18 13 C14 8, 10 6, 7 8 M18 13 C22 8, 26 6, 29 8" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" fill="none"/>
          <circle cx="18" cy="4" r="1.8" fill="#fff"/>
          <circle cx="7" cy="8" r="1.6" fill="#fb7185"/>
          <circle cx="29" cy="8" r="1.6" fill="#22d3ee"/>
        </svg>`;
      case "Ground Chakkar":
        return `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
          <circle cx="18" cy="18" r="11" fill="#1e1b4b" stroke="#22d3ee" stroke-width="2.4"/>
          <path d="M18 18 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a9 9 0 1 1 -9 -9" fill="none" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="18" cy="18" r="2.2" fill="#fb7185"/>
        </svg>`;
      case "Sparklers":
      case "Twinkling Star":
        return `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
          <line x1="8" y1="28" x2="21" y2="15" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
          <g stroke="#fde047" stroke-width="1.8" stroke-linecap="round">
            <line x1="23" y1="13" x2="23" y2="4"/><line x1="23" y1="13" x2="32" y2="13"/>
            <line x1="23" y1="13" x2="30" y2="6"/><line x1="23" y1="13" x2="16" y2="6"/>
            <line x1="23" y1="13" x2="30" y2="20"/>
          </g>
          <circle cx="23" cy="13" r="2.5" fill="#fff"/>
        </svg>`;
      case "Fly Rockets":
      case "Single Pipe Shots":
      case "Repeating Shots":
        return `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
          <path d="M18 4 L24 14 H12 Z" fill="#fb7185"/>
          <rect x="14" y="14" width="8" height="12" rx="1.5" fill="#fbbf24"/>
          <line x1="18" y1="26" x2="18" y2="33" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
          <circle cx="18" cy="4" r="1.8" fill="#fff"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
          <circle cx="18" cy="18" r="4" fill="#fde047"/>
          <g stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round">
            <line x1="18" y1="11" x2="18" y2="5"/><line x1="18" y1="25" x2="18" y2="31"/>
            <line x1="11" y1="18" x2="5" y2="18"/><line x1="25" y1="18" x2="31" y2="18"/>
            <line x1="13" y1="13" x2="9" y2="9"/><line x1="23" y1="23" x2="27" y2="27"/>
            <line x1="23" y1="13" x2="27" y2="9"/><line x1="13" y1="23" x2="9" y2="27"/>
          </g>
        </svg>`;
    }
  }

  function initStaticContent() {
    document.getElementById("shop-name").textContent = cfg.shopName;
    document.getElementById("shop-subtitle").textContent = cfg.shopSubtitle;
    document.getElementById("display-upi-id").textContent = cfg.upiId;

    const rulesList = document.getElementById("rules-list");
    rulesList.innerHTML = cfg.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("");

    const joinText = `Hi! I want to join the ${cfg.shopName} 10-Month Diwali Chit (₹300 or ₹500/month). Please share details.`;
    document.getElementById("join-whatsapp-link").href = buildWhatsAppUrl(joinText);

    const monthSelect = document.getElementById("pay-month");
    monthSelect.innerHTML = cfg.monthLabels
      .map((label, idx) => `<option value="${idx + 1}">${escapeHtml(label)}</option>`)
      .join("");

    const qrImg = document.getElementById("merchant-qr-img");
    qrImg.addEventListener("load", () => {
      qrImg.classList.remove("hidden");
      document.getElementById("qr-fallback").classList.add("hidden");
    });
    qrImg.addEventListener("error", () => {
      qrImg.classList.add("hidden");
      document.getElementById("qr-fallback").classList.remove("hidden");
    });
  }

  // Navigation
  function switchTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabId}`);
    });
    document.querySelectorAll(".nav-btn, .bnav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initNavigation() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.goto));
    });

    document.querySelectorAll("[data-pay-scheme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const schemeKey = btn.dataset.payScheme;
        const scheme = cfg.schemes[schemeKey];
        if (scheme) {
          selectPayAmount(scheme.monthlyAmount, `${scheme.name} (₹${scheme.monthlyAmount}/mo)`, false);
          switchTab("pay");
        }
      });
    });

    document.querySelectorAll("[data-view-combo]").forEach((btn) => {
      btn.addEventListener("click", () => openComboModal(btn.dataset.viewCombo));
    });

    document.getElementById("share-referral-home").addEventListener("click", () => {
      const msg =
        `🪔 Join ${cfg.shopName} 10-Month Diwali Chit!\n` +
        `• ₹300/mo → ₹3,300 Crackers\n` +
        `• ₹500/mo → ₹5,500 Crackers\n` +
        `Refer friends & get ₹50–₹100 FREE crackers!\n` +
        `Check schemes & pay via GPay: ${window.location.href}`;
      window.open(buildWhatsAppUrl(msg), "_blank", "noopener");
    });
  }

  // Catalog & Estimator
  function initCatalog() {
    const categories = ["All", ...new Set(items.map((i) => i.category))];
    const pillsWrap = document.getElementById("category-pills");
    pillsWrap.innerHTML = categories
      .map(
        (cat) =>
          `<button class="cat-pill ${cat === state.category ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");

    pillsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-pill");
      if (!btn) return;
      state.category = btn.dataset.cat;
      pillsWrap.querySelectorAll(".cat-pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderCatalog();
    });

    document.getElementById("catalog-search").addEventListener("input", (e) => {
      state.search = e.target.value.trim().toLowerCase();
      renderCatalog();
    });

    document.getElementById("catalog-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qty-delta]");
      if (!btn) return;
      const id = Number(btn.dataset.itemId);
      const delta = Number(btn.dataset.qtyDelta);
      updateCartQty(id, delta);
    });

    document.getElementById("open-cart-btn").addEventListener("click", openCartModal);

    renderCatalog();
    updateCartBar();
  }

  function renderCatalog() {
    const filtered = items.filter((item) => {
      const matchesCat = state.category === "All" || item.category === state.category;
      const matchesSearch =
        !state.search ||
        item.name.toLowerCase().includes(state.search) ||
        item.category.toLowerCase().includes(state.search) ||
        String(item.id) === state.search;
      return matchesCat && matchesSearch;
    });

    document.getElementById("catalog-count").textContent = `${filtered.length} Items`;
    const listEl = document.getElementById("catalog-list");

    if (!filtered.length) {
      listEl.innerHTML = `<div class="info-card">No crackers matched "${escapeHtml(state.search)}". Try another keyword.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const qty = state.cart[item.id] || 0;
        return `
          <div class="item-card">
            <div class="item-left">
              <div class="item-icon-box">${getCategorySvg(item.category)}</div>
              <div>
                <div class="item-meta">#${item.id} • ${escapeHtml(item.category)} • ${escapeHtml(item.unit)}</div>
                <div class="item-name">${escapeHtml(item.name)}</div>
                <div class="item-price">₹${item.price}${item.note ? ` <small style="font-weight:500;color:#b3add6">(${escapeHtml(item.note)})</small>` : ""}</div>
              </div>
            </div>
            <div class="qty-controls">
              <button class="qty-btn" type="button" data-item-id="${item.id}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
              <span class="qty-val">${qty}</span>
              <button class="qty-btn" type="button" data-item-id="${item.id}" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function updateCartQty(itemId, delta) {
    const next = (state.cart[itemId] || 0) + delta;
    if (next <= 0) {
      delete state.cart[itemId];
    } else {
      state.cart[itemId] = next;
    }
    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCatalog();
    updateCartBar();
  }

  function getCartSummary() {
    let count = 0;
    let total = 0;
    const rows = [];
    Object.entries(state.cart).forEach(([idStr, qty]) => {
      const item = ITEM_MAP.get(Number(idStr));
      if (!item || qty <= 0) return;
      count += qty;
      const lineTotal = item.price * qty;
      total += lineTotal;
      rows.push({ item, qty, lineTotal });
    });
    return { count, total, rows };
  }

  function updateCartBar() {
    const { count, total } = getCartSummary();
    const bar = document.getElementById("cart-bar");
    bar.classList.toggle("hidden", count === 0);
    document.getElementById("cart-count-label").textContent = `${count} box${count === 1 ? "" : "es"} selected`;
    document.getElementById("cart-total-label").textContent = `₹${total.toLocaleString("en-IN")}`;
  }

  // Modal helpers
  function openModal({ title, subtitle, bodyHtml, footerHtml }) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-subtitle").textContent = subtitle || "";
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-footer").innerHTML = footerHtml || "";
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }

  function openComboModal(schemeKey) {
    const combo = combos[schemeKey];
    if (!combo) return;

    let computedTotal = 0;
    const rowsHtml = combo.items
      .map((entry) => {
        const item = ITEM_MAP.get(entry.id);
        if (!item) return "";
        const lineTotal = item.price * entry.qty;
        computedTotal += lineTotal;
        return `
          <div class="combo-row">
            <span>${entry.qty} × ${escapeHtml(item.name)} <small style="color:#b3add6">(₹${item.price})</small></span>
            <strong>₹${lineTotal}</strong>
          </div>
        `;
      })
      .join("");

    openModal({
      title: combo.title,
      subtitle: `${combo.subtitle} • Total Value: ₹${computedTotal.toLocaleString("en-IN")}`,
      bodyHtml: rowsHtml,
      footerHtml: `
        <button id="load-combo-btn" class="btn btn-cyan full" type="button">Load into My Box Estimator</button>
        <button id="combo-pay-btn" class="btn btn-gold full" type="button">Pay Monthly Installment</button>
      `
    });

    document.getElementById("load-combo-btn").addEventListener("click", () => {
      const nextCart = {};
      combo.items.forEach((entry) => {
        nextCart[entry.id] = entry.qty;
      });
      state.cart = nextCart;
      saveJson(STORAGE_KEYS.CART, state.cart);
      renderCatalog();
      updateCartBar();
      closeModal();
      switchTab("catalog");
      showToast(`${combo.title} loaded into Price List!`);
    });

    document.getElementById("combo-pay-btn").addEventListener("click", () => {
      const scheme = cfg.schemes[schemeKey];
      closeModal();
      selectPayAmount(scheme.monthlyAmount, `${scheme.name} (₹${scheme.monthlyAmount}/mo)`, false);
      switchTab("pay");
    });
  }

  function openCartModal() {
    const { count, total, rows } = getCartSummary();
    if (!count) return;

    const silverDiff = cfg.schemes.silver.totalValue - total;
    const goldDiff = cfg.schemes.gold.totalValue - total;

    const allowanceHtml = `
      <div class="info-card" style="margin-bottom:10px;background:#231f4a">
        <strong>Chit Allowance Check:</strong><br/>
        <small style="color:#d6d1f0">
          • Silver Plan (₹3,300): ${silverDiff >= 0 ? `₹${silverDiff} remaining` : `₹${Math.abs(silverDiff)} extra`}<br/>
          • Gold Plan (₹5,500): ${goldDiff >= 0 ? `₹${goldDiff} remaining` : `₹${Math.abs(goldDiff)} extra`}
        </small>
      </div>
    `;

    const listHtml = rows
      .map(
        ({ item, qty, lineTotal }) => `
          <div class="combo-row">
            <span>${qty} × ${escapeHtml(item.name)}</span>
            <strong>₹${lineTotal}</strong>
          </div>
        `
      )
      .join("");

    const waLines = rows.map(({ item, qty, lineTotal }) => `- ${qty} x ${item.name} = ₹${lineTotal}`).join("\n");
    const waText = `Hi ${cfg.shopName}! Here is my cracker box list (${count} boxes):\n${waLines}\nTotal List Value: ₹${total}`;

    openModal({
      title: `Your Box (${count} boxes)`,
      subtitle: `Estimated List Value: ₹${total.toLocaleString("en-IN")}`,
      bodyHtml: allowanceHtml + listHtml,
      footerHtml: `
        <a class="btn btn-whatsapp full" href="${buildWhatsAppUrl(waText)}" target="_blank" rel="noopener">
          Send Box List on WhatsApp
        </a>
        <button id="clear-cart-btn" class="btn btn-secondary full" type="button">Clear Box</button>
      `
    });

    document.getElementById("clear-cart-btn").addEventListener("click", () => {
      state.cart = {};
      saveJson(STORAGE_KEYS.CART, state.cart);
      renderCatalog();
      updateCartBar();
      closeModal();
      showToast("Box cleared");
    });
  }

  // Passbook
  async function initPassbook() {
    try {
      const res = await fetch("data/members.json");
      if (res.ok) {
        const data = await res.json();
        state.members = data.members || [];
      }
    } catch {
      state.members = [];
    }

    document.getElementById("lookup-passbook-btn").addEventListener("click", renderPassbook);
    document.querySelectorAll("[data-demo-phone]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("passbook-phone").value = btn.dataset.demoPhone;
        renderPassbook();
      });
    });

    renderPassbook();
  }

  function renderPassbook() {
    const phone = document.getElementById("passbook-phone").value.replace(/\D/g, "");
    const container = document.getElementById("passbook-result");
    const localPayments = loadJson(STORAGE_KEYS.LOCAL_PAYMENTS, {});

    let member = state.members.find((m) => m.phone === phone);
    const localUserPayments = localPayments[phone] || [];

    if (!member && !localUserPayments.length) {
      container.innerHTML = `
        <div class="info-card">
          <h3>No Passbook Found for ${escapeHtml(phone || "this number")}</h3>
          <p style="font-size:0.9rem;color:#b3add6">
            New member? Make your first installment on the <strong>Pay GPay</strong> tab and save your receipt to start tracking on this phone.
          </p>
          <button class="btn btn-gold" type="button" onclick="document.querySelector('[data-tab=pay]').click()">
            Go to Pay GPay
          </button>
        </div>
      `;
      return;
    }

    if (!member) {
      member = {
        phone,
        name: localUserPayments[0]?.name || "Member",
        scheme: localUserPayments[0]?.amount >= 500 ? "gold" : "silver",
        referralCode: `DIWALI-${phone.slice(-4)}`,
        referrals: [],
        payments: Array.from({ length: 10 }, (_, idx) => ({
          month: idx + 1,
          status: "upcoming",
          date: "",
          ref: ""
        }))
      };
    }

    const mergedPayments = member.payments.map((p) => {
      const localMatch = localUserPayments.find((lp) => lp.month === p.month);
      if (localMatch && p.status !== "paid") {
        return { month: p.month, status: "paid", date: localMatch.date, ref: localMatch.ref || "Self-saved" };
      }
      return p;
    });

    const scheme = cfg.schemes[member.scheme] || cfg.schemes.silver;
    const paidCount = mergedPayments.filter((p) => p.status === "paid").length;
    const paidAmount = paidCount * scheme.monthlyAmount;
    const pct = Math.round((paidCount / 10) * 100);

    const referralBonusValue = (member.referrals || []).reduce((sum, ref) => {
      const refScheme = cfg.schemes[ref.scheme] || cfg.schemes.silver;
      return sum + refScheme.referralCrackerBonus;
    }, 0);

    const tilesHtml = mergedPayments
      .map((p) => {
        const label = cfg.monthLabels[p.month - 1] || `Month ${p.month}`;
        const statusText = p.status === "paid" ? "✅ Paid" : p.status === "due" ? "⏳ Due" : "Upcoming";
        return `
          <div class="month-tile ${p.status}">
            <div>${escapeHtml(label)}</div>
            <div class="month-status">${statusText}</div>
            ${p.date ? `<small style="color:#b3add6">${escapeHtml(p.date)}</small>` : ""}
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="info-card">
        <div class="section-head" style="margin-top:0">
          <div>
            <h3 style="margin:0">${escapeHtml(member.name)}</h3>
            <small style="color:#b3add6">${escapeHtml(scheme.name)} • Code: <strong style="color:#fde047">${escapeHtml(member.referralCode)}</strong></small>
          </div>
          <span class="pill-muted">${paidCount}/10 Paid</span>
        </div>

        <div style="font-size:0.9rem">
          Paid so far: <strong>₹${paidAmount.toLocaleString("en-IN")}</strong> / ₹${scheme.totalPaid.toLocaleString("en-IN")}
          (Diwali Value: <strong style="color:#fde047">₹${scheme.totalValue.toLocaleString("en-IN")}</strong>)
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

        <div class="months-grid">${tilesHtml}</div>
      </div>

      <div class="referral-card">
        <div class="referral-icon" aria-hidden="true">🤝</div>
        <div class="referral-body">
          <h3>Your Referrals: ${(member.referrals || []).length}</h3>
          <p>
            Earned Referral Bonus: <strong>₹${referralBonusValue} worth of FREE crackers</strong>!
            Share your code <strong>${escapeHtml(member.referralCode)}</strong> with friends.
          </p>
        </div>
      </div>
    `;
  }

  // Pay GPay
  function selectPayAmount(amount, label, isCustom) {
    state.isCustomAmount = Boolean(isCustom);
    state.payAmount = Number(amount) || 300;
    state.payPlanLabel = label;

    document.querySelectorAll(".plan-opt").forEach((btn) => {
      const btnVal = btn.dataset.amount;
      const active = isCustom ? btnVal === "custom" : Number(btnVal) === state.payAmount;
      btn.classList.toggle("active", active);
    });

    document.getElementById("custom-amount-wrap").classList.toggle("hidden", !isCustom);
    updatePaymentLinks();
  }

  function updatePaymentLinks() {
    const amount = state.isCustomAmount
      ? Math.max(10, Number(document.getElementById("pay-custom-amount").value) || 0)
      : state.payAmount;

    const name = document.getElementById("pay-name").value.trim() || "Member";
    const phone = document.getElementById("pay-phone").value.replace(/\D/g, "") || "NA";
    const monthNum = document.getElementById("pay-month").value;
    const monthLabel = cfg.monthLabels[Number(monthNum) - 1] || `Month ${monthNum}`;
    const refBy = document.getElementById("pay-ref-by").value.trim();
    const utr = document.getElementById("pay-utr").value.trim();

    document.getElementById("pay-btn-amount").textContent = `₹${amount}`;
    document.getElementById("hint-amount").textContent = amount;

    const note = `${cfg.shopName} ${monthLabel} (${phone})`;
    const upiUrl =
      `upi://pay?pa=${encodeURIComponent(cfg.upiId)}` +
      `&pn=${encodeURIComponent(cfg.upiMerchantName)}` +
      `&am=${encodeURIComponent(amount)}` +
      `&cu=INR&tn=${encodeURIComponent(note)}`;

    document.getElementById("gpay-deep-link").href = upiUrl;

    const waMsg =
      `🪔 *Diwali Chit Payment Confirmation*\n` +
      `Name: ${name}\n` +
      `Mobile: ${phone}\n` +
      `Plan: ${state.payPlanLabel}\n` +
      `Month: ${monthLabel}\n` +
      `Amount Paid: ₹${amount}\n` +
      (utr ? `UPI Ref/UTR: ${utr}\n` : "") +
      (refBy ? `Referred By: ${refBy}\n` : "") +
      `Please update my passbook.`;

    document.getElementById("whatsapp-confirm-btn").href = buildWhatsAppUrl(waMsg);
  }

  function initPayTab() {
    document.querySelectorAll(".plan-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.amount === "custom") {
          const val = Number(document.getElementById("pay-custom-amount").value) || 300;
          selectPayAmount(val, btn.dataset.plan, true);
        } else {
          selectPayAmount(Number(btn.dataset.amount), btn.dataset.plan, false);
        }
      });
    });

    ["pay-custom-amount", "pay-name", "pay-phone", "pay-month", "pay-ref-by", "pay-utr"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updatePaymentLinks);
      document.getElementById(id).addEventListener("change", updatePaymentLinks);
    });

    document.getElementById("copy-upi-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cfg.upiId);
        showToast(`Copied UPI ID: ${cfg.upiId}`);
      } catch {
        showToast(`UPI ID: ${cfg.upiId}`);
      }
    });

    document.getElementById("save-local-receipt-btn").addEventListener("click", () => {
      const phone = document.getElementById("pay-phone").value.replace(/\D/g, "");
      if (phone.length < 10) {
        showToast("Please enter a 10-digit mobile number first");
        return;
      }
      const name = document.getElementById("pay-name").value.trim() || "Member";
      const month = Number(document.getElementById("pay-month").value);
      const utr = document.getElementById("pay-utr").value.trim() || "Saved on phone";
      const amount = state.isCustomAmount
        ? Number(document.getElementById("pay-custom-amount").value) || 300
        : state.payAmount;

      const allLocal = loadJson(STORAGE_KEYS.LOCAL_PAYMENTS, {});
      const list = allLocal[phone] || [];
      const existingIdx = list.findIndex((p) => p.month === month);
      const entry = {
        name,
        month,
        amount,
        ref: utr,
        date: new Date().toISOString().slice(0, 10)
      };
      if (existingIdx >= 0) list[existingIdx] = entry;
      else list.push(entry);
      allLocal[phone] = list;
      saveJson(STORAGE_KEYS.LOCAL_PAYMENTS, allLocal);

      document.getElementById("passbook-phone").value = phone;
      renderPassbook();
      showToast(`Saved Month ${month} receipt to Passbook!`);
    });

    updatePaymentLinks();
  }

  // PWA Install & Service Worker
  function initPwa() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {
        // SW registration failed silently in unsupported contexts
      });
    }

    const installBtn = document.getElementById("install-btn");
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      installBtn.classList.remove("hidden");
    });

    installBtn.addEventListener("click", async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      installBtn.classList.add("hidden");
    });
  }

  // Modal close handlers
  document.getElementById("close-modal-btn").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") closeModal();
  });

  // Boot
  initStaticContent();
  initNavigation();
  initCatalog();
  initPassbook();
  initPayTab();
  initPwa();
})();
