# Super English – לומדה לבגרות באנגלית

לומדה אינטראקטיבית, אופליין-ראשון (PWA), להכנה לבגרות באנגלית.

## תכולה
- 4 מודולים (A, C, E, G), כל אחד עם 7 שלבי תרגול
- ממשק ניהול ב-`/admin` (סיסמה ברירת מחדל: `1234`)
- עיצוב בצבעי Green Apple, אנימציות, קונפטי
- אופליין מלא: כל ההגדרות נשמרות ב-localStorage והקבצים (PDF/Excel) ב-IndexedDB
- הוצאת תעודת השלמה כ-PDF

## הרצה מקומית (פיתוח)
```bash
npm install
npm run dev
```

## בנייה לפרודקשן
```bash
npm run build
npm run preview
```

## הרצה עם Docker
```bash
docker compose up --build
```
האתר יהיה זמין בכתובת `http://localhost:8080`.

## תלויות עיקריות (כולן offline-friendly)
- `react`, `react-router-dom`, `vite`
- `xlsx` – קריאת קבצי Excel בדפדפן
- `react-pdf` / iframe – הצגת PDF
- `jspdf` – יצירת תעודה
- `canvas-confetti` – אנימציית קונפטי
- `tailwindcss`, `lucide-react` – עיצוב ואייקונים

כל התלויות נטענות בזמן ה-build ואינן דורשות חיבור רשת בזמן ריצה.

## Gmail OAuth (אופציונלי, להתקנה עצמית)
ברירת המחדל היא **ללא** דרישת התחברות. להפעלה:
1. צור OAuth Client ב-Google Cloud Console (Web Application)
2. הוסף את ה-Redirect URI של האתר
3. הזן את המיילים המאושרים בממשק הניהול והפעל את המתג "דרוש כניסה באמצעות מייל"

(הפיצ'ר הזה מתבצע כולו בצד הלקוח – ללא שרת חיצוני.)

## נתינות
- מידע אדמיניסטרטיבי – `localStorage`
- קבצי PDF/Excel – `IndexedDB`
- התקדמות תלמיד – `localStorage` (לכל דפדפן)

## אבטחה
- סיסמת אדמין נשמרת מקומית; ניתנת לשינוי בממשק הניהול
- כל הקלטים מאומתים בצד הלקוח
- אין שרת – אין משטח תקיפה חיצוני
