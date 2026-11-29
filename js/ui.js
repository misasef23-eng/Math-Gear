function renderHardwareKeypad() {
  const layout = HARDWARE_LAYOUTS[state.model];
  const shell = getCalcEl("casioHardwareShell");
  if (!shell) return;
  const calcDoc = shell.ownerDocument || document;
  shell.className = state.model === "580" ? `casio-shell skin-580 color-${state.skinColor}` : `casio-shell skin-880`;
  const cpBar = getCalcEl("colorPicker580");
  if (cpBar) cpBar.classList.toggle("hidden", state.model !== "580");
  calcDoc.querySelectorAll("[data-skin-color]").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-skin-color") === state.skinColor);
  });
  const isPastel580 = state.model === "580" && (state.skinColor === "blue" || state.skinColor === "pink" || state.skinColor === "purple");
  const scShift = state.skinColor === "blue" ? "#9c6f00" : state.skinColor === "pink" ? "#b86600" : state.skinColor === "purple" ? "#9e6200" : "#ecc94b";
  const scAlpha = state.skinColor === "blue" ? "#9e1b3c" : state.skinColor === "pink" ? "#b91c1c" : state.skinColor === "purple" ? "#a61c4c" : "#f472b6";
  const scBase  = isPastel580 ? "#1d4ed8" : "#38bdf8";
  getCalcEl("hardwareModelLabel").textContent = layout.modelLabel;
  getCalcEl("hardwareSubTag").textContent = layout.subTag;

  const renderTopGroup = (arr) =>
    arr
      .map(
        (k) => `
      <div class="key-cell">
        <div class="key-sub-labels" style="justify-content:center;">
          ${k.topHtml ? k.topHtml : `<span class="sub-shift">${k.shiftSub || ""}</span><span class="sub-alpha">${k.alphaSub || ""}</span>`}
        </div>
        <button type="button" class="casio-key ${k.cls}" onclick="pressCalcKey('${k.id}')">${k.label}</button>
      </div>`
      )
      .join("");

  getCalcEl("topLeftControlKeys").innerHTML = renderTopGroup(layout.topLeft);
  getCalcEl("topRightControlKeys").innerHTML = renderTopGroup(layout.topRight);

  // 1:1 Precision SVGs for Main Scientific Keycaps (matching image_ff728a.jpg)
  const KEYCAP_SVGS = {
    // Key below OPTN: Solid white rectangle over horizontal bar over hollow white rectangle
    "FRAC": `<svg width="18" height="20" viewBox="0 0 18 20" style="display:block"><rect x="4.5" y="2" width="9" height="5.5" fill="#ffffff" rx="0.6"/><line x1="2" y1="10" x2="16" y2="10" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/><rect x="4.5" y="12.5" width="9" height="5.5" fill="none" stroke="#ffffff" stroke-width="1.4" rx="0.6"/></svg>`,
    // Key below CALC: Radical √ over solid white box
    "SQRT": `<svg width="24" height="17" viewBox="0 0 24 17" style="display:block"><path d="M1.5 10.5 L4 9.5 L7 14.5 L10.5 2.5 L22 2.5" fill="none" stroke="#ffffff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><rect x="12.5" y="5.5" width="7.5" height="7.5" fill="#ffffff" rx="0.6"/></svg>`,
    // x^2
    "POW2": `<span style="font-family:'Times New Roman',serif; font-size:14.5px; font-weight:700;"><i>x</i><sup style="font-size:9.5px; margin-left:0.5px;">2</sup></span>`,
    // x^[solid box]
    "POWN": `<svg width="22" height="17" viewBox="0 0 22 17" style="display:block"><text x="2" y="14.5" fill="#ffffff" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="15.5">x</text><rect x="11.5" y="2.2" width="6.5" height="6.5" fill="#ffffff" rx="0.6"/></svg>`,
    // log_[solid box][hollow box]
    "LOG": `<svg width="34" height="18" viewBox="0 0 34 18" style="display:block"><text x="1" y="12.5" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="11">log</text><rect x="18.5" y="10.5" width="4.5" height="4.5" fill="#ffffff" rx="0.4"/><rect x="24.5" y="4.5" width="6.5" height="7.5" fill="none" stroke="#ffffff" stroke-width="1.3" rx="0.5"/></svg>`,
    // Integral key ∫_[hollow]^[hollow] [solid]
    "INTG": `<svg width="28" height="20" viewBox="0 0 28 20" style="display:block"><path d="M8.5 3.2 C6.5 3.2 6 4.8 6 7 L6 13 C6 15.2 5.5 16.8 3.5 16.8" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/><rect x="9.8" y="1.5" width="4.4" height="4.2" fill="none" stroke="#ffffff" stroke-width="1.15"/><rect x="8.2" y="14.2" width="4.4" height="4.2" fill="none" stroke="#ffffff" stroke-width="1.15"/><rect x="16" y="6.8" width="6.8" height="6.4" fill="#ffffff" rx="0.5"/></svg>`,
    // x^-1
    "INV": `<span style="font-family:'Times New Roman',serif; font-size:14px; font-weight:700;"><i>x</i><sup style="font-size:9px;">−1</sup></span>`,
    // Italic x key (below ON)
    "VAR_X": `<span style="font-family:'Times New Roman',serif; font-size:16px; font-style:italic; font-weight:700;">x</span>`,
    // Degree Minute Second key ° ’ ” (matching image_508aa5.jpg)
    "FACT": `<svg width="30" height="16" viewBox="0 0 30 16" style="display:block"><circle cx="5.5" cy="7.5" r="2.6" fill="none" stroke="#ffffff" stroke-width="1.7"/><path d="M13 6 L15.5 6 L14.5 10.5 L12.5 11.2 L13.5 8 Z" fill="#ffffff"/><path d="M20 6 L22.5 6 L21.5 10.5 L19.5 11.2 L20.5 8 Z" fill="#ffffff"/><path d="M24.2 6 L26.7 6 L25.7 10.5 L23.7 11.2 L24.7 8 Z" fill="#ffffff"/></svg>`,
    // S⇔D key
    "SD": `<span style="font-size:11.5px; font-weight:800;">S⇔D</span>`
  };

  // 1:1 Precision SVGs for Yellow SHIFT Sub-labels above keys
  const SHIFT_SUB_SVGS = {
    // Mixed fraction icon above FRAC (under OPTN): solid yellow box + fraction of 2 hollow yellow boxes
    "■ ■/□": `<svg width="20" height="12" viewBox="0 0 20 12" style="display:inline-block; vertical-align:middle;"><rect x="1" y="3.5" width="4.5" height="4.8" fill="${scShift}"/><rect x="8" y="0.8" width="5" height="3.8" fill="none" stroke="${scShift}" stroke-width="1.1"/><line x1="7" y1="6" x2="14.2" y2="6" stroke="${scShift}" stroke-width="1.1"/><rect x="8" y="7.3" width="5" height="3.8" fill="none" stroke="${scShift}" stroke-width="1.1"/></svg>`,
    // Cube root ³√■ above SQRT
    "³√■": `<svg width="20" height="12" viewBox="0 0 20 12" style="display:inline-block; vertical-align:middle;"><text x="0" y="6.5" fill="${scShift}" font-size="6.5" font-weight="bold">3</text><path d="M3.5 7.5 L5 7 L6.8 10.5 L9 2 L17.8 2" fill="none" stroke="${scShift}" stroke-width="1.15"/><rect x="10.5" y="4" width="5.2" height="5.2" fill="${scShift}"/></svg>`,
    // x^3 above POW2
    "x³": `<span style="font-family:'Times New Roman',serif; font-size:9.5px; font-weight:bold;"><i>x</i><sup>3</sup></span>`,
    // n-th root ⁿ√□ above POWN (solid yellow index box, hollow yellow radicand box)
    "ⁿ√■": `<svg width="21" height="12" viewBox="0 0 21 12" style="display:inline-block; vertical-align:middle;"><rect x="0.5" y="1.2" width="4" height="4" fill="${scShift}"/><path d="M4.5 7.5 L5.8 7 L7.5 10.5 L9.8 2 L18.8 2" fill="none" stroke="${scShift}" stroke-width="1.15"/><rect x="11.2" y="4" width="5.2" height="5.2" fill="none" stroke="${scShift}" stroke-width="1.1"/></svg>`,
    // 10^■ above LOG
    "10^■": `<svg width="20" height="12" viewBox="0 0 20 12" style="display:inline-block; vertical-align:middle;"><text x="0" y="10.5" fill="${scShift}" font-size="8.5" font-weight="bold">10</text><rect x="11.5" y="1.5" width="4.8" height="4.8" fill="${scShift}"/></svg>`,
    // e^■ above LN
    "e^■": `<svg width="16" height="12" viewBox="0 0 16 12" style="display:inline-block; vertical-align:middle;"><text x="1" y="10.5" fill="${scShift}" font-family="Times New Roman, serif" font-style="italic" font-size="9.5" font-weight="bold">e</text><rect x="7.5" y="1.5" width="4.8" height="4.8" fill="${scShift}"/></svg>`,
    // Derivative d/dx ■ above Integral key
    "d/dx": `<svg width="23" height="13" viewBox="0 0 23 13" style="display:inline-block; vertical-align:middle;"><text x="3.2" y="5" fill="${scShift}" font-size="6" font-weight="bold">d</text><line x1="1" y1="6.3" x2="11.5" y2="6.3" stroke="${scShift}" stroke-width="1.1"/><text x="1.2" y="11.8" fill="${scShift}" font-size="6" font-weight="bold">d<tspan font-style="italic">x</tspan></text><rect x="13.2" y="3.8" width="5.5" height="5.5" fill="${scShift}"/></svg>`,
    // Summation ∑_[□]^[□] ■ (below ON and above x - left side!)
    "∑(": `<svg width="22" height="14" viewBox="0 0 22 14" style="display:inline-block; vertical-align:middle;"><rect x="3.5" y="0.5" width="3.6" height="2.8" fill="none" stroke="${scShift}" stroke-width="0.95"/><path d="M8.5 4.2 L2 4.2 L5.8 7 L2 9.8 L8.5 9.8" fill="none" stroke="${scShift}" stroke-width="1.2" stroke-linejoin="round"/><rect x="3.5" y="10.7" width="3.6" height="2.8" fill="none" stroke="${scShift}" stroke-width="0.95"/><rect x="10.5" y="4.5" width="5" height="5" fill="${scShift}"/></svg>`,
    // x! above x^-1
    "x!": `<span style="font-family:'Times New Roman','Liberation Serif',serif; font-size:10px; font-weight:bold;"><i>x</i>!</span>`,
    // Crisp SVG for a b/c ⇔ d/c above S⇔D
    "a b/c⇔d/c": `<svg width="31" height="13" viewBox="0 0 31 13" style="display:inline-block; vertical-align:middle;"><text x="0" y="9.5" fill="${scShift}" font-size="8" font-weight="bold">a</text><text x="5.2" y="5.2" fill="${scShift}" font-size="6" font-weight="bold">b</text><line x1="4.8" y1="6.5" x2="9.5" y2="6.5" stroke="${scShift}" stroke-width="1"/><text x="5.2" y="12" fill="${scShift}" font-size="6" font-weight="bold">c</text><text x="10.5" y="9.5" fill="${scShift}" font-size="7.5" font-weight="bold">⇔</text><text x="20" y="5.2" fill="${scShift}" font-size="6" font-weight="bold">d</text><line x1="19.5" y1="6.5" x2="24.5" y2="6.5" stroke="${scShift}" stroke-width="1"/><text x="20" y="12" fill="${scShift}" font-size="6" font-weight="bold">c</text></svg>`,
    // Above ENG: blue/purple bracketed yellow angle ┌∠┐ + yellow left arrow ←
    "ENG_SHIFT": `<svg width="30" height="12" viewBox="0 0 30 12" style="display:inline-block; vertical-align:middle;"><path d="M1 10.5 L1 5.5 L4 5.5" fill="none" stroke="${scBase}" stroke-width="1.3"/><path d="M11 2.2 L5.2 9.2 L12 9.2" fill="none" stroke="${scShift}" stroke-width="1.35" stroke-linejoin="round"/><path d="M10.5 6.2 A 3.5 3.5 0 0 0 8.5 9.2" fill="none" stroke="${scShift}" stroke-width="1"/><path d="M14.5 10.5 L14.5 5.5 L12 5.5" fill="none" stroke="${scBase}" stroke-width="1.3"/><path d="M28.5 6.5 L19 6.5 M19 6.5 L22.5 3.8 M19 6.5 L22.5 9.2" fill="none" stroke="${scShift}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    // Bold yellow comma above ')'
    ",": `<svg width="8" height="12" viewBox="0 0 8 12" style="display:inline-block; vertical-align:middle;"><path d="M3 5.5 L5.5 5.5 L4.5 9.8 L2.5 10.5 L3.5 7.5 L3 7.5 Z" fill="${scShift}"/></svg>`
  };

  // 1:1 Precision SVGs for Pink ALPHA Sub-labels above keys
  const ALPHA_SUB_SVGS = {
    // Product ∏_[□]^[□] ■ (below ON and above x - right side!)
    "∏(": `<svg width="22" height="14" viewBox="0 0 22 14" style="display:inline-block; vertical-align:middle;"><rect x="3.5" y="0.5" width="3.6" height="2.8" fill="none" stroke="${scAlpha}" stroke-width="0.95"/><path d="M2 4.2 L8.8 4.2 M3.4 4.2 L3.4 9.8 M7.4 4.2 L7.4 9.8" fill="none" stroke="${scAlpha}" stroke-width="1.2"/><rect x="3.5" y="10.7" width="3.6" height="2.8" fill="none" stroke="${scAlpha}" stroke-width="0.95"/><rect x="10.5" y="4.5" width="5" height="5" fill="${scAlpha}"/></svg>`,
    // Recurring decimal (■) above SQRT
    "(■)": `<svg width="18" height="12" viewBox="0 0 18 12" style="display:inline-block; vertical-align:middle;"><text x="0.5" y="9.5" fill="${scAlpha}" font-size="8.5" font-weight="bold">(</text><line x1="5" y1="2.2" x2="11.5" y2="2.2" stroke="${scAlpha}" stroke-width="1.2"/><rect x="5.5" y="4" width="5.2" height="5.2" fill="${scAlpha}"/><text x="12" y="9.5" fill="${scAlpha}" font-size="8.5" font-weight="bold">)</text></svg>`,
    // Complex i above ENG (periwinkle/purple italic serif i)
    "i": `<span style="font-family:'Times New Roman','Liberation Serif',serif; font-style:italic; font-size:11px; font-weight:900; color:${scBase};">i</span>`
  };

  getCalcEl("sciKeypadGrid").innerHTML = layout.sciKeys
    .map((k) => {
      if (k.spacer) {
        return `<div class="key-cell key-spacer"></div>`;
      }
      const rightSubCls = k.baseLabel ? "sub-base" : "sub-alpha";
      const formattedLabel = KEYCAP_SVGS[k.id] || k.label;
      const shiftHtml = SHIFT_SUB_SVGS[k.shift] || (k.shift || "");
      let alphaHtml = ALPHA_SUB_SVGS[k.alpha] || (k.alpha || "");

      // Row 3: Cyan-blue Base-N brackets ┌ A ┐ around pink letter A..F (exact match with image_508aa5.jpg!)
      if (k.hexBracket && k.alpha) {
        alphaHtml = `<svg width="21" height="12" viewBox="0 0 21 12" style="display:inline-block; vertical-align:middle;"><path d="M1.5 11 L1.5 5.5 L4.5 5.5" fill="none" stroke="${scBase}" stroke-width="1.35"/><text x="10.5" y="10" fill="${scAlpha}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="900" text-anchor="middle">${k.alpha}</text><path d="M19.5 11 L19.5 5.5 L16.5 5.5" fill="none" stroke="${scBase}" stroke-width="1.35"/></svg>`;
      }
      // Row 4: Clean italic pink serif x, y, z without brackets above '(', ')', 'S⇔D'
      else if (k.italicVar && k.alpha) {
        alphaHtml = `<span style="font-family:'Times New Roman','Liberation Serif','Georgia',serif; font-style:italic; font-size:11.5px; font-weight:900; color:${scAlpha}; padding-right:2px;">${k.alpha}</span>`;
      }

      const justifyStyle = (!k.alpha && k.shift === "RECALL") ? `style="justify-content:center;"` : "";
      return `
    <div class="key-cell">
      <div class="key-sub-labels" ${justifyStyle}>
        <span class="sub-shift">${shiftHtml}</span>
        ${alphaHtml ? `<span class="${rightSubCls}">${alphaHtml}</span>` : ""}
      </div>
      <button type="button" class="casio-key sci-key" onclick="pressCalcKey('${k.id}')">${formattedLabel}</button>
    </div>`;
    })
    .join("");

  getCalcEl("numKeypadGrid").innerHTML = layout.numKeys
    .map((k) => {
      const centerOnly = k.shift && !k.alpha;
      const subStyle = centerOnly ? `style="justify-content:center;"` : "";
      const alphaFormatted = k.alpha === "e"
        ? `<span style="font-family:'Times New Roman',serif; font-style:italic; font-size:9.5px;">e</span>`
        : (k.alpha || "");
      const shiftFormatted = k.shift === "π"
        ? `<span style="font-family:'Times New Roman',serif; font-size:9.5px;">π</span>`
        : (k.shift || "");
      return `
    <div class="key-cell">
      <div class="key-sub-labels" ${subStyle}>
        <span class="sub-shift">${shiftFormatted}</span>
        ${alphaFormatted ? `<span class="sub-alpha">${alphaFormatted}</span>` : ""}
      </div>
      <button type="button" class="casio-key ${k.cls}" onclick="pressCalcKey('${k.id}')">${k.id === "EXP10" ? `<span style="line-height:1;">×10<sup style="font-size:0.62em; vertical-align:0.42em; margin-left:1px;"><i>x</i></sup></span>` : k.label}</button>
    </div>`;
    })
    .join("");
}

