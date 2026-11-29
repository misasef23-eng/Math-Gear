function togglePiPMode() {
  document.body.classList.toggle("pip-floating-mode");
  const isPip = document.body.classList.contains("pip-floating-mode");
  const btn = document.getElementById("btnTogglePiP");
  if (btn) {
    btn.classList.toggle("active-pip", isPip);
    const pipLbl = btn.querySelector(".lbl");
    if (pipLbl) pipLbl.textContent = isPip ? "Thoát chế độ tối giản" : "Chế độ tối giản";
  }
  showToast(
    isPip
      ? "Đã bật Chế độ tối giản: chỉ giữ máy tính và chuỗi phím để tập trung học và giảng bài."
      : "Đã mở lại trang đầy đủ."
  );
}

let activePopoutWin = null;

function getCalcEl(id) {
  return document.getElementById(id) || (activePopoutWin && !activePopoutWin.closed ? activePopoutWin.document.getElementById(id) : null);
}

function handleCalculatorKeydown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA")) {
    return;
  }
  if (e.key === "^" || (e.shiftKey && e.code === "Digit6")) { e.preventDefault(); pressCalcKey("POWN"); return; }
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pressCalcKey(e.key); return; }
  const map = {
    "+": "ADD", "-": "SUB", "*": "MUL", "/": "FRAC", "^": "POWN",
    "(": "LPAREN", ")": "RPAREN", ".": "DOT", ",": "DOT", "%": "PERCENT",
    "Enter": "EQUAL", "=": "EQ_SIGN",
    "Backspace": "DEL", "Delete": "DEL", "Escape": "AC",
    "ArrowUp": "UP", "ArrowDown": "DOWN", "ArrowLeft": "LEFT", "ArrowRight": "RIGHT",
    "x": "VAR_X", "X": "VAR_X", "y": "VAR_Y", "Y": "VAR_Y", "z": "VAR_Z", "Z": "VAR_Z",
    "s": "SHIFT", "S": "SHIFT", "a": "ALPHA", "A": "ALPHA",
    "f": "SD", "F": "SD"
  };
  if (map[e.key]) {
    e.preventDefault();
    pressCalcKey(map[e.key]);
  }
}

function bridgeWindowFunctionsToPiP(targetWin) {
  const fnNames = [
    "pressCalcKey", "handleDpadRingClick", "toggleAngleUnit", "setCalculatorMode", "switchCalculatorModel", "set580Color",
    "copyKeylogText", "clearKeylogStream", "togglePiPMode", "selectSheetCell",
    "captureManualStep"
  ];
  fnNames.forEach((fn) => {
    if (typeof window[fn] === "function") {
      targetWin[fn] = window[fn];
    }
  });
  targetWin.addEventListener("keydown", handleCalculatorKeydown);
}

