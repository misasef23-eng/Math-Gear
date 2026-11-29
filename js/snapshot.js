function buildCurrentLCDLinesForSnapshot() {
  if (state.resetDialog) {
    const titles = { 1: "Thiết lập dliệu", 2: "Bộ nhớ", 3: "Khởi tạo tất cả" };
    return {
      modeTitle: "SHIFT + 9 (RESET)",
      topText: titles[state.resetDialog.choice] || "Cài đặt lại",
      bottomText: state.resetDialog.stage === "DONE" ? "Hoàn tất • Nhấn [AC]" : "[=]: Có | [AC]: Hủy",
      extraRows: []
    };
  }
  if (state.mode === "CALC") {
    return {
      modeTitle: `1: Phép tính thường (${state.angleUnit})`,
      topText: formatExprPlainText(state.expr) || "0",
      bottomText: state.lastResultText || "0",
      extraRows: []
    };
  }
  if (state.mode === "SHEET") {
    const sh = state.sheet;
    const cKey = getCellKey(sh.curR, sh.curC);
    const curCell = sh.cells[cKey] || { raw: "", display: "" };
    const gridPreview = [];
    const startR = Math.max(0, Math.min(sh.curR - 1, sh.rows - 4));
    for (let r = startR; r < Math.min(startR + 4, sh.rows); r++) {
      const rowCells = [];
      for (let c = 0; c < 5; c++) {
        const k = getCellKey(r, c);
        const v = sh.cells[k] ? sh.cells[k].display : "";
        rowCells.push(`${k === cKey ? "▶" : ""}${v || "·"}`);
      }
      gridPreview.push(`${r + 1}: ${rowCells.join(" | ")}`);
    }
    return {
      modeTitle: "8: Bảng tính (Spreadsheet Lớp 12)",
      topText: `Ô ${cKey}: ${curCell.raw || "(Trống)"}`,
      bottomText: `Giá trị = ${curCell.display || "0"}`,
      extraRows: gridPreview
    };
  }
  if (state.mode === "EQN") {
    computeEquationMode();
    return {
      modeTitle: state.eqn.subType === "SIMUL"
        ? `9: Hệ PT bậc nhất ${state.eqn.simulUnknowns} ẩn`
        : `9: Phương trình bậc ${state.eqn.polyDegree}`,
      topText: state.eqn.subType === "SIMUL"
        ? `Hệ ${state.eqn.simulUnknowns} ẩn tuyến tính`
        : `Hệ số: [${state.eqn.polyCoeffs[state.eqn.polyDegree].join(", ")}]`,
      bottomText: state.eqn.solutionLines[0] || "",
      extraRows: state.eqn.solutionLines.slice(1)
    };
  }
  if (state.mode === "INEQ") {
    computeInequalityMode();
    return {
      modeTitle: `A: Bất phương trình bậc ${state.ineq.degree}`,
      topText: `${state.ineq.coeffs[0]}x² + (${state.ineq.coeffs[1]})x + (${state.ineq.coeffs[2]}) ${state.ineq.sign} 0`,
      bottomText: state.ineq.resultText,
      extraRows: []
    };
  }
  if (state.mode === "TABLE") {
    computeTableMode();
    const rSlice = state.table.rows.slice(0, 4).map((r) => `x=${r.x} ➔ f(x)=${r.fx}${r.gx ? `, g(x)=${r.gx}` : ""}`);
    return {
      modeTitle: "8: Bảng giá trị TABLE",
      topText: `f(x) = ${state.table.fx}`,
      bottomText: `Miền [${state.table.start}; ${state.table.end}] Step ${state.table.step}`,
      extraRows: rSlice
    };
  }
  if (state.mode === "STAT") {
    computeStatisticsMode();
    const m = state.stat.metrics;
    return {
      modeTitle: "6: Thống kê 1 biến (1-Variable)",
      topText: `n = ${m.n} | x̄ = ${m.mean} | σx = ${m.sigma}`,
      bottomText: `Med = ${m.med} (Q₁=${m.q1}, Q₃=${m.q3})`,
      extraRows: [`∑x = ${m.sumX} | sx = ${m.s} | Min=${m.minX}, Max=${m.maxX}`]
    };
  }
  if (state.mode === "CMPLX") {
    computeComplexMode();
    return {
      modeTitle: "2: Số phức (Complex)",
      topText: `(${state.cmplx.re1}+${state.cmplx.im1}i) ${state.cmplx.op} (${state.cmplx.re2}+${state.cmplx.im2}i)`,
      bottomText: state.cmplx.resultText,
      extraRows: [state.cmplx.detailText]
    };
  }
  if (state.mode === "MATVEC") {
    computeMatrixVectorMode();
    return {
      modeTitle: `4/5: ${state.matvec.mode === "MATRIX" ? "Ma trận" : "Vectơ"}`,
      topText: state.matvec.mode === "MATRIX" ? `Phép toán: ${state.matvec.op}` : `Phép toán: ${state.matvec.vctOp}`,
      bottomText: state.matvec.resultLines[0] || "",
      extraRows: state.matvec.resultLines.slice(1)
    };
  }
  if (state.mode === "BASEN") {
    const v = Math.trunc(state.basen.valueDec);
    return {
      modeTitle: "3: Hệ đếm (Base-N)",
      topText: `DEC = ${v} | HEX = ${(v >>> 0).toString(16).toUpperCase()}`,
      bottomText: `BIN = ${(v >>> 0).toString(2)}`,
      extraRows: [`OCT = ${(v >>> 0).toString(8)}`]
    };
  }
  return {
    modeTitle: "MENU CHẾ ĐỘ",
    topText: "Chọn chế độ tính toán (1 → A)",
    bottomText: MENU_MODES_LIST[state.menuCursor].name,
    extraRows: []
  };
}

