# Super English – לומדה לבגרות באנגלית

לומדה אינטראקטיבית, אופליין-ראשון, להכנה לבגרות באנגלית.
מצב ברירת המחדל הוא **שרת Node.js היברידי**: הגדרות הניהול נשמרות כקבצי JSON על הדיסק (לא נדיפים), והדפדפן שומר עותק מקומי לעבודה אופליין מלאה.

## תכולה
- 4 מודולים (A, C, E, G), כל אחד עם 7 שלבי תרגול וממשק ניהול לכל תוכן
- ממשק ניהול ב-`/admin` (סיסמה ברירת מחדל: `1234`)
- שלב הדגמה (PDF) — מוסתר אוטומטית אם לא הועלה PDF
- תעודה מעוצבת בעברית (נפתחת בחלון חדש; הורדה רק בלחיצה על "הדפס/שמור")
- צלילים, אנימציות, particles, נגישות מקלדת מלאה
- שני משחקי בונוס ב-Module G (נפתחים אחרי השלמה): כדורים פורחים + פאזל
- About תומך **Markdown**

## ארכיטקטורה
- **Frontend**: React + Vite + Tailwind, מתארח כקבצים סטטיים
- **Backend**: Express קל-משקל (`server/index.js`) עם 4 endpoints
  - `GET/PUT /api/settings` – settings.json על הדיסק
  - `GET/PUT/DELETE /api/files/:key` – קבצי PDF/Excel
- **Data dir**: `./data/` (עם `data/files/` לבינארי). שורד restart.
- **Fallback**: אם השרת לא זמין, ה-frontend נופל ל-`localStorage` + `IndexedDB` כדי להישאר אופליין.

## הרצה מקומית (פיתוח)
```bash
npm install
npm run dev:all   # מריץ את ה-vite (8080) + שרת (4000) במקביל
```
או רק ה-frontend:
```bash
npm run dev
```

## פרודקשן (Node)
```bash
npm install
npm run build
npm start         # שרת + frontend על :8080
```

## הרצה עם Docker (מומלץ)
```bash
docker compose up --build
```
- האתר יהיה זמין ב-`http://localhost:8080`
- הנתונים יישמרו ב-`./data/` במכונה המארחת (volume mount)
- שורד `docker compose down` ו-restart

## תלויות (כולן offline-friendly, ללא תשלום)
**Frontend**: react, react-router-dom, vite, tailwindcss, lucide-react, xlsx, react-pdf, canvas-confetti, react-markdown, remark-gfm, @tsparticles/react, @tsparticles/slim
**Backend**: express, cors, helmet
**Sounds**: Web Audio API מובנה (אין צורך בקבצי mp3)
**Cert**: HTML+CSS בחלון חדש (קידוד עברי native)

## נתינות (Persistence)
| נתון | מיקום עיקרי | גיבוי |
|------|------------|-------|
| הגדרות ממשק ניהול | `data/settings.json` (דיסק) | `localStorage` |
| קבצי PDF/Excel | `data/files/<key>` (דיסק) | `IndexedDB` |
| התקדמות תלמיד | `localStorage` (לפי דפדפן) | — |

## אבטחה
- helmet + CORS
- ולידציה של מפתחות קבצים (`/^[A-Za-z0-9_\-]+$/`)
- סיסמת אדמין מקומית (ניתן לשנותה דרך הניהול)
- עבודה מקומית בלבד — אין משטח תקיפה חיצוני
- הדפדפן רץ ללא שרת חיצוני, האפליקציה אופליין-ראשונה

## נגישות
- Skip link, ARIA labels, focus rings ברורים, ניווט מלא במקלדת
- ניתן להפעיל את כל המשחקים והתרגילים באמצעות Tab + Enter/Space

## ביצועים על חומרה חלשה
- אנימציות מוגבלות ל-30-40fps
- Particles עם מספר נמוך של חלקיקים
- ללא WebGL/Three.js (DOM+CSS perspective במקום)
- Express חד-תהליכי, ללא DB
