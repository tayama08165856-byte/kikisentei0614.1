// ==========================================================================
// Mechanical Ventilator Evaluation Sheet - Application Logic
// ==========================================================================

// --- Evaluation System Configuration & Categories ---
const EVALUATION_SCHEMA = {
  categories: [
    {
      id: "performance",
      name: "基本性能・換気モード",
      defaultWeight: 4,
      items: [
        { id: "modes_richness", name: "換気モードの充実度", desc: "VCV, PCV, PSV, APRV, HFNCなど、自院の臨床要件に適合しているか" },
        { id: "monitor_visibility", name: "グラフィックモニターの視認性", desc: "波形表示の見やすさ、計測パラメータの豊富さ、視認解像度" },
        { id: "trigger_response", name: "トリガー感度・同調性", desc: "患者の吸気努力に対する応答速度、ファイティングの起こりにくさ" }
      ]
    },
    {
      id: "usability",
      name: "操作性・ユーザビリティ",
      defaultWeight: 3,
      items: [
        { id: "ui_simplicity", name: "UIの直感性と操作性", desc: "タッチパネルの感度、メニュー階層の深さ、緊急時の操作性" },
        { id: "calib_speed", name: "テスト・校正の簡便さ", desc: "始業前点検、回路テスト、センサー校正にかかる手間と時間" },
        { id: "mobility", name: "可搬性・バッテリ性能", desc: "本体の軽量性、移動用キャスターの操作性、バッテリ駆動時間" }
      ]
    },
    {
      id: "safety",
      name: "安全性・アラーム機能",
      defaultWeight: 5,
      items: [
        { id: "alarm_clarity", name: "アラームの視認・聴認性", desc: "アラーム時の光表示と警告音の識別性、設定の容易さ" },
        { id: "backup_vent", name: "バックアップ換気機能", desc: "無呼吸バックアップ換気の信頼性と作動条件の設定範囲" },
        { id: "fail_safe", name: "フェイルセーフ機構", desc: "停電時やガス供給停止時のバックアップバルブや機械安全対策" }
      ]
    },
    {
      id: "maintenance",
      name: "保守管理・サポート",
      defaultWeight: 3,
      items: [
        { id: "cleaning_ease", name: "清掃・消毒・滅菌のしやすさ", desc: "呼気弁ブロック等の分解洗浄性、ディスポ部品のラインナップ" },
        { id: "support_quality", name: "メーカーのサポート体制", desc: "トラブル時のエンジニア駆付け時間、代替機貸出の迅速さ" },
        { id: "maintenance_interval", name: "定期メンテナンスサイクル", desc: "推奨オーバーホール周期の長さ、自院での点検難易度" }
      ]
    },
    {
      id: "cost",
      name: "経済性・導入コスト",
      defaultWeight: 3,
      items: [
        { id: "purchase_price", name: "本体購入価格", desc: "自院の予算に収まるか、および価格交渉の余地" },
        { id: "running_cost", name: "消耗品のランニングコスト", desc: "ディスポ回路、フィルター、酸素センサーなどの年間コスト" },
        { id: "service_contract", name: "保守サポート契約費用", desc: "年間保証プランや修理時の有償部品価格の設定" }
      ]
    }
  ]
};

// Preset colors for compared models (HSL format for styling flexibility)
const PRESET_COLORS = [
  { border: "hsla(217, 91%, 60%, 1)", background: "hsla(217, 91%, 60%, 0.2)", solid: "hsl(217, 91%, 60%)" },
  { border: "hsla(173, 80%, 40%, 1)", background: "hsla(173, 80%, 40%, 0.2)", solid: "hsl(173, 80%, 40%)" },
  { border: "hsla(262, 83%, 68%, 1)", background: "hsla(262, 83%, 68%, 0.2)", solid: "hsl(262, 83%, 68%)" },
  { border: "hsla(30, 95%, 55%, 1)", background: "hsla(30, 95%, 55%, 0.2)", solid: "hsl(30, 95%, 55%)" },
  { border: "hsla(340, 82%, 55%, 1)", background: "hsla(340, 82%, 55%, 0.2)", solid: "hsl(340, 82%, 55%)" }
];