function recordStepSnapshot(noteLabel = "") {
  const lcdInfo = buildCurrentLCDLinesForSnapshot();
  const keysUsed = state.pendingStepKeys.length
    ? state.pendingStepKeys.slice(-8)
    : [{ id: "EQUAL", label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }];

  const snap = {
    id: Date.now() + Math.random(),
    stepNum: state.snapshots.length + 1,
    model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
    note: noteLabel || lcdInfo.modeTitle,
    modeTitle: lcdInfo.modeTitle,
    topText: lcdInfo.topText,
    bottomText: lcdInfo.bottomText,
    extraRows: lcdInfo.extraRows || [],
    keys: keysUsed,
    selected: true
  };

  state.snapshots.push(snap);
  if (state.snapshots.length > 15) {
    state.snapshots.shift();
    state.snapshots.forEach((s, idx) => { s.stepNum = idx + 1; });
  }
  state.pendingStepKeys = [];
  syncSelectedSnapshotsToCount();
  renderSnapshotStudio();
}

function captureManualStep() {
  recordStepSnapshot("Ghim màn hình thủ công");
  switchRightTab("snapshot");
  showToast("📸 Đã chụp & ghim bước hiện tại vào bộ xuất ảnh!");
}

function syncSelectedSnapshotsToCount() {
  const n = Number(state.selectedCaptureCount) || 5;
  const total = state.snapshots.length;
  state.snapshots.forEach((s, idx) => {
    s.selected = idx >= Math.max(0, total - n);
  });
}

function toggleSnapshotQR() {
  state.showSnapshotQR = !state.showSnapshotQR;
  const btn = document.getElementById("btnToggleSnapshotQR");
  const lbl = document.getElementById("labelSnapshotQR");
  if (btn) {
    btn.classList.toggle("active-pip", state.showSnapshotQR);
    btn.setAttribute("aria-pressed", state.showSnapshotQR ? "true" : "false");
  }
  if (lbl) lbl.textContent = state.showSnapshotQR ? "QR: Bật" : "QR: Tắt";
  renderCompositeSnapshotCanvas();
  showToast(state.showSnapshotQR ? "Đã bật thẻ mã QR truy cập MathGear trên ảnh xuất ra." : "Đã tắt thẻ mã QR trên ảnh xuất ra.");
}

function updateSnapshotSelectionCount(val) {
  state.selectedCaptureCount = Number(val) || 5;
  syncSelectedSnapshotsToCount();
  renderSnapshotStudio();
}

function changeCaptureTriggerMode(val) {
  state.captureTrigger = val;
  showToast(
    val === "everykey"
      ? "Đã bật chế độ: Tự chụp sau TỪNG phím bấm!"
      : "Đã bật chế độ: Tự chụp theo mốc [= / EXE / Đổi chế độ]!"
  );
}

function toggleStepSelection(idx) {
  if (state.snapshots[idx]) {
    state.snapshots[idx].selected = !state.snapshots[idx].selected;
    renderSnapshotStudio();
  }
}

