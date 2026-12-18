/* data.js —— 商品数据 */
const PRODUCTS = [
  { 
    id: 1, 
    name: "无线降噪耳机", 
    price: 499, 
    oldPrice: 699,  
    category: "数码", 
    emoji: "🎧", 
    color: "#e0f2fe",
    img: "https://images.pexels.com/photos/10292806/pexels-photo-10292806.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "主动降噪，40 小时超长续航",
    detail: "采用最新蓝牙5.2芯片，深度降噪可达-45dB，佩戴轻盈无感，带给你沉浸式的音乐体验。",
    variants: [
      { name: "标准版（曜石黑）", price: 499, oldPrice: 699 },
      { name: "续航增强版", price: 569, oldPrice: 759 },
      { name: "旗舰套装版", price: 649, oldPrice: 829 }
    ]
  },
  { 
    id: 2, 
    name: "机械键盘",     
    price: 359, 
    oldPrice: 429,  
    category: "数码", 
    emoji: "⌨️", 
    color: "#ede9fe",
    img: "https://images.pexels.com/photos/28842075/pexels-photo-28842075.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "青轴手感，RGB 背光",
    detail: "全键无冲，打字清脆。支持自定义宏按键，游戏办公两不误，附赠拔键器。"
  },
  { 
    id: 3, 
    name: "智能手表",     
    price: 899, 
    oldPrice: 1099, 
    category: "数码", 
    emoji: "⌚", 
    color: "#dcfce7",
    img: "https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "心率监测，血氧检测",
    detail: "1.4英寸高清大屏，支持100+运动模式，24小时心率监测，IP68级防水。"
  },
  { 
    id: 4, 
    name: "运动跑鞋",     
    price: 269, 
    oldPrice: 359,  
    category: "服饰", 
    emoji: "👟", 
    color: "#fee2e2",
    img: "https://images.pexels.com/photos/6746705/pexels-photo-6746705.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "轻量缓震，透气网面",
    detail: "单只仅重180g，飞织鞋面极致透气，高弹中底带来踩屎感般的柔软体验。"
  },
  { 
    id: 5, 
    name: "双肩背包",     
    price: 189, 
    oldPrice: 259,  
    category: "服饰", 
    emoji: "🎒", 
    color: "#fef3c7",
    img: "https://images.pexels.com/photos/3731256/pexels-photo-3731256.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "大容量，防泼水面料",
    detail: "可容纳15.6寸笔记本，多隔层设计，人体工学背负系统，久背不累。"
  },
  { 
    id: 6, 
    name: "偏光太阳镜",   
    price: 129, 
    oldPrice: 199,  
    category: "服饰", 
    emoji: "🕶️", 
    color: "#f1f5f9",
    img: "https://images.pexels.com/photos/2371968/pexels-photo-2371968.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "偏光镜片，UV400 防护",
    detail: "有效阻隔紫外线和眩光，视野清晰，适合驾驶和户外钓鱼。"
  },
  { 
    id: 7, 
    name: "手冲咖啡壶",   
    price: 158,                   
    category: "家居", 
    emoji: "☕", 
    color: "#ffedd5",
    img: "https://images.pexels.com/photos/7623609/pexels-photo-7623609.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "304 不锈钢，细口控流",
    detail: "食品级不锈钢材质，极细鹅颈壶嘴，让水流更加稳定，轻松冲泡大师级咖啡。"
  },
  { 
    id: 8, 
    name: "香薰蜡烛",     
    price: 89,  
    oldPrice: 129,  
    category: "家居", 
    emoji: "🕯️", 
    color: "#fce7f3",
    img: "https://images.pexels.com/photos/7260249/pexels-photo-7260249.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "天然大豆蜡，雪松香型",
    detail: "纯天然植物蜡，无黑烟更环保。燃烧时间长达40小时，助眠解压。"
  },
  { 
    id: 9, 
    name: "多肉植物盆栽", 
    price: 39,                   
    category: "家居", 
    emoji: "🪴", 
    color: "#d9f99d",
    img: "https://images.pexels.com/photos/8410251/pexels-photo-8410251.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "含陶瓷花盆，新手好养",
    detail: "精选健康多肉，搭配透气陶瓷盆和营养土，放在办公桌上缓解疲劳。"
  },
  { 
    id: 10, 
    name: "精装笔记本",   
    price: 45,                   
    category: "文具", 
    emoji: "📓", 
    color: "#e0e7ff",
    img: "https://images.pexels.com/photos/19385676/pexels-photo-19385676.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "100g 道林纸，180° 平摊",
    detail: "纸张顺滑不洇墨，线装式装订可以完全平摊，适合画画和做手帐。"
  },
  { 
    id: 11, 
    name: "钢笔礼盒",     
    price: 199, 
    oldPrice: 259,  
    category: "文具", 
    emoji: "🖋️", 
    color: "#cffafe",
    img: "https://images.pexels.com/photos/15876120/pexels-photo-15876120.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "铱金笔尖，附赠墨囊",
    detail: "经典明尖设计，书写顺滑流畅。高档礼盒包装，内含两瓶非碳素墨水。"
  },
  { 
    id: 12, 
    name: "保温杯",       
    price: 119, 
    oldPrice: 159,  
    category: "家居", 
    emoji: "🍶", 
    color: "#f3e8ff",
    img: "https://images.pexels.com/photos/30469934/pexels-photo-30469934.jpeg?auto=compress&cs=tinysrgb&w=600",
    desc: "316 内胆，24 小时保温",
    detail: "医用级316不锈钢内胆，安全无异味。一键弹盖，带安全锁扣，车载便携。"
  }
];