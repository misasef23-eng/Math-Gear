function pushKeylogItem(keyId, mainLabel, subHint = "", badgeClass = "") {
  const entry = {
    id: keyId,
    label: mainLabel,
    sub: subHint,
    cls: badgeClass
  };
  state.keylog.push(entry);
  if (state.keylog.length > 36) state.keylog.shift();
  state.pendingStepKeys.push(entry);
  renderKeylogBar();
}

function pressCalcKey(keyId) {
  // Tìm metadata của phím trên model hiện tại
  const layout = HARDWARE_LAYOUTS[state.model];
  const allKeys = [...layout.topLeft, ...layout.topRight, ...layout.sciKeys, ...layout.numKeys];
  const keyMeta = allKeys.find((k) => k.id === keyId) || { id: keyId, label: keyId === "EQ_SIGN" ? "=" : keyId, shift: "", alpha: "" };

  const wasShift = state.shift;
  const wasAlpha = state.alpha;
  const wasSto = state.stoMode;

  // Xác định nhãn chức năng thực tế khi có SHIFT / ALPHA
  let subTriggered = "";
  let badgeCls = "";
  if (keyId === "SHIFT") {
    state.shift = !state.shift;
    state.alpha = false;
    pushKeylogItem("SHIFT", "SHIFT", "", "k-shift");
    renderLCD();
    return;
  }
  if (keyId === "ALPHA" && (state.model === "580" || wasAlpha)) {
    state.alpha = !state.alpha;
    state.shift = false;
    pushKeylogItem("ALPHA", "ALPHA", "", "k-alpha");
    renderLCD();
    return;
  }

  if (wasShift && keyMeta.shift) subTriggered = keyMeta.shift;
  else if (wasAlpha && keyMeta.alpha) subTriggered = keyMeta.alpha;
  if (keyId === "EQUAL" || keyId === "OK") badgeCls = "k-equal";

  pushKeylogItem(keyId, keyMeta.label, subTriggered, badgeCls);

  // Reset cờ SHIFT/ALPHA sau khi nhấn phím
  state.shift = false;
  state.alpha = false;
  state.stoMode = false;

  // Đang ở màn hình RESET (SHIFT + 9)
  if (state.resetDialog) {
    handleResetDialogKey(keyId);
    return;
  }

  // Tổ hợp SHIFT + 9 (RESET) chuẩn Casio fx-580VN X — mở từ mọi chế độ
  if (wasShift && subTriggered === "RESET") {
    state.resetDialog = { stage: "MENU", choice: 1, cursor: 0 };
    renderLCD();
    return;
  }

  // Điều hướng MENU / HOME
  if (keyId === "MENU") {
    if (wasShift) {
      toggleAngleUnit();
    } else {
      state.mode = state.mode === "MENU" ? "CALC" : "MENU";
    }
    afterKeyAction(true, "Mở Menu chế độ");
    return;
  }

  if (keyId === "ON") {
    state.expr = "";
    state.cursorPos = 0;
    state.hasEvaluated = false;
    state.calcDialog = null;
    state.resetDialog = null;
    state.lastResultText = "";
    afterKeyAction(true, "Khởi động lại màn hình (ON)");
    return;
  }

  // Khi đang ở màn hình chọn MENU
  if (state.mode === "MENU") {
    handleMenuModeKey(keyId);
    return;
  }

  // Phím tắt chuyển nhanh Mode khi bấm SHIFT + số trên 880 / 580
  if (wasShift) {
    if (subTriggered === "MATRIX") { setCalculatorMode("MATVEC"); return; }
    if (subTriggered === "VECTOR") { state.matvec.mode = "VECTOR"; setCalculatorMode("MATVEC"); return; }
    if (subTriggered === "SHEET") { setCalculatorMode("SHEET"); return; }
    if (subTriggered === "EQN") { setCalculatorMode("EQN"); return; }
    if (subTriggered === "TABLE") { setCalculatorMode("TABLE"); return; }
    if (subTriggered === "STAT") { setCalculatorMode("STAT"); return; }
    if (subTriggered === "CMPLX") { setCalculatorMode("CMPLX"); return; }
    if (subTriggered === "BASE") { setCalculatorMode("BASEN"); return; }
    if (subTriggered === "INEQ") { setCalculatorMode("INEQ"); return; }
  }

  // Khi đang ở chế độ BẢNG TÍNH (SPREADSHEET LỚP 12)
  if (state.mode === "SHEET") {
    handleSpreadsheetKey(keyId, wasShift, wasAlpha, keyMeta, subTriggered);
    return;
  }

  // Khi đang ở chế độ CALC (hoặc các chế độ tính toán)
  handleCalculateKey(keyId, wasShift, wasAlpha, wasSto, keyMeta, subTriggered);
}

function executeCasioReset(choice) {
  if (choice === 1 || choice === 3) {
    // 1: Thiết lập dữ liệu (đơn vị góc, định dạng hiển thị, cờ trạng thái)
    state.angleUnit = "D";
    state.formatIndex = 0;
    state.shift = false;
    state.alpha = false;
    state.stoMode = false;
    state.cmplx.polarMode = false;
    state.table.scrollRow = 0;
  }
  if (choice === 2 || choice === 3) {
    // 2: Bộ nhớ (biến A-F, x, y, z, M, Ans, lịch sử tính toán, bảng tính)
    state.ans = 0;
    state.vars = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, x: 0, y: 0, z: 0, M: 0 };
    state.calcHistory = [];
    state.calcHistoryIdx = -1;
    state.sheet.cells = {};
    state.sheet.curR = 0;
    state.sheet.curC = 0;
    state.sheet.editingCell = false;
    state.sheet.editBuffer = "";
    state.expr = "";
    state.cursorPos = 0;
    state.hasEvaluated = false;
    state.lastResultValue = 0;
    state.lastResultText = "";
    state.lastResultForms = { exact: "", decimal: "", mixed: "", fact: "", remainder: "" };
  }
  if (choice === 3) {
    // 3: Khởi tạo tất cả -> quay về chế độ Tính toán (CALC)
    state.mode = "CALC";
    state.calcDialog = null;
    state.sheet.showOptnMenu = false;
  }
}