let deletedSnapshotsBackup = null;
let holdDeleteResetTimer = null;

function clearAllSnapshots() {
  deletedSnapshotsBackup = state.snapshots.map((s) => Object.assign({}, s));
  state.snapshots = [];
  state.pendingStepKeys = [];
  recordStepSnapshot("Bước khởi tạo");
  showToast("Đã xóa các bước đã ghim. Bấm Hoàn tác nếu cần khôi phục.");
}

function restoreClearedSnapshots() {
  if (!deletedSnapshotsBackup || !deletedSnapshotsBackup.length) return;
  state.snapshots = deletedSnapshotsBackup;
  deletedSnapshotsBackup = null;
  syncSelectedSnapshotsToCount();
  renderSnapshotStudio();
  showToast("Đã hoàn tác toàn bộ các bước đã ghim.");
}

function initHoldToDeleteButton() {
  const btn = document.getElementById("btnHoldClearSteps");
  const done = document.getElementById("holdDelStepsDone");
  const undo = document.getElementById("btnUndoClearSteps");
  if (!btn || !done || !undo || btn.dataset.bound === '1') return;
  btn.dataset.bound = '1';

  const rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOLD_MS = 1000;
  let p = 0, raf = 0, last = 0, holding = false, finished = false;

  const setProgress = (v) => {
    p = v;
    btn.style.setProperty("--p", v.toFixed(4));
  };

  const resetControlUI = () => {
    if (holdDeleteResetTimer) {
      clearTimeout(holdDeleteResetTimer);
      holdDeleteResetTimer = null;
    }
    finished = false;
    holding = false;
    setProgress(0);
    btn.classList.remove("is-holding", "is-gone");
    btn.removeAttribute("tabindex");
    done.classList.remove("is-on");
  };

  const completeHold = () => {
    holding = false;
    finished = true;
    raf = 0;
    last = 0;
    btn.classList.remove("is-holding");
    btn.classList.add("is-gone");
    btn.setAttribute("tabindex", "-1");
    done.classList.add("is-on");
    clearAllSnapshots();
    if (holdDeleteResetTimer) clearTimeout(holdDeleteResetTimer);
    holdDeleteResetTimer = setTimeout(resetControlUI, 6500);
  };

  const tick = (now) => {
    if (!btn.isConnected) return;
    const dt = now - (last || now);
    last = now;
    if (holding) setProgress(Math.min(1, p + dt / HOLD_MS));
    else setProgress(Math.max(0, p - dt / (HOLD_MS / 2.4)));
    btn.style.setProperty("--shake", holding && p > 0.55 && !rm ? "running" : "paused");
    if (p >= 1 && holding) {
      completeHold();
      return;
    }
    if (holding || p > 0) raf = requestAnimationFrame(tick);
    else { raf = 0; last = 0; }
  };

  const startHold = () => {
    if (finished) return;
    holding = true;
    btn.classList.add("is-holding");
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  };

  const stopHold = () => {
    holding = false;
    btn.classList.remove("is-holding");
    if (!raf && p > 0) raf = requestAnimationFrame(tick);
  };

  btn.addEventListener("pointerdown", (e) => {
    if (e.button === 0) {
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      startHold();
    }
  });
  btn.addEventListener("pointerup", stopHold);
  btn.addEventListener("pointercancel", stopHold);
  btn.addEventListener("lostpointercapture", stopHold);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) startHold();
    }
  });
  btn.addEventListener("keyup", (e) => {
    if (e.key === " " || e.key === "Enter") stopHold();
  });
  btn.addEventListener("blur", stopHold);
  btn.addEventListener("click", (e) => e.preventDefault());

  undo.addEventListener("click", () => {
    restoreClearedSnapshots();
    resetControlUI();
  });
}