// --- App State ---
let appState = {
  models: [
    { id: "model-1", name: "レスピレーター Alpha", colorIdx: 0, scores: {}, comments: {} },
    { id: "model-2", name: "メディベンチ Beta", colorIdx: 1, scores: {}, comments: {} },
    { id: "model-3", name: "ポータブルエアー Gamma", colorIdx: 2, scores: {}, comments: {} }
  ],
  activeModelId: "model-1",
  reportNotes: "",
  theme: "light"
};

// Fill default scores
function initializeDefaultValues() {
  if (!appState.activeModelId && appState.models.length > 0) {
    appState.activeModelId = appState.models[0].id;
  }

  // Sample data presets to avoid blank canvas on first run
  const sampleScores = {
    "model-1": {
      modes_richness: 5, monitor_visibility: 4, trigger_response: 5,
      ui_simplicity: 4, calib_speed: 3, mobility: 3,
      alarm_clarity: 4, backup_vent: 5, fail_safe: 4,
      cleaning_ease: 3, support_quality: 5, maintenance_interval: 4,
      purchase_price: 2, running_cost: 3, service_contract: 3
    },
    "model-2": {
      modes_richness: 4, monitor_visibility: 4, trigger_response: 4,
      ui_simplicity: 5, calib_speed: 5, mobility: 4,
      alarm_clarity: 4, backup_vent: 4, fail_safe: 4,
      cleaning_ease: 4, support_quality: 4, maintenance_interval: 4,
      purchase_price: 4, running_cost: 4, service_contract: 4
    },
    "model-3": {
      modes_richness: 3, monitor_visibility: 3, trigger_response: 3,
      ui_simplicity: 4, calib_speed: 4, mobility: 5,
      alarm_clarity: 5, backup_vent: 3, fail_safe: 3,
      cleaning_ease: 5, support_quality: 3, maintenance_interval: 3,
      purchase_price: 5, running_cost: 5, service_contract: 4
    }
  };

  appState.models.forEach((model, idx) => {
    // colorIdx が欠けている場合のフォールバック
    if (model.colorIdx === undefined || model.colorIdx === null || isNaN(model.colorIdx)) {
      model.colorIdx = idx % PRESET_COLORS.length;
    }
    // scores / comments が欠けている場合のフォールバック
    if (!model.scores || typeof model.scores !== "object") model.scores = {};
    if (!model.comments || typeof model.comments !== "object") model.comments = {};

    if (Object.keys(model.scores).length === 0 && sampleScores[model.id]) {
      model.scores = { ...sampleScores[model.id] };
    }
    // Fill any missing scores with default of 3
    EVALUATION_SCHEMA.categories.forEach(cat => {
      cat.items.forEach(item => {
        if (!model.scores[item.id]) model.scores[item.id] = 3;
        if (!model.comments[item.id]) model.comments[item.id] = "";
      });
    });
  });
}

// --- Local Storage Sync ---
function saveToLocalStorage() {
  localStorage.setItem("ventilator_eval_state", JSON.stringify(appState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("ventilator_eval_state");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.models) {
        appState = parsed;
        return true;
      }
    } catch (e) {
      console.error("Failed to load local storage state", e);
    }
  }
  return false;
}

// --- Calculations ---
function getCategoryAverage(model, categoryId) {
  const category = EVALUATION_SCHEMA.categories.find(c => c.id === categoryId);
  if (!category) return 0;
  
  let sum = 0;
  category.items.forEach(item => {
    sum += Number(model.scores[item.id] || 3);
  });
  return sum / category.items.length;
}

function calculateTotalScore(model) {
  let totalSum = 0;
  
  EVALUATION_SCHEMA.categories.forEach(cat => {
    totalSum += getCategoryAverage(model, cat.id);
  });
  
  return Math.round(totalSum * 10) / 10; // Simple sum of category averages (max 25.0)
}

// --- Charting with Chart.js ---
let radarChartInstance = null;

