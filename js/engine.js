function gcdInt(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function lcmInt(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round((a * b) / gcdInt(a, b)));
}

function factorialNum(n) {
  if (!isFinite(n) || n < 0 || n > 69 || Math.abs(n - Math.round(n)) > 1e-12) return NaN;
  n = Math.round(n);
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function nCrNum(n, r) {
  if (!isFinite(n) || !isFinite(r)) return NaN;
  n = Math.round(n);
  r = Math.round(r);
  if (n < 0 || r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
    if (!isFinite(res) || res >= 1e100) return NaN;
  }
  return res < 1e15 ? Math.round(res) : res;
}

function nPrNum(n, r) {
  if (!isFinite(n) || !isFinite(r)) return NaN;
  n = Math.round(n);
  r = Math.round(r);
  if (n < 0 || r < 0 || r > n) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= (n - i);
    if (!isFinite(res) || res >= 1e100) return NaN;
  }
  return res;
}

// Chuyển số thực sang phân số tối giản p/q (Continued Fractions)
function floatToFraction(val, maxDen = 10000) {
  if (!isFinite(val)) return null;
  const sign = val < 0 ? -1 : 1;
  const x = Math.abs(val);
  if (Math.abs(x - Math.round(x)) < 1e-10) {
    return { n: sign * Math.round(x), d: 1 };
  }
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = x;
  for (let i = 0; i < 25; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDen) break;
    h2 = h1; h1 = h;
    k2 = k1; k1 = k;
    const rem = b - a;
    if (Math.abs(rem) < 1e-10) break;
    b = 1 / rem;
  }
  if (k1 > 1 && k1 <= maxDen && Math.abs(x - h1 / k1) < 1e-8) {
    return { n: sign * h1, d: k1 };
  }
  return null;
}

// Nhận diện kết quả dạng căn thức đẹp (a*sqrt(b))/c
function floatToSurd(val) {
  if (!isFinite(val) || Math.abs(val) < 1e-10) return null;
  const commonRadicands = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
  for (const rad of commonRadicands) {
    const sq = Math.sqrt(rad);
    const ratio = val / sq;
    const frac = floatToFraction(ratio, 24);
    if (frac && Math.abs(frac.n) <= 50) {
      const signStr = frac.n < 0 ? "-" : "";
      const absN = Math.abs(frac.n);
      const coef = absN === 1 ? "" : String(absN);
      if (frac.d === 1) {
        return `${signStr}${coef}√(${rad})`;
      } else {
        return `${signStr}${coef}√(${rad})/${frac.d}`;
      }
    }
  }
  return null;
}

// Phân tích thừa số nguyên tố (FACT) chuẩn Casio
function primeFactorize(num) {
  if (!isFinite(num) || Math.abs(num - Math.round(num)) > 1e-8) {
    return "Không phân tích được (Không phải số nguyên)";
  }
  let n = Math.abs(Math.round(num));
  if (n < 2) return String(Math.round(num));
  if (n > 9999999999) return String(n);
  const factors = [];
  let d = 2;
  while (d * d <= n) {
    if (n % d === 0) {
      let count = 0;
      while (n % d === 0) {
        count++;
        n = Math.floor(n / d);
      }
      factors.push(count > 1 ? `${d}^${count}` : `${d}`);
    }
    d += d === 2 ? 1 : 2;
  }
  if (n > 1) factors.push(`${n}`);
  return (num < 0 ? "-" : "") + factors.join(" × ");
}

// Tổng hợp tất cả định dạng hiển thị kết quả (Exact, Decimal, Mixed, FACT)
function buildResultForms(val, remainderStr = "") {
  if (!isFinite(val) || isNaN(val)) {
    return {
      exact: "Math ERROR",
      decimal: "Math ERROR",
      mixed: "Math ERROR",
      fact: "Math ERROR",
      remainder: ""
    };
  }
  const cleanDec = Number(val.toPrecision(10)).toString();
  let exactStr = cleanDec;
  let mixedStr = cleanDec;

  const frac = floatToFraction(val, 2500);
  if (frac) {
    if (frac.d === 1) {
      exactStr = String(frac.n);
      mixedStr = String(frac.n);
    } else {
      exactStr = `${frac.n}/${frac.d}`;
      const absN = Math.abs(frac.n);
      if (absN > frac.d) {
        const whole = Math.floor(absN / frac.d) * (frac.n < 0 ? -1 : 1);
        const rem = absN % frac.d;
        mixedStr = `${whole} ${rem}/${frac.d}`;
      } else {
        mixedStr = exactStr;
      }
    }
  } else {
    const surd = floatToSurd(val);
    if (surd) {
      exactStr = surd;
    }
  }

  return {
    exact: remainderStr || exactStr,
    decimal: cleanDec,
    mixed: mixedStr,
    fact: primeFactorize(val),
    remainder: remainderStr
  };
}

// =========================================================================
// HỖ TRỢ KHUNG TOÁN HỌC 2D (PHÂN SỐ ⟮num¦den⟯ & TÍCH PHÂN ∫⟮fn¦a¦b⟯)
// =========================================================================
const TPL_OPEN = "⟮";
const TPL_SEP = "¦";
const TPL_CLOSE = "⟯";

function findMatchingTplClose(str, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === TPL_OPEN) depth++;
    else if (str[i] === TPL_CLOSE) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevelTplSlots(inner) {
  const slots = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === TPL_OPEN) depth++;
    else if (inner[i] === TPL_CLOSE) depth = Math.max(0, depth - 1);
    else if (inner[i] === TPL_SEP && depth === 0) {
      slots.push({ text: inner.slice(start, i), relStart: start, relEnd: i });
      start = i + 1;
    }
  }
  slots.push({ text: inner.slice(start), relStart: start, relEnd: inner.length });
  return slots;
}

function findEnclosingTemplate(expr, cursorPos) {
  let best = null;
  for (let i = 0; i < expr.length; i++) {
    if (expr[i] === TPL_OPEN) {
      const closeIdx = findMatchingTplClose(expr, i);
      if (closeIdx === -1) continue;
      if (cursorPos > i && cursorPos <= closeIdx) {
        const isIntg = i > 0 && expr[i - 1] === "∫";
        const isPow = i > 0 && expr[i - 1] === "^";
        const inner = expr.slice(i + 1, closeIdx);
        const rawSlots = splitTopLevelTplSlots(inner);
        const slots = rawSlots.map((sl) => ({
          start: i + 1 + sl.relStart,
          end: i + 1 + sl.relEnd
        }));
        let slotIndex = 0;
        for (let sIdx = 0; sIdx < slots.length; sIdx++) {
          if (cursorPos >= slots[sIdx].start && cursorPos <= slots[sIdx].end) {
            slotIndex = sIdx;
            break;
          }
        }
        best = {
          type: isIntg ? "INTG" : isPow ? "POW" : "FRAC",
          start: (isIntg || isPow) ? i - 1 : i,
          openIdx: i,
          closeIdx,
          slots,
          slotIndex
        };
      }
    }
  }
  return best;
}

