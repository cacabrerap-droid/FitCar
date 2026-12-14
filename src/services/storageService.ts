import type { DailyGoals, DailyLog, SavedProduct } from '../types';

const GOALS_KEY = 'fitcar_goals_v1';
const LOGS_PREFIX = 'fitcar_log_v1_';
const PRODUCTS_KEY = 'fitcar_products_v1';
const API_KEY_KEY = 'fitcar_api_key_v1';

const defaultGoals: DailyGoals = { calories: 2000, protein: 150, carbs: 225, fat: 67 };

function parseJSON<T>(raw: string | null, fallback: T): T {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export const storageService = {
  getGoals(): DailyGoals {
    return parseJSON(localStorage.getItem(GOALS_KEY), defaultGoals);
  },
  saveGoals(goals: DailyGoals) {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  },
  getLog(date: string): DailyLog | null {
    return parseJSON(localStorage.getItem(LOGS_PREFIX + date), null);
  },
  saveLog(date: string, log: DailyLog) {
    localStorage.setItem(LOGS_PREFIX + date, JSON.stringify(log));
  },
  removeLog(date: string) {
    localStorage.removeItem(LOGS_PREFIX + date);
  },
  getLogs(): DailyLog[] {
    const logs: DailyLog[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(LOGS_PREFIX)) {
        const log = parseJSON(localStorage.getItem(key), null);
        if (log) logs.push(log);
      }
    }
    return logs.sort((a, b) => b.date.localeCompare(a.date));
  },
  getProducts(): SavedProduct[] {
    return parseJSON(localStorage.getItem(PRODUCTS_KEY), []);
  },
  saveProduct(product: SavedProduct) {
    const products = this.getProducts();
    const idx = products.findIndex((p) => p.id === product.id);
    if (idx >= 0) products[idx] = product;
    else products.push(product);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  },
  deleteProduct(id: string) {
    const products = this.getProducts().filter((p) => p.id !== id);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  },
  getApiKey(): string {
    return localStorage.getItem(API_KEY_KEY) || '';
  },
  saveApiKey(key: string) {
    localStorage.setItem(API_KEY_KEY, key);
  },
  exportData(): string {
    const data = {
      goals: this.getGoals(),
      logs: this.getLogs(),
      products: this.getProducts(),
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  },
  importData(json: string): { ok: boolean; message: string } {
    try {
      const data = JSON.parse(json);
      if (data.goals) this.saveGoals(data.goals);
      if (Array.isArray(data.logs)) {
        data.logs.forEach((log: DailyLog) => this.saveLog(log.date, log));
      }
      if (Array.isArray(data.products)) {
        data.products.forEach((p: SavedProduct) => this.saveProduct(p));
      }
      return { ok: true, message: 'Respaldo importado correctamente.' };
    } catch {
      return { ok: false, message: 'Archivo de respaldo inválido.' };
    }
  },
};