function renderRadarChart() {
  const ctx = document.getElementById("radar-chart").getContext("2d");
  
  if (appState.models.length === 0) {
    if (radarChartInstance) {
      radarChartInstance.destroy();
      radarChartInstance = null;
    }
    return;
  }
  
  const categories = EVALUATION_SCHEMA.categories;
  const labels = categories.map(c => c.name);
  
  const datasets = appState.models.map(model => {
    const data = categories.map(cat => {
      return Math.round(getCategoryAverage(model, cat.id) * 10) / 10;
    });
    
    const colors = PRESET_COLORS[model.colorIdx % PRESET_COLORS.length];
    
    return {
      label: model.name,
      data: data,
      borderColor: colors.border,
      backgroundColor: colors.background,
      borderWidth: 2.5,
      pointBackgroundColor: colors.solid,
      pointHoverRadius: 6
    };
  });
  
  if (radarChartInstance) {
    radarChartInstance.destroy();
  }
  
  const isDark = document.body.classList.contains("dark-mode");
  const gridColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";
  const angleLineColor = isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)";
  const labelColor = isDark ? "#d1d5db" : "#475569";
  
  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 1,
          max: 5,
          ticks: {
            stepSize: 1,
            color: labelColor,
            backdropColor: 'transparent'
          },
          grid: {
            color: gridColor
          },
          angleLines: {
            color: angleLineColor
          },
          pointLabels: {
            color: labelColor,
            font: {
              family: "'Noto Sans JP', sans-serif",
              size: 12,
              weight: 'bold'
            }
          }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: labelColor,
            font: {
              family: "'Noto Sans JP', sans-serif",
              size: 12
            }
          }
        }
      }
    }
  });
}

// --- DOM Rendering UI Updates ---

function updateModelsListUI() {
  const container = document.getElementById("model-list-container");
  container.innerHTML = "";
  
  if (appState.models.length === 0) {
    container.innerHTML = `<p style="font-size:0.85rem; color:var(--text-muted); text-align:center; padding: 1rem 0;">登録された機種がありません。<br>上のフォームから追加してください。</p>`;
    return;
  }
  
  appState.models.forEach((model, idx) => {
    const colorIdx = (model.colorIdx !== undefined && !isNaN(model.colorIdx))
      ? model.colorIdx % PRESET_COLORS.length
      : idx % PRESET_COLORS.length;
    const colors = PRESET_COLORS[colorIdx];
    
    const item = document.createElement("div");
    item.className = "model-item";
    item.setAttribute("data-model-select-id", model.id);
    if (appState.activeModelId === model.id) {
      item.classList.add("active-model");
    }
    
    item.innerHTML = `
      <div class="model-item-label">
        <span class="color-indicator" style="background-color: ${colors.solid}; flex-shrink:0;"></span>
        <span>${escapeHTML(model.name)}</span>
      </div>
      <button class="model-delete-btn" data-delete-id="${model.id}" title="この機種を削除">
        🗑 削除
      </button>
    `;
    
    container.appendChild(item);
  });
}

// Delete confirmation modal management
let modelIdToDelete = null;

function showDeleteConfirmation(modelId) {
  modelIdToDelete = modelId;
  const targetModel = appState.models.find(m => m.id === modelId);
  if (!targetModel) return;
  
  document.getElementById("confirm-modal-text").textContent = `「${targetModel.name}」を削除してもよろしいですか？この機種に関する評価スコアはすべて破棄されます。`;
  document.getElementById("confirm-modal").classList.add("active");
}

function hideDeleteConfirmation() {
  document.getElementById("confirm-modal").classList.remove("active");
  modelIdToDelete = null;
}

function deleteModel() {
  if (!modelIdToDelete) return;

  const deletingId = modelIdToDelete;

  // モーダルを先に閉じてから処理
  hideDeleteConfirmation();

  // モデルを削除
  appState.models = appState.models.filter(m => m.id !== deletingId);

  // アクティブモデルが削除された場合は切り替え
  if (appState.activeModelId === deletingId) {
    appState.activeModelId = appState.models.length > 0 ? appState.models[0].id : null;
  }

  saveToLocalStorage();

  // ブラウザ描画サイクルに乗せて確実にUI更新
  requestAnimationFrame(() => {
    try { buildMatrixTable(); } catch(e) { console.error("buildMatrixTable error:", e); }
    try { buildSingleModelMatrixTable(); } catch(e) { console.error("buildSingleModelMatrixTable error:", e); }
    try { updateAllCalculationsAndCharts(); } catch(e) { console.error("updateAllCalculationsAndCharts error:", e); }
    try { updateModelsListUI(); } catch(e) { console.error("updateModelsListUI error:", e); }
  });
}

// --- Individual Model Selection & Single-Model Evaluation View ---

