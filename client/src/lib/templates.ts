/**
 * 本地场景模板（localStorage）
 * 作用：保存 / 读取用户常用的一组输入参数，对应旧站的 save_template / load_template
 */

export interface ScenarioTemplate {
  id: string;
  name: string;
  savedAt: string;
  payload: Record<string, unknown>;
}

const KEY = "tts_calc_templates_v1";

export function listTemplates(): ScenarioTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScenarioTemplate[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTemplate(name: string, payload: Record<string, unknown>): ScenarioTemplate {
  const item: ScenarioTemplate = {
    id: `${Date.now()}`,
    name: name.trim() || `场景 ${new Date().toLocaleString()}`,
    savedAt: new Date().toISOString(),
    payload,
  };
  const next = [item, ...listTemplates()].slice(0, 20);
  localStorage.setItem(KEY, JSON.stringify(next));
  return item;
}

export function deleteTemplate(id: string) {
  const next = listTemplates().filter((t) => t.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
}