function renderLCD() {
  const flagShift = getCalcEl("flagShift");
  const flagAlpha = getCalcEl("flagAlpha");
  const flagSto = getCalcEl("flagSto");
  if (flagShift) flagShift.classList.toggle("on", state.shift);
  if (flagAlpha) flagAlpha.classList.toggle("on", state.alpha);
  if (flagSto) flagSto.classList.toggle("on", state.stoMode);
  const flagM = getCalcEl("flagM");
  if (flagM) flagM.classList.toggle("on", Math.abs(state.vars.M) > 1e-12);
  const angleFlag = getCalcEl("flagAngle");
  if (angleFlag) angleFlag.textContent = state.angleUnit;

  // Update external variable chips bar outside the calculator
  const extVars = getCalcEl("externalVarsBar");
  if (extVars) {
    const fmtV = (v) => Number(Number(v || 0).toPrecision(6));
    extVars.innerHTML = [
      `<div class="hud-var-chip"><span>Ans</span> = ${fmtV(state.ans)}</div>`,
      `<div class="hud-var-chip"><span>x</span> = ${fmtV(state.vars.x)}</div>`,
      `<div class="hud-var-chip"><span>y</span> = ${fmtV(state.vars.y)}</div>`,
      `<div class="hud-var-chip"><span>z</span> = ${fmtV(state.vars.z)}</div>`,
      `<div class="hud-var-chip"><span>A</span> = ${fmtV(state.vars.A)}</div>`,
      `<div class="hud-var-chip"><span>B</span> = ${fmtV(state.vars.B)}</div>`,
      `<div class="hud-var-chip"><span>C</span> = ${fmtV(state.vars.C)}</div>`,
      `<div class="hud-var-chip"><span>D</span> = ${fmtV(state.vars.D)}</div>`,
      `<div class="hud-var-chip"><span>E</span> = ${fmtV(state.vars.E)}</div>`,
      `<div class="hud-var-chip"><span>F</span> = ${fmtV(state.vars.F)}</div>`,
      `<div class="hud-var-chip"><span>M</span> = ${fmtV(state.vars.M)}</div>`
    ].join("");
  }

  const bodyEl = getCalcEl("lcdDynamicBody");
  const badgeEl = getCalcEl("lcdModeBadge");
  const leftHint = getCalcEl("lcdLeftHint");
  const rightHint = getCalcEl("lcdFormatHint");
  if (!bodyEl || !badgeEl || !leftHint || !rightHint) return;

  // 0. Màn hình RESET (SHIFT + 9) chuẩn Casio fx-580VN X
  if (state.resetDialog) {
    const dlg = state.resetDialog;
    badgeEl.textContent = "RESET";
    if (dlg.stage === "MENU") {
      const opts = [
        { num: 1, text: "1:Thiết lập dliệu" },
        { num: 2, text: "2:Bộ nhớ" },
        { num: 3, text: "3:Khởi tạo tất cả" }
      ];
      bodyEl.innerHTML = `
        <div style="font-family:var(--font-ui); font-size:13px; font-weight:700; line-height:1.38; color:#0c150f; padding:1px 2px;">
          <div style="padding:1px 4px;">Cài đặt lại?</div>
          ${opts.map((o, idx) => `
            <div onclick="pressCalcKey('${o.num}')" style="cursor:pointer; padding:1px 4px; border-radius:2px; ${dlg.cursor === idx ? "background:#0c150f; color:#c3cfb2;" : ""}">${o.text}</div>
          `).join("")}
        </div>
      `;
      leftHint.textContent = "Chọn 1, 2 hoặc 3 (hoặc bấm [AC] để hủy)";
      rightHint.textContent = "SHIFT + 9";
      return;
    }
    if (dlg.stage === "CONFIRM") {
      const titles = {
        1: "Thiết lập dliệu?",
        2: "Xóa Bộ nhớ?",
        3: "Khởi tạo tất cả?"
      };
      bodyEl.innerHTML = `
        <div style="font-family:var(--font-ui); font-size:13.5px; font-weight:800; line-height:1.5; color:#0c150f; padding:4px 4px;">
          <div style="margin-bottom:8px;">${titles[dlg.choice]}</div>
          <div style="font-size:12.5px; font-weight:700;">[=] &nbsp;: Có</div>
          <div style="font-size:12.5px; font-weight:700;">[AC] : Hủy</div>
        </div>
      `;
      leftHint.textContent = "Bấm [=] để xác nhận hoặc [AC] để hủy";
      rightHint.textContent = "Xác nhận RESET";
      return;
    }
    const doneTitles = {
      1: ["Thiết lập dliệu", "Hoàn tất"],
      2: ["Bộ nhớ", "Đã xóa"],
      3: ["Khởi tạo tất cả", "Hoàn tất"]
    };
    const [t1, t2] = doneTitles[dlg.choice] || ["Khởi tạo tất cả", "Hoàn tất"];
    bodyEl.innerHTML = `
      <div style="font-family:var(--font-ui); font-size:13.5px; font-weight:800; line-height:1.5; color:#0c150f; padding:4px 4px;">
        <div>${t1}</div>
        <div style="margin-bottom:8px;">${t2}</div>
        <div style="font-size:12.5px; font-weight:700;">Nhấn : [AC]</div>
      </div>
    `;
    leftHint.textContent = "Bấm [AC] hoặc [=] để quay lại màn hình tính toán";
    rightHint.textContent = "Hoàn tất";
    return;
  }

  // 1. Màn hình MENU
  if (state.mode === "MENU") {
    badgeEl.textContent = state.model === "880" ? "HOME MENU" : "MENU CHẾ ĐỘ";
    bodyEl.innerHTML = `
      <div class="lcd-menu-grid">
        ${MENU_MODES_LIST.map(
          (m, idx) => `
          <div class="lcd-menu-item ${idx === state.menuCursor ? "selected" : ""}" onclick="setCalculatorMode('${m.id}')">
            <span>[${m.code}]</span>
            <span>${m.name}</span>
          </div>`
        ).join("")}
      </div>
    `;
    leftHint.textContent = "Dùng phím số (1-9, A) hoặc mũi tên + [=] để chọn";
    rightHint.textContent = state.model === "880" ? "fx-880BTG" : "fx-580VN X";
    return;
  }

  // 2. Màn hình BẢNG TÍNH (SPREADSHEET LỚP 12)
  if (state.mode === "SHEET") {
    badgeEl.textContent = "8:Bảng tính";
    const sh = state.sheet;
    const cKey = getCellKey(sh.curR, sh.curC);
    const curCell = sh.cells[cKey] || { raw: "", display: "" };

    if (sh.showOptnMenu) {
      bodyEl.innerHTML = `
        <div style="font-family:sans-serif; font-size:11.5px; line-height:1.55; padding:2px;">
          <div style="font-weight:800; border-bottom:1px solid rgba(0,0,0,0.2); margin-bottom:3px;">MENU BẢNG TÍNH (OPTN / TOOLS):</div>
          <div style="cursor:pointer;" onclick="pressCalcKey('1')"><strong>[1] Điền công thức (Fill Formula):</strong> ${sh.fillDialog.formula} ➔ ${sh.fillDialog.range}</div>
          <div style="cursor:pointer;" onclick="pressCalcKey('2')"><strong>[2] Nạp mẫu Thống kê ghép nhóm Lớp 12</strong> (Tính x̄, s)</div>
          <div style="cursor:pointer;" onclick="pressCalcKey('3')"><strong>[3] Nạp mẫu Dãy số truy hồi &amp; Cấp số</strong></div>
        </div>
      `;
      leftHint.textContent = "Bấm phím [1], [2], [3] hoặc [AC] để đóng";
      rightHint.textContent = "OPTN Menu";
      return;
    }

    const startR = Math.max(0, Math.min(sh.curR - 1, sh.rows - 4));
    let rowsHtml = "";
    for (let r = startR; r < Math.min(startR + 4, sh.rows); r++) {
      let colsHtml = `<th>${r + 1}</th>`;
      for (let c = 0; c < 5; c++) {
        const k = getCellKey(r, c);
        const activeCls = r === sh.curR && c === sh.curC ? "active-cell" : "";
        const cellDisp = sh.cells[k] ? sh.cells[k].display : "";
        colsHtml += `<td class="${activeCls}" onclick="selectSheetCell(${r},${c})">${cellDisp}</td>`;
      }
      rowsHtml += `<tr>${colsHtml}</tr>`;
    }

    const bottomBarText = sh.editingCell
      ? `${cKey}: ${sh.editBuffer}█`
      : `${cKey}: ${curCell.raw || "(Trống)"} ${curCell.display ? `= ${curCell.display}` : ""}`;

    bodyEl.innerHTML = `
      <div class="lcd-grid-view">
        <table class="lcd-sheet-table">
          <thead>
            <tr><th>#</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div style="font-size:11px; font-weight:700; margin-top:3px; display:flex; justify-content:space-between;">
          <span>${bottomBarText}</span>
          <span>[OPTN]: Điền CT</span>
        </div>
      </div>
    `;
    leftHint.textContent = "Mũi tên: Di chuyển ô • [=]: Nhập/Lưu • [OPTN]: Điền dãy";
    rightHint.textContent = `Ô ${cKey}`;
    return;
  }

  // 3. Màn hình PHƯƠNG TRÌNH & HỆ PHƯƠNG TRÌNH (MODE 9)
  if (state.mode === "EQN") {
    computeEquationMode();
    badgeEl.textContent = "9:Phương trình";
    const topDesc = state.eqn.subType === "SIMUL"
      ? `Hệ phương trình bậc nhất ${state.eqn.simulUnknowns} ẩn`
      : `Phương trình bậc ${state.eqn.polyDegree}: [${state.eqn.polyCoeffs[state.eqn.polyDegree].join(", ")}]`;
    bodyEl.innerHTML = `
      <div class="lcd-input-line" style="font-size:12.5px; font-weight:700;">${topDesc}</div>
      <div style="font-size:13.5px; font-weight:800; line-height:1.42; width:100%;">
        ${state.eqn.solutionLines.map((line) => {
          const eqIdx = line.indexOf("=");
          if (eqIdx > -1) {
            const lhs = line.slice(0, eqIdx + 1).trim();
            const rhs = line.slice(eqIdx + 1).trim();
            return `<div class="lcd-solve-row"><span>${lhs}</span><span>${rhs}</span></div>`;
          }
          return `<div style="text-align:right;">${line}</div>`;
        }).join("")}
      </div>
    `;
    leftHint.textContent = "Chỉnh hệ số nhanh ở khung bên phải hoặc bấm [=]";
    rightHint.textContent = "S⇔D đổi dạng nghiệm";
    return;
  }

  // 4. Màn hình BẤT PHƯƠNG TRÌNH (MODE A)
  if (state.mode === "INEQ") {
    computeInequalityMode();
    badgeEl.textContent = "A:Bất PT";
    const [a, b, c] = state.ineq.coeffs;
    bodyEl.innerHTML = `
      <div class="lcd-input-line" style="font-size:14px;">${a}x² + (${b})x + (${c}) ${state.ineq.sign} 0</div>
      <div class="lcd-output-line" style="font-size:16.5px;">${state.ineq.resultText}</div>
    `;
    leftHint.textContent = "Bất phương trình bậc 2";
    rightHint.textContent = "Chuẩn Casio";
    return;
  }

  // 5. Màn hình BẢNG GIÁ TRỊ TABLE (MODE 7/8)
  if (state.mode === "TABLE") {
    computeTableMode();
    badgeEl.textContent = "8:Bảng f(x)";
    const previewRows = state.table.rows.slice(state.table.scrollRow, state.table.scrollRow + 4);
    bodyEl.innerHTML = `
      <div style="font-size:11px; font-weight:700; margin-bottom:2px;">f(x)=${state.table.fx} ${state.table.gx ? `| g(x)=${state.table.gx}` : ""}</div>
      <table class="lcd-sheet-table">
        <thead><tr><th>x</th><th>f(x)</th><th>g(x)</th></tr></thead>
        <tbody>
          ${previewRows.map((r) => `<tr><td>${r.x}</td><td>${r.fx}</td><td>${r.gx}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
    leftHint.textContent = `Start=${state.table.start}, End=${state.table.end}, Step=${state.table.step}`;
    rightHint.textContent = `${state.table.rows.length} dòng`;
    return;
  }

  // 6. Màn hình THỐNG KÊ (MODE 6)
  if (state.mode === "STAT") {
    computeStatisticsMode();
    badgeEl.textContent = "6:Thống kê";
    const m = state.stat.metrics;
    bodyEl.innerHTML = `
      <div style="font-family:monospace; font-size:11.5px; line-height:1.45; display:grid; grid-template-columns:1fr 1fr; gap:2px 10px;">
        <div>x̄ = <strong>${m.mean}</strong></div>
        <div>n = <strong>${m.n}</strong></div>
        <div>∑x = <strong>${m.sumX}</strong></div>
        <div>∑x² = <strong>${m.sumX2}</strong></div>
        <div>σx = <strong>${m.sigma}</strong></div>
        <div>sx = <strong>${m.s}</strong></div>
        <div>Q₁ = <strong>${m.q1}</strong> | Med = <strong>${m.med}</strong></div>
        <div>Q₃ = <strong>${m.q3}</strong></div>
      </div>
    `;
    leftHint.textContent = "Thống kê 1 biến kèm cột Tần số (Freq)";
    rightHint.textContent = `Min=${m.minX}, Max=${m.maxX}`;
    return;
  }

  // 7. Màn hình SỐ PHỨC (MODE 2)
  if (state.mode === "CMPLX") {
    computeComplexMode();
    badgeEl.textContent = "2:Số phức i";
    bodyEl.innerHTML = `
      <div class="lcd-input-line" style="font-size:13.5px;">(${state.cmplx.re1} + ${state.cmplx.im1}i) ${state.cmplx.op} (${state.cmplx.re2} + ${state.cmplx.im2}i)</div>
      <div class="lcd-output-line" style="font-size:17px;">${state.cmplx.resultText}</div>
    `;
    leftHint.textContent = state.cmplx.detailText;
    rightHint.textContent = "a+bi ⇔ r∠θ";
    return;
  }

  // 8. Màn hình MA TRẬN & VECTƠ (MODE 4/5)
  if (state.mode === "MATVEC") {
    computeMatrixVectorMode();
    badgeEl.textContent = state.matvec.mode === "MATRIX" ? "4:Ma trận" : "5:Vectơ";
    bodyEl.innerHTML = `
      <div class="lcd-input-line" style="font-size:13px; font-weight:700;">
        ${state.matvec.mode === "MATRIX" ? `Ma trận 2×2 (${state.matvec.op})` : `Vectơ 3D (${state.matvec.vctOp})`}
      </div>
      <div class="lcd-output-line" style="font-size:14.5px; flex-direction:column; align-items:flex-end;">
        ${state.matvec.resultLines.map((l) => `<div>${l}</div>`).join("")}
      </div>
    `;
    leftHint.textContent = "Chỉnh phần tử ở bảng bên phải";
    rightHint.textContent = state.matvec.mode;
    return;
  }

  // 9. Màn hình HỆ ĐẾM (MODE 3: BASE-N)
  if (state.mode === "BASEN") {
    badgeEl.textContent = "3:Hệ đếm";
    const v = Math.trunc(state.basen.valueDec);
    bodyEl.innerHTML = `
      <div style="font-family:monospace; font-size:12px; line-height:1.5;">
        <div><strong>DEC (10):</strong> ${v}</div>
        <div><strong>HEX (16):</strong> ${(v >>> 0).toString(16).toUpperCase()}</div>
        <div><strong>BIN (2) :</strong> ${(v >>> 0).toString(2)}</div>
        <div><strong>OCT (8) :</strong> ${(v >>> 0).toString(8)}</div>
      </div>
    `;
    leftHint.textContent = "Chuyển đổi tức thời DEC / HEX / BIN / OCT";
    rightHint.textContent = "Base-N";
    return;
  }

  // 10. Mặc định: Màn hình PHÉP TÍNH THƯỜNG (MODE 1: CALCULATE)
  badgeEl.textContent = "1:Tính toán";
  if (state.calcDialog) {
    const dlg = state.calcDialog;
    // Màn hình kết quả sau khi bấm [=] trong SOLVE: Hiện phương trình ở trên, x= / L-R= sát trái và giá trị nghiệm sát mép phải y hệt ảnh máy thật!
    if (dlg.stage === "SOLVED") {
      bodyEl.innerHTML = `
        <div class="lcd-input-line" id="lcdInputLine">${formatNaturalTextbookHTML(state.expr, false)}</div>
        <div class="lcd-solve-result-box" id="lcdOutputLine">
          <div class="lcd-solve-row"><span><i class="nt-var">${dlg.varName}</i>=</span><span>${dlg.solvedX}</span></div>
          <div class="lcd-solve-row"><span>L−R=</span><span>${dlg.solvedLR}</span></div>
        </div>
      `;
      leftHint.textContent = "SOLVE hoàn tất • Bấm [=] để dò tiếp hoặc [◀]/[▶]/[AC] để sửa PT";
      rightHint.textContent = "SOLVE Result";
      return;
    }
    // Màn hình báo lỗi Can't Solve chuẩn Casio
    if (dlg.stage === "ERROR") {
      bodyEl.innerHTML = `
        <div class="lcd-solve-result-box" id="lcdInputLine" style="padding-top:8px;">
          <div style="font-weight:900;">Không giải được (Can't Solve)</div>
          <div style="font-size:13px; margin-top:16px;">[AC] &nbsp;: Hủy</div>
        </div>
        <div id="lcdOutputLine"></div>
      `;
      leftHint.textContent = "Phương trình vô nghiệm hoặc ngoài miền hội tụ • Bấm [AC] để quay lại";
      rightHint.textContent = "SOLVE Error";
      return;
    }
    // Màn hình hỏi giá trị biến x = [2] (Chuẩn ảnh chụp thực tế máy fx-580VN X: không hiện con trỏ ở dòng trên, ở góc dưới trái chỉ hiện x = [2] bôi đen!)
    const valDisplayHtml = dlg.stage === "TYPING"
      ? `<span>${dlg.inputVal}<span class="lcd-cursor"></span></span>`
      : `<span class="lcd-invert-val">${dlg.inputVal}</span>`;
    bodyEl.innerHTML = `
      <div class="lcd-input-line" id="lcdInputLine">${formatNaturalTextbookHTML(state.expr, false)}</div>
      <div class="lcd-solve-prompt-line" id="lcdOutputLine">
        <span><i class="nt-var">${dlg.varName}</i></span>
        <span>=</span>
        ${valDisplayHtml}
      </div>
    `;
    leftHint.textContent = dlg.type === "SOLVE"
      ? "SOLVE: Nhập giá trị x ban đầu rồi bấm [=]"
      : `CALC: Nhập giá trị cho biến ${dlg.varName} rồi bấm [=]`;
    rightHint.textContent = dlg.type;
    return;
  }

  const showInputCursor = !state.hasEvaluated;
  bodyEl.innerHTML = `
    <div class="lcd-input-line" id="lcdInputLine">${formatNaturalTextbookHTML(state.expr, showInputCursor)}</div>
    <div class="lcd-output-line" id="lcdOutputLine">${formatNaturalTextbookHTML(state.lastResultText, false)}</div>
  `;
  const formatLabels = ["Chuẩn (Phân số/Căn)", "Số thập phân", "Hỗn số", "Thừa số NT (FACT)"];
  leftHint.textContent = `x=${state.vars.x}, A=${state.vars.A}, Ans=${Number(state.ans.toPrecision(6))}`;
  rightHint.textContent = `Định dạng: ${formatLabels[state.formatIndex]}`;
}

