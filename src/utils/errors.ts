export function errorMessage(error: unknown, fallback = 'حدث خطأ غير متوقع. حاول مرة أخرى.'): string {
  return error instanceof Error ? error.message : fallback;
}
