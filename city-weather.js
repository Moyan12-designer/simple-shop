/* city-weather.js —— 重庆全部区县天气与北京时间模块（免 Key 版） */
(function () {
  function init() {
    const container = document.getElementById("city-weather-bar");
    if (!container) return;

    // 重庆全部 38 个行政区县（按片区分组，保留两江新区、高新区方便兼容）
    const districtGroups = [
      {
        label: "中心城区",
        items: {
          "渝中区":   { lat: 29.552, lon: 106.569 },
          "大渡口区": { lat: 29.484, lon: 106.482 },
          "江北区":   { lat: 29.607, lon: 106.574 },
          "沙坪坝区": { lat: 29.541, lon: 106.457 },
          "九龙坡区": { lat: 29.502, lon: 106.511 },
          "南岸区":   { lat: 29.523, lon: 106.563 },
          "北碚区":   { lat: 29.805, lon: 106.396 },
          "渝北区":   { lat: 29.718, lon: 106.631 },
          "巴南区":   { lat: 29.402, lon: 106.540 },
          "两江新区": { lat: 29.660, lon: 106.566 },
          "高新区":   { lat: 29.596, lon: 106.310 }
        }
      },
      {
        label: "主城新区",
        items: {
          "涪陵区": { lat: 29.703, lon: 107.390 },
          "长寿区": { lat: 29.858, lon: 107.081 },
          "江津区": { lat: 29.290, lon: 106.259 },
          "合川区": { lat: 29.972, lon: 106.276 },
          "永川区": { lat: 29.356, lon: 105.927 },
          "南川区": { lat: 29.158, lon: 107.099 },
          "綦江区": { lat: 29.028, lon: 106.651 },
          "大足区": { lat: 29.707, lon: 105.722 },
          "璧山区": { lat: 29.592, lon: 106.227 },
          "铜梁区": { lat: 29.845, lon: 106.056 },
          "潼南区": { lat: 30.191, lon: 105.840 },
          "荣昌区": { lat: 29.405, lon: 105.594 }
        }
      },
      {
        label: "渝东北",
        items: {
          "万州区": { lat: 30.808, lon: 108.409 },
          "开州区": { lat: 31.161, lon: 108.393 },
          "梁平区": { lat: 30.676, lon: 107.799 },
          "城口县": { lat: 31.948, lon: 108.665 },
          "丰都县": { lat: 29.863, lon: 107.731 },
          "垫江县": { lat: 30.328, lon: 107.354 },
          "忠县":   { lat: 30.299, lon: 108.037 },
          "云阳县": { lat: 30.931, lon: 108.697 },
          "奉节县": { lat: 31.018, lon: 109.465 },
          "巫山县": { lat: 31.075, lon: 109.879 },
          "巫溪县": { lat: 31.399, lon: 109.631 }
        }
      },
      {
        label: "渝东南",
        items: {
          "黔江区": { lat: 29.533, lon: 108.771 },
          "武隆区": { lat: 29.326, lon: 107.760 },
          "石柱县": { lat: 30.000, lon: 108.114 },
          "秀山县": { lat: 28.448, lon: 109.007 },
          "酉阳县": { lat: 28.841, lon: 108.768 },
          "彭水县": { lat: 29.295, lon: 108.166 }
        }
      }
    ];

    // 扁平化映射表，方便按区县名快速查经纬度
    const districtCoords = {};
    districtGroups.forEach((group) => Object.assign(districtCoords, group.items));

    // 只在外部显示一次“重庆”，下拉选项只显示区县名
    const optionsHtml = districtGroups
      .map((group) => {
        const opts = Object.keys(group.items)
          .map((name) => `<option value="${name}">${name}</option>`)
          .join("");
        return `<optgroup label="${group.label}">${opts}</optgroup>`;
      })
      .join("");

    container.innerHTML = `
      <span id="cw-clock" style="color: var(--text); font-weight: bold;">🕒 加载中...</span>
      <span style="color: var(--muted); font-weight: 600;"> 重庆</span>
      <select id="cw-city-select" aria-label="选择重庆区县" style="padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--primary); font-weight: bold; outline: none; cursor: pointer; font-size: 0.85rem;">
        ${optionsHtml}
      </select>
      <span id="cw-weather" style="color: var(--primary); font-weight: bold;">🌤️ 加载中...</span>
    `;

    const clockEl = document.getElementById("cw-clock");
    const selectEl = document.getElementById("cw-city-select");
    const weatherEl = document.getElementById("cw-weather");

    function updateClock() {
      const timeStr = new Date().toLocaleTimeString("zh-CN", {
        timeZone: "Asia/Shanghai",
        hourCycle: "h23"
      });
      clockEl.textContent = `🕒 ${timeStr}`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    function parseWeatherCode(code) {
      if (code === 0) return { icon: "☀️", text: "晴" };
      if (code <= 2) return { icon: "⛅", text: "多云" };
      if (code === 3) return { icon: "☁️", text: "阴" };
      if (code === 45 || code === 48) return { icon: "🌫️", text: "雾" };
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { icon: "🌧️", text: "雨" };
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: "❄️", text: "雪" };
      if (code >= 95) return { icon: "⛈️", text: "雷阵雨" };
      return { icon: "🌤️", text: "多云" };
    }

    let currentController = null;

    function fetchWeather(district) {
      if (currentController) currentController.abort();
      currentController = new AbortController();

      weatherEl.textContent = "🌤️ 加载中...";
      weatherEl.style.cursor = "default";
      weatherEl.onclick = null;

      const { lat, lon } = districtCoords[district] || districtCoords["渝北区"];

      ShopAPI.fetchWeather(lat, lon, currentController.signal)
        .then((data) => {
          const cur = data?.current;
          if (!cur) throw new Error("无数据");
          const { icon, text } = parseWeatherCode(cur.weather_code);
          const temp = Math.round(cur.temperature_2m);
          weatherEl.textContent = `${icon} ${text} ${temp}°C`;
        })
        .catch((err) => {
          if (err.name === "AbortError") return;
          weatherEl.textContent = "⚠️ 点击重试";
          weatherEl.style.cursor = "pointer";
          weatherEl.onclick = () => fetchWeather(selectEl.value);
        });
    }

    const savedDistrict = localStorage.getItem("selected-weather-city");
    if (savedDistrict && districtCoords[savedDistrict]) {
      selectEl.value = savedDistrict;
    } else {
      selectEl.value = "渝北区";
    }

    fetchWeather(selectEl.value);
    selectEl.addEventListener("change", (e) => {
      const district = e.target.value;
      localStorage.setItem("selected-weather-city", district);
      fetchWeather(district);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();