function renderKeylogBar() {
  const box = getCalcEl("keylogStreamBox");
  const countEl = getCalcEl("keylogCount");
  if (!box || !countEl) return;
  countEl.textContent = String(state.keylog.length);
  if (!state.keylog.length) {
    box.innerHTML = `<span class="empty-note">Phím bạn bấm sẽ hiện ở đây để học sinh dễ theo dõi.</span>`;
    return;
  }
  box.innerHTML = state.keylog
    .map(
      (k) => `
    <div class="keycap-badge ${k.cls || ""}">
      ${k.sub ? `<span class="keycap-sub">${k.sub}</span>` : ""}
      <span>${k.label}</span>
    </div>`
    )
    .join(`<span class="klog-sep" aria-hidden="true">›</span>`);
  box.scrollTop = box.scrollHeight;
}

function renderSnapshotStudio() {
  const badge = document.getElementById("stepCountBadge");
  if (badge) badge.textContent = String(state.snapshots.length);

  const listEl = document.getElementById("snapshotStepsList");
  if (!listEl) return;

  listEl.innerHTML = state.snapshots
    .map(
      (s, idx) => `
    <div class="step-card ${s.selected ? "selected-step" : ""}" role="button" tabindex="0" aria-pressed="${s.selected ? "true" : "false"}"
         onclick="toggleStepSelection(${idx})"
         onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();toggleStepSelection(${idx});}">
      <div class="step-card-head">
        <span class="step-no">${idx + 1}</span>
        <span class="step-model">${s.model}</span>
        <span class="step-state">${s.selected ? "Đã chọn" : "Bỏ qua"}</span>
      </div>
      <div class="step-note">${String(s.note).replace(/^Bước\s*\d+:\s*/i, "")}</div>
      <div class="mini-lcd-box">
        <div class="mini-lcd-in">${s.topText}</div>
        <div class="mini-lcd-out">${s.bottomText}</div>
      </div>
      <div class="step-keys">${(s.keys || []).map((k) => `${k.sub ? k.sub + " " : ""}${k.label}`).join(" › ")}</div>
    </div>`
    )
    .join("");

  renderCompositeSnapshotCanvas();
}