function handleResetDialogKey(keyId) {
  const dlg = state.resetDialog;
  if (!dlg) return;

  if (keyId === "ON") {
    state.resetDialog = null;
    renderAll();
    return;
  }

  if (dlg.stage === "MENU") {
    if (keyId === "AC" || keyId === "BACK") {
      state.resetDialog = null;
      renderLCD();
      return;
    }
    if (keyId === "UP" || keyId === "LEFT") {
      dlg.cursor = (dlg.cursor + 2) % 3;
      renderLCD();
      return;
    }
    if (keyId === "DOWN" || keyId === "RIGHT") {
      dlg.cursor = (dlg.cursor + 1) % 3;
      renderLCD();
      return;
    }
    if (keyId === "1" || keyId === "2" || keyId === "3") {
      dlg.choice = Number(keyId);
      dlg.cursor = dlg.choice - 1;
      dlg.stage = "CONFIRM";
      renderLCD();
      return;
    }
    if (keyId === "EQUAL" || keyId === "OK") {
      dlg.choice = dlg.cursor < 0 ? 1 : dlg.cursor + 1;
      dlg.stage = "CONFIRM";
      renderLCD();
      return;
    }
    return;
  }

  if (dlg.stage === "CONFIRM") {
    if (keyId === "AC" || keyId === "BACK") {
      state.resetDialog = null;
      renderLCD();
      return;
    }
    if (keyId === "EQUAL" || keyId === "OK") {
      executeCasioReset(dlg.choice);
      dlg.stage = "DONE";
      const labels = {
        1: "RESET: Thiết lập dliệu",
        2: "RESET: Xóa Bộ nhớ",
        3: "RESET: Khởi tạo tất cả"
      };
      afterKeyAction(true, labels[dlg.choice] || "RESET");
      return;
    }
    return;
  }

  if (dlg.stage === "DONE") {
    if (keyId === "AC" || keyId === "EQUAL" || keyId === "OK" || keyId === "BACK") {
      state.resetDialog = null;
      renderAll();
    }
  }
}

function handleMenuModeKey(keyId) {
  const total = MENU_MODES_LIST.length;
  const cols = 3;
  if (keyId === "RIGHT") {
    state.menuCursor = (state.menuCursor + 1) % total;
    renderLCD();
    return;
  }
  if (keyId === "LEFT") {
    state.menuCursor = (state.menuCursor - 1 + total) % total;
    renderLCD();
    return;
  }
  if (keyId === "DOWN") {
    state.menuCursor = (state.menuCursor + cols) % total;
    renderLCD();
    return;
  }
  if (keyId === "UP") {
    state.menuCursor = (state.menuCursor - cols + total) % total;
    renderLCD();
    return;
  }
  if (keyId === "EQUAL" || keyId === "OK") {
    const chosen = MENU_MODES_LIST[state.menuCursor];
    setCalculatorMode(chosen.id);
    return;
  }
  const byCode = MENU_MODES_LIST.find((m) => m.code === keyId);
  if (byCode) {
    setCalculatorMode(byCode.id);
  }
}

function handleSpreadsheetKey(keyId, wasShift, wasAlpha, keyMeta, subTriggered) {
  const sh = state.sheet;
  if (keyId === "OPTN" || keyId === "CATALOG") {
    sh.showOptnMenu = !sh.showOptnMenu;
    renderAll();
    return;
  }
  if (sh.showOptnMenu) {
    if (keyId === "1") {
      sh.showOptnMenu = false;
      executeSheetFillFormula(sh.fillDialog.formula, sh.fillDialog.range);
      return;
    }
    if (keyId === "2") {
      sh.showOptnMenu = false;
      loadSheetPreset("stat12");
      return;
    }
    if (keyId === "3") {
      sh.showOptnMenu = false;
      loadSheetPreset("sequence12");
      return;
    }
    if (keyId === "AC" || keyId === "BACK") {
      sh.showOptnMenu = false;
      renderAll();
      return;
    }
  }

  if (!sh.editingCell) {
    if (keyId === "UP") { sh.curR = Math.max(0, sh.curR - 1); renderAll(); return; }
    if (keyId === "DOWN") { sh.curR = Math.min(sh.rows - 1, sh.curR + 1); renderAll(); return; }
    if (keyId === "LEFT") { sh.curC = Math.max(0, sh.curC - 1); renderAll(); return; }
    if (keyId === "RIGHT") { sh.curC = Math.min(sh.cols - 1, sh.curC + 1); renderAll(); return; }
  }

  const cellKey = getCellKey(sh.curR, sh.curC);
  if (keyId === "AC") {
    sh.editingCell = false;
    sh.editBuffer = "";
    delete sh.cells[cellKey];
    recalculateEntireSheet();
    afterKeyAction(false, `Xóa ô ${cellKey}`);
    return;
  }

  if (keyId === "DEL") {
    if (sh.editingCell) {
      sh.editBuffer = sh.editBuffer.slice(0, -1);
      renderAll();
    }
    return;
  }

  if (keyId === "EQUAL" || keyId === "OK") {
    if (sh.editingCell) {
      sh.cells[cellKey] = { raw: sh.editBuffer, val: 0, display: "" };
      sh.editingCell = false;
      sh.editBuffer = "";
      recalculateEntireSheet();
      afterKeyAction(true, `Nhập ô ${cellKey}`);
      sh.curR = Math.min(sh.rows - 1, sh.curR + 1);
      renderAll();
    } else if (wasAlpha || subTriggered === "=") {
      sh.editingCell = true;
      sh.editBuffer = "=";
      renderAll();
    } else {
      sh.editingCell = true;
      sh.editBuffer = (sh.cells[cellKey] && sh.cells[cellKey].raw) || "";
      renderAll();
    }
    return;
  }

  // Nhập ký tự vào ô đang chọn trong Bảng tính
  const tokenMap = {
    "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
    "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
    "DOT": ".", "ADD": "+", "SUB": "-", "MUL": "*", "DIV": "/", "FRAC": "/",
    "LPAREN": "(", "RPAREN": ")", "POWN": "^", "POW2": "^2", "EQ_SIGN": "="
  };
  let ch = tokenMap[keyId] || "";
  if (wasAlpha && keyMeta.alpha) ch = keyMeta.alpha;
  if (subTriggered === "=") ch = "=";
  if (subTriggered === ":") ch = ":";
  if (ch) {
    if (!sh.editingCell) {
      sh.editingCell = true;
      sh.editBuffer = "";
    }
    sh.editBuffer += ch;
    renderAll();
  }
}

