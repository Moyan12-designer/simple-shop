/* app.js —— 核心交互逻辑 */

/* ========== 工具函数与全局状态 ========== */
const $ = (id) => document.getElementById(id);
const money = (n) => "¥" + Number(n).toFixed(2).replace(/\.00$/, "");
const STORAGE_KEY = "simple-shop-cart";

let cart = [];
let keyword = "";
let currentCategory = "全部";
let isDiscounted = false;
let activeModalProduct = null;
let selectedVariant = null;

// 初始化读取本地购物车
try {
  cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
} catch (e) {
  cart = [];
}
cart = cart.filter((item) => PRODUCTS.some((p) => p.id === item.id));
const saveCart = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));


/* ========== 🌟 API 请求与业务功能 ========== */

// 1. 获取每日一言 API
ShopAPI.fetchHitokoto()
  .then(data => { $("hitokoto").textContent = `✨ 每日一言：${data.hitokoto} —— ${data.from}`; })
  .catch(() => { $("hitokoto").textContent = '✨ 今日份鸡汤加载失败～'; });

// 2. 模拟改价 API (点击全场8折)
$("discountBtn").addEventListener("click", () => {
  if (isDiscounted) {
    showToast("已经打过折啦！");
    return;
  }
  ShopAPI.applyGlobalDiscount(0.8);
  isDiscounted = true;
  $("discountBtn").style.background = "#94a3b8";
  $("discountBtn").textContent = "已打折";
  renderProducts();
  renderRecommend();
  if (activeModalProduct) {
    renderVariantList();
    updateModalPriceDisplay();
  }
  showToast("🔥 全场 8 折促销已开启！");
});

// 3. 图片 API
const getImageApi = (id) => ShopAPI.getProductImage(id);


/* ========== 渲染功能 ========== */

// 渲染分类按钮
function renderFilters() {
  const categories = [...ShopAPI.getCategories(), "❤️ 我的收藏"];
  $("filters").innerHTML = categories.map(c => `<button class="filter-btn${c === currentCategory ? " active" : ""}" data-category="${c}">${c}</button>`).join("");
}

// 渲染主商品列表
function renderProducts() {
  let list = PRODUCTS.filter(p => {
    const matchCat =
      currentCategory === "全部" ||
      (currentCategory === "❤️ 我的收藏" ? ShopAPI.isFavorite(p.id) : p.category === currentCategory);
    const matchKey = !keyword || p.name.includes(keyword) || p.desc.includes(keyword);
    return matchCat && matchKey;
  });

  const sortVal = $("sortSelect").value;
  if (sortVal === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sortVal === "price-desc") list.sort((a, b) => b.price - a.price);

  $("emptyTip").hidden = list.length > 0;
  $("productGrid").innerHTML = list.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-thumb">
        <button class="fav-btn" data-id="${p.id}" title="收藏商品">${ShopAPI.isFavorite(p.id) ? "❤️" : "🤍"}</button>
        <img src="${getImageApi(p.id)}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-body">
        <span class="tag">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
          <div class="price">${money(p.price)} ${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ""}</div>
          <button class="add-btn" data-id="${p.id}">加入购物车</button>
        </div>
      </div>
    </article>
  `).join("");
}

// 渲染猜你喜欢 (随机4个)
function renderRecommend() {
  const randomList = [...PRODUCTS].sort(() => 0.5 - Math.random()).slice(0, 4);
  $("recommendGrid").innerHTML = randomList.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-thumb">
       <img src="${getImageApi(p.id)}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-body">
        <span class="tag" style="background:#fce7f3; color:#db2777;">为你推荐</span>
        <h3>${p.name}</h3>
        <div class="price" style="margin-top:auto;">${money(p.price)}</div>
      </div>
    </article>
  `).join("");
}