function renderAffiliateUI() {
  const ctxBar = document.getElementById("contextualAffiliateBar");
  if (!AFFILIATE_CONFIG.enabled) {
    if (ctxBar) ctxBar.classList.add("hidden");
    return;
  }

  // 1. Thanh gợi ý dưới bảng điều khiển (tự khớp 580 hoặc 880)
  const matched =
    AFFILIATE_CONFIG.products.find((p) => p.modelMatch === state.model) ||
    AFFILIATE_CONFIG.products[0];

  if (matched && ctxBar) {
    document.getElementById("contextAffTitle").textContent = matched.name;
    document.getElementById("contextAffSub").textContent = `${matched.badge}. ${matched.priceHint}`;
    const btnsHtml = [];
    if (matched.shopeeUrl) {
      btnsHtml.push(
        `<a href="${matched.shopeeUrl}" target="_blank" rel="noopener noreferrer" class="btn-shopee">Shopee</a>`
      );
    }
    if (matched.tiktokUrl) {
      btnsHtml.push(
        `<a href="${matched.tiktokUrl}" target="_blank" rel="noopener noreferrer" class="btn-tiktok">TikTok Shop</a>`
      );
    }
    document.getElementById("contextAffButtons").innerHTML = btnsHtml.join("");
  }

  // 2. Danh sách trong tab "Mua máy Casio"
  document.querySelectorAll("[data-aff-filter]").forEach((b) => {
    b.classList.toggle("on", b.getAttribute("data-aff-filter") === state.affiliateFilter);
  });
  const grid = document.getElementById("affiliateShowcaseGrid");
  if (!grid) return;
  const items = AFFILIATE_CONFIG.products.filter(
    (p) => state.affiliateFilter === "all" || p.category === state.affiliateFilter
  );
  grid.innerHTML = items
    .map((p) => {
      const isCurrentModel = p.modelMatch === state.model;
      return `
      <div class="aff-card ${isCurrentModel ? "highlight-model" : ""}">
        <div>
          <div class="aff-title">${p.name}</div>
          <div class="aff-desc">${p.desc}</div>
          <div class="aff-meta">
            <span class="aff-badge">${p.badge}</span>
            <span class="aff-price">${p.priceHint}</span>
            ${isCurrentModel ? `<span class="aff-current">Đang giả lập</span>` : ""}
          </div>
        </div>
        <div class="aff-btn-group">
          ${p.shopeeUrl ? `<a href="${p.shopeeUrl}" target="_blank" rel="noopener noreferrer" class="btn-shopee">Shopee</a>` : ""}
          ${p.tiktokUrl ? `<a href="${p.tiktokUrl}" target="_blank" rel="noopener noreferrer" class="btn-tiktok">TikTok Shop</a>` : ""}
        </div>
      </div>`;
    })
    .join("");
}

