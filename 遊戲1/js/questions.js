/**
 * 題庫與階級內容模組
 * 集中管理《月子生活迷思大破解》之配分設定、是非題庫、衛教解析與答題階級。
 * 若未來需擴充週次或調整衛教文字，只需更新此檔案即可。
 */
(function (global) {
  "use strict";

  global.QUIZ_DATA = {
    title: "月子生活迷思大破解之清潔衛生篇",
    pointsPerQuestion: 25,
    totalScore: 100,
    reminder:
      "坐月子首重「均衡飲食、適度活動、良好清潔與保暖」，依個人身體狀況調整，才能坐得健康又舒適！",
    ranks: [
      { minScore: 0, icon: "🌱", title: "月子新手" },
      { minScore: 25, icon: "📖", title: "月子學徒" },
      { minScore: 50, icon: "⭐", title: "月子達人" },
      { minScore: 75, icon: "🏅", title: "月子高手" },
      { minScore: 100, icon: "👑", title: "月子知識王" }
    ],
    questions: [
      {
        id: 1,
        theme: "hair",
        question: "坐月子不能洗頭",
        answer: false,
        explanation:
          "產後可以洗頭，保持頭皮清潔。洗完應盡快擦乾、吹乾頭髮，避免著涼。"
      },
      {
        id: 2,
        theme: "bath",
        question: "坐月子不能洗澡",
        answer: false,
        explanation:
          "產後可以洗澡，建議依身體狀況採淋浴，保持身體清潔，並注意浴室防滑。"
      },
      {
        id: 3,
        theme: "teeth",
        question: "產後不能刷牙",
        answer: false,
        explanation:
          "產後仍然需要每天刷牙，維持口腔衛生，建議使用軟毛牙刷，避免因傳統禁忌而忽略清潔。"
      },
      {
        id: 4,
        theme: "face",
        question: "坐月子期間不能洗臉",
        answer: false,
        explanation:
          "每天可以正常洗臉，保持臉部清潔，減少油脂及污垢堆積。"
      }
    ]
  };
})(window);
