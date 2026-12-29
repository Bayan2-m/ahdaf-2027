/**
 * طبقة واحدة للتعامل مع localStorage.
 * كل قراءة وكتابة تمر من هنا، فلا يتكرر منطق التخزين في المكونات.
 */

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`تعذّرت قراءة البيانات من المفتاح "${key}"`, error);
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`تعذّر حفظ البيانات في المفتاح "${key}"`, error);
    return false;
  }
}

export function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.error(`تعذّر حذف المفتاح "${key}"`, error);
  }
}
