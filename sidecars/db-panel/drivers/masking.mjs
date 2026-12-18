/**
 * masking.mjs — 敏感字段自动脱敏引擎（用于 UI 与 MCP 保护密码、密钥、令牌及个人敏感信息）
 */

const SECRET_COL_RE = /(?:^|[_\-\s.])(?:pass(?:word|wd|phrase)?|pwd|secret|token|api_?key|access_?key|private_?key|auth_?key|credential|cookie|session_?id|jwt|bearer|salt|pin|cvv)(?:$|[_\-\s.])/i;
const PII_COL_RE = /(?:^|[_\-\s.])(?:phone|mobile|tel(?:ephone)?|id_?card|id_?number|identity_?no|ssn|credit_?card|card_?no|bank_?card|bank_?account)(?:$|[_\-\s.])/i;

export function classifySensitiveColumn(colName, extraPatterns = []) {
  const name = String(colName || "").trim();
  if (!name) return null;
  if (SECRET_COL_RE.test(name)) return "secret";
  if (PII_COL_RE.test(name)) return "pii";
  if (Array.isArray(extraPatterns)) {
    for (const pat of extraPatterns) {
      const p = String(pat || "").trim().toLowerCase();
      if (p && name.toLowerCase().includes(p)) return "secret";
    }
  }
  return null;
}

export function maskSingleValue(val, kind) {
  if (val === null || val === undefined) return val;
  if (kind === "secret") return "••••••••";
  const str = String(val);
  if (!str) return str;
  if (str.length >= 7) {
    return `${str.slice(0, 3)}••••${str.slice(-2)}`;
  }
  if (str.length >= 4) {
    return `${str.slice(0, 1)}•••${str.slice(-1)}`;
  }
  return "••••";
}

function maskObjectRecursive(obj, extraPatterns, maskedSet, depth = 0) {
  if (!obj || typeof obj !== "object" || depth > 5) return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => maskObjectRecursive(item, extraPatterns, maskedSet, depth + 1));
  }
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const kind = classifySensitiveColumn(k, extraPatterns);
    if (kind) {
      maskedSet.add(k);
      out[k] = maskSingleValue(v, kind);
    } else if (v && typeof v === "object") {
      out[k] = maskObjectRecursive(v, extraPatterns, maskedSet, depth + 1);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function applyRowMasking(rows, { enabled = false, extraPatterns = [] } = {}) {
  if (!enabled || !Array.isArray(rows) || rows.length === 0) {
    return { rows: rows || [], maskedColumns: [] };
  }
  const maskedSet = new Set();
  const maskedRows = rows.map((row) => maskObjectRecursive(row, extraPatterns, maskedSet, 0));
  return {
    rows: maskedRows,
    maskedColumns: [...maskedSet],
  };
}
