const $ = id => document.getElementById(id);

const getData = key => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const saveData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

let market = getData("dfh_market");
let matches = getData("dfh_matches");
let timerInterval = null;

function renderMarket() {
  $("marketCount").textContent = market.length;

  $("marketList").innerHTML = market.map((item, index) => `
    <div class="record">
      <strong>${escapeHTML(item.name)}</strong>
      <div>${Number(item.price).toLocaleString("zh-TW")} 點券</div>
      <small>${escapeHTML(item.date)}</small>
      <button class="secondary" onclick="deleteMarket(${index})">刪除</button>
    </div>
  `).join("") || '<p class="muted">尚無價格紀錄</p>';
}

function renderMatches() {
  $("matchCount").textContent = matches.length;

  const total = matches.reduce((sum, item) => sum + Number(item.profit), 0);
  $("totalProfit").textContent = total.toLocaleString("zh-TW");

  $("matchList").innerHTML = matches.map((item, index) => `
    <div class="record">
      <strong>${escapeHTML(item.result)}</strong>
      <div>淨收益：${Number(item.profit).toLocaleString("zh-TW")}</div>
      <div>玩家：${escapeHTML(item.nickname || "未填寫")}</div>
      <div>備註：${escapeHTML(item.note || "無")}</div>
      <small>${escapeHTML(item.date)}</small>
      <button class="secondary" onclick="deleteMatch(${index})">刪除</button>
    </div>
  `).join("") || '<p class="muted">尚無戰績紀錄</p>';
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

$("marketForm").addEventListener("submit", event => {
  event.preventDefault();

  market.unshift({
    name: $("itemName").value.trim(),
    price: Number($("itemPrice").value),
    date: new Date().toLocaleString("zh-TW")
  });

  saveData("dfh_market", market);
  $("marketForm").reset();
  renderMarket();
});

$("matchForm").addEventListener("submit", event => {
  event.preventDefault();

  matches.unshift({
    nickname: $("nickname").value.trim(),
    playerId: $("playerId").value.trim(),
    profit: Number($("profit").value),
    result: $("result").value,
    note: $("note").value.trim(),
    date: new Date().toLocaleString("zh-TW")
  });

  saveData("dfh_matches", matches);
  $("matchForm").reset();
  renderMatches();
});

function deleteMarket(index) {
  if (!confirm("確定刪除這筆價格紀錄？")) return;
  market.splice(index, 1);
  saveData("dfh_market", market);
  renderMarket();
}

function deleteMatch(index) {
  if (!confirm("確定刪除這筆戰績？")) return;
  matches.splice(index, 1);
  saveData("dfh_matches", matches);
  renderMatches();
}

function exportCSV(filename, rows) {
  const csv = "\uFEFF" + rows.map(row =>
    row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
  ).join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

$("exportMarket").addEventListener("click", () => {
  exportCSV("三角洲市場紀錄.csv", [
    ["物品名稱", "價格", "紀錄時間"],
    ...market.map(item => [item.name, item.price, item.date])
  ]);
});

$("exportMatches").addEventListener("click", () => {
  exportCSV("三角洲戰績.csv", [
    ["暱稱", "玩家ID", "淨收益", "撤離結果", "備註", "時間"],
    ...matches.map(item => [
      item.nickname, item.playerId, item.profit,
      item.result, item.note, item.date
    ])
  ]);
});

$("calculate").addEventListener("click", () => {
  const cost = Number($("cost").value);
  const value = Number($("value").value);

  if ($("cost").value === "" || $("value").value === "") {
    $("calcResult").textContent = "請輸入成本和撤離價值";
    return;
  }

  const profit = value - cost;

  $("calcResult").textContent =
    `淨收益：${profit.toLocaleString("zh-TW")}`;
});

$("startTimer").addEventListener("click", () => {
  const target = new Date($("targetDate").value).getTime();

  if (!$("targetDate").value || !Number.isFinite(target)) {
    $("countdown").textContent = "請選擇有效日期和時間";
    return;
  }

  if (target <= Date.now()) {
    $("countdown").textContent = "目標時間已經到了";
    return;
  }

  clearInterval(timerInterval);

  function updateTimer() {
    const remaining = target - Date.now();

    if (remaining <= 0) {
      $("countdown").textContent = "倒數結束！";
      clearInterval(timerInterval);
      return;
    }

    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    $("countdown").textContent =
      `${days} 天 ${hours} 小時 ${minutes} 分 ${seconds} 秒`;
  }

  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
});

renderMarket();
renderMatches();