function selectModel(modelId) {
  appState.activeModelId = modelId;
  saveToLocalStorage();
  
  // Highlight active model in sidebar
  document.querySelectorAll(".model-item").forEach(el => el.classList.remove("active-model"));
  const allItems = document.querySelectorAll(".model-item");
  appState.models.forEach((model, idx) => {
    if (model.id === modelId && allItems[idx]) {
      allItems[idx].classList.add("active-model");
    }
  });
  
  // Switch to the individual evaluation tab
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
  const singleBtn = document.getElementById("tab-btn-single");
  const singleTab = document.getElementById("tab-single");
  if (singleBtn) singleBtn.classList.add("active");
  if (singleTab) singleTab.classList.add("active");
  
  buildSingleModelMatrixTable();
}

function buildSingleModelMatrixTable() {
  const body = document.getElementById("single-model-matrix-body");
  const title = document.getElementById("single-model-title");
  if (!body || !title) return;
  
  const model = appState.models.find(m => m.id === appState.activeModelId);
  if (!model) {
    title.textContent = "個別評価シート (未選択)";
    body.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:2rem; color:var(--text-muted);">左側の機種リストから機種をクリックして選択してください。</td></tr>`;
    return;
  }
  
  const colors = PRESET_COLORS[model.colorIdx % PRESET_COLORS.length];
  title.innerHTML = `<span style="display:flex;align-items:center;gap:0.5rem;"><span class="color-indicator" style="background-color:${colors.solid};margin:0;width:16px;height:16px;"></span>「${escapeHTML(model.name)}」の個別評価シート</span>`;
  
  body.innerHTML = "";
  
  EVALUATION_SCHEMA.categories.forEach(cat => {
    const catRow = document.createElement("tr");
    catRow.className = "category-header-row";
    catRow.innerHTML = `<td colspan="3">${cat.name}</td>`;
    body.appendChild(catRow);
    
    cat.items.forEach(item => {
      const score = model.scores[item.id] || 3;
      const comment = escapeHTML(model.comments[item.id] || "");
      
      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="sub-item-name">
          ${item.name}
          <span class="sub-item-desc">${item.desc}</span>
        </td>
        <td class="scoring-cell">
          <div class="score-buttons" data-item-id="${item.id}">
            <button class="score-btn ${score===1?'active':''}" data-score="1">1</button>
            <button class="score-btn ${score===2?'active':''}" data-score="2">2</button>
            <button class="score-btn ${score===3?'active':''}" data-score="3">3</button>
            <button class="score-btn ${score===4?'active':''}" data-score="4">4</button>
            <button class="score-btn ${score===5?'active':''}" data-score="5">5</button>
          </div>
        </td>
        <td>
          <input type="text" class="input-control comment-input" placeholder="メモを入力..."
            value="${comment}" data-item-id="${item.id}">
        </td>
      `;
      body.appendChild(row);
    });
  });
  
  // Wire score buttons for single-model view
  body.querySelectorAll(".score-btn").forEach(btn => {
    btn.addEventListener("click", e => {
      const parent = e.target.parentElement;
      const itemId = parent.getAttribute("data-item-id");
      const newScore = Number(e.target.getAttribute("data-score"));
      model.scores[itemId] = newScore;
      parent.querySelectorAll(".score-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      saveToLocalStorage();
      updateAllCalculationsAndCharts();
      buildMatrixTable();
    });
  });
  
  // Wire comment inputs for single-model view
  body.querySelectorAll(".comment-input").forEach(input => {
    input.addEventListener("input", e => {
      model.comments[e.target.getAttribute("data-item-id")] = e.target.value;
      saveToLocalStorage();
      buildMatrixTable();
    });
  });
}

function updateComparisonCardsUI() {
  const container = document.getElementById("comparison-cards-container");
  container.innerHTML = "";
  
  if (appState.models.length === 0) {
    container.innerHTML = `<p class="text-secondary" style="grid-column: 1/-1; text-align: center; padding: 2rem;">評価対象モデルがありません。「追加」ボタンからモデルを登録してください。</p>`;
    return;
  }
  
  appState.models.forEach(model => {
    const totalScore = calculateTotalScore(model);
    const colors = PRESET_COLORS[model.colorIdx % PRESET_COLORS.length];
    
    const card = document.createElement("article");
    card.className = "card compare-card";
    card.style.borderTopColor = colors.solid;
    
    let categoryBarsHTML = "";
    EVALUATION_SCHEMA.categories.forEach(cat => {
      const avg = getCategoryAverage(model, cat.id);
      const percent = ((avg - 1) / 4) * 100; // Convert 1-5 to percentage for rendering progress
      
      categoryBarsHTML += `
        <div class="score-item-bar-row">
          <div class="score-item-bar-header">
            <span>${cat.name}</span>
            <span style="font-weight: 600;">${Math.round(avg * 10) / 10} / 5</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${percent}%; background-color: ${colors.solid}"></div>
          </div>
        </div>
      `;
    });
    
    card.innerHTML = `
      <div>
        <div class="compare-card-title">
          <h3 style="margin: 0; display: flex; align-items: center; gap: 0.5rem;">
            <span class="color-indicator" style="background-color: ${colors.solid}; margin: 0;"></span>
            ${escapeHTML(model.name)}
          </h3>
          <span class="total-score-badge" style="color: ${colors.solid}">${totalScore} <span style="font-size: 0.875rem; font-weight: normal; color: var(--text-secondary)">/25点</span></span>
        </div>
        <div style="margin-top: 1rem;">
          ${categoryBarsHTML}
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });
}

function buildMatrixTable() {
  const headerRow = document.getElementById("matrix-header-row");
  const body = document.getElementById("matrix-body");
  
  // Clear previous columns (preserve first heading column)
  headerRow.innerHTML = `<th class="matrix-item-col">評価項目 / 基準</th>`;
  
  if (appState.models.length === 0) {
    body.innerHTML = `<tr><td colspan="1" style="text-align:center; padding:2.5rem; color:var(--text-muted);">左の機種リストから機種を追加すると、ここに評価シートが表示されます。</td></tr>`;
    return;
  }
  
  // Build model headers
  appState.models.forEach(model => {
    const colors = PRESET_COLORS[model.colorIdx % PRESET_COLORS.length];
    const th = document.createElement("th");
    th.className = "matrix-model-th";
    th.innerHTML = `
      <div class="model-th-inner">
        <span style="display:flex;align-items:center;gap:0.4rem;justify-content:center;">
          <span class="color-indicator" style="background-color:${colors.solid};margin:0;"></span>
          <span style="font-weight:700;">${escapeHTML(model.name)}</span>
        </span>
        <span class="score-badge-${model.id}" style="font-size:0.82rem; color:${colors.solid}; font-weight:700; background:${colors.light}; padding:2px 10px; border-radius:20px;">
          総合: ${calculateTotalScore(model)} / 25点
        </span>
      </div>
    `;
    headerRow.appendChild(th);
  });
  
  // Build rows
  body.innerHTML = "";
  
  EVALUATION_SCHEMA.categories.forEach(cat => {
    // Category Header row
    const catRow = document.createElement("tr");
    catRow.className = "category-header-row";
    catRow.innerHTML = `
      <td colspan="${appState.models.length + 1}">
        ${cat.name}
      </td>
    `;
    body.appendChild(catRow);
    
    // Item rows
    cat.items.forEach(item => {
      const itemRow = document.createElement("tr");
      
      let itemColsHTML = `
        <td class="sub-item-name">
          ${item.name}
          <span class="sub-item-desc">${item.desc}</span>
        </td>
      `;
      
      appState.models.forEach(model => {
        const score = model.scores[item.id] || 3;
        const comment = model.comments[item.id] || "";
        
        itemColsHTML += `
          <td class="scoring-cell">
            <div class="score-selector-wrapper">
              <div class="score-buttons" data-model-id="${model.id}" data-item-id="${item.id}">
                <button class="score-btn ${score === 1 ? 'active' : ''}" data-score="1">1</button>
                <button class="score-btn ${score === 2 ? 'active' : ''}" data-score="2">2</button>
                <button class="score-btn ${score === 3 ? 'active' : ''}" data-score="3">3</button>
                <button class="score-btn ${score === 4 ? 'active' : ''}" data-score="4">4</button>
                <button class="score-btn ${score === 5 ? 'active' : ''}" data-score="5">5</button>
              </div>
              <input type="text" class="input-control comment-input" placeholder="メモを入力..." 
                value="${escapeHTML(comment)}" data-model-id="${model.id}" data-item-id="${item.id}">
            </div>
          </td>
        `;
      });
      
      itemRow.innerHTML = itemColsHTML;
      body.appendChild(itemRow);
    });
  });
  
  // Wire up change events inside table
  body.querySelectorAll(".score-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const parent = e.target.parentElement;
      const modelId = parent.getAttribute("data-model-id");
      const itemId = parent.getAttribute("data-item-id");
      const newScore = Number(e.target.getAttribute("data-score"));
      
      const model = appState.models.find(m => m.id === modelId);
      if (model) {
        model.scores[itemId] = newScore;
        
        // Update styling of buttons in this group
        parent.querySelectorAll(".score-btn").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
        
        saveToLocalStorage();
        updateAllCalculationsAndCharts();
        
        // Fast UI feedback: update aggregate score badges
        appState.models.forEach(m => {
          const badge = document.querySelector(`.score-badge-${m.id}`);
          if (badge) badge.textContent = `総合: ${calculateTotalScore(m)} / 25点`;
        });
      }
    });
  });
  
  body.querySelectorAll(".comment-input").forEach(input => {
    input.addEventListener("input", (e) => {
      const modelId = e.target.getAttribute("data-model-id");
      const itemId = e.target.getAttribute("data-item-id");
      const val = e.target.value;
      
      const model = appState.models.find(m => m.id === modelId);
      if (model) {
        model.comments[itemId] = val;
        saveToLocalStorage();
      }
    });
  });
}