function formatExprPlainText(exprStr) {
  if (!exprStr) return "";
  let s = String(exprStr);
  let guard = 0;
  while (s.includes(TPL_OPEN) && guard++ < 40) {
    let changed = false;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === TPL_OPEN) {
        const closeIdx = findMatchingTplClose(s, i);
        if (closeIdx === -1) break;
        const inner = s.slice(i + 1, closeIdx);
        if (inner.includes(TPL_OPEN)) continue;
        const isIntg = i > 0 && s[i - 1] === "∫";
        const isPow = i > 0 && s[i - 1] === "^";
        const parts = inner.split(TPL_SEP);
        if (isIntg && parts.length === 3) {
          const rep = `∫(${parts[0] || "□"}, ${parts[1] || "□"}, ${parts[2] || "□"})`;
          s = s.slice(0, i - 1) + rep + s.slice(closeIdx + 1);
        } else if (isPow) {
          const expTxt = parts[0] || "□";
          const rep = expTxt.length === 1 ? `^${expTxt}` : `^(${expTxt})`;
          s = s.slice(0, i - 1) + rep + s.slice(closeIdx + 1);
        } else {
          const n = parts[0] || "□";
          const d = parts[1] || "□";
          const rep = `(${n})/(${d})`;
          s = s.slice(0, i) + rep + s.slice(closeIdx + 1);
        }
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  return s;
}

function computeSimpsonIntegral(fnStr, aVal, bVal, env) {
  if (!isFinite(aVal) || !isFinite(bVal)) return NaN;
  if (Math.abs(bVal - aVal) < 1e-14) return 0;
  const n = 200;
  const h = (bVal - aVal) / n;
  let sum =
    evaluateCasioExpression(fnStr, Object.assign({}, env, { x: aVal })).val +
    evaluateCasioExpression(fnStr, Object.assign({}, env, { x: bVal })).val;
  if (!isFinite(sum)) return NaN;
  for (let i = 1; i < n; i++) {
    const xi = aVal + i * h;
    const fx = evaluateCasioExpression(fnStr, Object.assign({}, env, { x: xi })).val;
    if (!isFinite(fx)) return NaN;
    sum += (i % 2 === 0 ? 2 : 4) * fx;
  }
  return (h / 3) * sum;
}

function resolveTemplatesForEval(exprStr, env) {
  let s = exprStr;
  let guard = 0;
  while (s.includes(TPL_OPEN) && guard++ < 50) {
    let replaced = false;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === TPL_OPEN) {
        const closeIdx = findMatchingTplClose(s, i);
        if (closeIdx === -1) return "NaN";
        const inner = s.slice(i + 1, closeIdx);
        if (inner.includes(TPL_OPEN)) continue; // Giải quyết khối trong cùng trước
        const isIntg = i > 0 && s[i - 1] === "∫";
        const isPow = i > 0 && s[i - 1] === "^";
        const parts = inner.split(TPL_SEP);
        if (isIntg && parts.length === 3) {
          const [fnStr, aStr, bStr] = parts;
          if (!fnStr.trim() || !aStr.trim() || !bStr.trim()) return "NaN";
          const aVal = evaluateCasioExpression(aStr, env).val;
          const bVal = evaluateCasioExpression(bStr, env).val;
          const val = computeSimpsonIntegral(fnStr, aVal, bVal, env);
          s = s.slice(0, i - 1) + `(${val})` + s.slice(closeIdx + 1);
        } else if (isPow && parts.length === 1) {
          const expStr = parts[0];
          if (!expStr.trim()) return "NaN";
          s = s.slice(0, i - 1) + `^(${expStr})` + s.slice(closeIdx + 1);
        } else if (parts.length === 2) {
          const [numStr, denStr] = parts;
          if (!numStr.trim() || !denStr.trim()) return "NaN";
          s = s.slice(0, i) + `((${numStr})/(${denStr}))` + s.slice(closeIdx + 1);
        } else {
          return "NaN";
        }
        replaced = true;
        break;
      }
    }
    if (!replaced) break;
  }
  return s;
}

