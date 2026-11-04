/**
 * 计算器状态 ↔ 分享链接
 *
 * 作用：把 snapshot() 压进 URL 查询参数 `s`，对方打开同一页就能还原输入。
 * 编码用 base64url，短、可复制、不依赖后端。
 *
 * 参数示例：
 * encodeShareState({ countryCode: "MY", purchaseCostCNY: 20, ... })
 * → "eyJjb3VudHJ5Q29kZSI6Ik1ZIi... "
 *
 * decodeShareState(window.location.search 里的 s)
 * → 原来的对象；坏数据返回 null
 *
 * 使用方法：
 * 1) 分享：buildShareUrl(pathname, snapshot())
 * 2) 打开：readShareStateFromLocation() → applySnapshot(...)
 */

const PARAM = "s";

/** 浏览器安全的 base64url（UTF-8） */
function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(raw: string): string {
  const padded = raw.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((raw.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** snapshot → URL 安全字符串 */
export function encodeShareState(payload: Record<string, unknown>): string {
  return toBase64Url(JSON.stringify(payload));
}

/** URL 参数 → snapshot；解析失败返回 null */
export function decodeShareState(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(fromBase64Url(raw)) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** 读当前地址栏里的分享参数 */
export function readShareStateFromLocation(): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  try {
    return decodeShareState(new URLSearchParams(window.location.search).get(PARAM));
  } catch {
    return null;
  }
}

/**
 * 生成可分享的完整 URL（保留当前路径，只改/加 s 参数）
 * @param pathname 例如 /zh/my-calculator
 * @param payload snapshot()
 */
export function buildShareUrl(pathname: string, payload: Record<string, unknown>): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const url = new URL(pathname || "/", origin || "https://tiktokshopcalc.one");
  url.searchParams.set(PARAM, encodeShareState(payload));
  return url.toString();
}

/** 把当前页的地址栏换成带分享参数的版本（不刷新、不进历史栈） */
export function replaceShareInLocation(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, encodeShareState(payload));
  window.history.replaceState(window.history.state, "", url.toString());
}