function bindProgressDownloadButton(wrapId, triggerExportFn) {
  const root = document.getElementById(wrapId);
  if (!root || root.dataset.bound === "1") return;
  root.dataset.bound = "1";
  const btn = root.querySelector(".dl-prog-btn");
  const pct = root.querySelector(".dl-pct");
  if (!btn || !pct) return;

  const rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DUR = rm ? 320 : 1050;
  let raf = 0, timers = [], t0 = 0;

  const later = (fn, ms) => {
    timers.push(setTimeout(() => { if (root.isConnected) fn(); }, ms));
  };
  const clearAll = () => {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const setVal = (v) => {
    btn.style.setProperty("--p", v.toFixed(4));
    pct.textContent = Math.round(v * 100) + "%";
  };
  const curve = (x) => Math.min(1, x + Math.sin(x * Math.PI * 3) * 0.04 * (1 - x));
  const reset = () => {
    clearAll();
    root.dataset.state = "idle";
    setVal(0);
  };
  const finish = () => {
    try { triggerExportFn(); } catch (e) {}
    root.dataset.state = "fold";
    later(() => { root.dataset.state = "done"; }, rm ? 80 : 480);
    later(reset, rm ? 1400 : 2500);
  };
  const step = (now) => {
    if (!root.isConnected) return;
    const x = Math.min(1, (now - t0) / DUR);
    setVal(curve(x));
    if (x < 1) raf = requestAnimationFrame(step);
    else finish();
  };

  btn.addEventListener("click", () => {
    const s = root.dataset.state;
    if (s === "run") {
      reset();
      return;
    }
    if (s !== "idle") {
      reset();
      return;
    }
    clearAll();
    setVal(0);
    root.dataset.state = "run";
    later(() => {
      t0 = performance.now();
      raf = requestAnimationFrame(step);
    }, rm ? 0 : 150);
  });
}

function initProgressDownloadButtons() {
  bindProgressDownloadButton("dlWrapPNG", exportSnapshotPNG);
  bindProgressDownloadButton("dlWrapPDF", exportSnapshotPDF);
}


// Nạp chuỗi 5 bước hướng dẫn mẫu cho học sinh / giáo viên test xuất ảnh ngay
function loadDemoMultiStepLesson() {
  state.snapshots = [
    {
      id: 1,
      stepNum: 1,
      model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
      note: "Bước 1: Mở chế độ Bảng tính Lớp 12",
      modeTitle: "MENU ➔ 8: Bảng tính (Spreadsheet)",
      topText: "Chọn biểu tượng [8: Bảng tính]",
      bottomText: "Mở bảng 5 cột A, B, C, D, E",
      extraRows: [],
      keys: [
        { label: state.model === "880" ? "HOME" : "MENU", sub: "", cls: "" },
        { label: "8", sub: "SHEET", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }
      ],
      selected: true
    },
    {
      id: 2,
      stepNum: 2,
      model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
      note: "Bước 2: Nhập cột Giá trị đại diện (Cột A) & Tần số (Cột B)",
      modeTitle: "8: Bảng tính (Spreadsheet)",
      topText: "Ô A1..A5: 15, 25, 35, 45, 55",
      bottomText: "Ô B1..B5: 4, 8, 15, 10, 3",
      extraRows: ["1: 15 | 4 | ·", "2: 25 | 8 | ·", "3: 35 | 15 | ·"],
      keys: [
        { label: "1", sub: "", cls: "" },
        { label: "5", sub: "", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" },
        { label: "▶", sub: "", cls: "" },
        { label: "4", sub: "", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }
      ],
      selected: true
    },
    {
      id: 3,
      stepNum: 3,
      model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
      note: "Bước 3: Mở Điền công thức (Fill Formula) cho C1:C5",
      modeTitle: "OPTN ➔ 1: Điền công thức",
      topText: "Form = A1*B1",
      bottomText: "Phạm vi: C1:C5",
      extraRows: ["Tự động tính tích xi * ni cho cả 5 nhóm"],
      keys: [
        { label: state.model === "880" ? "TOOLS" : "OPTN", sub: "", cls: "" },
        { label: "1", sub: "Fill Form", cls: "" },
        { label: "A1*B1", sub: "Công thức", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }
      ],
      selected: true
    },
    {
      id: 4,
      stepNum: 4,
      model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
      note: "Bước 4: Tính tổng tần số N tại B6 và tổng tích tại C6",
      modeTitle: "8: Bảng tính (Spreadsheet)",
      topText: "Ô B6: =Sum(B1:B5) ➔ 40",
      bottomText: "Ô C6: =Sum(C1:C5) ➔ 1400",
      extraRows: ["6: · | 40 | 1400"],
      keys: [
        { label: "ALPHA", sub: "=", cls: "k-alpha" },
        { label: "OPTN", sub: "Sum(", cls: "" },
        { label: "B1:B5)", sub: "", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }
      ],
      selected: true
    },
    {
      id: 5,
      stepNum: 5,
      model: state.model === "880" ? "fx-880BTG" : "fx-580VN X",
      note: "Bước 5: Tính số trung bình mẫu ghép nhóm x̄ = C6/B6",
      modeTitle: "8: Bảng tính (Kết quả cuối)",
      topText: "Ô D1: =C6/B6",
      bottomText: "x̄ = 35 | Độ lệch chuẩn s = 10.6066",
      extraRows: ["Hoàn tất bài toán thống kê ghép nhóm Lớp 12!"],
      keys: [
        { label: "ALPHA", sub: "=", cls: "k-alpha" },
        { label: "C6", sub: "", cls: "" },
        { label: "÷", sub: "", cls: "" },
        { label: "B6", sub: "", cls: "" },
        { label: state.model === "880" ? "EXE" : "=", sub: "", cls: "k-equal" }
      ],
      selected: true
    }
  ];
  renderSnapshotStudio();
  showToast("✨ Đã nạp chuỗi 5 bước mẫu kèm ô QR truy cập MathGear!");
}

// Ma trận QR V4-M chuẩn ISO 18004 cho https://misasef23-eng.github.io/Math-Gear/ (100% Offline, đã kiểm chứng)
const MATHGEAR_SITE_QR = [
  "111111100001011101111111001111111",
  "100000101101101100111011101000001",
  "101110100010011101110111101011101",
  "101110100001011011111111101011101",
  "101110101001011011101010101011101",
  "100000100001110110111111101000001",
  "111111101010101010101010101111111",
  "000000000001111101010111000000000",
  "101010100010110011001100000010010",
  "110000011101010001001100111100011",
  "001001100100001010101010011100111",
  "110111010100111001101111000010000",
  "001001100111001010111010111001010",
  "000100011110101111111111111001001",
  "101000111100011111011101110101111",
  "101010011100110011101100101000010",
  "101111101011100111011111111001000",
  "011011010001000010001010111100010",
  "010100100001001001000100001000111",
  "101111000111100110011000000110001",
  "011011111011110000000000111011010",
  "001110000100101100010101001000011",
  "100010101111110000100110010110111",
  "010101011011111101110100100010011",
  "101110100100001001001111111110000",
  "000000001110101011101110100011011",
  "111111100101101010100011101010101",
  "100000100100110101111110100010001",
  "101110101110001110111010111111010",
  "101110100110011111111110000011111",
  "101110101000001110011110000010101",
  "100000100000111011001111110011010",
  "111111101110010111011110100010011"
];

function drawMathGearQRCard(ctx, x, y, cardW, cardH) {
  ctx.fillStyle = "#FFF9EC";
  roundRect(ctx, x, y, cardW, cardH, 12);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#669BBC";
  ctx.stroke();

  const qrSize = MATHGEAR_SITE_QR.length;
  const boxOuter = 166;
  const padQuiet = 12;
  const qrX = x + 18;
  const qrY = y + Math.round((cardH - boxOuter) / 2);

  ctx.fillStyle = "#ffffff";
  roundRect(ctx, qrX, qrY, boxOuter, boxOuter, 10);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "#E2CFA9";
  ctx.stroke();

  const cell = (boxOuter - padQuiet * 2) / qrSize;
  ctx.fillStyle = "#003049";
  for (let r = 0; r < qrSize; r++) {
    const rowStr = MATHGEAR_SITE_QR[r];
    for (let c = 0; c < qrSize; c++) {
      if (rowStr[c] === "1") {
        ctx.fillRect(
          qrX + padQuiet + c * cell,
          qrY + padQuiet + r * cell,
          cell + 0.18,
          cell + 0.18
        );
      }
    }
  }

  const tx = qrX + boxOuter + 18;
  const maxTw = x + cardW - tx - 14;

  ctx.font = "bold 11px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  const badgeLabel = "MATHGEAR";
  const badgeW = Math.ceil(ctx.measureText(badgeLabel).width) + 22;
  ctx.fillStyle = "#669BBC";
  roundRect(ctx, tx, qrY + 8, badgeW, 22, 11);
  ctx.fill();
  ctx.fillStyle = "#003049";
  ctx.fillText(badgeLabel, tx + 11, qrY + 23);

  ctx.fillStyle = "#003049";
  ctx.font = "800 15.5px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Quét mã để bấm thử", tx, qrY + 56, maxTw);
  ctx.fillText("ngay trên điện thoại!", tx, qrY + 76, maxTw);

  ctx.fillStyle = "#2C536A";
  ctx.font = "500 11.5px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  ctx.fillText("• Giả lập fx-580 & fx-880 1:1", tx, qrY + 104, maxTw);
  ctx.fillText("• Cài về máy dùng 100% Offline", tx, qrY + 123, maxTw);
  ctx.fillText("• Miễn phí & Mã nguồn mở", tx, qrY + 142, maxTw);

  ctx.fillStyle = "#003049";
  ctx.font = "bold 10.5px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Mở Camera hoặc Zalo để quét QR", tx, qrY + 162, maxTw);
}