function mountCalcColumnIntoFloatingWindow(pipWin) {
  const styleLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((el) => (el.tagName === "LINK" && el.href ? `<link rel="stylesheet" href="${el.href}" />` : el.outerHTML))
    .join("\n");
  const pipExtraCss = `
    <style>
      html, body {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
      }
      body.pip-window-host {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        padding: 6px 8px;
        box-sizing: border-box;
      }
      body.pip-window-host.pip-show-extras {
        overflow-y: auto;
      }
      .pip-mini-toolbar {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 4px;
        flex: none;
        font-size: 11.5px;
      }
      .pip-mini-btn {
        border: 1.5px solid var(--line-strong);
        background: var(--surface);
        color: var(--ink);
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .pip-mini-btn:hover {
        border-color: var(--ink);
      }
      .pip-fit-viewport {
        flex: 1;
        width: 100%;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        overflow: hidden;
        position: relative;
      }
      body.pip-window-host.pip-show-extras .pip-fit-viewport {
        overflow: visible;
      }
      .pip-scale-stage {
        transform-origin: top center;
        will-change: transform;
      }
      body.pip-window-host:not(.pip-show-extras) .keylog-card,
      body.pip-window-host:not(.pip-show-extras) .external-hud-card,
      body.pip-window-host .pip-floating-banner {
        display: none !important;
      }
      body.pip-window-host .calc-column {
        width: 420px;
        max-width: 420px;
        gap: 8px;
        padding: 2px 0 8px 0;
      }
      body.pip-window-host .casio-shell {
        box-shadow:
          0 0 0 1px #090b0f,
          0 0 0 4.5px #d9dfe9,
          0 12px 24px -10px rgba(10, 18, 40, 0.45);
      }
    </style>
  `;

  pipWin.document.head.innerHTML = `<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MathGear — Cửa sổ máy tính nổi</title>${styleLinks}${pipExtraCss}`;
  pipWin.document.body.className = document.body.className + " pip-window-host";
  pipWin.document.body.style.background = document.body.classList.contains("dark-desk") ? "#1C1C1E" : "#FDF0D5";

  bridgeWindowFunctionsToPiP(pipWin);

  // Thanh điều khiển siêu gọn phía trên cửa sổ nổi (Bật/tắt log & biến + Thu hồi về trang chính)
  const miniBar = pipWin.document.createElement("div");
  miniBar.className = "pip-mini-toolbar";
  miniBar.innerHTML = `
    <button type="button" class="pip-mini-btn" id="pipToggleExtrasBtn">Hiện log &amp; biến</button>
    <span style="font-size:11px; font-weight:700; opacity:0.75;" id="pipScaleReadout">Tự vừa màn hình</span>
    <button type="button" class="pip-mini-btn" id="pipCloseBackBtn">Về trang chính</button>
  `;
  pipWin.document.body.appendChild(miniBar);

  const viewportWrap = pipWin.document.createElement("div");
  viewportWrap.className = "pip-fit-viewport";
  const scaleStage = pipWin.document.createElement("div");
  scaleStage.className = "pip-scale-stage";
  viewportWrap.appendChild(scaleStage);
  pipWin.document.body.appendChild(viewportWrap);

  const calcCol = document.querySelector(".calc-column");
  const placeholder = document.createElement("div");
  placeholder.id = "pipReturnPlaceholder";
  placeholder.className = "calc-column";
  placeholder.style.minHeight = "420px";
  placeholder.style.justifyContent = "center";
  placeholder.style.alignItems = "center";
  placeholder.style.textAlign = "center";
  placeholder.innerHTML = `
    <div style="background:var(--surface); border:2px solid var(--line); padding:24px; border-radius:28px; max-width:360px;">
      <div style="font-size:16px; font-weight:800; margin-bottom:8px;">Máy tính đang tách ra cửa sổ nổi</div>
      <p style="font-size:13px; color:var(--ink-2); margin-bottom:16px;">
        Cửa sổ nổi tự động co giãn vừa khít toàn bộ thân máy trên mọi kích thước màn hình. Mọi thao tác vẫn đồng bộ trực tiếp với trang chính.
      </p>
      <button type="button" class="tool-btn primary-btn" id="btnRecallPiP">Đưa máy tính về lại trang chính</button>
    </div>
  `;
  calcCol.parentNode.insertBefore(placeholder, calcCol);
  scaleStage.appendChild(calcCol);

  // Hàm tự động tính tỷ lệ scale để hiển thị trọn vẹn 100% máy tính từ đầu tới cuối trên mọi màn hình
  const fitCalcToFloatingViewport = () => {
    if (!pipWin || pipWin.closed) return;
    const showExtras = pipWin.document.body.classList.contains("pip-show-extras");
    scaleStage.style.transform = "none";
    const barH = miniBar.getBoundingClientRect().height || 26;
    const availW = Math.max(200, pipWin.innerWidth - 16);
    const availH = Math.max(280, pipWin.innerHeight - barH - 18);

    // Đo kích thước tự nhiên của phần máy tính (+ thanh chọn màu nếu có)
    const naturalW = Math.max(428, calcCol.scrollWidth || 428);
    const shellEl = calcCol.querySelector("#casioHardwareShell");
    const pickerEl = calcCol.querySelector(".calc-top-controls") || calcCol.querySelector("#colorPicker580");
    const pickerH = (pickerEl && !pickerEl.classList.contains("hidden")) ? (pickerEl.offsetHeight + 10) : 0;
    const shellH = shellEl ? shellEl.offsetHeight : 690;
    const naturalH = showExtras ? (calcCol.scrollHeight || (shellH + pickerH + 220)) : (shellH + pickerH + 14);

    const scaleW = availW / naturalW;
    const scaleH = showExtras ? scaleW : (availH / naturalH);
    const finalScale = Math.max(0.45, Math.min(1, scaleW, scaleH));

    scaleStage.style.transform = `scale(${finalScale.toFixed(4)})`;
    scaleStage.style.width = `${naturalW}px`;
    scaleStage.style.height = `${Math.ceil(naturalH * finalScale)}px`;
    const readout = pipWin.document.getElementById("pipScaleReadout");
    if (readout) readout.textContent = `${Math.round(finalScale * 100)}%`;
  };

  const extrasBtn = miniBar.querySelector("#pipToggleExtrasBtn");
  if (extrasBtn) {
    extrasBtn.addEventListener("click", () => {
      const on = pipWin.document.body.classList.toggle("pip-show-extras");
      extrasBtn.textContent = on ? "Chỉ hiện máy tính" : "Hiện log & biến";
      fitCalcToFloatingViewport();
    });
  }

  const restoreCalcToMain = () => {
    const ph = document.getElementById("pipReturnPlaceholder");
    if (ph && ph.parentNode) {
      ph.parentNode.insertBefore(calcCol, ph);
      ph.remove();
    }
    const btn = document.getElementById("btnOSPiP");
    if (btn) btn.classList.remove("active-pip");
    activePopoutWin = null;
    renderAll();
  };

  const closeBackBtn = miniBar.querySelector("#pipCloseBackBtn");
  if (closeBackBtn) {
    closeBackBtn.addEventListener("click", () => {
      try { if (activePopoutWin && !activePopoutWin.closed) activePopoutWin.close(); } catch (e) {}
      restoreCalcToMain();
    });
  }

  const recallBtn = placeholder.querySelector("#btnRecallPiP");
  if (recallBtn) {
    recallBtn.addEventListener("click", () => {
      try { if (activePopoutWin && !activePopoutWin.closed) activePopoutWin.close(); } catch (e) {}
      restoreCalcToMain();
    });
  }

  pipWin.addEventListener("resize", fitCalcToFloatingViewport);
  pipWin.addEventListener("pagehide", restoreCalcToMain);
  pipWin.addEventListener("beforeunload", restoreCalcToMain);

  // Chạy fit ngay lập tức + sau 1 nhịp để đảm bảo font & layout đã ổn định
  pipWin.requestAnimationFrame(() => {
    fitCalcToFloatingViewport();
    setTimeout(fitCalcToFloatingViewport, 120);
  });

  const btn = document.getElementById("btnOSPiP");
  if (btn) btn.classList.add("active-pip");
  activePopoutWin = pipWin;
}