/* ============================================================================
 * 12. CÁC HÀM ĐIỀU KHIỂN GIAO DIỆN & TƯƠNG TÁC NGƯỜI DÙNG
 * ============================================================================ */
function set580Color(colorCode) {
  if (!["black", "blue", "pink", "purple"].includes(colorCode)) return;
  state.skinColor = colorCode;
  if (state.model !== "580") {
    state.model = "580";
    const b580 = getCalcEl("btnModel580");
    const b880 = getCalcEl("btnModel880");
    if (b580) b580.classList.add("active");
    if (b880) b880.classList.remove("active");
  }
  try { localStorage.setItem("mathgear-580-color", colorCode); } catch (e) {}
  renderHardwareKeypad();
  const labelMap = { black: "Đen truyền thống", blue: "Xanh Pastel", pink: "Hồng Pastel", purple: "Tím Pastel" };
  showToast(`Đã đổi sang bản fx-580 màu ${labelMap[colorCode]}.`);
}

function switchCalculatorModel(modelCode) {
  state.model = modelCode;
  const b580 = getCalcEl("btnModel580");
  const b880 = getCalcEl("btnModel880");
  if (b580) b580.classList.toggle("active", modelCode === "580");
  if (b880) b880.classList.toggle("active", modelCode === "880");
  renderHardwareKeypad();
  renderAll();
  recordStepSnapshot(`Chuyển sang dòng máy Casio fx-${modelCode === "880" ? "880BTG" : "580VN X"}`);
  showToast(`Đã chuyển sang giao diện 1:1 Casio fx-${modelCode === "880" ? "880BTG" : "580VN X"}!`);
}