function insertIntoExpr(text, moveCursorBack = 0) {
  if (state.hasEvaluated) {
    // Nếu vừa bấm [=] xong mà bấm phép toán +, -, ×, ÷, ^ thì tự nối Ans vào đầu như máy Casio thật!
    if (/^[+\-×÷^]/.test(text)) {
      state.expr = "Ans" + text;
      state.cursorPos = state.expr.length - moveCursorBack;
    } else {
      state.expr = text;
      state.cursorPos = text.length - moveCursorBack;
    }
    state.hasEvaluated = false;
    state.lastResultText = "";
    return;
  }
  const pos = Math.max(0, Math.min(state.expr.length, state.cursorPos));
  state.expr = state.expr.slice(0, pos) + text + state.expr.slice(pos);
  state.cursorPos = pos + text.length - moveCursorBack;
}

function detectVariablesInExpr(exprStr) {
  const cleaned = exprStr
    .replace(/sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|log|ln|abs|GCD|LCM|Ans|Intg|Int|Pol|Rec|RanInt|Ran#|Rnd/g, "");
  const found = [];
  for (const v of ["x", "y", "z", "A", "B", "C", "D", "E", "F", "M"]) {
    if (cleaned.includes(v) && !found.includes(v)) found.push(v);
  }
  return found.length ? found : ["x"];
}

function handleCalculateKey(keyId, wasShift, wasAlpha, wasSto, keyMeta, subTriggered) {
  // Nếu đang ở các chế độ chuyên biệt (EQN, INEQ, TABLE, CMPLX, STAT, MATVEC, BASEN)
  if (state.mode !== "CALC" && ["EQN", "INEQ", "TABLE", "CMPLX", "STAT", "MATVEC", "BASEN"].includes(state.mode)) {
    if (state.mode === "TABLE" && (keyId === "UP" || keyId === "DOWN")) {
      const maxScroll = Math.max(0, state.table.rows.length - 4);
      if (keyId === "UP") state.table.scrollRow = Math.max(0, state.table.scrollRow - 1);
      if (keyId === "DOWN") state.table.scrollRow = Math.min(maxScroll, state.table.scrollRow + 1);
      renderLCD();
      return;
    }
    if (keyId === "EQUAL" || keyId === "OK") {
      recomputeCurrentSpecialMode();
      afterKeyAction(true, `Tính kết quả chế độ ${state.mode}`);
      return;
    }
  }

  // 1. Đang mở màn hình SOLVE hoặc CALC trên LCD
  if (state.calcDialog) {
    const dlg = state.calcDialog;
    if (keyId === "AC" || keyId === "ON") {
      state.calcDialog = null;
      renderLCD();
      return;
    }
    if (dlg.stage === "ERROR") {
      if (keyId === "AC" || keyId === "BACK" || keyId === "LEFT" || keyId === "RIGHT") {
        state.calcDialog = null;
        renderLCD();
      }
      return;
    }
    if (dlg.stage === "SOLVED") {
      // Cho phép bấm STO rồi chọn biến (A-F, x, y, z, M) ngay sau khi ra nghiệm SOLVE
      if (keyId === "STO" && !wasShift) {
        state.stoMode = true;
        renderLCD();
        return;
      }
      const stoTarget = (keyMeta.alpha && /^[A-FxyzM]$/.test(keyMeta.alpha))
        ? keyMeta.alpha
        : (keyId === "VAR_X" ? "x" : keyId === "VAR_Y" ? "y" : keyId === "VAR_Z" ? "z" : "");
      if (wasSto && stoTarget) {
        const valToStore = isFinite(state.lastResultValue) ? state.lastResultValue : state.ans;
        state.vars[stoTarget] = valToStore;
        state.ans = valToStore;
        state.calcDialog = null;
        state.expr = `Ans→${stoTarget}`;
        state.cursorPos = state.expr.length;
        state.formatIndex = 0;
        state.lastResultForms = buildResultForms(valToStore);
        state.lastResultText = state.lastResultForms.exact;
        state.hasEvaluated = true;
        afterKeyAction(true, `Gán nghiệm ${state.lastResultText} → ${stoTarget}`);
        return;
      }
      // Trên máy thật, sau khi hiện x = ... và L-R = 0, bấm [=] sẽ quay lại hỏi x = [nghiệm] để dò tiếp, bấm [◀]/[▶] sẽ quay về sửa phương trình
      if (keyId === "EQUAL" || keyId === "OK") {
        dlg.stage = "PROMPT";
        dlg.inputVal = dlg.solvedX;
        renderLCD();
        return;
      }
      if (keyId === "LEFT" || keyId === "RIGHT" || keyId === "BACK") {
        state.calcDialog = null;
        state.hasEvaluated = false;
        renderLCD();
        return;
      }
    }

    if (keyId === "DEL" || keyId === "BACK") {
      if (dlg.stage === "PROMPT") {
        dlg.stage = "TYPING";
        dlg.inputVal = "";
      } else {
        dlg.inputVal = dlg.inputVal.slice(0, -1);
      }
      renderLCD();
      return;
    }

    if (keyId === "EQUAL" || keyId === "OK") {
      const evalInput = evaluateCasioExpression(dlg.inputVal || "0");
      const v = isFinite(evalInput.val) ? evalInput.val : (Number(dlg.inputVal) || 0);
      state.vars[dlg.varName] = v;

      if (dlg.type === "SOLVE") {
        const solved = solveEquationForX(state.expr, v);
        if (!solved.ok || !isFinite(solved.x)) {
          dlg.stage = "ERROR";
          afterKeyAction(true, "SOLVE: Không giải được");
          return;
        }
        const cleanX = Number(solved.x.toPrecision(10)).toString();
        const cleanLR = Math.abs(solved.lr) < 1e-10 ? "0" : Number(solved.lr.toExponential(2)).toString();
        state.vars.x = solved.x;
        state.ans = solved.x;
        state.lastResultValue = solved.x;
        state.lastResultForms = buildResultForms(solved.x, `x = ${cleanX}, L-R = ${cleanLR}`);
        state.lastResultText = `x = ${cleanX} (L-R = ${cleanLR})`;
        dlg.stage = "SOLVED";
        dlg.solvedX = cleanX;
        dlg.solvedLR = cleanLR;
        afterKeyAction(true, `SOLVE: x = ${cleanX}`);
      } else {
        // Chế độ CALC: nếu còn biến tiếp theo trong biểu thức thì hỏi tiếp, nếu hết thì hiện kết quả chuẩn
        if (dlg.queue && dlg.queue.length > 0) {
          const nextVar = dlg.queue.shift();
          dlg.varName = nextVar;
          dlg.inputVal = String(Number((state.vars[nextVar] || 0).toPrecision(8)));
          dlg.stage = "PROMPT";
          renderLCD();
          return;
        }
        const res = evaluateCasioExpression(state.expr);
        state.ans = isFinite(res.val) ? res.val : state.ans;
        state.lastResultValue = res.val;
        state.formatIndex = 0;
        state.lastResultForms = buildResultForms(res.val, res.remainder);
        state.lastResultText = state.lastResultForms.exact;
        state.calcDialog = null;
        state.hasEvaluated = true;
        afterKeyAction(true, `CALC giá trị biểu thức`);
      }
      return;
    }

    // Nhập số mới cho biến x trong SOLVE / CALC (Khi chạm phím số đầu tiên, xóa giá trị cũ đang bôi đen y hệt máy thật!)
    const dlgDigitMap = {
      "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
      "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
      "DOT": ".", "SUB": "-", "NEG": "-", "ADD": "+", "MUL": "×", "DIV": "÷", "FRAC": "÷"
    };
    if (dlgDigitMap[keyId] !== undefined) {
      if (dlg.stage === "PROMPT") {
        dlg.stage = "TYPING";
        dlg.inputVal = dlgDigitMap[keyId];
      } else {
        dlg.inputVal += dlgDigitMap[keyId];
      }
      renderLCD();
      return;
    }
    return;
  }

  // 2. Di chuyển 4 phím [◀] [▶] [▲] [▼] trong biểu thức 2D (Phân số, Tích phân) & Lịch sử tính toán chuẩn Casio
  if (keyId === "LEFT") {
    if (state.hasEvaluated) {
      state.hasEvaluated = false;
      state.cursorPos = state.expr.length;
    } else if (state.cursorPos > 0) {
      const prevCh = state.expr[state.cursorPos - 1];
      if (prevCh === TPL_CLOSE || prevCh === TPL_SEP) {
        state.cursorPos--;
      } else if (prevCh === TPL_OPEN) {
        // Thoát ra bên trái khung phân số, tích phân hoặc số mũ
        state.cursorPos -= (state.cursorPos >= 2 && (state.expr[state.cursorPos - 2] === "∫" || state.expr[state.cursorPos - 2] === "^")) ? 2 : 1;
      } else {
        state.cursorPos--;
      }
    } else if (state.expr.length > 0) {
      state.cursorPos = state.expr.length;
    }
    renderLCD();
    return;
  }
  if (keyId === "RIGHT") {
    if (state.hasEvaluated) {
      state.hasEvaluated = false;
      state.cursorPos = 0;
    } else if (state.cursorPos < state.expr.length) {
      const curCh = state.expr[state.cursorPos];
      if ((curCh === "∫" || curCh === "^") && state.expr[state.cursorPos + 1] === TPL_OPEN) {
        state.cursorPos += 2; // Bước vào ô hàm tích phân hoặc ô số mũ
      } else if (curCh === TPL_OPEN || curCh === TPL_SEP || curCh === TPL_CLOSE) {
        state.cursorPos++;
      } else {
        state.cursorPos++;
      }
    } else if (state.expr.length > 0) {
      // Nếu đang ở cuối biểu thức mà có dấu căn/ngoặc chưa đóng, bấm [▶] sẽ tự thoát ra ngoài dấu căn!
      const openParens = (state.expr.match(/\(/g) || []).length;
      const closeParens = (state.expr.match(/\)/g) || []).length;
      if (openParens > closeParens) {
        state.expr += ")";
        state.cursorPos = state.expr.length;
      } else {
        state.cursorPos = 0;
      }
    }
    renderLCD();
    return;
  }
  if (keyId === "UP") {
    if (!state.hasEvaluated) {
      const tpl = findEnclosingTemplate(state.expr, state.cursorPos);
      if (tpl && tpl.type === "FRAC" && tpl.slotIndex === 1) {
        state.cursorPos = tpl.slots[0].end;
        renderLCD();
        return;
      }
      if (tpl && tpl.type === "INTG" && (tpl.slotIndex === 1 || tpl.slotIndex === 0)) {
        state.cursorPos = tpl.slots[2].end;
        renderLCD();
        return;
      }
    }
    // Không ở trong khung 2D cần nhảy lên: xem lại phép tính trước trong lịch sử
    if (state.calcHistory.length > 0) {
      if (state.calcHistoryIdx === -1) state.calcHistoryIdx = state.calcHistory.length - 1;
      else if (state.calcHistoryIdx > 0) state.calcHistoryIdx--;
      const item = state.calcHistory[state.calcHistoryIdx];
      state.expr = item.expr;
      state.cursorPos = item.expr.length;
      state.lastResultText = item.lastResultText;
      state.lastResultForms = item.lastResultForms;
      state.lastResultValue = item.lastResultValue;
      state.hasEvaluated = true;
      renderLCD();
    }
    return;
  }
  if (keyId === "DOWN") {
    if (!state.hasEvaluated) {
      const tpl = findEnclosingTemplate(state.expr, state.cursorPos);
      if (tpl && tpl.type === "FRAC" && tpl.slotIndex === 0) {
        state.cursorPos = tpl.slots[1].end;
        renderLCD();
        return;
      }
      if (tpl && tpl.type === "POW") {
        state.cursorPos = tpl.closeIdx + 1; // Rời khỏi số mũ xuống dòng chính
        renderLCD();
        return;
      }
      if (tpl && tpl.type === "INTG" && (tpl.slotIndex === 2 || tpl.slotIndex === 0)) {
        state.cursorPos = tpl.slots[1].end;
        renderLCD();
        return;
      }
    }
    // Xem phép tính tiếp theo trong lịch sử
    if (state.calcHistory.length > 0 && state.calcHistoryIdx !== -1) {
      if (state.calcHistoryIdx < state.calcHistory.length - 1) {
        state.calcHistoryIdx++;
        const item = state.calcHistory[state.calcHistoryIdx];
        state.expr = item.expr;
        state.cursorPos = item.expr.length;
        state.lastResultText = item.lastResultText;
        state.lastResultForms = item.lastResultForms;
        state.lastResultValue = item.lastResultValue;
        state.hasEvaluated = true;
      } else {
        state.calcHistoryIdx = -1;
        state.expr = "";
        state.cursorPos = 0;
        state.lastResultText = "";
        state.hasEvaluated = false;
      }
      renderLCD();
    }
    return;
  }

  // 3. Phím STO (Gán giá trị vào biến A-F, x, y, z)
  if (keyId === "STO" && !wasShift) {
    state.stoMode = true;
    renderLCD();
    return;
  }

  if (wasSto && keyMeta.alpha && /^[A-FxyzM]$/.test(keyMeta.alpha)) {
    const targetVar = keyMeta.alpha;
    const baseExpr = (state.expr || "Ans").replace(/→[A-FxyzM]$/, "");
    const out = evaluateCasioExpression(baseExpr);
    const valToStore = isFinite(out.val) ? out.val : state.ans;
    state.vars[targetVar] = valToStore;
    state.ans = valToStore;
    state.expr = `${baseExpr}→${targetVar}`;
    state.cursorPos = state.expr.length;
    state.lastResultForms = buildResultForms(valToStore);
    state.lastResultText = state.lastResultForms.exact;
    state.hasEvaluated = true;
    afterKeyAction(true, `Gán ${state.lastResultText} → ${targetVar}`);
    return;
  }

  // 4. Nhấn ALPHA + phím có nhãn phụ (A-F, x, y, z, M, =, :, ÷R, ∏(, GCD, LCM, e, RanInt)
  if (wasAlpha && keyMeta.alpha) {
    if (keyMeta.alpha === "∏(") { insertIntoExpr("∏(x,1,5)"); afterKeyAction(false); return; }
    if (keyMeta.alpha === "(■)") { insertIntoExpr("()", 1); afterKeyAction(false, "Nhập chu kỳ tuần hoàn"); return; }
    if (keyMeta.alpha === "GCD") { insertIntoExpr("GCD("); afterKeyAction(false); return; }
    if (keyMeta.alpha === "LCM") { insertIntoExpr("LCM("); afterKeyAction(false); return; }
    if (keyMeta.alpha === "RanInt") { insertIntoExpr("1"); afterKeyAction(false); return; }
    if (keyMeta.alpha === "PreAns") { insertIntoExpr("Ans"); afterKeyAction(false); return; }
    insertIntoExpr(keyMeta.alpha);
    afterKeyAction(false, `Nhập ${keyMeta.alpha}`);
    return;
  }

  // 5. Xử lý các tổ hợp SHIFT
  if (wasShift && subTriggered) {
    if (subTriggered === "SOLVE") {
      const curX = Number((state.vars.x !== undefined ? state.vars.x : 0).toPrecision(8)).toString();
      state.calcDialog = { type: "SOLVE", stage: "PROMPT", varName: "x", inputVal: curX };
      renderLCD();
      return;
    }
    if (subTriggered === "FACT") {
      if (!state.hasEvaluated && state.expr) {
        const out = evaluateCasioExpression(state.expr);
        state.ans = isFinite(out.val) ? out.val : state.ans;
        state.lastResultValue = out.val;
        state.lastResultForms = buildResultForms(out.val, out.remainder);
        state.hasEvaluated = true;
      }
      state.formatIndex = 3;
      state.lastResultText = state.lastResultForms.fact;
      afterKeyAction(true, "Phân tích thừa số nguyên tố (FACT)");
      return;
    }
    if (subTriggered === "RECALL") {
      showToast(`Bộ nhớ biến: x=${state.vars.x}, y=${state.vars.y}, z=${state.vars.z}, A=${state.vars.A}, B=${state.vars.B}, C=${state.vars.C}, M=${state.vars.M}`);
      return;
    }
    if (subTriggered === "y") { insertIntoExpr("y"); afterKeyAction(false, "Nhập y"); return; }
    if (subTriggered === "d/dx") { insertIntoExpr("d/dx(x^2,2)"); afterKeyAction(false); return; }
    if (subTriggered === "∑(") { insertIntoExpr("∑(x,1,10)"); afterKeyAction(false); return; }
    if (subTriggered === "³√■" || subTriggered === "ⁿ√■") { insertIntoExpr("³√("); afterKeyAction(false); return; }
    if (subTriggered === "x³") { insertIntoExpr("^3"); afterKeyAction(false); return; }
    if (subTriggered === "10^■") { insertIntoExpr(`10^${TPL_OPEN}${TPL_CLOSE}`, 1); afterKeyAction(false); return; }
    if (subTriggered === "e^■") { insertIntoExpr(`e^${TPL_OPEN}${TPL_CLOSE}`, 1); afterKeyAction(false); return; }
    if (subTriggered === "x!") { insertIntoExpr("!"); afterKeyAction(false); return; }
    if (subTriggered === "Abs") { insertIntoExpr("abs("); afterKeyAction(false); return; }
    if (subTriggered === "log") { insertIntoExpr("log("); afterKeyAction(false); return; }
    if (subTriggered === "sin⁻¹") { insertIntoExpr("sin⁻¹("); afterKeyAction(false); return; }
    if (subTriggered === "cos⁻¹") { insertIntoExpr("cos⁻¹("); afterKeyAction(false); return; }
    if (subTriggered === "tan⁻¹") { insertIntoExpr("tan⁻¹("); afterKeyAction(false); return; }
    if (subTriggered === "%") { insertIntoExpr("%"); afterKeyAction(false); return; }
    if (subTriggered === ",") { insertIntoExpr(","); afterKeyAction(false); return; }
    if (subTriggered === "π") { insertIntoExpr("π"); afterKeyAction(false); return; }
    if (subTriggered === "nPr") { insertIntoExpr("P"); afterKeyAction(false); return; }
    if (subTriggered === "nCr") { insertIntoExpr("C"); afterKeyAction(false); return; }
    if (subTriggered === "LCM") { insertIntoExpr("LCM("); afterKeyAction(false); return; }
    if (subTriggered === "a b/c⇔d/c") {
      state.formatIndex = state.formatIndex === 2 ? 0 : 2;
      state.lastResultText = state.lastResultForms[state.formatIndex === 2 ? "mixed" : "exact"] || state.lastResultText;
      afterKeyAction(true, "Đổi Hỗn số ⇔ Phân số");
      return;
    }
    if (subTriggered === "≈") {
      const out = evaluateCasioExpression(state.expr);
      state.ans = isFinite(out.val) ? out.val : state.ans;
      state.lastResultValue = out.val;
      state.lastResultForms = buildResultForms(out.val, out.remainder);
      state.formatIndex = 1;
      state.lastResultText = state.lastResultForms.decimal;
      state.hasEvaluated = true;
      afterKeyAction(true, "Tính xấp xỉ thập phân (≈)");
      return;
    }
  }

  // 6. Phím S⇔D / FORMAT: Chuyển đổi qua lại Phân số/Căn ⇔ Số thập phân
  if (keyId === "SD") {
    if (!state.hasEvaluated && state.expr) {
      const out = evaluateCasioExpression(state.expr);
      state.ans = isFinite(out.val) ? out.val : state.ans;
      state.lastResultValue = out.val;
      state.lastResultForms = buildResultForms(out.val, out.remainder);
      state.hasEvaluated = true;
    }
    state.formatIndex = state.formatIndex === 0 ? 1 : 0;
    const formKey = state.formatIndex === 0 ? "exact" : "decimal";
    state.lastResultText = state.lastResultForms[formKey] || state.lastResultForms.decimal;
    afterKeyAction(true, `Đổi định dạng kết quả (S⇔D)`);
    return;
  }

  // 7. Phím CALC (Hỏi lần lượt từng biến có trong biểu thức theo chuẩn màn hình Casio thật)
  if (keyId === "CALC") {
    const varsUsed = detectVariablesInExpr(state.expr);
    const firstVar = varsUsed[0];
    const curVal = Number((state.vars[firstVar] !== undefined ? state.vars[firstVar] : 0).toPrecision(8)).toString();
    state.calcDialog = {
      type: "CALC",
      stage: "PROMPT",
      varName: firstVar,
      inputVal: curVal,
      queue: varsUsed.slice(1)
    };
    renderLCD();
    return;
  }

  if (keyId === "AC") {
    state.expr = "";
    state.cursorPos = 0;
    state.hasEvaluated = false;
    state.lastResultText = "";
    afterKeyAction(false, "Xóa màn hình (AC)");
    return;
  }

  if (keyId === "DEL" || keyId === "BACK") {
    if (state.hasEvaluated) {
      state.hasEvaluated = false;
      state.lastResultText = "";
      state.cursorPos = state.expr.length;
    } else if (state.cursorPos > 0) {
      const prevCh = state.expr[state.cursorPos - 1];
      const tpl = findEnclosingTemplate(state.expr, state.cursorPos);
      if (prevCh === TPL_CLOSE) {
        // Tìm khung vừa kết thúc ngay trước con trỏ
        let depth = 0, openIdx = -1;
        for (let i = state.cursorPos - 1; i >= 0; i--) {
          if (state.expr[i] === TPL_CLOSE) depth++;
          else if (state.expr[i] === TPL_OPEN) {
            depth--;
            if (depth === 0) { openIdx = i; break; }
          }
        }
        if (openIdx !== -1) {
          const isIntgOrPow = openIdx > 0 && (state.expr[openIdx - 1] === "∫" || state.expr[openIdx - 1] === "^");
          const tplStart = isIntgOrPow ? openIdx - 1 : openIdx;
          const inner = state.expr.slice(openIdx + 1, state.cursorPos - 1);
          const isEmptyTpl = inner.replace(new RegExp(TPL_SEP, "g"), "") === "";
          if (isEmptyTpl) {
            state.expr = state.expr.slice(0, tplStart) + state.expr.slice(state.cursorPos);
            state.cursorPos = tplStart;
          } else {
            // Bước vào ô cuối cùng để xóa từng ký tự bên trong
            state.cursorPos--;
          }
        }
      } else if (prevCh === TPL_OPEN && tpl) {
        // Đang ở đầu ô đầu tiên của phân số / tích phân: gỡ bỏ khung, giữ lại nội dung ô đầu (nếu có)
        const kept = state.expr.slice(tpl.slots[0].start, tpl.slots[0].end);
        state.expr = state.expr.slice(0, tpl.start) + kept + state.expr.slice(tpl.closeIdx + 1);
        state.cursorPos = tpl.start + kept.length;
      } else if (prevCh === TPL_SEP && tpl) {
        if (tpl.type === "FRAC" && tpl.slotIndex === 1) {
          const numText = state.expr.slice(tpl.slots[0].start, tpl.slots[0].end);
          const denText = state.expr.slice(tpl.slots[1].start, tpl.slots[1].end);
          if (!denText) {
            // Mẫu số trống: tháo khung phân số và giữ lại tử số
            state.expr = state.expr.slice(0, tpl.start) + numText + state.expr.slice(tpl.closeIdx + 1);
            state.cursorPos = tpl.start + numText.length;
          } else {
            state.cursorPos = tpl.slots[0].end;
          }
        } else {
          // Trong tích phân: nhảy lùi về cuối ô trước đó
          state.cursorPos--;
        }
      } else {
        // Nếu xóa trúng hàm như √(, sin(, cos(, tan(, ln(, log( thì xóa cả cụm tên hàm
        const before = state.expr.slice(0, state.cursorPos);
        const after = state.expr.slice(state.cursorPos);
        const fnMatch = before.match(/(sin⁻¹\(|cos⁻¹\(|tan⁻¹\(|sin\(|cos\(|tan\(|log\(|ln\(|abs\(|GCD\(|LCM\(|³√\(|√\(|Ans)$/);
        if (fnMatch) {
          state.expr = before.slice(0, before.length - fnMatch[0].length) + after;
          state.cursorPos -= fnMatch[0].length;
        } else {
          state.expr = before.slice(0, -1) + after;
          state.cursorPos--;
        }
      }
    }
    afterKeyAction(false, "Xóa ký tự (DEL)");
    return;
  }

  if (keyId === "EQUAL" || keyId === "OK") {
    // Nếu người dùng nhập phương trình có dấu '=' mà bấm [=], tự động gọi SOLVE hoặc kiểm tra hai vế
    if (state.expr.includes("=")) {
      const curX = Number((state.vars.x !== undefined ? state.vars.x : 0).toPrecision(8)).toString();
      state.calcDialog = { type: "SOLVE", stage: "PROMPT", varName: "x", inputVal: curX };
      renderLCD();
      return;
    }
    // Tự động đóng ngoặc còn thiếu như máy Casio thật
    const openP = (state.expr.match(/\(/g) || []).length;
    const closeP = (state.expr.match(/\)/g) || []).length;
    if (openP > closeP) {
      state.expr += ")".repeat(openP - closeP);
      state.cursorPos = state.expr.length;
    }
    const out = evaluateCasioExpression(state.expr);
    state.ans = isFinite(out.val) ? out.val : state.ans;
    state.lastResultValue = out.val;
    state.lastResultForms = buildResultForms(out.val, out.remainder);
    const fracTrim = state.expr.trim();
    const fracMatch = fracTrim.match(/^-?⟮(-?\d+)¦(\d+)⟯$/) || fracTrim.match(/^-?(\d+)\/(\d+)$/);
    const isAlreadySimplifiedFrac = Boolean(
      fracMatch && Number(fracMatch[2]) > 1 && Math.abs(Number(fracMatch[1])) > 0 && gcdInt(Number(fracMatch[1]), Number(fracMatch[2])) === 1
    );
    if (isAlreadySimplifiedFrac && !out.remainder && isFinite(out.val)) {
      state.formatIndex = 1;
      state.lastResultText = state.lastResultForms.decimal;
    } else {
      state.formatIndex = 0;
      state.lastResultText = state.lastResultForms.exact;
    }
    state.hasEvaluated = true;
    if (state.expr.trim()) {
      state.calcHistory.push({
        expr: state.expr,
        lastResultText: state.lastResultText,
        lastResultForms: Object.assign({}, state.lastResultForms),
        lastResultValue: state.lastResultValue
      });
      if (state.calcHistory.length > 30) state.calcHistory.shift();
      state.calcHistoryIdx = -1;
    }
    afterKeyAction(true, "Tính kết quả (=)");
    return;
  }

  // Phím phân số 2D chuẩn Casio (■/□): tạo khung tử/mẫu, tự đưa số vừa nhập lên tử số nếu có
  if (keyId === "FRAC") {
    if (state.hasEvaluated) {
      state.expr = `${TPL_OPEN}${TPL_SEP}${TPL_CLOSE}`;
      state.cursorPos = 1;
      state.hasEvaluated = false;
      state.lastResultText = "";
    } else {
      const before = state.expr.slice(0, state.cursorPos);
      const after = state.expr.slice(state.cursorPos);
      const opMatch = before.match(/([0-9.]+|[A-Fxyzπe]|Ans)$/);
      if (opMatch) {
        const num = opMatch[0];
        const head = before.slice(0, before.length - num.length);
        state.expr = `${head}${TPL_OPEN}${num}${TPL_SEP}${TPL_CLOSE}${after}`;
        state.cursorPos = head.length + 1 + num.length + 1; // Đặt con trỏ vào ô mẫu số
      } else {
        state.expr = `${before}${TPL_OPEN}${TPL_SEP}${TPL_CLOSE}${after}`;
        state.cursorPos = before.length + 1; // Đặt con trỏ vào ô tử số
      }
    }
    afterKeyAction(false, "Nhập phân số");
    return;
  }

  // Phím tích phân 2D chuẩn Casio (∫□): tạo khung trống ∫_□^□ ( □ ) dx, con trỏ nằm sẵn trong ô hàm
  if (keyId === "INTG") {
    insertIntoExpr(`∫${TPL_OPEN}${TPL_SEP}${TPL_SEP}${TPL_CLOSE}`, 3);
    afterKeyAction(false, "Nhập tích phân");
    return;
  }

  // Phím số mũ 2D chuẩn Casio (x■ hoặc Shift+6 '^'): đưa con trỏ lên thẳng ô số mũ
  if (keyId === "POWN") {
    insertIntoExpr(`^${TPL_OPEN}${TPL_CLOSE}`, 1);
    afterKeyAction(false, "Nhập số mũ");
    return;
  }

  // Bản đồ các phím nhập biểu thức chuẩn
  const insertMap = {
    "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
    "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
    "DOT": ".",
    "ADD": "+",
    "SUB": "-",
    "MUL": "×",
    "DIV": "÷",
    "SQRT": "√(",
    "POW2": "^2",
    "LOG": "log(",
    "LN": "ln(",
    "NEG": "-",
    "INV": "^-1",
    "SIN": "sin(",
    "COS": "cos(",
    "TAN": "tan(",
    "LPAREN": "(",
    "RPAREN": ")",
    "VAR_X": "x",
    "VAR_Y": "y",
    "VAR_Z": "z",
    "EQ_SIGN": "=",
    "GCD": "GCD(",
    "DIVR": "÷R",
    "EXP10": "×10^",
    "ANS": "Ans",
    "ABS": "abs(",
    "PERCENT": "%"
  };

  if (keyId === "MPLUS") {
    const out = evaluateCasioExpression(state.expr || String(state.ans));
    const val = isFinite(out.val) ? out.val : 0;
    state.vars.M = (state.vars.M || 0) + (wasShift ? -val : val);
    state.ans = val;
    state.lastResultForms = buildResultForms(val);
    state.lastResultText = state.lastResultForms.exact;
    state.hasEvaluated = true;
    afterKeyAction(true, wasShift ? "Trừ bộ nhớ M-" : "Cộng bộ nhớ M+");
    return;
  }

  if (insertMap[keyId] !== undefined) {
    insertIntoExpr(insertMap[keyId]);
    afterKeyAction(false);
  }
}

function afterKeyAction(isMilestone, customNote = "") {
  renderAll();
  if (state.captureTrigger === "everykey") {
    recordStepSnapshot(customNote || "Thao tác phím");
  } else if (isMilestone) {
    recordStepSnapshot(customNote || "Kết quả màn hình");
  }
}

function recomputeCurrentSpecialMode() {
  if (state.mode === "EQN") computeEquationMode();
  else if (state.mode === "INEQ") computeInequalityMode();
  else if (state.mode === "TABLE") computeTableMode();
  else if (state.mode === "STAT") computeStatisticsMode();
  else if (state.mode === "CMPLX") computeComplexMode();
  else if (state.mode === "MATVEC") computeMatrixVectorMode();
}

/* ============================================================================
 * 9. HỆ THỐNG CHỤP MÀN HÌNH & CHỤP LÙI N BƯỚC (PNG, PDF, COPY CLIPBOARD)
 * ============================================================================ */