function updateReportUI() {
  const topBanner = document.getElementById("top-recommendation-banner");
  const topScore = document.getElementById("top-recommendation-score");
  const reportTableHeader = document.getElementById("report-table-header");
  const reportTableBody = document.getElementById("report-table-body");
  
  document.getElementById("report-notes").value = appState.reportNotes || "";
  
  if (appState.models.length === 0) {
    topBanner.textContent = "評価対象機種がありません";
    topScore.textContent = "- pt";
    reportTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center;">評価対象モデルがありません</td></tr>`;
    return;
  }
  
  // Find top scoring model
  let bestModel = appState.models[0];
  let maxScore = calculateTotalScore(bestModel);
  
  appState.models.forEach(model => {
    const s = calculateTotalScore(model);
    if (s > maxScore) {
      maxScore = s;
      bestModel = model;
    }
  });
  
  const colors = PRESET_COLORS[bestModel.colorIdx % PRESET_COLORS.length];
  topBanner.innerHTML = `
    <span style="display:flex; align-items:center; gap:0.5rem;">
      <span class="color-indicator" style="background-color:${colors.solid}; margin:0;"></span>
      ${escapeHTML(bestModel.name)}
    </span>
  `;
  topScore.textContent = `${maxScore} / 25点`;
  topScore.style.color = colors.solid;
  
  // Build report table headers
  reportTableHeader.innerHTML = "<th>評価カテゴリ</th>";
  appState.models.forEach(model => {
    const th = document.createElement("th");
    th.textContent = model.name;
    reportTableHeader.appendChild(th);
  });
  
  // Build report table body
  reportTableBody.innerHTML = "";
  EVALUATION_SCHEMA.categories.forEach(cat => {
    const row = document.createElement("tr");
    let cols = `
      <td style="font-weight: 500;">${cat.name}</td>
    `;
    
    appState.models.forEach(model => {
      const avg = getCategoryAverage(model, cat.id);
      cols += `<td>${Math.round(avg * 100) / 100} / 5</td>`;
    });
    
    row.innerHTML = cols;
    reportTableBody.appendChild(row);
  });
  
  // Add total score row
  const totalRow = document.createElement("tr");
  totalRow.style.fontWeight = "bold";
  totalRow.style.backgroundColor = "var(--bg-tertiary)";
  let totalCols = `
    <td>総合スコア (25点満点)</td>
  `;
  
  appState.models.forEach(model => {
    const score = calculateTotalScore(model);
    const colors = PRESET_COLORS[model.colorIdx % PRESET_COLORS.length];
    totalCols += `<td style="color:${colors.solid}; font-size:1.1rem;">${score} / 25点</td>`;
  });
  
  totalRow.innerHTML = totalCols;
  reportTableBody.appendChild(totalRow);
}