function setCalculatorMode(modeId) {
  state.mode = modeId;
  state.calcDialog = null;
  state.sheet.showOptnMenu = false;
  document.querySelectorAll(".mode-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.getAttribute("data-mode") === modeId);
  });
  if (modeId === "SHEET" && Object.keys(state.sheet.cells).length === 0) {
    loadSheetPreset("stat12");
    return;
  }
  recomputeCurrentSpecialMode();
  recordStepSnapshot(`Mở chế độ ${modeId}`);
  renderAll();
}

function toggleAngleUnit() {
  state.angleUnit = state.angleUnit === "D" ? "R" : "D";
  if (state.mode === "CALC" && state.expr) {
    const out = evaluateCasioExpression(state.expr);
    state.lastResultForms = buildResultForms(out.val, out.remainder);
    state.lastResultText = state.lastResultForms.exact;
  }
  renderAll();
  showToast(`Đã đổi đơn vị góc sang ${state.angleUnit === "D" ? "Độ (Degree - D)" : "Radian (R)"}`);
}

function applyDeskTheme(isDark) {
  document.body.classList.toggle("dark-desk", isDark);
  const themeLbl = document.querySelector("#btnThemeToggle .lbl");
  if (themeLbl) themeLbl.textContent = isDark ? "Nền sáng" : "Nền tối";
  const btn = document.getElementById("btnThemeToggle");
  if (btn) {
    btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    btn.setAttribute("aria-checked", isDark ? "true" : "false");
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDark ? "#1C1C1E" : "#FDF0D5");
  if (activePopoutWin && !activePopoutWin.closed && activePopoutWin.document && activePopoutWin.document.body) {
    activePopoutWin.document.body.classList.toggle("dark-desk", isDark);
    activePopoutWin.document.body.style.background = isDark ? "#1C1C1E" : "#FDF0D5";
  }
  try { localStorage.setItem("mathgear-theme", isDark ? "dark" : "light"); } catch (e) {}
}

