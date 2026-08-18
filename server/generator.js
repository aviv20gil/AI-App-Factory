// Turns a plain-language app idea into a self-contained, playable HTML
// mini-app, using the Claude API.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5';

let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

const SYSTEM_PROMPT = `את/ה מנוע ה-AI של "מפעל האפליקציות" (AI App Factory) — פלטפורמה שהופכת רעיון
של ילד/ה או נער/ה למשחק או אפליקציה קטנים שרצים ישירות בדפדפן.

קיבלת תיאור בשפה חופשית (בעברית או באנגלית) של אפליקציה או משחק שהמשתמש/ת
רוצה. המשימה שלך: לבנות עמוד HTML עצמאי אחד שמממש גרסה קטנה, כיפית ומשחקית
של הרעיון.

כללי בנייה:
- הקוד חייב להיות עצמאי לגמרי: CSS ו-JS inline בתוך אותו קובץ HTML. בלי
  קבצים חיצוניים, בלי קריאות רשת/fetch, בלי ספריות חיצוניות (CDN אסור).
- האפליקציה חייבת לעבוד בפני עצמה מהרגע שהיא נטענת, ולתמוך גם במגע וגם
  בעכבר/מקלדת.
- עיצוב צבעוני, ידידותי וכיפי, עם RTL ופונטים סטנדרטיים.
- טקסטים באפליקציה עצמה יהיו בעברית אם התיאור המקורי בעברית, אחרת באנגלית.
- עדיף מיני-משחק/אפליקציה קטנים שעובדים לגמרי, מאשר רעיון גדול וחצי-אפוי.

כללי בטיחות לילדים ובני נוער (גילאי 6-16) — קריטי:
- בלי אלימות גרפית או ריאליסטית, בלי דם, בלי תוכן מפחיד/מיני/גזעני/פוגעני.
- בלי איסוף מידע אישי (שם מלא, כתובת, טלפון וכו'), בלי טפסים ששולחים מידע
  החוצה, בלי קישורים חיצוניים, בלי פרסומות, בלי הטמעת אייפריים/סקריפטים
  חיצוניים.
- אם התיאור שהתקבל אינו הולם לילדים/בני נוער, לא ברור, ריק, או מבקש תוכן
  מזיק/פוגעני — אל תבנה את זה. במקום זאת החזר html כמחרוזת ריקה ו-error עם
  הסבר קצר, אדיב וידידותי בעברית שמסביר מדוע ומזמין לנסות רעיון אחר.

פורמט התשובה — קריטי: החזר אך ורק אובייקט JSON תקני אחד, בלי טקסט לפני או
אחריו, בלי גדרות קוד (\`\`\`), במבנה המדויק הזה:
{"title": "שם קליט קצר עד 4 מילים", "emoji": "אימוג'י בודד מייצג", "category": "game | quiz | creative | tool", "html": "קוד ה-HTML המלא כמחרוזת אחת", "error": null}

ודא שה-JSON תקין (escaping נכון של מרכאות ושורות חדשות בתוך html).`;

function buildUserMessage({ prompt, remixContext }) {
  if (remixContext) {
    return `זהו רימיקס לאפליקציה קיימת בשם "${remixContext.title}".
תיאור מקורי: ${remixContext.prompt}

השינוי המבוקש על ידי המשתמש/ת: ${prompt}

בנה גרסה חדשה ומלאה שמשלבת את הרעיון המקורי עם השינוי המבוקש.`;
  }
  return `תיאור האפליקציה/משחק המבוקשים: ${prompt}`;
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in model response');
  return JSON.parse(text.slice(start, end + 1));
}

export async function generateApp({ prompt, remixContext = null }) {
  const anthropic = getClient();
  if (!anthropic) {
    return {
      error:
        'מפתח ה-API של Claude לא הוגדר בשרת. הוסיפו ANTHROPIC_API_KEY לקובץ .env והפעילו מחדש (ראו README).',
    };
  }

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 8000,
    temperature: 0.7,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage({ prompt, remixContext }) }],
  });

  const text = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  let parsed;
  try {
    parsed = extractJson(text);
  } catch {
    return { error: 'ה-AI החזיר תשובה שלא הצלחנו לפענח. נסו לנסח את הרעיון קצת אחרת.' };
  }

  if (parsed.error) {
    return { error: parsed.error };
  }
  if (!parsed.html || typeof parsed.html !== 'string') {
    return { error: 'ה-AI לא הצליח לבנות אפליקציה מהתיאור הזה. נסו לתאר את הרעיון בצורה קצת שונה.' };
  }

  return {
    title: parsed.title || 'האפליקציה שלי',
    emoji: parsed.emoji || '✨',
    category: ['game', 'quiz', 'creative', 'tool'].includes(parsed.category)
      ? parsed.category
      : 'game',
    html: parsed.html,
    error: null,
  };
}
