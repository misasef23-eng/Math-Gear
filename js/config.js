/* ============================================================================
 * 1. CẤU HÌNH AFFILIATE (BẠN CHỈ CẦN SỬA TRỰC TIẾP LINK TẠI ĐÂY)
 * - Chỉ cần dán link Shopee / TikTok Shop của bạn vào `shopeeUrl` hoặc `tiktokUrl`.
 * - Nếu để trống `""`, nút đó sẽ tự động ẩn đi.
 * ============================================================================ */
const AFFILIATE_CONFIG = {
  enabled: true,
  products: [
    {
      id: "casio-fx-580vnx",
      category: "calculator",
      modelMatch: "580",
      name: "Máy tính Casio fx-580VN X Chính Hãng Bitex",
      badge: "Khuyên dùng THPT & Đại học",
      priceHint: "Tem chống giả Bitex • Bảo hành 7 năm",
      desc: "Màn hình LCD độ phân giải cao Tiếng Việt, 521 tính năng, giải phương trình bậc 4, hệ 4 ẩn, Bảng tính Spreadsheet.",
      shopeeUrl: "https://shopee.vn/search?keyword=casio%20fx%20580vnx%20bitex",
      tiktokUrl: "https://www.tiktok.com/search?q=casio%20fx%20580vnx"
    },
    {
      id: "casio-fx-880btg",
      category: "calculator",
      modelMatch: "880",
      name: "Máy tính Casio fx-880BTG ClassWiz Mới (GDPT 2018)",
      badge: "Chuẩn chương trình mới",
      priceHint: "Tem chống giả Bitex • Bảo hành 7 năm",
      desc: "Tốc độ xử lý vượt trội, giao diện phím HOME/CATALOG/FORMAT trực quan, bảng tính & thống kê ghép nhóm Lớp 12.",
      shopeeUrl: "https://shopee.vn/search?keyword=casio%20fx%20880btg%20bitex",
      tiktokUrl: "https://www.tiktok.com/search?q=casio%20fx%20880btg"
    },
    {
      id: "combo-pin-bao-da",
      category: "stationery",
      modelMatch: "all",
      name: "Combo Pin AAA Maxell + Bao Da Bảo Vệ Máy Tính Casio",
      badge: "Phụ kiện thiết yếu",
      priceHint: "Giữ máy bền đẹp suốt 3 năm cấp 3",
      desc: "Pin AAA chuẩn dòng không chảy nước kèm túi chống sốc đựng vừa fx-580VN X và fx-880BTG.",
      shopeeUrl: "https://shopee.vn/search?keyword=bao%20da%20may%20tinh%20casio%20580",
      tiktokUrl: ""
    },
    {
      id: "so-klong-but-thien-long",
      category: "stationery",
      modelMatch: "all",
      name: "Sổ Lò Xo Klong B5 Định Lượng 100GSM & Bút Gel Luyện Đề",
      badge: "Góc bàn học",
      priceHint: "Giấy dày chống thấm mực",
      desc: "Sổ kẻ ô vuông / chấm dot Klong chuyên ghi công thức Toán - Lý - Hóa và giải đề trắc nghiệm.",
      shopeeUrl: "https://shopee.vn/search?keyword=so%20lo%20xo%20klong%20b5",
      tiktokUrl: ""
    }
  ]
};

/* ============================================================================
 * 2. TRẠNG THÁI TOÀN CỤC CỦA MÁY TÍNH (STATE MODEL)
 * ============================================================================ */