async function openOSPictureInPicture() {
  renderCompositeSnapshotCanvas();

  // Nếu cửa sổ nổi đang mở thì bấm lần nữa sẽ thu hồi máy tính về trang chính
  if (activePopoutWin && !activePopoutWin.closed) {
    try { activePopoutWin.close(); } catch (e) {}
    return;
  }

  // Tính kích thước cửa sổ nổi tự động vừa khít màn hình hiện tại (tối ưu cho cả MacBook 11-13 inch lẫn màn lớn)
  const availH = (window.screen && window.screen.availHeight) || window.innerHeight || 720;
  const availW = (window.screen && window.screen.availWidth) || window.innerWidth || 1280;
  const targetH = Math.min(790, Math.max(460, Math.floor(availH * 0.88)));
  const targetW = Math.min(448, Math.max(280, Math.min(Math.floor(availW * 0.45), Math.round(targetH * 0.58))));

  const screenLeft = (window.screen && typeof window.screen.availLeft === "number") ? window.screen.availLeft : 0;
  const screenTop = (window.screen && typeof window.screen.availTop === "number") ? window.screen.availTop : 0;
  const popLeft = screenLeft + 18;
  const popTop = screenTop + 60;

  // Ưu tiên 1: Document Picture-in-Picture API (Cửa sổ nổi luôn nằm trên cùng mọi ứng dụng - Chrome/Edge)
  if ("documentPictureInPicture" in window) {
    try {
      const pipWin = await window.documentPictureInPicture.requestWindow({
        width: targetW,
        height: targetH,
        preferInitialWindowPlacement: false
      });
      try { pipWin.moveTo(popLeft, popTop); } catch (e) {}
      mountCalcColumnIntoFloatingWindow(pipWin);
      showToast("Đã tách máy tính ra cửa sổ nổi tự vừa màn hình.");
      return;
    } catch (err) {
      // Nếu bị chặn trong iframe, thử phương án cửa sổ Popout hoặc Video PiP
    }
  }

  // Ưu tiên 2: Cửa sổ Popout độc lập (window.open) đặt sẵn bên trái màn hình
  try {
    const popWin = window.open(
      "",
      "MathGearFloatingCalc",
      `width=${targetW},height=${targetH},left=${popLeft},top=${popTop},menubar=no,toolbar=no,location=no,status=no,resizable=yes`
    );
    if (popWin && popWin.document) {
      mountCalcColumnIntoFloatingWindow(popWin);
      showToast("Đã tách máy tính ra cửa sổ rời tự vừa màn hình.");
      return;
    }
  } catch (err) {}

  // Ưu tiên 3: Video Stream Picture-in-Picture của Canvas hướng dẫn trực tiếp
  const video = document.getElementById("pipStreamVideo");
  const canvas = document.getElementById("snapshotExportCanvas");
  if (video && canvas && video.requestPictureInPicture && canvas.captureStream) {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      const stream = canvas.captureStream(15);
      video.srcObject = stream;
      await video.play();
      await video.requestPictureInPicture();
      showToast("Đã mở cửa sổ nổi hiển thị trực tiếp các bước bấm.");
      return;
    } catch (e) {}
  }

  togglePiPMode();
}

/* ============================================================================
 * 11. RENDER GIAO DIỆN: PHẦN CỨNG, MÀN HÌNH LCD, WORKBENCH & AFFILIATE
 * ============================================================================ */
