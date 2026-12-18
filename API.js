/* API.js —— 统一接口与数据分类模块 */
window.ShopAPI = {
  /* 1. 每日一言 API */
  fetchHitokoto() {
    return fetch("https://v1.hitokoto.cn/?c=d").then((res) => res.json());
  },

  /* 2. 天气 API（Open-Meteo） */
  fetchWeather(lat, lon, signal) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`;
    return fetch(url, { signal }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
  },

  /* 3. 商品图片 API */
  getProductImage(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    return p?.img || `https://picsum.photos/seed/${id}/400/300`;
  },

  /* 4. 模拟改价 API（全场折扣） */
  applyGlobalDiscount(rate = 0.8) {
    PRODUCTS.forEach((p) => {
      p.oldPrice = p.price;
      p.price = Math.floor(p.price * rate);
      if (Array.isArray(p.variants)) {
        p.variants.forEach((v) => {
          v.oldPrice = v.price;
          v.price = Math.floor(v.price * rate);
        });
      }
    });
    return PRODUCTS;
  },
  /* 5. 商品分类与规格接口 */
  getCategories() {
    return ["全部", ...new Set(PRODUCTS.map((p) => p.category))];
  },
getProductVariants(p) {
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      return p.variants;
    }
    return [
      { name: "常规款", price: p.price, oldPrice: p.oldPrice },
      { name: "升级款", price: Math.round(p.price * 1.15), oldPrice: p.oldPrice ? Math.round(p.oldPrice * 1.15) : undefined },
      { name: "超值装", price: Math.round(p.price * 1.3), oldPrice: p.oldPrice ? Math.round(p.oldPrice * 1.3) : undefined }
    ];
  },

  /* 6. 收藏夹（心愿单）本地存储接口 */
  getFavorites() {
    try {
      return JSON.parse(localStorage.getItem("simple-shop-favorites")) || [];
    } catch (e) {
      return [];
    }
  },

  toggleFavorite(id) {
    const list = this.getFavorites();
    const exists = list.includes(id);
    const next = exists ? list.filter((x) => x !== id) : [...list, id];
    localStorage.setItem("simple-shop-favorites", JSON.stringify(next));
    return !exists;
  },
isFavorite(id) {
    return this.getFavorites().includes(id);
  },

  /* 7. 模拟支付接口（微信 / 支付宝） */
  getPaymentMethods() {
    return [
      { id: "wechat", name: "微信支付", icon: "💬", desc: "推荐使用微信扫码/零钱支付" },
      { id: "alipay", name: "支付宝",   icon: "💙", desc: "支持余额宝、花呗快捷支付" }
    ];
  },

  payOrder({ method, receiver, total, items }) {
    const channel = this.getPaymentMethods().find((m) => m.id === method);
    if (!channel) return Promise.reject(new Error("请选择支付方式"));

    return new Promise((resolve) => {
      setTimeout(() => {
        const record = {
          orderId: "ORD-" + Date.now(),
          paidTime: new Date().toLocaleString("zh-CN"),
          paymentMethod: channel.name,
          receiver,
          total,
          items
        };

        let history = [];
        try {
          history = JSON.parse(localStorage.getItem("simple-shop-order-history")) || [];
        } catch (e) {
          history = [];
        }
        history.unshift(record);

        localStorage.setItem("simple-shop-order-history", JSON.stringify(history));
        localStorage.removeItem("simple-shop-last-order");
        localStorage.removeItem("simple-shop-cart");

        resolve(record);
      }, 600);
    });
  },

  /* 8. 商品评价本地接口 */
  getReviews(productId) {
    let all = {};
    try {
      all = JSON.parse(localStorage.getItem("simple-shop-reviews")) || {};
    } catch (e) {
      all = {};
    }
    const defaults = [
      { user: "山城买家", rating: 5, content: "发货很快，做工超出预期，性价比很高！", time: "2026-12-10" },
      { user: "匿名用户", rating: 4, content: "包装完好，用起来挺顺手，好评。", time: "2026-12-12" }
    ];
    return [...(all[productId] || []), ...defaults];
  },

  addReview(productId, { user, rating, content }) {
    let all = {};
    try {
      all = JSON.parse(localStorage.getItem("simple-shop-reviews")) || {};
    } catch (e) {
      all = {};
    }
    const item = {
      user: user || "匿名买家",
      rating: Number(rating) || 5,
      content,
      time: new Date().toLocaleDateString("zh-CN")
    };
    all[productId] = [item, ...(all[productId] || [])];
    localStorage.setItem("simple-shop-reviews", JSON.stringify(all));
    return item;
  }
};