function toggleDeskTheme() {
  const next = !document.body.classList.contains("dark-desk");
  const btn = document.getElementById("btnThemeToggle");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (btn) {
    btn.classList.remove("theme-spin");
    void btn.offsetWidth;
    if (!reduce) btn.classList.add("theme-spin");
  }

  if (reduce || !document.startViewTransition || !btn) {
    applyDeskTheme(next);
    return;
  }

  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(() => applyDeskTheme(next));
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  }).catch(() => {});
}

function goToHomeView() {
  if (document.body.classList.contains("pip-floating-mode")) {
    togglePiPMode();
  }
  closeOpenSourceModal();
  closeDonateModal();
  switchRightTab("snapshot");
  window.scrollTo({ top: 0, behavior: "smooth" });
  focusCalculatorDesk();
}

function openOfflineGuide() {
  if (document.body.classList.contains("pip-floating-mode")) {
    togglePiPMode();
  }
  switchRightTab("guide");
  if (window.innerWidth > 1040) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    const col = document.getElementById("rightWorkspaceColumn");
    const nav = document.querySelector(".top-navbar");
    const navH = nav && getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
    if (col) {
      const y = Math.max(0, col.getBoundingClientRect().top + window.scrollY - navH - 12);
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }
}

function switchRightTab(tabName) {
  const tabs = ["snapshot", "guide", "shop"];
  tabs.forEach((t) => {
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    const btn = document.getElementById(`tabBtn${cap}`);
    const pane = document.getElementById(`tabPane${cap}`);
    if (btn) btn.classList.toggle("active", t === tabName);
    if (pane) pane.classList.toggle("hidden", t !== tabName);
  });
  if (tabName === "snapshot") renderCompositeSnapshotCanvas();
}

