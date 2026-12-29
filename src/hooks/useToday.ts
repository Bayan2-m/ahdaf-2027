import { useState } from 'react';

/** تاريخ اليوم عند فتح الصفحة. يُستخدم بدل Date.now() داخل الرسم. */
export function useToday(): Date {
  const [today] = useState(() => new Date());
  return today;
}