// 渲染购物车
function renderCart() {
  if (cart.length === 0) {
    $("cartList").innerHTML = `<p style="text-align:center; color:var(--muted); padding:40px 0;">购物车空空的～</p>`;
  } else {
    $("cartList").innerHTML = cart.map(item => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (!p) return "";
      const key = item.key || String(item.id);
      const unitPrice = item.price ?? p.price;
      return `
      <div class="cart-item">
        <div class="ci-thumb"><img src="${getImageApi(p.id)}"></div>
        <div class="ci-main">
          <div class="ci-top">
            <h4>${p.name}${item.variantName ? ` · ${item.variantName}` : ""}</h4>
            <button class="ci-remove" data-action="remove" data-key="${key}">✕</button>
          </div>
          <div class="ci-bottom">
            <span class="ci-price">${money(unitPrice)}</span>
            <div class="qty">
              <button data-action="dec" data-key="${key}">−</button>
              <span>${item.qty}</span>
              <button data-action="inc" data-key="${key}">+</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join("");
  }
  const total = cart.reduce((s, i) => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return s + (i.price ?? p?.price ?? 0) * i.qty;
  }, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("cartTotal").textContent = money(total);
  $("cartCount").textContent = count;
}


/* ========== 商品详情弹窗与分类切换 ========== */

const getProductVariants = (p) => ShopAPI.getProductVariants(p);

function updateModalPriceDisplay() {
  if (!activeModalProduct || !selectedVariant) return;
  const price = selectedVariant.price;
  const oldPrice = selectedVariant.oldPrice;

  $("modalPrice").innerHTML = `${money(price)} ${oldPrice ? `<s style="font-size:1rem; color:#94a3b8;">${money(oldPrice)}</s>` : ""}`;
  $("modalSelectedVariant").textContent = `当前分类：${selectedVariant.name}（点击价格可切换）`;
}

function renderVariantList() {
  if (!activeModalProduct) return;
  const variants = getProductVariants(activeModalProduct);
  $("variantList").innerHTML = variants.map((v, idx) => {
    const isActive = selectedVariant && selectedVariant.name === v.name;
    return `<button type="button" class="variant-chip${isActive ? " active" : ""}" data-idx="${idx}">${v.name} · ${money(v.price)}</button>`;
  }).join("");
}

function openModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  activeModalProduct = p;
  const variants = getProductVariants(p);
  selectedVariant = variants[0];

  $("modalImg").src = getImageApi(id);
  $("modalTitle").textContent = p.name;
  $("modalDesc").textContent = p.detail || p.desc;
  $("variantPopover").hidden = true;

  updateModalPriceDisplay();
  renderVariantList();

  $("modalAddBtn").onclick = () => {
    addToCartWithVariant(p, selectedVariant.name, selectedVariant.price);
    closeModal();
  };

  $("modalOverlay").classList.add("show");
}

function closeModal() {
  $("modalOverlay").classList.remove("show");
  $("variantPopover").hidden = true;
}


/* ========== 购物车操作 ========== */

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const defaultVariant = getProductVariants(p)[0];
  addToCartWithVariant(p, defaultVariant.name, defaultVariant.price);
}

function addToCartWithVariant(product, variantName, unitPrice) {
  const itemKey = `${product.id}__${variantName}`;
  const existing = cart.find(x => (x.key || `${x.id}__默认`) === itemKey);
  if (existing) {
    existing.qty++;
    existing.price = unitPrice;
  } else {
    cart.push({
      key: itemKey,
      id: product.id,
      name: product.name,
      variantName,
      price: unitPrice,
      qty: 1
    });
  }
  saveCart();
  renderCart();
  showToast(`已加入：${product.name}（${variantName}）`);

  $("cartCount").classList.remove("bump");
  void $("cartCount").offsetWidth;
  $("cartCount").classList.add("bump");
}


/* ========== 事件监听与绑定 ========== */

// 搜索框
$("searchInput").addEventListener("input", (e) => { keyword = e.target.value.trim(); renderProducts(); });

// 排序下拉框
$("sortSelect").addEventListener("change", renderProducts);

// 分类按钮点击
$("filters").addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") { 
    currentCategory = e.target.dataset.category; 
    renderFilters(); 
    renderProducts(); 
  }
});

// 主商品区点击 (区分是点爱心、点加购还是点卡片)
$("productGrid").addEventListener("click", (e) => {
  const favBtn = e.target.closest(".fav-btn");
  if (favBtn) {
    const added = ShopAPI.toggleFavorite(Number(favBtn.dataset.id));
    renderProducts();
    showToast(added ? "❤️ 已加入收藏" : "🤍 已取消收藏");
    return;
  }
  const addBtn = e.target.closest(".add-btn");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.id));
    return;
  }
 const card = e.target.closest(".card");
  if (card) window.location.href = `product.html?id=${card.dataset.id}`;
});

// 推荐区点击
$("recommendGrid").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) window.location.href = `product.html?id=${card.dataset.id}`;
});
// 点击详情里的价格，弹出/收起分类
$("modalPrice").addEventListener("click", () => {
  $("variantPopover").hidden = !$("variantPopover").hidden;
  renderVariantList();
});

// 点击分类选项，实时更新价格
$("variantList").addEventListener("click", (e) => {
  const chip = e.target.closest(".variant-chip");
  if (!chip || !activeModalProduct) return;
  const variants = getProductVariants(activeModalProduct);
  const chosen = variants[Number(chip.dataset.idx)];
  if (!chosen) return;
  selectedVariant = chosen;
  renderVariantList();
  updateModalPriceDisplay();
});

// 弹窗关闭
$("modalClose").addEventListener("click", closeModal);
$("modalOverlay").addEventListener("click", (e) => {
  if (e.target === $("modalOverlay")) closeModal();
});

// 购物车内部操作 (加减、移除)
$("cartList").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const key = btn.dataset.key;
  const target = cart.find(x => (x.key || String(x.id)) === key);
  if (!target) return;

  if (btn.dataset.action === "inc") {
    target.qty++;
  } else if (btn.dataset.action === "dec") {
    target.qty--;
    if (target.qty <= 0) cart = cart.filter(x => (x.key || String(x.id)) !== key);
  } else if (btn.dataset.action === "remove") {
    cart = cart.filter(x => (x.key || String(x.id)) !== key);
  }
  saveCart();
  renderCart();
});

// 购物车抽屉开关
$("cartBtn").addEventListener("click", () => { $("cartPanel").classList.add("open"); $("overlay").classList.add("show"); });
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
function closeCart() { $("cartPanel").classList.remove("open"); $("overlay").classList.remove("show"); }

// 结算按钮：保存订单、弹开新网页并清空购物车
$("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return showToast("购物车是空的！");

  const enrichedItems = cart.map((item) => {
    const p = PRODUCTS.find((x) => x.id === item.id);
    return {
      id: item.id,
      name: item.name || p?.name || "商品",
      variantName: item.variantName || "",
      price: item.price ?? p?.price ?? 0,
      qty: item.qty || 1
    };
  });

  const orderData = {
    total: $("cartTotal").textContent,
    items: enrichedItems,
    time: new Date().toLocaleString("zh-CN")
  };

  localStorage.setItem("simple-shop-last-order", JSON.stringify(orderData));
  showToast("正在打开结算页面...");

  setTimeout(closeCart, 200);

   window.open("checkout.html", "_blank");
});

// 暗黑模式初始化与切换（刷新不丢失）
const THEME_KEY = "simple-shop-theme";
if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
  $("themeBtn").textContent = "☀️";
}

$("themeBtn").addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  $("themeBtn").textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
});

// 结算页支付成功后，当前商城页自动清空购物车
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    try { cart = JSON.parse(e.newValue) || []; } catch { cart = []; }
    renderCart();
  }
});

// 按 Esc 键关闭详情弹窗和购物车抽屉
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeCart();
  }
});
// 回到顶部
window.addEventListener("scroll", () => { $("backToTop").style.display = window.scrollY > 300 ? "flex" : "none"; });
$("backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Toast 提示
let toastTimer;
function showToast(msg) {
  $("toast").textContent = msg; 
  $("toast").classList.add("show");
  clearTimeout(toastTimer); 
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2000);
}


/* ========== 已支付订单弹窗 ========== */
const HISTORY_KEY = "simple-shop-order-history";
const escapeHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

function getOrderHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function renderHistoryModal() {
  const list = getOrderHistory();
  if (!list.length) {
    $("historyList").innerHTML = `<p style="text-align:center; color:var(--muted); padding:32px 0;">还没有已支付的订单记录～</p>`;
    return;
  }
  $("historyList").innerHTML = list.map((o) => {
    const goods = (o.items || [])
      .map((i) => `${escapeHtml(i.name)}${i.variantName ? `(${escapeHtml(i.variantName)})` : ""}×${i.qty}`)
      .join("、");
    return `
      <div class="history-card">
        <div class="history-top">
          <strong>${escapeHtml(o.orderId)}</strong>
          <div>
            <span class="history-pay-tag">${escapeHtml(o.paymentMethod || "在线支付")}</span>
            <button type="button" class="history-del" data-id="${escapeHtml(o.orderId)}">删除</button>
          </div>
        </div>
        <div class="history-meta">${escapeHtml(o.paidTime)} · 实付 <strong style="color:#ef4444;">${escapeHtml(o.total)}</strong></div>
        <div>商品：${goods}</div>
        <div class="history-meta" style="margin-top:4px; margin-bottom:0;">收货：${escapeHtml(o.receiver?.name)} ${escapeHtml(o.receiver?.phone)} · ${escapeHtml(o.receiver?.address)}</div>
      </div>
    `;
  }).join("");
}

function closeHistoryModal() {
  $("historyOverlay").classList.remove("show");
}

$("historyBtn").addEventListener("click", () => {
  renderHistoryModal();
  $("historyOverlay").classList.add("show");
});
$("historyClose").addEventListener("click", closeHistoryModal);
$("historyOverlay").addEventListener("click", (e) => {
  if (e.target === $("historyOverlay")) closeHistoryModal();
});
$("clearHistoryBtn").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistoryModal();
  showToast("已清空订单记录");
});
$("historyList").addEventListener("click", (e) => {
  const btn = e.target.closest(".history-del");
  if (!btn) return;
  const next = getOrderHistory().filter((o) => o.orderId !== btn.dataset.id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  renderHistoryModal();
  showToast("已删除该订单");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeHistoryModal();
});
/* ========== 初始化启动 ========== */
renderFilters();
renderProducts();
renderCart();
renderRecommend();