// Vẽ Canvas tổng hợp độ nét cao (2x Retina) trực quan như máy thật
function renderCompositeSnapshotCanvas() {
  const canvas = document.getElementById("snapshotExportCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const activeSteps = state.snapshots.filter((s) => s.selected);
  const stepsToDraw = activeSteps.length ? activeSteps : state.snapshots.slice(-1);

  const layoutEl = document.getElementById("selectSnapshotLayout");
  const layoutMode = layoutEl ? layoutEl.value : "grid2";

  const scale = 2; // 2x High-DPI
  let cols = 2;
  if (layoutMode === "horizontal") cols = Math.min(stepsToDraw.length, 5) || 1;
  if (layoutMode === "vertical" || stepsToDraw.length === 1) cols = 1;

  const rows = Math.ceil(stepsToDraw.length / cols) || 1;
  const cardW = layoutMode === "horizontal" ? 285 : cols === 1 ? 560 : 430;
  const cardH = 225;
  const gapX = 24;
  const gapY = 22;
  const padX = 26;
  const headerH = 68;
  const footerH = 34;

  const logicalW = padX * 2 + cols * cardW + (cols - 1) * gapX;
  const logicalH = headerH + rows * cardH + (rows - 1) * gapY + footerH;

  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  ctx.save();
  ctx.scale(scale, scale);

  // Nền bảng hướng dẫn
  ctx.fillStyle = "#FDF0D5";
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Thanh tiêu đề trên cùng
  ctx.fillStyle = "#FFF9EC";
  ctx.fillRect(0, 0, logicalW, 54);
  ctx.fillStyle = "#C1121F";
  ctx.fillRect(0, 0, 6, 54);
  ctx.fillStyle = "#003049";
  ctx.font = "bold 16px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  const modelTitle = state.model === "880" ? "MathGear fx-880BTG" : "MathGear fx-580VN X";
  ctx.fillText(`Hướng dẫn bấm máy ${modelTitle}: ${stepsToDraw.length} bước`, padX, 24);
  ctx.fillStyle = "#2C536A";
  ctx.font = "12px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Mỗi bước gồm chuỗi phím cần bấm và màn hình hiển thị tương ứng.", padX, 43);

  // Vẽ từng thẻ bước
  stepsToDraw.forEach((step, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = padX + c * (cardW + gapX);
    const y = headerH + r * (cardH + gapY);

    // Khung thân máy thu nhỏ của bước
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, x, y, cardW, cardH, 12);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "#E2CFA9";
    ctx.stroke();

    // Header Bước
    ctx.fillStyle = "#003049";
    ctx.font = "bold 12.5px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
    ctx.fillText(`Bước ${idx + 1}: ${step.note.replace(/^Bước\s*\d+:\s*/i, "")}`.slice(0, 64), x + 12, y + 16);

    // 1. Dải nút bấm vật lý (Key Sequence)
    ctx.fillStyle = "#2C536A";
    ctx.font = "600 10.5px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Thao tác bấm:", x + 12, y + 45);

    let kx = x + 94;
    const ky = y + 31;
    (step.keys || []).forEach((k, kIdx) => {
      const labelTxt = String(k.label || "");
      const kw = Math.max(30, labelTxt.length * 7.5 + 14);
      if (kx + kw > x + cardW - 12) return;

      // Nhãn phụ SHIFT/ALPHA phía trên nút
      if (k.sub) {
        ctx.fillStyle = "#003049";
        ctx.font = "bold 8.5px sans-serif";
        ctx.fillText(k.sub, kx + 2, ky - 2);
      }

      // Thân nút bấm
      ctx.fillStyle = k.cls === "k-shift" ? "#669BBC" : k.cls === "k-alpha" ? "#C1121F" : k.cls === "k-equal" ? "#2b2e37" : "#6c6d72";
      roundRect(ctx, kx, ky, kw, 20, 5);
      ctx.fill();

      ctx.fillStyle = k.cls === "k-shift" ? "#0f172a" : "#ffffff";
      ctx.font = "bold 10.5px monospace";
      ctx.fillText(labelTxt, kx + 6, ky + 14);

      kx += kw + 4;
      if (kIdx < step.keys.length - 1 && kx + 12 < x + cardW - 12) {
        ctx.fillStyle = "#95969a";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText("›", kx + 1, ky + 14);
        kx += 13;
      }
    });

    // 2. Màn hình LCD Casio thật
    const lcdX = x + 12;
    const lcdY = y + 58;
    const lcdW = cardW - 24;
    const lcdH = cardH - 70;

    // Viền đen màn hình LCD
    ctx.fillStyle = "#003049";
    roundRect(ctx, lcdX, lcdY, lcdW, lcdH, 8);
    ctx.fill();

    // Mặt kính tinh thể lỏng LCD xanh xám Casio
    ctx.fillStyle = "#c8d7b8";
    roundRect(ctx, lcdX + 5, lcdY + 5, lcdW - 10, lcdH - 10, 5);
    ctx.fill();

    // Thanh trạng thái LCD (Chuẩn ký hiệu máy thật: √■  [D]  ▲▼)
    ctx.fillStyle = "#111c14";
    ctx.font = "bold 9.5px monospace";
    ctx.fillText(`S   A   M   STO   √■   [${state.angleUnit}]`, lcdX + 12, lcdY + 18);

    ctx.strokeStyle = "rgba(17, 28, 20, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lcdX + 10, lcdY + 24);
    ctx.lineTo(lcdX + lcdW - 10, lcdY + 24);
    ctx.stroke();

    // Dòng biểu thức nhập (Input Line)
    ctx.fillStyle = "#111c14";
    ctx.font = "bold 13.5px 'Cambria Math', monospace";
    const topLineClipped = String(step.topText || "").slice(0, 48);
    ctx.fillText(topLineClipped, lcdX + 12, lcdY + 45);

    // Các dòng phụ (nếu là Bảng tính / Hệ PT / Bảng TABLE)
    if (step.extraRows && step.extraRows.length) {
      ctx.font = "11px monospace";
      ctx.fillStyle = "#273b2c";
      step.extraRows.slice(0, 3).forEach((rowStr, rIdx) => {
        ctx.fillText(String(rowStr).slice(0, 52), lcdX + 12, lcdY + 64 + rIdx * 15);
      });
    }

    // Dòng kết quả (Output Line căn phải)
    ctx.fillStyle = "#0b140d";
    ctx.font = "bold 16px 'Cambria Math', monospace";
    const outTxt = String(step.bottomText || "");
    const textWidth = ctx.measureText(outTxt).width;
    const outX = Math.max(lcdX + 12, lcdX + lcdW - 14 - textWidth);
    ctx.fillText(outTxt, outX, lcdY + lcdH - 14);
  });

  // Nếu bố cục lưới 2 cột đang lẻ bước (ví dụ 5 bước -> 3 hàng), tự động điền ô cuối bằng thẻ QR truy cập MathGear
  if (state.showSnapshotQR && cols === 2 && stepsToDraw.length % 2 === 1) {
    const qrIdx = stepsToDraw.length;
    const qrR = Math.floor(qrIdx / cols);
    const qrC = qrIdx % cols;
    const qx = padX + qrC * (cardW + gapX);
    const qy = headerH + qrR * (cardH + gapY);
    drawMathGearQRCard(ctx, qx, qy, cardW, cardH);
  }

  // Chân trang gọn gàng
  ctx.fillStyle = "#2C536A";
  ctx.font = "600 11px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  ctx.fillText("MathGear • Giả lập máy tính khoa học fx-580 & fx-880 chạy Offline miễn phí", padX, logicalH - 12);

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// 1. Xuất ảnh PNG nét cao
function exportSnapshotPNG() {
  renderCompositeSnapshotCanvas();
  const canvas = document.getElementById("snapshotExportCanvas");
  const dataUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `mathgear-${state.model}-steps-${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast("🖼️ Đã tải xuống ảnh PNG độ nét cao!");
}

// 2. Copy ảnh trực tiếp vào Clipboard
function copySnapshotToClipboard() {
  renderCompositeSnapshotCanvas();
  const canvas = document.getElementById("snapshotExportCanvas");
  if (navigator.clipboard && window.ClipboardItem) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      navigator.clipboard
        .write([new ClipboardItem({ "image/png": blob })])
        .then(() => {
          showToast("📋 Đã copy ảnh chụp các bước vào Clipboard! Bạn có thể Ctrl+V vào Word / Zalo ngay.");
        })
        .catch(() => {
          fallbackCopyKeylogWithNotice();
        });
    }, "image/png");
  } else {
    fallbackCopyKeylogWithNotice();
  }
}

function fallbackCopyKeylogWithNotice() {
  copyKeylogText();
  showToast("📋 Đã copy chuỗi phím bấm! Với ảnh, hãy bấm chuột phải vào ảnh xem trước chọn 'Sao chép hình ảnh' hoặc bấm 'Tải PNG'.");
}

// 3. Xuất file PDF chuẩn A4 100% Offline (Không cần thư viện ngoài hay mạng Internet!)
function generateOfflinePDFBlobFromCanvas(canvas) {
  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const base64 = jpegDataUrl.split(",")[1];
  const binStr = atob(base64);
  const imgBytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    imgBytes[i] = binStr.charCodeAt(i);
  }

  const imgW = canvas.width;
  const imgH = canvas.height;
  // Khổ trang A4 ngang hoặc dọc tùy tỷ lệ ảnh
  const pageW = imgW >= imgH ? 842 : 595;
  const pageH = imgW >= imgH ? 595 : 842;
  const margin = 28;
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const scale = Math.min(availW / imgW, availH / imgH);
  const drawW = (imgW * scale).toFixed(2);
  const drawH = (imgH * scale).toFixed(2);
  const drawX = ((pageW - imgW * scale) / 2).toFixed(2);
  const drawY = (pageH - margin - imgH * scale).toFixed(2);

  const contentStream = `q\n${drawW} 0 0 ${drawH} ${drawX} ${drawY} cm\n/Im0 Do\nQ\n`;

  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [];
  let byteLength = 0;

  const pushStr = (s) => {
    const arr = encoder.encode(s);
    chunks.push(arr);
    byteLength += arr.length;
  };
  const pushBytes = (arr) => {
    chunks.push(arr);
    byteLength += arr.length;
  };
  const markObj = (id) => {
    offsets[id] = byteLength;
  };

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  markObj(1);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  markObj(2);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  const linkRectX1 = Number(drawX).toFixed(2);
  const linkRectY1 = Number(drawY).toFixed(2);
  const linkRectX2 = (Number(drawX) + Number(drawW)).toFixed(2);
  const linkRectY2 = (Number(drawY) + Math.max(24, Number(drawH) * 0.06)).toFixed(2);

  markObj(3);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R] >>\nendobj\n`
  );

  markObj(4);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr("\nendstream\nendobj\n");

  const contentBytes = encoder.encode(contentStream);
  markObj(5);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr("\nendstream\nendobj\n");

  markObj(6);
  pushStr(
    `6 0 obj\n<< /Type /Annot /Subtype /Link /Rect [${linkRectX1} ${linkRectY1} ${linkRectX2} ${linkRectY2}] /Border [0 0 0] /A << /S /URI /URI (https://misasef23-eng.github.io/Math-Gear/) >> >>\nendobj\n`
  );

  const xrefOffset = byteLength;
  pushStr("xref\n0 7\n0000000000 65535 f \n");
  for (let i = 1; i <= 6; i++) {
    const off = String(offsets[i]).padStart(10, "0");
    pushStr(`${off} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: "application/pdf" });
}

function exportSnapshotPDF() {
  renderCompositeSnapshotCanvas();
  const canvas = document.getElementById("snapshotExportCanvas");
  const pdfBlob = generateOfflinePDFBlobFromCanvas(canvas);
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mathgear-${state.model}-huong-dan-${Date.now()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showToast("📄 Đã xuất và tải xuống file PDF hướng dẫn bấm máy (100% Offline)!");
}

/* ============================================================================
 * 10. CHẾ ĐỘ PICTURE-IN-PICTURE (PIP TRONG TRANG & CỬA SỔ NỔI OS)
 * ============================================================================ */