function updateAllCalculationsAndCharts() {
  updateComparisonCardsUI();
  updateReportUI();
  renderRadarChart();
}

// --- Tab System ---
function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
      
      e.target.classList.add("active");
      const targetTab = e.target.getAttribute("data-tab");
      document.getElementById(targetTab).classList.add("active");
      
      // Re-render radar chart to guarantee size fit
      if (targetTab === "tab-summary") {
        renderRadarChart();
      }
    });
  });
}

// --- Print & PDF Export Management ---
function initPrintAndPdfExport() {
  const printBtn = document.getElementById("btn-print");
  const pdfBtn = document.getElementById("btn-pdf-export");
  
  // 1. Browser Print (triggers system printer dialog)
  printBtn.addEventListener("click", () => {
    window.print();
  });
  
  // 2. Direct PDF Generation and download via html2pdf.js
  pdfBtn.addEventListener("click", () => {
    // Select the main evaluation container to export
    const element = document.querySelector(".app-container");
    
    // Configure PDF layout & document settings
    const opt = {
      margin:       [10, 10, 10, 10], // top, left, bottom, right margin in mm
      filename:     `ventilator_evaluation_sheet_${new Date().toISOString().slice(0,10)}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, logging: false, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }, // Landscape fits wide comparisons nicely
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };
    
    // Temporary button UI feedback during compilation
    pdfBtn.disabled = true;
    pdfBtn.textContent = "PDF作成中...";
    
    html2pdf().set(opt).from(element).save().then(() => {
      pdfBtn.disabled = false;
      pdfBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
        PDFとして保存
      `;
    }).catch(err => {
      console.error("PDF generation failed:", err);
      pdfBtn.disabled = false;
      pdfBtn.textContent = "PDF保存 (再試行)";
    });
  });
}

