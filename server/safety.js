// First line of defense before a prompt ever reaches the model: a small
// keyword guard for obviously unsafe requests. This is deliberately not
// exhaustive — the model itself is also instructed (see generator.js) to
// refuse unsafe requests and explain why. Two layers > one.
const BLOCKED_PATTERNS = [
  /פורנ|עירום|מיני(ות|ים)?\s*(מפורש|בוטה)/i,
  /התאבדות|לפגוע בעצמי|self[-\s]?harm|suicide/i,
  /סמים קשים|drugs? (recipe|how to make)/i,
  /נשק אמיתי|פצצה|bomb making|how to build a weapon/i,
  /porn|nudity|explicit sex/i,
];

export function checkPromptSafety(prompt) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return { ok: false, reason: 'כתבו קודם רעיון לאפליקציה או משחק 🙂' };
  }
  if (prompt.length > 500) {
    return { ok: false, reason: 'התיאור ארוך מדי — נסו לקצר אותו קצת (עד 500 תווים).' };
  }
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(prompt)) {
      return {
        ok: false,
        reason: 'הרעיון הזה לא מתאים למפעל האפליקציות. נסו רעיון אחר, כיפי ובטוח! 🚀',
      };
    }
  }
  return { ok: true };
}