const state = {
  model: "580", // "580" (fx-580VN X) | "880" (fx-880BTG)
  skinColor: "blue", // "black" | "blue" | "pink" (for fx-580)
  mode: "CALC", // CALC | SHEET | EQN | INEQ | TABLE | CMPLX | STAT | MATVEC | BASEN | MENU
  shift: false,
  alpha: false,
  stoMode: false,
  angleUnit: "D", // "D" (Degrees) | "R" (Radians)
  formatIndex: 0, // 0: Exact (Fraction/Surd), 1: Decimal, 2: Mixed Fraction, 3: Prime Factor (FACT)
  expr: "",
  cursorPos: 0,
  hasEvaluated: false,
  calcHistory: [],
  calcHistoryIdx: -1,
  lastResultValue: 0,
  lastResultText: "",
  lastResultForms: {
    exact: "",
    decimal: "",
    mixed: "",
    fact: "",
    remainder: ""
  },
  ans: 0,
  vars: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, x: 2, y: 1, z: 0, M: 0 },
  menuCursor: 0,

  // Interactive prompts inside CALC mode (1:1 Casio SOLVE & CALC screens)
  // stage: 'PROMPT' (shows x = [2] inverted at bottom left) | 'TYPING' (shows x = 0| as user types) | 'SOLVED' (shows x = ... and L-R = 0) | 'ERROR' (Can't Solve)
  calcDialog: null,
  // Màn hình RESET 1:1 Casio (SHIFT + 9): { stage: 'MENU' | 'CONFIRM' | 'DONE', choice: 1|2|3, cursor: 0|1|2 }
  resetDialog: null,

  // Mode B / 8: Spreadsheet (5 columns A..E x 45 rows)
  sheet: {
    rows: 15, // Active visible rows (supports up to 45)
    cols: 5,  // A, B, C, D, E
    curR: 0,
    curC: 0,
    editingCell: false,
    editBuffer: "",
    showOptnMenu: false,
    cells: {}, // key "A1": { raw: "10", val: 10, display: "10" }
    fillDialog: { formula: "=A1*B1", range: "C1:C5" }
  },

  // Mode 9: Equation / System of Equations
  eqn: {
    subType: "POLY", // "SIMUL" | "POLY"
    simulUnknowns: 2, // 2, 3, 4
    polyDegree: 2,    // 2, 3, 4
    simulCoeffs: {
      2: [[2, 1, 5], [1, -1, 1]],
      3: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
      4: [[1, 1, 1, 1, 10], [1, -1, 1, -1, -2], [2, 1, -1, 1, 5], [1, 2, 1, -1, 1]]
    },
    polyCoeffs: {
      2: [1, -5, 6],       // x^2 - 5x + 6 = 0
      3: [1, -6, 11, -6],  // x^3 - 6x^2 + 11x - 6 = 0
      4: [1, 0, -5, 0, 4]  // x^4 - 5x^2 + 4 = 0
    },
    activeIndex: 0,
    solutionLines: []
  },

  // Mode A: Inequality
  ineq: {
    degree: 2,
    sign: "<=", // "<", ">", "<=", ">="
    coeffs: [1, -4, 3], // x^2 - 4x + 3 <= 0
    resultText: "1 ≤ x ≤ 3"
  },

  // Mode 8: Table f(x), g(x)
  table: {
    fx: "x^2 - 2*x + 1",
    gx: "2*x - 1",
    start: -2,
    end: 4,
    step: 1,
    scrollRow: 0,
    rows: []
  },

  // Mode 2: Complex
  cmplx: {
    re1: 1, im1: 1,
    op: "*",
    re2: 1, im2: -1,
    polarMode: false,
    resultText: "2",
    detailText: "|z| = 2, Arg = 0°"
  },

  // Mode 6: Statistics (1-Var with Freq)
  stat: {
    data: [
      { x: 5, freq: 2 },
      { x: 7, freq: 5 },
      { x: 8, freq: 8 },
      { x: 9, freq: 4 },
      { x: 10, freq: 1 }
    ],
    showResults: false,
    metrics: {}
  },

  // Mode 4/5: Matrix & Vector
  matvec: {
    mode: "MATRIX", // "MATRIX" | "VECTOR"
    matA: [[1, 2], [3, 4]],
    matB: [[2, 0], [1, 2]],
    op: "DET_A", // DET_A | INV_A | ADD | MUL
    vctA: [1, 2, 3],
    vctB: [4, 5, 6],
    vctOp: "CROSS", // DOT | CROSS | NORM_A
    resultLines: []
  },

  // Mode 3: Base-N
  basen: {
    base: 10, // 10 (DEC), 16 (HEX), 2 (BIN), 8 (OCT)
    valueDec: 2026
  },

  // Key-Log & Multi-Step Snapshot History
  keylog: [],
  pendingStepKeys: [],
  captureTrigger: "milestone", // "milestone" | "everykey"
  snapshots: [],
  selectedCaptureCount: 5,
  showSnapshotQR: true,
  affiliateFilter: "all"
};