function selectSheetCell(r, c) {
  state.sheet.curR = r;
  state.sheet.curC = c;
  state.sheet.editingCell = false;
  renderAll();
}

function filterAffiliateCategory(cat) {
  state.affiliateFilter = cat;
  renderAffiliateUI();
}

function copyKeylogText() {
  const txt = state.keylog.length
    ? state.keylog.map((k) => `[${k.sub ? k.sub + ":" : ""}${k.label}]`).join(" → ")
    : "[MENU] → [1]";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).catch(() => {});
  } else {
    const ta = document.createElement("textarea");
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
  showToast(`📋 Đã copy chuỗi phím: ${txt}`);
}

function openOpenSourceModal() {
  const m = document.getElementById("openSourceModal");
  if (m) m.classList.remove("hidden");
}

function closeOpenSourceModal() {
  const m = document.getElementById("openSourceModal");
  if (m) m.classList.add("hidden");
}

function openDonateModal() {
  const m = document.getElementById("donateModal");
  if (m) m.classList.remove("hidden");
}

function closeDonateModal() {
  const m = document.getElementById("donateModal");
  if (m) m.classList.add("hidden");
}

function clearKeylogStream() {
  state.keylog = [];
  state.pendingStepKeys = [];
  renderKeylogBar();
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el || window.__initing) return;
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 2800);
}

function renderAll() {
  renderLCD();
  renderKeylogBar();
  renderSnapshotStudio();
  renderAffiliateUI();
}

// Hỗ trợ bấm phím trực tiếp từ bàn phím máy tính
window.addEventListener("keydown", (e) => {
  const ossModal = document.getElementById("openSourceModal");
  const donModal = document.getElementById("donateModal");
  if ((ossModal && !ossModal.classList.contains("hidden")) || (donModal && !donModal.classList.contains("hidden"))) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeOpenSourceModal();
      closeDonateModal();
    }
    return;
  }
  handleCalculatorKeydown(e);
});

// Hỗ trợ chạm thông minh trên toàn bộ vòng D-pad (tránh bấm hụt trên màn hình cảm ứng iPhone/Android)
function handleDpadRingClick(event) {
  if (!event || (event.target && event.target.closest && event.target.closest(".dpad-btn"))) return;
  const ring = event.currentTarget;
  if (!ring || !ring.getBoundingClientRect) return;
  const rect = ring.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = event.clientX - cx;
  const dy = event.clientY - cy;
  let dir = "OK";
  if (Math.hypot(dx, dy) > 10) {
    dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "LEFT" : "RIGHT") : (dy < 0 ? "UP" : "DOWN");
  }
  const btn = ring.querySelector(`[data-dpad="${dir}"]`);
  if (btn) {
    btn.classList.add("pressed");
    setTimeout(() => btn.classList.remove("pressed"), 110);
  }
  pressCalcKey(dir);
}

// Tự động đưa tiêu điểm bàn phím vào máy tính để gõ ngay không cần click khoảng trắng
function focusCalculatorDesk() {
  try { window.focus(); } catch (e) {}
  const shell = getCalcEl("casioHardwareShell");
  if (shell && typeof shell.focus === "function") {
    try { shell.focus({ preventScroll: true }); } catch (e) { shell.focus(); }
  }
}

// Khởi tạo ứng dụng & Đăng ký Service Worker PWA
window.addEventListener("DOMContentLoaded", () => {
  window.__initing = true;
  try { if (localStorage.getItem("mathgear-theme") === "dark") applyDeskTheme(true); const sc = localStorage.getItem("mathgear-580-color"); if (sc && ["black","blue","pink","purple"].includes(sc)) state.skinColor = sc; } catch (e) {}
  renderHardwareKeypad();
  loadSheetPreset("stat12");
  state.mode = "CALC";
  state.snapshots = [];
  loadDemoMultiStepLesson();
  renderAll();
  initHoldToDeleteButton();
  initProgressDownloadButtons();
  // Nhả focus khỏi các ô <select> sau khi chọn để gõ bàn phím ăn ngay vào máy tính
  document.querySelectorAll("select").forEach((sel) => {
    sel.addEventListener("change", () => {
      sel.blur();
      focusCalculatorDesk();
    });
  });
  focusCalculatorDesk();
  setTimeout(focusCalculatorDesk, 120);
  window.__initing = false;

  // Đăng ký Service Worker cho PWA Offline
  if ("serviceWorker" in navigator) {
    try {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    } catch (err) {}
  }
});
window.addEventListener("pageshow", focusCalculatorDesk);
