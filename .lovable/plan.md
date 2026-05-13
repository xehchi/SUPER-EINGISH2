
# תוכנית יישום

המפרט גדול ונוגע ב-8 אזורים. אבצע הכל בסבב אחד, מבוסס על הקיים בלי לשבור פיצ'רים.

## 1. סגנון ויזואלי ואינטראקטיבי
- מעברים מונפשים בין שלבים (כבר יש `animate-pop-in`; אחזק עם `framer-motion` pageTransition עוטף ב-`ModulePage`).
- שלב 2 (PDF "בגרות"): גלילה אוטומטית פנימית של ה-PDF — `setInterval` שמזיז `iframe.contentWindow.scrollBy` בקצב איטי; יעצור על hover/focus, יתחיל אוטומטית כשנכנסים לשלב.
- כותרות באנגלית: רכיב משותף `EnHeader` שכופה uppercase ומעביר סימני פיסוק לימין.
- מתחת לכותרת הראשית של שלבי תוכן — קומפלימנט ממורכז (נשלף מ-`defaultCompliments`).

## 2. עיצוב כללי
- כל משפט/הוראה מתחיל באות גדולה (אכפה ב-helper `capFirst` על טקסטים מתוך הגדרות).
- כללים והוראות ממורכזים ובגודל גופן גדול יותר (class `rules-block`).
- שלב 8 ("Summary tips"): כותרת חדשה **Summary of Tips**, ממורכזת, צבעונית (gradient), במרכז המסך.

## 3. הבנת הנקרא A5 + מסך מפוצל
- שלבים 6 ו-7 יעברו לפריסת A5 split: שמאל טקסט (LTR), ימין שאלות (RTL). יווסף `aspect-[1/1.414]` למיכל ה-A5.
- אעדכן את ה-`bodyText` ברירת מחדל של שלב 6 לפסקאות הנקובות (Laughter) + שאלת מסר עם 4 אופציות, התשובה: b.

## 4. Highlighting (מספרים ושמות) — שלב 5
- יבוצעו שני שינויים:
  1. **bodyText** ברירת מחדל יוחלף לטקסט הדוגמה (Two years ago, August 2024, Fifty students, 6 months, 20 minutes, David Clark…).
  2. **wordsToHighlight** יורחב לכלול תאריכים, שמות מלאים, ערים, מדינות, מספרים (כולל ספרות וגם מילים כמו "Fifty").
- מירכוז שופר (פריט 10 בסבב הקודם) — אוודא שהפסקה memorked-center.

## 5. שאלות קדם-קריאה ומספור פסקאות — שלב 7
- כותרת ברירת מחדל: **A Spy in Your Pocket** by Frank Taylor.
- bodyText מחולק לפסקאות i, ii, iii… ובצד שמאל-אמצע של כל פסקה תופיע ספרה רומית גדולה וצבעונית.
- שאלות מופיעות **לפני** הטקסט; כל שאלה תכלול בסוגריים `(para. ii)` כדי להפנות.
- אוסיף שאלת multiple-choice לגבי ה-teenager בפסקה ii (ברירת מחדל ניתנת לעריכה ב-Admin).

## 6. תרגול קישורים (Practice)
- ב-`Stage3`/`GamesHub` יחליף "Bonus Games" ל-**המשך תרגול - Practice**.
- ב-`GamesHub` שני "ריבועים" עם הכותרת **מילות קישור - Connectors** מקושרים ל-Hot Air Balloon Game ול-Swipe Game (חדש — סעיף 7 למטה).
- `BalloonsGame`: עדכון ברירת מחדל של `linkingPairs` לפי הרשימה המלאה (Because, So that, So, In order to, Therefore, Although, Despite, However, But, As a result), צליל "דינג" קיים (`playCorrect`), טעות = רעד + −5, יעד 100 נקודות + קונפטי משודרג.

## 7. Swipe Game ופאזל
- רכיב חדש `SwipeGame.tsx` בנתיב `/module/:id/games/swipe`.
- הוראות באנגלית עם תרגום עברי מתחת.
- מנגנון: התלמידה לוחצת על מילות קישור בפסקה כדי לסמן (`Set<string>`); כשכל היעדים נמצאו — מופיעה שאלה.
- תשובה נכונה ↦ "Excellent!" + חלק נוסף בפאזל בן 8 חלקים (משתמש ברכיב `PuzzleBoard` הקיים).
- תשובה שגויה ↦ "Oops, try again".
- תוכן ברירת מחדל: 4 פסקאות (Dr. Berger, Copenhagen/New York, Jeff Sloan, Jenny) — עריכה ב-Admin תחת `games.swipe`.

## 8. המלצות ו-About
- `Recommends.tsx` נשאר עברית — אעדכן ברירות מחדל לכלול: ד"ר שפירא (מנטורית), שרה קיסנר (רכזת פרויקטים).
- `About.tsx` יוצג באנגלית בלבד; תוכן ברירת מחדל יהפוך לאנגלית עם הקהל ("for girls and women only").
- בתחתית About: בלוק מודגש — *Are you ready?* / *Yes, I am!* (כפתור עיצובי שמוביל לעמוד הבית/מודולים).

## ממשק ניהול
- כל השדות החדשים (כותרת/מחבר שלב 7, MCQ teenager, פסקאות SwipeGame, יעד נקודות בלונים) יתווספו לטאבים הקיימים ב-`Admin.tsx`.
- כל שינוי נשמר מיידית לדיסק (קיים).

## פרטים טכניים
- קבצים שייווצרו: `src/pages/games/SwipeGame.tsx`, `src/components/EnHeader.tsx`, `src/components/A5Split.tsx`.
- קבצים שיתעדכנו: `src/lib/settings.ts` (defaults+סכמה), `src/pages/ModulePage.tsx` (Stage5/6/7/8 + auto-scroll), `src/pages/games/GamesHub.tsx`, `src/pages/games/BalloonsGame.tsx`, `src/pages/Recommends.tsx`, `src/pages/About.tsx`, `src/pages/Admin.tsx`, `src/App.tsx` (routing ל-SwipeGame), `src/index.css` (rules-block, paragraph-roman).
- בלי שינויים ב-backend מעבר לסכמת settings (סדרה ב-JSON, נטען קיים).

לאחר אישור — אריץ הכל בסבב אחד.