// --- Model Adding Management ---
function initModelManager() {
  const addBtn = document.getElementById("btn-add-model");
  const inputEl = document.getElementById("new-model-name");
  
  addBtn.addEventListener("click", () => {
    const name = inputEl.value.trim();
    
    if (!name) {
      alert("機種名を入力してください。");
      return;
    }
    
    if (appState.models.length >= 5) {
      alert("比較できる機種は最大5機種までです。");
      return;
    }
    
    const newId = "model-" + Date.now();
    const nextColorIdx = appState.models.length > 0
      ? (appState.models[appState.models.length - 1].colorIdx + 1) % PRESET_COLORS.length
      : 0;
    
    const newModel = {
      id: newId,
      name: name,
      colorIdx: nextColorIdx,
      scores: {},
      comments: {}
    };
    
    EVALUATION_SCHEMA.categories.forEach(cat => {
      cat.items.forEach(item => {
        newModel.scores[item.id] = 3;
        newModel.comments[item.id] = "";
      });
    });
    
    appState.models.push(newModel);
    inputEl.value = "";
    
    saveToLocalStorage();
    buildMatrixTable();
    buildSingleModelMatrixTable();
    updateAllCalculationsAndCharts();
    updateModelsListUI();
  });
  
  inputEl.addEventListener("keypress", e => {
    if (e.key === "Enter") addBtn.click();
  });
  
  // モーダルボタン（onclick直接代入で重複登録を防ぐ）
  document.getElementById("btn-modal-cancel").onclick = hideDeleteConfirmation;
  document.getElementById("btn-modal-confirm").onclick = deleteModel;

  // モーダルオーバーレイ外クリックでキャンセル
  document.getElementById("confirm-modal").onclick = (e) => {
    if (e.target === document.getElementById("confirm-modal")) {
      hideDeleteConfirmation();
    }
  };

  // --- 機種リストのイベント委任 (削除 & 選択) ---
  const listContainer = document.getElementById("model-list-container");
  listContainer.addEventListener("click", (e) => {
    // 削除ボタンをクリックした場合
    const deleteBtn = e.target.closest("[data-delete-id]");
    if (deleteBtn) {
      e.stopPropagation();
      const modelId = deleteBtn.getAttribute("data-delete-id");
      showDeleteConfirmation(modelId);
      return;
    }
    
    // 機種アイテムをクリックした場合（機種選択）
    const modelItem = e.target.closest("[data-model-select-id]");
    if (modelItem) {
      const modelId = modelItem.getAttribute("data-model-select-id");
      selectModel(modelId);
    }
  });
}

function initReportNotes() {
  const notesTextarea = document.getElementById("report-notes");
  notesTextarea.addEventListener("input", (e) => {
    appState.reportNotes = e.target.value;
    saveToLocalStorage();
  });
}

// --- Helper Functions ---
function escapeHTML(str) {
  if (!str) return "";
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// --- App Entry Point ---
document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  initializeDefaultValues();
  
  initTabs();
  initModelManager();   // イベント委任を先に設定
  initPrintAndPdfExport();
  initReportNotes();
  
  updateModelsListUI();
  buildMatrixTable();
  buildSingleModelMatrixTable();
  updateAllCalculationsAndCharts();
});
