import type { MacroNutrients } from '../types';

export interface OFFProduct {
  barcode: string;
  name: string;
  brand?: string;
  macrosPer100g: MacroNutrients;
  servingSize: string;
  imageUrl?: string;
}

function num(value: any, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export async function fetchProductByBarcode(barcode: string): Promise<OFFProduct | null> {
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status !== 1 || !data.product) return null;
    const p = data.product;
    const nutriments: Record<string, any> = p.nutriments || {};
    const per = (key: string) => num(nutriments[key] ?? nutriments[`${key}_100g`]);
    return {
      barcode,
      name: p.product_name || p.generic_name || 'Producto sin nombre',
      brand: p.brands || undefined,
      macrosPer100g: {
        calories: per('energy-kcal'),
        protein: per('proteins'),
        carbs: per('carbohydrates'),
        fat: per('fat'),
        fiber: per('fiber') || undefined,
        sugar: per('sugars') || undefined,
        sodium: per('sodium') || undefined,
        saturatedFat: per('saturated-fat') || undefined,
      },
      servingSize: p.serving_size || '100 g',
      imageUrl: p.image_url || undefined,
    };
  } catch {
    return null;
  }
}