// Đánh giá biểu thức toán học tự nhiên của Casio (100% Offline)
function safeEvalMathExpr(exprStr, scope = {}) {
  const tokens = [];
  let i = 0;
  const n = exprStr.length;
  while (i < n) {
    const ch = exprStr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let start = i;
      while (i < n && /[0-9.]/.test(exprStr[i])) i++;
      if (i < n && (exprStr[i] === "e" || exprStr[i] === "E") && (i + 1 < n && /[0-9+-]/.test(exprStr[i + 1]))) {
        i++;
        if (i < n && (exprStr[i] === "+" || exprStr[i] === "-")) i++;
        if (i >= n || !/[0-9]/.test(exprStr[i])) throw new Error("Bad sci");
        while (i < n && /[0-9]/.test(exprStr[i])) i++;
      }
      const num = Number(exprStr.slice(start, i));
      if (Number.isNaN(num)) throw new Error("Bad num");
      tokens.push({ type: "num", val: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let start = i;
      while (i < n && /[A-Za-z0-9_.]/.test(exprStr[i])) i++;
      tokens.push({ type: "id", val: exprStr.slice(start, i) });
      continue;
    }
    if (ch === "*" && exprStr[i + 1] === "*") {
      tokens.push({ type: "op", val: "**" });
      i += 2;
      continue;
    }
    if ("+-*/%(),".includes(ch)) {
      tokens.push({ type: ch === "(" || ch === ")" || ch === "," ? ch : "op", val: ch });
      i++;
      continue;
    }
    throw new Error("Unexpected char: " + ch);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function resolveId(name) {
    if (name === "NaN") return NaN;
    if (name === "Infinity") return Infinity;
    if (name.startsWith("Math.")) {
      const prop = name.slice(5);
      if (Object.prototype.hasOwnProperty.call(Math, prop)) return Math[prop];
      throw new Error("Blocked Math prop");
    }
    if (Object.prototype.hasOwnProperty.call(scope, name)) return scope[name];
    throw new Error("Unknown id: " + name);
  }

  function parseAdd() {
    let left = parseMul();
    while (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
      const op = next().val;
      const right = parseMul();
      if (right.isPct) {
        const delta = left.val * right.val;
        left = { val: op === "+" ? left.val + delta : left.val - delta, isPct: false };
      } else {
        left = { val: op === "+" ? left.val + right.val : left.val - right.val, isPct: false };
      }
    }
    return left;
  }

  function parseMul() {
    let left = parsePow();
    while (peek() && peek().type === "op" && (peek().val === "*" || peek().val === "/")) {
      const op = next().val;
      const right = parsePow();
      left = { val: op === "*" ? left.val * right.val : left.val / right.val, isPct: false };
    }
    return left;
  }

  function parsePow() {
    const base = parseUnary();
    if (peek() && peek().type === "op" && peek().val === "**") {
      next();
      const exp = parsePow();
      return { val: Math.pow(base.val, exp.val), isPct: false };
    }
    return base;
  }

  function parseUnary() {
    if (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
      const op = next().val;
      const v = parseUnary();
      return { val: op === "-" ? -v.val : v.val, isPct: v.isPct };
    }
    return parsePostfix();
  }

  function parsePostfix() {
    let node = parsePrimary();
    while (peek() && peek().type === "op" && peek().val === "%") {
      next();
      node = { val: node.val * 0.01, isPct: true };
    }
    return node;
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error("Unexpected EOF");
    if (t.type === "num") { next(); return { val: t.val, isPct: false }; }
    if (t.type === "(") {
      next();
      const inner = parseAdd();
      if (!peek() || peek().type !== ")") throw new Error("Missing )");
      next();
      return { val: inner.val, isPct: false };
    }
    if (t.type === "id") {
      next();
      const target = resolveId(t.val);
      if (peek() && peek().type === "(") {
        if (typeof target !== "function") throw new Error("Not a function");
        next();
        const args = [];
        if (peek() && peek().type !== ")") {
          while (true) {
            args.push(parseAdd().val);
            if (peek() && peek().type === ",") { next(); continue; }
            break;
          }
        }
        if (!peek() || peek().type !== ")") throw new Error("Missing )");
        next();
        return { val: Number(target(...args)), isPct: false };
      }
      if (typeof target === "function") throw new Error("Missing (");
      return { val: Number(target), isPct: false };
    }
    throw new Error("Bad token");
  }

  const result = parseAdd();
  if (pos !== tokens.length) throw new Error("Trailing tokens");
  return Number(result.val);
}

function evaluateCasioExpression(rawExpr, customVars = {}) {
  if (!rawExpr || !rawExpr.trim()) return { val: 0, remainder: "" };
  let s = rawExpr.trim();

  // Kiểm tra phép chia có dư (÷R)
  if (s.includes("÷R")) {
    const parts = s.split("÷R");
    if (parts.length === 2) {
      const a = Math.round(evaluateCasioExpression(parts[0], customVars).val);
      const b = Math.round(evaluateCasioExpression(parts[1], customVars).val);
      if (b === 0) return { val: NaN, remainder: "" };
      const q = Math.trunc(a / b);
      const r = a - q * b;
      return { val: a / b, remainder: `Q=${q}, R=${r}` };
    }
  }

  const env = Object.assign({}, state.vars, customVars, { ans: state.ans });
  const toRad = (x) => (state.angleUnit === "D" ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (state.angleUnit === "D" ? (x * 180) / Math.PI : x);

  // Giải quyết các khung 2D (phân số & tích phân lồng nhau) trước khi đánh giá
  if (s.includes(TPL_OPEN)) {
    s = resolveTemplatesForEval(s, env);
    if (s === "NaN") return { val: NaN, remainder: "" };
  }

  // Xử lý đạo hàm d/dx(f(x), x0)
  s = s.replace(/d\/dx\(([^,]+),([^)]+)\)/g, (_, fnStr, x0Str) => {
    const x0 = evaluateCasioExpression(x0Str, env).val;
    const h = 1e-6;
    const f1 = evaluateCasioExpression(fnStr, Object.assign({}, env, { x: x0 + h })).val;
    const f0 = evaluateCasioExpression(fnStr, Object.assign({}, env, { x: x0 - h })).val;
    const deriv = (f1 - f0) / (2 * h);
    return `(${deriv})`;
  });

  // Xử lý tích phân ∫(f(x), a, b) (Simpson's Rule 100 đoạn)
  s = s.replace(/∫\(([^,]+),([^,]+),([^)]+)\)/g, (_, fnStr, aStr, bStr) => {
    const a = evaluateCasioExpression(aStr, env).val;
    const b = evaluateCasioExpression(bStr, env).val;
    const n = 100;
    const h = (b - a) / n;
    let sum =
      evaluateCasioExpression(fnStr, Object.assign({}, env, { x: a })).val +
      evaluateCasioExpression(fnStr, Object.assign({}, env, { x: b })).val;
    for (let i = 1; i < n; i++) {
      const xi = a + i * h;
      const fx = evaluateCasioExpression(fnStr, Object.assign({}, env, { x: xi })).val;
      sum += (i % 2 === 0 ? 2 : 4) * fx;
    }
    return `(${(h / 3) * sum})`;
  });

  // Xử lý tổng Sigma ∑(f(x), a, b)
  s = s.replace(/∑\(([^,]+),([^,]+),([^)]+)\)/g, (_, fnStr, aStr, bStr) => {
    const a = Math.round(evaluateCasioExpression(aStr, env).val);
    const b = Math.round(evaluateCasioExpression(bStr, env).val);
    let total = 0;
    if (b >= a && b - a <= 1000) {
      for (let k = a; k <= b; k++) {
        total += evaluateCasioExpression(fnStr, Object.assign({}, env, { x: k })).val;
      }
    }
    return `(${total})`;
  });

  // Xử lý tích Pi ∏(f(x), a, b)
  s = s.replace(/∏\(([^,]+),([^,]+),([^)]+)\)/g, (_, fnStr, aStr, bStr) => {
    const a = Math.round(evaluateCasioExpression(aStr, env).val);
    const b = Math.round(evaluateCasioExpression(bStr, env).val);
    let prod = 1;
    if (b >= a && b - a <= 500) {
      for (let k = a; k <= b; k++) {
        prod *= evaluateCasioExpression(fnStr, Object.assign({}, env, { x: k })).val;
      }
    }
    return `(${prod})`;
  });

  // Chuyển số thập phân vô hạn tuần hoàn a.b(c) thành phân số chính xác (trước khi xử lý nhân ngầm định)
  s = s.replace(/(\d+)\.(\d*)\((\d+)\)/g, (_, intPart, nonRep, rep) => {
    const k = nonRep.length;
    const m = rep.length;
    const fullNum = Number(intPart + nonRep + rep);
    const subNum = Number(intPart + nonRep);
    const den = Math.pow(10, k + m) - Math.pow(10, k);
    return `((${fullNum - subNum})/(${den}))`;
  });

  // Chuẩn hóa ký hiệu toán học
  s = s
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "(Math.PI)")
    .replace(/\bAns\b/g, `(${env.ans})`)
    .replace(/³√\(/g, "Math.cbrt(")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/√([0-9.]+)/g, "Math.sqrt($1)")
    .replace(/sin⁻¹\(/g, "__asin(")
    .replace(/cos⁻¹\(/g, "__acos(")
    .replace(/tan⁻¹\(/g, "__atan(")
    .replace(/sin\(/g, "__sin(")
    .replace(/cos\(/g, "__cos(")
    .replace(/tan\(/g, "__tan(")
    .replace(/log\(/g, "__log(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/GCD\(/g, "__gcd(")
    .replace(/LCM\(/g, "__lcm(")
    .replace(/abs\(/g, "Math.abs(")
    .replace(/([0-9]+)\s*C\s*([0-9]+)/g, "__nCr($1,$2)")
    .replace(/([0-9]+)\s*P\s*([0-9]+)/g, "__nPr($1,$2)")
    .replace(/([0-9]+)!/g, "__fact($1)");

  // Chuyển dấu phẩy thập phân kiểu VN (1,5 -> 1.5) ngoài các hàm nhiều tham số
  {
    const fnStack = [];
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "(") {
        const before = s.slice(0, i);
        fnStack.push(/(?:__gcd|__lcm|__log|__nCr|__nPr)$/.test(before));
        out += ch;
      } else if (ch === ")") {
        fnStack.pop();
        out += ch;
      } else if (ch === "," && !fnStack[fnStack.length - 1]) {
        out += ".";
      } else {
        out += ch;
      }
    }
    s = out;
  }

  // Nhân ngầm định cơ bản: 2x -> 2*x, xx -> x*x, 2√(9) -> 2*Math.sqrt(9), 2sin(30) -> 2*__sin(30)
  s = s
    .replace(/([0-9])(Math\.|__|[A-FMx-z(]|e(?![0-9+-]))/g, "$1*$2")
    .replace(/(\))([0-9A-FMx-z(]|Math\.|__|e(?![0-9+-]))/g, "$1*$2")
    .replace(/([xyz])(Math\.|__|\()/g, "$1*$2")
    .replace(/([xyz])(?=[xyz])/g, "$1*");

  // Chuyển lũy thừa ^ sang __pow(a,b) (kết hợp phải) để bắt 0^0 và tràn số >= 10^100 kiểu Casio
  while (s.includes("^")) {
    const idx = s.lastIndexOf("^");
    let l = idx - 1;
    while (l >= 0 && s[l] === " ") l--;
    if (l >= 0 && s[l] === ")") {
      let depth = 1; l--;
      while (l >= 0 && depth > 0) {
        if (s[l] === ")") depth++;
        else if (s[l] === "(") depth--;
        l--;
      }
      while (l >= 0 && /[A-Za-z0-9_.]/.test(s[l])) l--;
    } else {
      while (l >= 0 && /[A-Za-z0-9_.]/.test(s[l])) l--;
    }
    const leftStart = l + 1;
    let r = idx + 1;
    while (r < s.length && s[r] === " ") r++;
    if (r < s.length && (s[r] === "+" || s[r] === "-")) r++;
    while (r < s.length && s[r] === " ") r++;
    if (r < s.length && s[r] === "(") {
      let depth = 1; r++;
      while (r < s.length && depth > 0) {
        if (s[r] === "(") depth++;
        else if (s[r] === ")") depth--;
        r++;
      }
    } else {
      while (r < s.length && /[A-Za-z0-9_.]/.test(s[r])) r++;
      if (r < s.length && s[r] === "(") {
        let depth = 1; r++;
        while (r < s.length && depth > 0) {
          if (s[r] === "(") depth++;
          else if (s[r] === ")") depth--;
          r++;
        }
      }
    }
    const base = s.slice(leftStart, idx).trim();
    const exp = s.slice(idx + 1, r).trim();
    if (!base || !exp) break;
    s = s.slice(0, leftStart) + `__pow(${base},${exp})` + s.slice(r);
  }

  const helpers = {
    __pow: (a, b) => {
      if (a === 0 && b === 0) return NaN;
      const r = Math.pow(a, b);
      return !isFinite(r) || Math.abs(r) >= 1e100 ? NaN : r;
    },
    __sin: (v) => {
      if (state.angleUnit === "D") {
        const mod = ((v % 180) + 180) % 180;
        if (mod === 0) return 0;
      }
      return Math.sin(toRad(v));
    },
    __cos: (v) => {
      if (state.angleUnit === "D") {
        const mod = ((v % 180) + 180) % 180;
        if (Math.abs(mod - 90) < 1e-12) return 0;
      }
      return Math.cos(toRad(v));
    },
    __tan: (v) => {
      if (state.angleUnit === "D") {
        const mod = ((v % 180) + 180) % 180;
        if (Math.abs(mod - 90) < 1e-12) return NaN;
      } else if (Math.abs(Math.cos(v)) < 1e-12) {
        return NaN;
      }
      const r = Math.tan(toRad(v));
      return Math.abs(r) < 1e-12 ? 0 : r;
    },
    __asin: (v) => fromRad(Math.asin(v)),
    __acos: (v) => fromRad(Math.acos(v)),
    __atan: (v) => fromRad(Math.atan(v)),
    __log: (a, b) => (b === undefined ? Math.log10(a) : Math.log(b) / Math.log(a)),
    __gcd: gcdInt,
    __lcm: lcmInt,
    __nCr: nCrNum,
    __nPr: nPrNum,
    __fact: factorialNum,
    e: Math.E,
    A: env.A,
    B: env.B,
    C: env.C,
    D: env.D,
    E: env.E,
    F: env.F,
    x: env.x,
    y: env.y,
    z: env.z,
    M: env.M
  };

  try {
    const rawVal = safeEvalMathExpr(s, helpers);
    if (!isFinite(rawVal) || Math.abs(rawVal) >= 1e100) return { val: NaN, remainder: "" };
    const val = Number(rawVal.toPrecision(15));
    return { val, remainder: "" };
  } catch (err) {
    return { val: NaN, remainder: "" };
  }
}

// Dò nghiệm SOLVE (Damped Newton-Raphson + Bisection Fallback) chuẩn Casio fx-580VN X
function solveEquationForX(exprStr, xGuess = 1) {
  let lhsExpr = exprStr;
  let rhsExpr = "0";
  if (exprStr.includes("=")) {
    const parts = exprStr.split("=");
    lhsExpr = parts[0] || "0";
    rhsExpr = parts[1] || "0";
  }
  const evalDiff = (xv) => {
    const lVal = evaluateCasioExpression(lhsExpr, { x: xv }).val;
    const rVal = evaluateCasioExpression(rhsExpr, { x: xv }).val;
    return lVal - rVal;
  };

  const runDampedNewton = (startVal) => {
    let x = Number(startVal);
    if (!isFinite(x)) x = 1;
    for (let iter = 0; iter < 80; iter++) {
      const fx = evalDiff(x);
      if (!isFinite(fx)) return null;
      if (Math.abs(fx) < 1e-11) return { x, lr: 0, ok: true };
      const h = Math.max(1e-7, Math.abs(x) * 1e-7);
      let fPlus = evalDiff(x + h);
      let fMinus = evalDiff(x - h);
      let df = NaN;
      if (isFinite(fPlus) && isFinite(fMinus)) {
        df = (fPlus - fMinus) / (2 * h);
      } else if (isFinite(fPlus)) {
        df = (fPlus - fx) / h;
      } else if (isFinite(fMinus)) {
        df = (fx - fMinus) / h;
      }
      if (!isFinite(df) || Math.abs(df) < 1e-13) {
        x += 0.29;
        continue;
      }
      const step = fx / df;
      // Damping / Backtracking nếu bước nhảy rơi ra ngoài tập xác định (ví dụ dưới căn âm)
      let alpha = 1.0;
      let nextX = x - alpha * step;
      while (alpha > 1 / 64 && !isFinite(evalDiff(nextX))) {
        alpha *= 0.5;
        nextX = x - alpha * step;
      }
      if (!isFinite(evalDiff(nextX))) return null;
      if (Math.abs(nextX - x) < 1e-11) {
        const finalLr = evalDiff(nextX);
        if (isFinite(finalLr) && Math.abs(finalLr) < 1e-5) {
          return { x: nextX, lr: Math.abs(finalLr) < 1e-10 ? 0 : finalLr, ok: true };
        }
      }
      x = nextX;
    }
    const finalLr = evalDiff(x);
    if (isFinite(finalLr) && Math.abs(finalLr) < 1e-5) {
      return { x, lr: Math.abs(finalLr) < 1e-10 ? 0 : finalLr, ok: true };
    }
    return null;
  };

  // Thử dò từ xGuess trước, nếu vướng biên tập xác định thì quét các lân cận gần xGuess
  const candidates = [xGuess, 0, 1, -1, 2, -0.5, 0.5, 3, -2, 5, -5, 10];
  for (const c of candidates) {
    const res = runDampedNewton(c);
    if (res && res.ok) return res;
  }

  // Quét đổi dấu (Bisection) trên lưới [-50, 50]
  let prevX = -50;
  let prevF = evalDiff(prevX);
  for (let xv = -49.5; xv <= 50; xv += 0.5) {
    const curF = evalDiff(xv);
    if (isFinite(prevF) && isFinite(curF) && prevF * curF <= 0) {
      let lo = prevX, hi = xv, fLo = prevF;
      for (let b = 0; b < 60; b++) {
        const mid = 0.5 * (lo + hi);
        const fMid = evalDiff(mid);
        if (!isFinite(fMid)) break;
        if (Math.abs(fMid) < 1e-11) { lo = hi = mid; break; }
        if (fLo * fMid <= 0) { hi = mid; } else { lo = mid; fLo = fMid; }
      }
      const root = 0.5 * (lo + hi);
      const lr = evalDiff(root);
      if (isFinite(lr) && Math.abs(lr) < 1e-4) {
        return { x: root, lr: Math.abs(lr) < 1e-9 ? 0 : lr, ok: true };
      }
    }
    prevX = xv;
    prevF = curF;
  }
  return { x: NaN, lr: NaN, ok: false };
}

/* ============================================================================
 * 5. BỘ DỰNG HIỂN THỊ NATURAL TEXTBOOK DISPLAY TRÊN MÀN HÌNH LCD
 * ============================================================================ */
function formatNaturalTextbookHTML(exprStr, showCursor = true, customCursorPos = null) {
  const cPos = customCursorPos !== null ? customCursorPos : (state.cursorPos !== undefined ? state.cursorPos : (exprStr ? exprStr.length : 0));
  if (!exprStr) {
    return showCursor ? `<span class="lcd-cursor"></span>` : "";
  }

  // Chèn token con trỏ @@CUR@@ vào đúng vị trí cPos nếu đang ở chế độ sửa công thức
  let raw = exprStr;
  if (showCursor) {
    const safePos = Math.max(0, Math.min(raw.length, cPos));
    raw = raw.slice(0, safePos) + "@@CUR@@" + raw.slice(safePos);
  }

  const escapeAndStyleTokens = (str) => {
    let t = str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/=/g, "@@EQ@@");
    // Số mũ ^-1, ^2, ^3, ^n
    t = t.replace(/\^(@@CUR@@)?(−?-?[0-9a-zA-Z]+|□)/g, `<sup class="nt-sup">$1$2</sup>`);
    // Biến x, y, z in nghiêng chuẩn toán học Casio (hỗ trợ cả xx, xy, xyz liền nhau)
    t = t.replace(/(^|[^a-wA-Z])([xyz]+)(?![a-wA-Z])/g, (_, pre, vars) =>
      pre + vars.split("").map((ch) => `<i class="nt-var">${ch}</i>`).join("")
    );
    // Chu kỳ tuần hoàn trống: 0.(|) -> hiển thị ô vuông ở giữa dấu ngoặc
    t = t.replace(/(\d+\.\d*)\((@@CUR@@)?\)/g, (_, pre, cur) =>
      cur
        ? `${pre}(<span class="nt-empty-box active-box">${cur}</span>)`
        : `${pre}(<span class="nt-empty-box"></span>)`
    );
    // Ô trống □ nếu có
    t = t.replace(/□/g, `<span class="nt-empty-box"></span>`);
    // Khoảng cách cân đối cho dấu =
    t = t.replace(/@@EQ@@/g, `<span class="nt-op">=</span>`);
    // Con trỏ nhấp nháy
    t = t.replace(/@@CUR@@/g, `<span class="lcd-cursor"></span>`);
    return t;
  };

  const buildSqrtWidget = (innerHtml, rootIndex = "") => {
    const idxHtml = rootIndex ? `<sup class="nt-sup" style="left:1px; top:-0.55em; font-size:0.62em;">${rootIndex}</sup>` : "";
    return `${idxHtml}<span class="nt-sqrt"><span class="nt-sqrt-radicand"><svg class="nt-sqrt-svg" viewBox="0 0 10 22" preserveAspectRatio="none"><path d="M 0.8 13.2 L 2.4 11.8 L 5.1 19.8 L 8.5 1.15 L 10 1.15" fill="none" stroke="#111913" stroke-width="1.75" stroke-linecap="butt" stroke-linejoin="round"/></svg>${innerHtml}</span></span>`;
  };

  const renderPlainChunk = (chunk) => {
    if (!chunk) return "";
    // Xử lý tích phân 2D dạng cũ: ∫(fn, a, b)
    let processed = chunk.replace(/∫\(([^,()]+),([^,()]+),([^()]*)\)/g, (_, fn, a, b) => {
      return `__INTG_START__${a}__INTG_MID1__${b}__INTG_MID2__${fn}__INTG_END__`;
    });
    // Xử lý đạo hàm 2D: d/dx(fn, x0)
    processed = processed.replace(/d\/dx\(([^,()]+),([^()]*)\)/g, (_, fn, x0) => {
      return `__DERIV_START__${fn}__DERIV_MID__${x0}__DERIV_END__`;
    });
    // Xử lý tổng Sigma 2D: ∑(fn, a, b)
    processed = processed.replace(/∑\(([^,()]+),([^,()]+),([^()]*)\)/g, (_, fn, a, b) => {
      return `__SUM_START__${a}__SUM_MID1__${b}__SUM_MID2__${fn}__SUM_END__`;
    });
    // Xử lý tích Pi 2D: ∏(fn, a, b)
    processed = processed.replace(/∏\(([^,()]+),([^,()]+),([^()]*)\)/g, (_, fn, a, b) => {
      return `__PROD_START__${a}__PROD_MID1__${b}__PROD_MID2__${fn}__PROD_END__`;
    });
    // Xử lý căn bậc 3 & căn bậc 2
    processed = processed.replace(/³√\(([^()]*)\)/g, (_, inner) => `__CBRT_START__${inner}__CBRT_END__`);
    processed = processed.replace(/³√\(([^()]*)$/, (_, inner) => `__CBRT_START__${inner}__CBRT_END__`);
    processed = processed.replace(/√\(([^()]*)\)/g, (_, inner) => `__SQRT_START__${inner}__SQRT_END__`);
    processed = processed.replace(/√\(([^()]*)$/, (_, inner) => `__SQRT_START__${inner}__SQRT_END__`);
    // Xử lý phân số a/b dạng text (hỗ trợ cả tử/mẫu chứa căn như √(2)/2)
    processed = processed.replace(
      /(\([^()]+\)|[0-9A-Za-zπ@_]+)\/(\([^()]+\)|[0-9A-Za-zπ@_]+)/g,
      `__FRAC_START__$1__FRAC_MID__$2__FRAC_END__`
    );

    let html = escapeAndStyleTokens(processed);

    html = html.replace(/__FRAC_START__(.*?)__FRAC_MID__(.*?)__FRAC_END__/g, (_, num, den) => {
      return `<span class="nt-frac"><span class="nt-frac-num">${num}</span><span class="nt-frac-den">${den}</span></span>`;
    });
    html = html.replace(/__CBRT_START__(.*?)__CBRT_END__/g, (_, inner) => {
      return buildSqrtWidget(inner || `<span class="nt-empty-box"></span>`, "3");
    });
    html = html.replace(/__SQRT_START__(.*?)__SQRT_END__/g, (_, inner) => {
      return buildSqrtWidget(inner || `<span class="nt-empty-box"></span>`);
    });
    html = html.replace(/__INTG_START__(.*?)__INTG_MID1__(.*?)__INTG_MID2__(.*?)__INTG_END__/g, (_, a, b, fn) => {
      return buildIntegralWidget(fn, a, b);
    });
    html = html.replace(/__DERIV_START__(.*?)__DERIV_MID__(.*?)__DERIV_END__/g, (_, fn, x0) => {
      return `<span class="nt-frac"><span class="nt-frac-num">d</span><span class="nt-frac-den">d<i class="nt-var">x</i></span></span>(${fn})<sub style="font-size:0.7em;">|<i class="nt-var">x</i>=${x0}</sub>`;
    });
    html = html.replace(/__SUM_START__(.*?)__SUM_MID1__(.*?)__SUM_MID2__(.*?)__SUM_END__/g, (_, a, b, fn) => {
      return `<span class="nt-bigop-wrap"><span class="nt-bigop-stack"><span class="nt-bigop-lim">${b}</span><span class="nt-bigop-sym">∑</span><span class="nt-bigop-lim"><i class="nt-var">x</i>=${a}</span></span><span>(${fn})</span></span>`;
    });
    html = html.replace(/__PROD_START__(.*?)__PROD_MID1__(.*?)__PROD_MID2__(.*?)__PROD_END__/g, (_, a, b, fn) => {
      return `<span class="nt-bigop-wrap"><span class="nt-bigop-stack"><span class="nt-bigop-lim">${b}</span><span class="nt-bigop-sym">∏</span><span class="nt-bigop-lim"><i class="nt-var">x</i>=${a}</span></span><span>(${fn})</span></span>`;
    });
    return html;
  };

  const renderSlotContent = (slotRaw, isLimit = false) => {
    const boxCls = isLimit ? "nt-empty-box lim-box" : "nt-empty-box";
    if (slotRaw === "") {
      return `<span class="${boxCls}"></span>`;
    }
    if (slotRaw === "@@CUR@@") {
      return `<span class="${boxCls} active-box"><span class="lcd-cursor"></span></span>`;
    }
    return renderSegment(slotRaw);
  };

  const buildIntegralWidget = (fnHtml, aHtml, bHtml) => {
    const intSvg = `<svg class="nt-intg-svg" viewBox="0 0 14 38" aria-hidden="true"><path d="M11.2 4.2 C9.2 2.4 7.6 3.2 7.3 7.4 L6.4 30.2 C6.1 34.4 4.5 35.4 2.5 33.8" fill="none" stroke="#0c150f" stroke-width="2" stroke-linecap="round"/></svg>`;
    return `<span class="nt-intg-wrap">${intSvg}<span class="nt-intg-lims"><span class="nt-intg-lim">${bHtml}</span><span class="nt-intg-lim">${aHtml}</span></span><span class="nt-intg-body">(${fnHtml})d<i class="nt-var">x</i></span></span>`;
  };

  const renderSegment = (seg) => {
    if (!seg) return "";
    let out = "";
    let i = 0;
    let plainStart = 0;
    while (i < seg.length) {
      if (seg[i] === TPL_OPEN) {
        const closeIdx = findMatchingTplClose(seg, i);
        if (closeIdx !== -1) {
          const isIntg = i > 0 && seg[i - 1] === "∫";
          const isPow = i > 0 && seg[i - 1] === "^";
          const chunkEnd = (isIntg || isPow) ? i - 1 : i;
          if (chunkEnd > plainStart) {
            out += renderPlainChunk(seg.slice(plainStart, chunkEnd));
          }
          const inner = seg.slice(i + 1, closeIdx);
          const slots = splitTopLevelTplSlots(inner);
          if (isIntg && slots.length === 3) {
            const fnHtml = renderSlotContent(slots[0].text, false);
            const aHtml = renderSlotContent(slots[1].text, true);
            const bHtml = renderSlotContent(slots[2].text, true);
            out += buildIntegralWidget(fnHtml, aHtml, bHtml);
          } else if (isPow) {
            const expHtml = renderSlotContent(slots[0] ? slots[0].text : "", true);
            out += `<sup class="nt-sup nt-pow">${expHtml}</sup>`;
          } else {
            const numHtml = renderSlotContent(slots[0] ? slots[0].text : "", false);
            const denHtml = renderSlotContent(slots[1] ? slots[1].text : "", false);
            out += `<span class="nt-frac"><span class="nt-frac-num">${numHtml}</span><span class="nt-frac-den">${denHtml}</span></span>`;
          }
          i = closeIdx + 1;
          plainStart = i;
          continue;
        }
      }
      i++;
    }
    if (plainStart < seg.length) {
      out += renderPlainChunk(seg.slice(plainStart));
    }
    return out;
  };

  return renderSegment(raw);
}

/* ============================================================================
 * 6. CHẾ ĐỘ BẢNG TÍNH (SPREADSHEET LỚP 12) - TÍNH TOÁN & ĐIỀN CÔNG THỨC
 * ============================================================================ */
function colIndexToLetter(c) {
  return ["A", "B", "C", "D", "E"][c] || "A";
}

function letterToColIndex(ch) {
  return ["A", "B", "C", "D", "E"].indexOf(ch.toUpperCase());
}

function getCellKey(r, c) {
  return `${colIndexToLetter(c)}${r + 1}`;
}

function parseCellRef(refStr) {
  const m = refStr.trim().match(/^\$?([A-Ea-e])\$?([0-9]{1,2})$/);
  if (!m) return null;
  const c = letterToColIndex(m[1]);
  const r = parseInt(m[2], 10) - 1;
  if (c < 0 || r < 0 || r >= 45) return null;
  return { r, c };
}

function getRangeValues(rangeStr, resolveCell) {
  const parts = rangeStr.split(":");
  if (parts.length !== 2) return null;
  const p1 = parseCellRef(parts[0]);
  const p2 = parseCellRef(parts[1]);
  if (!p1 || !p2) return null;
  const rMin = Math.min(p1.r, p2.r), rMax = Math.max(p1.r, p2.r);
  const cMin = Math.min(p1.c, p2.c), cMax = Math.max(p1.c, p2.c);
  const vals = [];
  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      const key = getCellKey(r, c);
      const cell = resolveCell ? resolveCell(key) : state.sheet.cells[key];
      if (!cell || cell.display === "") continue;
      if (cell.display === "ERROR") return null;
      if (isFinite(cell.val)) {
        vals.push(Number(cell.val));
      }
    }
  }
  return vals;
}

function evaluateSheetFormula(rawStr, resolveCell) {
  if (rawStr === undefined || rawStr === null || String(rawStr).trim() === "") {
    return { val: NaN, display: "" };
  }
  const str = String(rawStr).trim();
  if (!str.startsWith("=")) {
    const num = Number(str);
    if (!isNaN(num)) {
      return { val: num, display: Number(num.toPrecision(8)).toString() };
    }
    return { val: NaN, display: str };
  }

  let expr = str.slice(1).trim();

  // Các hàm thống kê vùng của Casio Spreadsheet: Sum(A1:A5), Mean(A1:A5), Min(A1:A5), Max(A1:A5), StdDev(A1:A5)
  expr = expr.replace(/(Sum|Mean|Min|Max|StdDev)\(([^)]+)\)/gi, (_, fnName, rangeStr) => {
    const vals = getRangeValues(rangeStr, resolveCell);
    if (vals === null) return "NaN";
    if (!vals.length) return "0";
    const fn = fnName.toLowerCase();
    if (fn === "sum") return String(vals.reduce((a, b) => a + b, 0));
    if (fn === "mean") return String(vals.reduce((a, b) => a + b, 0) / vals.length);
    if (fn === "min") return String(Math.min(...vals));
    if (fn === "max") return String(Math.max(...vals));
    if (fn === "stddev") {
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
      return String(Math.sqrt(variance));
    }
    return "0";
  });

  // Thay tham chiếu ô (A1, $B$2...) bằng giá trị thực; không nuốt ký hiệu khoa học (1e5, 2E3) và truyền lỗi NaN
  expr = expr.replace(/(?<![0-9A-Za-z_$.])\$?([A-Ea-e])\$?([0-9]{1,2})(?![0-9A-Za-z_])/g, (_, colCh, rowDigits) => {
    const rowNum = parseInt(rowDigits, 10);
    if (rowNum < 1 || rowNum > 45) return "(NaN)";
    const key = `${colCh.toUpperCase()}${rowNum}`;
    const cell = resolveCell ? resolveCell(key) : state.sheet.cells[key];
    if (!cell || cell.display === "") return "(0)";
    if (cell.display === "ERROR" || !isFinite(cell.val)) return "(NaN)";
    return `(${cell.val})`;
  });

  expr = expr.replace(/,/g, ".").replace(/\^/g, "**");
  try {
    const res = safeEvalMathExpr(expr);
    if (!isFinite(res)) return { val: NaN, display: "ERROR" };
    return { val: res, display: Number(res.toPrecision(7)).toString() };
  } catch (e) {
    return { val: NaN, display: "ERROR" };
  }
}

function recalculateEntireSheet() {
  const memo = new Map();
  const visiting = new Set();
  const resolveCell = (key) => {
    if (memo.has(key)) return memo.get(key);
    if (visiting.has(key)) return { val: NaN, display: "ERROR" };
    const cell = state.sheet.cells[key];
    if (!cell || String(cell.raw || "").trim() === "") {
      return { val: NaN, display: "" };
    }
    visiting.add(key);
    const out = evaluateSheetFormula(cell.raw, resolveCell);
    visiting.delete(key);
    cell.val = out.val;
    cell.display = out.display;
    memo.set(key, out);
    return out;
  };
  for (let r = 0; r < state.sheet.rows; r++) {
    for (let c = 0; c < state.sheet.cols; c++) {
      const key = getCellKey(r, c);
      const cell = state.sheet.cells[key];
      if (cell && cell.raw !== "") {
        resolveCell(key);
      }
    }
  }
}

// Dịch chuyển công thức tương đối khi chạy Fill Formula (Điền công thức Casio)
function shiftFormulaForOffset(formulaStr, dRow, dCol) {
  return formulaStr.replace(/(?<![0-9A-Za-z_$.])(\$?)([A-Ea-e])(\$?)([0-9]{1,2})(?![0-9A-Za-z_])/g, (full, absCol, colCh, absRow, rowDigits) => {
    const newColIdx = absCol === "$" ? letterToColIndex(colCh) : letterToColIndex(colCh) + dCol;
    const newRowNum = absRow === "$" ? parseInt(rowDigits, 10) : parseInt(rowDigits, 10) + dRow;
    const safeCol = colIndexToLetter(Math.max(0, Math.min(4, newColIdx)));
    const safeRow = Math.max(1, Math.min(45, newRowNum));
    return `${absCol}${safeCol}${absRow}${safeRow}`;
  });
}

function executeSheetFillFormula(formulaStr, rangeStr) {
  const parts = rangeStr.split(":");
  if (parts.length !== 2) return;
  const p1 = parseCellRef(parts[0]);
  const p2 = parseCellRef(parts[1]);
  if (!p1 || !p2) return;
  const rMin = Math.min(p1.r, p2.r), rMax = Math.max(p1.r, p2.r);
  const cMin = Math.min(p1.c, p2.c), cMax = Math.max(p1.c, p2.c);

  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      const dRow = r - rMin;
      const dCol = c - cMin;
      const shifted = shiftFormulaForOffset(formulaStr, dRow, dCol);
      const key = getCellKey(r, c);
      state.sheet.cells[key] = { raw: shifted, val: 0, display: "0" };
    }
  }
  recalculateEntireSheet();
  recordStepSnapshot(`Điền công thức ${formulaStr} (${rangeStr})`);
  renderAll();
  showToast(`Đã điền công thức ${formulaStr} vào vùng ${rangeStr}!`);
}

function loadSheetPreset(presetType) {
  state.sheet.cells = {};
  if (presetType === "stat12") {
    // Mẫu số liệu ghép nhóm Lớp 12: Cột A (Giá trị đại diện xi), Cột B (Tần số ni), Cột C (=A*B), Cột D (=B*(A-x_bar)^2)
    const xi = [15, 25, 35, 45, 55];
    const ni = [4, 8, 15, 10, 3];
    for (let i = 0; i < 5; i++) {
      state.sheet.cells[`A${i + 1}`] = { raw: String(xi[i]), val: xi[i], display: String(xi[i]) };
      state.sheet.cells[`B${i + 1}`] = { raw: String(ni[i]), val: ni[i], display: String(ni[i]) };
      state.sheet.cells[`C${i + 1}`] = { raw: `=A${i + 1}*B${i + 1}`, val: 0, display: "" };
    }
    state.sheet.cells["B6"] = { raw: "=Sum(B1:B5)", val: 0, display: "" };
    state.sheet.cells["C6"] = { raw: "=Sum(C1:C5)", val: 0, display: "" };
    state.sheet.cells["D1"] = { raw: "=C6/B6", val: 0, display: "" }; // Trung bình mẫu ghép nhóm
    for (let i = 0; i < 5; i++) {
      state.sheet.cells[`E${i + 1}`] = { raw: `=B${i + 1}*(A${i + 1}-$D$1)^2`, val: 0, display: "" };
    }
    state.sheet.cells["E6"] = { raw: "=Sqrt(Sum(E1:E5)/B6)".replace("Sqrt", ""), val: 0, display: "" };
    state.sheet.cells["E6"] = { raw: "=(Sum(E1:E5)/B6)^0.5", val: 0, display: "" }; // Độ lệch chuẩn mẫu ghép nhóm
    state.sheet.curR = 0;
    state.sheet.curC = 3;
  } else if (presetType === "sequence12") {
    // Dãy số truy hồi u1 = 2, u_{n+1} = 2*u_n + 1
    state.sheet.cells["A1"] = { raw: "1", val: 1, display: "1" };
    state.sheet.cells["B1"] = { raw: "2", val: 2, display: "2" };
    for (let r = 2; r <= 8; r++) {
      state.sheet.cells[`A${r}`] = { raw: `=A${r - 1}+1`, val: 0, display: "" };
      state.sheet.cells[`B${r}`] = { raw: `=2*B${r - 1}+1`, val: 0, display: "" };
    }
    state.sheet.cells["C8"] = { raw: "=Sum(B1:B8)", val: 0, display: "" };
    state.sheet.curR = 7;
    state.sheet.curC = 1;
  } else if (presetType === "interest12") {
    // Bài toán lãi kép 100 triệu, lãi suất 7%/năm qua 6 năm
    state.sheet.cells["A1"] = { raw: "1", val: 1, display: "1" };
    state.sheet.cells["B1"] = { raw: "100", val: 100, display: "100" };
    for (let r = 2; r <= 6; r++) {
      state.sheet.cells[`A${r}`] = { raw: `=A${r - 1}+1`, val: 0, display: "" };
      state.sheet.cells[`B${r}`] = { raw: `=B${r - 1}*1.07`, val: 0, display: "" };
    }
    state.sheet.curR = 5;
    state.sheet.curC = 1;
  }
  recalculateEntireSheet();
  recordStepSnapshot(`Nạp mẫu Bảng tính Lớp 12 (${presetType})`);
  renderAll();
}

/* ============================================================================
 * 7. GIẢI PHƯƠNG TRÌNH & HỆ PHƯƠNG TRÌNH (MODE 9), BẤT PHƯƠNG TRÌNH (MODE A),
 *    BẢNG GIÁ TRỊ (MODE 7/8), THỐNG KÊ (MODE 6), SỐ PHỨC (MODE 2), MA TRẬN
 * ============================================================================ */
function solveLinearSystem(matrix) {
  const n = matrix.length;
  const A = matrix.map((row) => row.slice());
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    }
    const tmp = A[i]; A[i] = A[maxRow]; A[maxRow] = tmp;
    if (Math.abs(A[i][i]) < 1e-11) {
      return { status: "NO_UNIQUE", lines: ["Hệ vô nghiệm hoặc vô số nghiệm"] };
    }
    for (let k = i + 1; k < n; k++) {
      const factor = A[k][i] / A[i][i];
      for (let j = i; j <= n; j++) A[k][j] -= factor * A[i][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = A[i][n];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * x[j];
    x[i] = sum / A[i][i];
  }
  const names = ["x", "y", "z", "t"];
  const lines = x.map((val, idx) => {
    const forms = buildResultForms(val);
    return `${names[idx]} = ${forms.exact}${forms.exact !== forms.decimal ? ` (≈ ${forms.decimal})` : ""}`;
  });
  return { status: "OK", lines };
}

function solvePolynomial(coeffs) {
  const deg = coeffs.length - 1;
  const a = coeffs[0];
  if (Math.abs(a) < 1e-12) return ["Hệ số a phải khác 0"];

  if (deg === 2) {
    const [a2, b2, c2] = coeffs;
    const delta = b2 * b2 - 4 * a2 * c2;
    const vx = -b2 / (2 * a2);
    const vy = -delta / (4 * a2);
    const extremumLabel = a2 > 0 ? "Giá trị cực tiểu" : "Giá trị cực đại";
    const vxForm = buildResultForms(vx).exact;
    const vyForm = buildResultForms(vy).exact;
    if (Math.abs(delta) < 1e-11) {
      const x0 = buildResultForms(vx).exact;
      return [`x = ${x0} (Nghiệm kép)`, `${extremumLabel}: x = ${vxForm}, y = ${vyForm}`];
    } else if (delta > 0) {
      const x1 = (-b2 + Math.sqrt(delta)) / (2 * a2);
      const x2 = (-b2 - Math.sqrt(delta)) / (2 * a2);
      return [
        `x₁ = ${buildResultForms(x1).exact}`,
        `x₂ = ${buildResultForms(x2).exact}`,
        `${extremumLabel}: x = ${vxForm}, y = ${vyForm}`
      ];
    } else {
      const re = -b2 / (2 * a2);
      const im = Math.sqrt(-delta) / Math.abs(2 * a2);
      const reS = buildResultForms(re).exact;
      const imS = buildResultForms(im).exact;
      return [
        `x₁ = ${reS} + ${imS}i`,
        `x₂ = ${reS} - ${imS}i`,
        `${extremumLabel}: x = ${vxForm}, y = ${vyForm}`
      ];
    }
  }

  // Bậc 3 & 4: Durand-Kerner complex root finder
  const n = deg;
  const norm = coeffs.map((c) => c / a);
  let roots = [];
  for (let k = 0; k < n; k++) {
    const angle = (2 * Math.PI * k) / n + 0.35;
    roots.push({ re: Math.cos(angle), im: Math.sin(angle) });
  }
  const evalPoly = (z) => {
    let res = { re: 1, im: 0 };
    for (let i = 1; i <= n; i++) {
      const nextRe = res.re * z.re - res.im * z.im + norm[i];
      const nextIm = res.re * z.im + res.im * z.re;
      res = { re: nextRe, im: nextIm };
    }
    return res;
  };
  for (let iter = 0; iter < 90; iter++) {
    for (let i = 0; i < n; i++) {
      const pz = evalPoly(roots[i]);
      let den = { re: 1, im: 0 };
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dRe = roots[i].re - roots[j].re;
        const dIm = roots[i].im - roots[j].im;
        const nRe = den.re * dRe - den.im * dIm;
        const nIm = den.re * dIm + den.im * dRe;
        den = { re: nRe, im: nIm };
      }
      const mag = den.re * den.re + den.im * den.im || 1e-12;
      const qRe = (pz.re * den.re + pz.im * den.im) / mag;
      const qIm = (pz.im * den.re - pz.re * den.im) / mag;
      roots[i].re -= qRe;
      roots[i].im -= qIm;
    }
  }
  return roots.map((r, idx) => {
    if (Math.abs(r.im) < 1e-6) {
      return `x${idx + 1} = ${buildResultForms(r.re).exact}`;
    }
    const reStr = Number(r.re.toFixed(4));
    const imStr = Number(Math.abs(r.im).toFixed(4));
    return `x${idx + 1} = ${reStr} ${r.im >= 0 ? "+" : "-"} ${imStr}i`;
  });
}

function computeEquationMode() {
  if (state.eqn.subType === "SIMUL") {
    const mat = state.eqn.simulCoeffs[state.eqn.simulUnknowns];
    state.eqn.solutionLines = solveLinearSystem(mat).lines;
  } else {
    const c = state.eqn.polyCoeffs[state.eqn.polyDegree];
    state.eqn.solutionLines = solvePolynomial(c);
  }
}

function computeInequalityMode() {
  const [a, b, c] = state.ineq.coeffs;
  const sign = state.ineq.sign;
  if (Math.abs(a) < 1e-12) {
    state.ineq.resultText = "Hệ số a phải khác 0";
    return;
  }
  const delta = b * b - 4 * a * c;
  const wantPos = sign === ">" || sign === ">=";
  const strict = sign === ">" || sign === "<";
  const leSym = strict ? "<" : "≤";

  if (delta < 0) {
    const alwaysTrue = (a > 0 && wantPos) || (a < 0 && !wantPos);
    state.ineq.resultText = alwaysTrue ? "Tất cả số thực (∀x ∈ ℝ)" : "Vô nghiệm (x ∈ ∅)";
    return;
  }
  const r1 = (-b - Math.sqrt(Math.max(0, delta))) / (2 * a);
  const r2 = (-b + Math.sqrt(Math.max(0, delta))) / (2 * a);
  const xMin = Math.min(r1, r2);
  const xMax = Math.max(r1, r2);
  const sMin = buildResultForms(xMin).exact;
  const sMax = buildResultForms(xMax).exact;

  const sameSignAsA = (a > 0 && wantPos) || (a < 0 && !wantPos);
  if (Math.abs(delta) < 1e-10) {
    if (sameSignAsA) {
      state.ineq.resultText = strict ? `x ≠ ${sMin}` : "Tất cả số thực (∀x ∈ ℝ)";
    } else {
      state.ineq.resultText = strict ? "Vô nghiệm" : `x = ${sMin}`;
    }
  } else if (sameSignAsA) {
    state.ineq.resultText = `x ${leSym} ${sMin}, ${sMax} ${leSym} x`;
  } else {
    state.ineq.resultText = `${sMin} ${leSym} x ${leSym} ${sMax}`;
  }
}

function computeTableMode() {
  const rows = [];
  const start = Number(state.table.start);
  const end = Number(state.table.end);
  const step = Number(state.table.step) || 1;
  if (step > 0 && end >= start) {
    let count = 0;
    for (let xv = start; xv <= end + 1e-9 && count < 45; xv += step, count++) {
      const xClean = Number(xv.toFixed(6));
      const fVal = evaluateCasioExpression(state.table.fx, { x: xClean }).val;
      const gVal = state.table.gx.trim()
        ? evaluateCasioExpression(state.table.gx, { x: xClean }).val
        : null;
      rows.push({
        x: xClean,
        fx: buildResultForms(fVal).exact,
        gx: gVal !== null ? buildResultForms(gVal).exact : ""
      });
    }
  }
  state.table.rows = rows;
}

function computeStatisticsMode() {
  let n = 0, sumX = 0, sumX2 = 0;
  const expanded = [];
  for (const row of state.stat.data) {
    const x = Number(row.x);
    const f = Math.max(0, Math.round(Number(row.freq) || 0));
    if (!isFinite(x) || f <= 0) continue;
    n += f;
    sumX += x * f;
    sumX2 += x * x * f;
    for (let k = 0; k < Math.min(f, 500); k++) expanded.push(x);
  }
  expanded.sort((a, b) => a - b);
  if (n === 0) {
    state.stat.metrics = { n: 0 };
    return;
  }
  const mean = sumX / n;
  const sigma2 = sumX2 / n - mean * mean;
  const sigma = Math.sqrt(Math.max(0, sigma2));
  const s2 = n > 1 ? (n / (n - 1)) * sigma2 : 0;
  const s = Math.sqrt(Math.max(0, s2));
  const medianOf = (arr) => {
    if (!arr.length) return 0;
    const mid = Math.floor(arr.length / 2);
    return arr.length % 2 !== 0 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
  };
  const med = medianOf(expanded);
  const half = Math.floor(expanded.length / 2);
  const q1 = medianOf(expanded.slice(0, half));
  const q3 = medianOf(expanded.slice(expanded.length % 2 === 0 ? half : half + 1));

  state.stat.metrics = {
    n,
    mean: Number(mean.toFixed(4)),
    sumX: Number(sumX.toFixed(4)),
    sumX2: Number(sumX2.toFixed(4)),
    sigma: Number(sigma.toFixed(4)),
    s: Number(s.toFixed(4)),
    minX: expanded[0],
    q1: Number(q1.toFixed(4)),
    med: Number(med.toFixed(4)),
    q3: Number(q3.toFixed(4)),
    maxX: expanded[expanded.length - 1]
  };
}

function computeComplexMode() {
  const a = Number(state.cmplx.re1) || 0;
  const b = Number(state.cmplx.im1) || 0;
  const c = Number(state.cmplx.re2) || 0;
  const d = Number(state.cmplx.im2) || 0;
  let re = 0, im = 0;
  if (state.cmplx.op === "+") { re = a + c; im = b + d; }
  else if (state.cmplx.op === "-") { re = a - c; im = b - d; }
  else if (state.cmplx.op === "*") { re = a * c - b * d; im = a * d + b * c; }
  else if (state.cmplx.op === "/") {
    const den = c * c + d * d || 1;
    re = (a * c + b * d) / den;
    im = (b * c - a * d) / den;
  }
  const r = Math.hypot(re, im);
  const thetaDeg = (Math.atan2(im, re) * 180) / Math.PI;
  const reS = buildResultForms(re).exact;
  const imS = buildResultForms(Math.abs(im)).exact;
  state.cmplx.resultText = state.cmplx.polarMode
    ? `${Number(r.toFixed(4))} ∠ ${Number(thetaDeg.toFixed(2))}°`
    : `${reS} ${im >= 0 ? "+" : "−"} ${imS}i`;
  state.cmplx.detailText = `|z| = ${buildResultForms(r).exact} (≈${Number(r.toFixed(4))}) • Arg(z) = ${Number(thetaDeg.toFixed(2))}°`;
}

function computeMatrixVectorMode() {
  const mv = state.matvec;
  if (mv.mode === "MATRIX") {
    const A = mv.matA, B = mv.matB;
    const detA = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    if (mv.op === "DET_A") {
      mv.resultLines = [`Det(MatA) = ${buildResultForms(detA).exact}`];
    } else if (mv.op === "INV_A") {
      if (Math.abs(detA) < 1e-11) {
        mv.resultLines = ["MatA không khả nghịch (Det = 0)"];
      } else {
        mv.resultLines = [
          `[${buildResultForms(A[1][1] / detA).exact} , ${buildResultForms(-A[0][1] / detA).exact}]`,
          `[${buildResultForms(-A[1][0] / detA).exact} , ${buildResultForms(A[0][0] / detA).exact}]`
        ];
      }
    } else if (mv.op === "ADD") {
      mv.resultLines = [
        `[${A[0][0] + B[0][0]} , ${A[0][1] + B[0][1]}]`,
        `[${A[1][0] + B[1][0]} , ${A[1][1] + B[1][1]}]`
      ];
    } else {
      mv.resultLines = [
        `[${A[0][0] * B[0][0] + A[0][1] * B[1][0]} , ${A[0][0] * B[0][1] + A[0][1] * B[1][1]}]`,
        `[${A[1][0] * B[0][0] + A[1][1] * B[1][0]} , ${A[1][0] * B[0][1] + A[1][1] * B[1][1]}]`
      ];
    }
  } else {
    const u = mv.vctA, v = mv.vctB;
    if (mv.vctOp === "DOT") {
      const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      mv.resultLines = [`VctA · VctB = ${dot}`];
    } else if (mv.vctOp === "NORM_A") {
      const norm = Math.hypot(u[0], u[1], u[2]);
      mv.resultLines = [`|VctA| = ${buildResultForms(norm).exact}`];
    } else {
      const cx = u[1] * v[2] - u[2] * v[1];
      const cy = u[2] * v[0] - u[0] * v[2];
      const cz = u[0] * v[1] - u[1] * v[0];
      mv.resultLines = [`VctA × VctB = (${cx}, ${cy}, ${cz})`];
    }
  }
}

/* ============================================================================
 * 8. XỬ LÝ SỰ KIỆN BẤM PHÍM TRÊN MÁY TÍNH & GHI KEY-LOG TRỰC QUAN
 * ============================================================================ */