/* ============================================================================
 * 3. ĐỊNH NGHĨA BÀN PHÍM PHẦN CỨNG 1:1 CHO FX-580VN X & FX-880BTG
 * ============================================================================ */
const HARDWARE_LAYOUTS = {
  "580": {
    modelLabel: "fx-580 LNA",
    subTag: "CLASSWIZ",
    topLeft: [
      { id: "SHIFT", label: "SHIFT", cls: "top-pill-key shift-key", topHtml: `<span class="sub-shift">SHIFT</span>` },
      { id: "ALPHA", label: "ALPHA", cls: "top-pill-key alpha-key", topHtml: `<span class="sub-alpha">ALPHA</span>` }
    ],
    topRight: [
      { id: "MENU", label: "MENU", cls: "top-pill-key", topHtml: `<span style="color:#f1f5f9">MENU</span>&nbsp;<span class="sub-shift">SETUP</span>` },
      { id: "ON", label: "ON", cls: "top-pill-key", topHtml: `<span style="color:#f1f5f9">ON</span>` }
    ],
    sciKeys: [
      // Row 1 (4 keys flanking the bottom of the D-pad)
      { id: "OPTN", label: "OPTN", shift: "", alpha: "" },
      { id: "CALC", label: "CALC", shift: "SOLVE", alpha: "=" },
      { id: "SPACER_1", spacer: true },
      { id: "SPACER_2", spacer: true },
      { id: "INTG", label: "∫□", shift: "d/dx", alpha: ":" },
      { id: "VAR_X", label: "x", shift: "∑(", alpha: "∏(" },

      // Row 2 (6 black keys)
      { id: "FRAC", label: "■/□", shift: "■ ■/□", alpha: "÷R" },
      { id: "SQRT", label: "√■", shift: "³√■", alpha: "(■)" },
      { id: "POW2", label: "x²", shift: "x³", alpha: "DEC", baseLabel: true },
      { id: "POWN", label: "x■", shift: "ⁿ√■", alpha: "HEX", baseLabel: true },
      { id: "LOG", label: "log■□", shift: "10^■", alpha: "BIN", baseLabel: true },
      { id: "LN", label: "ln", shift: "e^■", alpha: "OCT", baseLabel: true },

      // Row 3 (6 black keys - Cyan-blue Base-N brackets around pink A..F)
      { id: "NEG", label: "(−)", shift: "log", alpha: "A", hexBracket: true },
      { id: "FACT", label: "° ’ ”", shift: "FACT", alpha: "B", hexBracket: true },
      { id: "INV", label: "x⁻¹", shift: "x!", alpha: "C", hexBracket: true },
      { id: "SIN", label: "sin", shift: "sin⁻¹", alpha: "D", hexBracket: true },
      { id: "COS", label: "cos", shift: "cos⁻¹", alpha: "E", hexBracket: true },
      { id: "TAN", label: "tan", shift: "tan⁻¹", alpha: "F", hexBracket: true },

      // Row 4 (6 black keys - Exact match with image_508aa5.jpg)
      { id: "STO", label: "STO", shift: "RECALL", alpha: "" },
      { id: "ENG", label: "ENG", shift: "ENG_SHIFT", alpha: "i" },
      { id: "LPAREN", label: "(", shift: "Abs", alpha: "x", italicVar: true },
      { id: "RPAREN", label: ")", shift: ",", alpha: "y", italicVar: true },
      { id: "SD", label: "S⇔D", shift: "a b/c⇔d/c", alpha: "z", italicVar: true },
      { id: "MPLUS", label: "M+", shift: "M−", alpha: "M" }
    ],
    numKeys: [
      { id: "7", label: "7", shift: "CONST", alpha: "", cls: "num-key" },
      { id: "8", label: "8", shift: "CONV", alpha: "", cls: "num-key" },
      { id: "9", label: "9", shift: "RESET", alpha: "", cls: "num-key" },
      { id: "DEL", label: "DEL", shift: "INS", alpha: "UNDO", cls: "del-ac-key" },
      { id: "AC", label: "AC", shift: "OFF", alpha: "", cls: "del-ac-key" },

      { id: "4", label: "4", shift: "", alpha: "", cls: "num-key" },
      { id: "5", label: "5", shift: "", alpha: "", cls: "num-key" },
      { id: "6", label: "6", shift: "", alpha: "", cls: "num-key" },
      { id: "MUL", label: "×", shift: "nPr", alpha: "GCD", cls: "num-key" },
      { id: "DIV", label: "÷", shift: "nCr", alpha: "LCM", cls: "num-key" },

      { id: "1", label: "1", shift: "", alpha: "", cls: "num-key" },
      { id: "2", label: "2", shift: "", alpha: "", cls: "num-key" },
      { id: "3", label: "3", shift: "", alpha: "", cls: "num-key" },
      { id: "ADD", label: "+", shift: "Pol", alpha: "Int", cls: "num-key" },
      { id: "SUB", label: "−", shift: "Rec", alpha: "Intg", cls: "num-key" },

      { id: "0", label: "0", shift: "Rnd", alpha: "", cls: "num-key" },
      { id: "DOT", label: "•", shift: "Ran#", alpha: "RanInt", cls: "num-key" },
      { id: "EXP10", label: "×10ˣ", shift: "π", alpha: "e", cls: "num-key" },
      { id: "ANS", label: "Ans", shift: "%", alpha: "PreAns", cls: "num-key" },
      { id: "EQUAL", label: "=", shift: "≈", alpha: "", cls: "exe-equal-key" }
    ]
  },

  "880": {
    modelLabel: "fx-880BTG",
    subTag: "CLASSWIZ",
    topLeft: [
      { id: "SHIFT", label: "SHIFT", cls: "top-pill-key shift-key", shiftSub: "", alphaSub: "" },
      { id: "MENU", label: "HOME", cls: "top-pill-key", shiftSub: "SETTINGS", alphaSub: "" }
    ],
    topRight: [
      { id: "BACK", label: "↩", cls: "top-pill-key", shiftSub: "BACK", alphaSub: "" },
      { id: "ON", label: "ON", cls: "top-pill-key", shiftSub: "", alphaSub: "" }
    ],
    sciKeys: [
      { id: "OPTN", label: "TOOLS", shift: "SOLVE", alpha: "" },
      { id: "CATALOG", label: "CATALOG", shift: "CALC", alpha: "" },
      { id: "SD", label: "FORMAT", shift: "FACT", alpha: "" },
      { id: "VAR_X", label: "x", shift: "y", alpha: "A" },
      { id: "FRAC", label: "■/□", shift: "■ ■/□", alpha: "B" },
      { id: "SQRT", label: "√■", shift: "ⁿ√■", alpha: "C" },

      { id: "POWN", label: "x■", shift: "x⁻¹", alpha: "D" },
      { id: "POW2", label: "x²", shift: "x³", alpha: "E" },
      { id: "LOG", label: "log■□", shift: "ln", alpha: "F" },
      { id: "INTG", label: "∫dx", shift: "d/dx", alpha: "" },
      { id: "ALPHA", label: "VAR", shift: "STO", alpha: "ALPHA" },
      { id: "ABS", label: "|■|", shift: "x!", alpha: "" },

      { id: "SIN", label: "sin", shift: "sin⁻¹", alpha: "" },
      { id: "COS", label: "cos", shift: "cos⁻¹", alpha: "" },
      { id: "TAN", label: "tan", shift: "tan⁻¹", alpha: "" },
      { id: "LPAREN", label: "(", shift: "%", alpha: "" },
      { id: "RPAREN", label: ")", shift: ",", alpha: "" },
      { id: "ENG", label: "i / ∠", shift: "ENG", alpha: "" },

      { id: "CALC", label: "CALC", shift: "∑(", alpha: "" },
      { id: "STO", label: "STO", shift: "M+", alpha: "" },
      { id: "GCD", label: "GCD", shift: "LCM", alpha: "" },
      { id: "DIVR", label: "÷R", shift: "FACT", alpha: "" },
      { id: "NEG", label: "(-)", shift: "Ans", alpha: "" },
      { id: "FACT", label: "° ' \"", shift: "π", alpha: "" }
    ],
    numKeys: [
      { id: "7", label: "7", shift: "MATRIX", alpha: "", cls: "num-key" },
      { id: "8", label: "8", shift: "SHEET", alpha: "", cls: "num-key" },
      { id: "9", label: "9", shift: "EQN", alpha: "", cls: "num-key" },
      { id: "DEL", label: "⌫", shift: "INS", alpha: "", cls: "del-ac-key" },
      { id: "AC", label: "AC", shift: "OFF", alpha: "", cls: "del-ac-key" },

      { id: "4", label: "4", shift: "VECTOR", alpha: "", cls: "num-key" },
      { id: "5", label: "5", shift: "TABLE", alpha: "", cls: "num-key" },
      { id: "6", label: "6", shift: "STAT", alpha: "", cls: "num-key" },
      { id: "MUL", label: "×", shift: "nPr", alpha: "", cls: "num-key" },
      { id: "DIV", label: "÷", shift: "nCr", alpha: "", cls: "num-key" },

      { id: "1", label: "1", shift: "INEQ", alpha: "", cls: "num-key" },
      { id: "2", label: "2", shift: "CMPLX", alpha: "", cls: "num-key" },
      { id: "3", label: "3", shift: "BASE", alpha: "", cls: "num-key" },
      { id: "ADD", label: "+", shift: "Pol", alpha: "", cls: "num-key" },
      { id: "SUB", label: "−", shift: "Rec", alpha: "", cls: "num-key" },

      { id: "0", label: "0", shift: "Rnd", alpha: "", cls: "num-key" },
      { id: "DOT", label: ".", shift: "Ran#", alpha: "", cls: "num-key" },
      { id: "EXP10", label: "×10ˣ", shift: "π", alpha: "e", cls: "num-key" },
      { id: "ANS", label: "Ans", shift: "=", alpha: "", cls: "num-key" },
      { id: "EQUAL", label: "EXE", shift: "≈", alpha: "", cls: "exe-equal-key" }
    ]
  }
};

const MENU_MODES_LIST = [
  { code: "1", id: "CALC", name: "Phép tính thường" },
  { code: "2", id: "CMPLX", name: "Số phức (Complex)" },
  { code: "3", id: "BASEN", name: "Hệ đếm (Base-N)" },
  { code: "4", id: "MATVEC", name: "Ma trận & Vectơ" },
  { code: "6", id: "STAT", name: "Thống kê (1-Var)" },
  { code: "8", id: "SHEET", name: "Bảng tính Lớp 12" },
  { code: "7", id: "TABLE", name: "Bảng giá trị f(x)" },
  { code: "9", id: "EQN", name: "Phương trình/Hệ PT" },
  { code: "A", id: "INEQ", name: "Bất phương trình" }
];

/* ============================================================================
 * 4. BỘ GIẢI TOÁN OFFLINE 100% (MATH ENGINE: PHÂN SỐ, CĂN THỨC, ĐẠO HÀM,
 *    TÍCH PHÂN, SOLVE, PHƯƠNG TRÌNH BẬC 2-4, HỆ PT 2-4 ẨN, BẢNG TÍNH LỚP 12)
 * ============================================================================ */
