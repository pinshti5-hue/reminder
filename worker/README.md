# إعادة كلمة السر بواتساب — تجهيز Cloudflare (مرة واحدة)

الـ Worker ده سيرفر صغير مجاني على Cloudflare. هو اللي بيغيّر كلمة سر أي مستخدم في Firebase لما السوبر أدمن يدوس «كلمة سر جديدة». الخطة المجانية فيها ١٠٠ ألف طلب في اليوم، ومش محتاجة كارت.

## ١. نزّل مفتاح الخدمة من Firebase
1. افتح https://console.firebase.google.com/project/fakkarni-b5d15/settings/serviceaccounts/adminsdk
2. دوس **Generate new private key** ← **Generate key**. هينزل ملف JSON.
3. الملف ده سرّي جدًا: ما تبعتهوش لحد، وما ترفعهوش على GitHub. هتمسحه من جهازك بعد الخطوة ٣.

## ٢. اعمل الـ Worker على Cloudflare
1. ادخل https://dash.cloudflare.com واعمل حساب مجاني بإيميلك (أو ادخل لو عندك).
2. من القايمة: **Workers & Pages** ← **Create** ← **Create Worker** (أو Start with Hello World).
3. سمّيه `fakkarni-reset` ← **Deploy**.
4. دوس **Edit code**، امسح كل الكود اللي هناك، والزق محتوى ملف `reset-worker.js` كله ← **Deploy**.

## ٣. حط الإعدادات والمفتاح
في صفحة الـ Worker: **Settings** ← **Variables and Secrets** ← **Add**:

| الاسم | النوع | القيمة |
|---|---|---|
| `FIREBASE_API_KEY` | Text | `AIzaSyAJ2wwJua8zEdrurnDBt3mEB3W3Y5bVLl0` |
| `ALLOWED_ORIGINS` | Text | `https://reminder.pinshti.com` |
| `SERVICE_ACCOUNT` | **Secret** | افتح ملف الـ JSON بالـ Notepad وانسخ كل اللي فيه والزقه هنا |

دوس **Deploy** (أو Save). بعد كده امسح ملف الـ JSON من جهازك.

## ٤. اتأكد وابعت العنوان
- افتح عنوان الـ Worker في المتصفح (شكله `https://fakkarni-reset.اسمك.workers.dev`). لازم يظهر `"configured":true`.
- ابعت العنوان ده، وهيتحط في `firebase-config.js` في السطر `FAKKARNI_RESET_API`.

## الحماية
- المفتاح موجود في Cloudflare بس كـ Secret، ومحدش يقدر يقراه بعد ما يتحفظ.
- الـ Worker بيرفض أي طلب مش جاي من reminder.pinshti.com، أو مش من سوبر أدمن شغّال.
- كلمة السر الجديدة بتتعمل عشوائي على السيرفر، والمستخدم لازم يغيّرها أول ما يدخل.
- لو حسيت إن المفتاح اتسرّب: من نفس صفحة Service accounts في Firebase امسح المفتاح القديم واعمل واحد جديد وحطه في Cloudflare.

## ٥. التنبيهات والبرنامج مقفول (Push)
1. Firebase ← **Project settings** ← **Cloud Messaging** ← **Web Push certificates** ← **Generate key pair**. المفتاح العام بيتحط في `firebase-config.js` في السطر `FAKKARNI_VAPID` (عام ومش سري).
2. حط كود `reset-worker.js` الجديد في الـ Worker (Edit code ← الصق ← Deploy).
3. في الـ Worker: **Settings** ← **Trigger events** ← **Add** ← **Cron Triggers** ← `* * * * *` (كل دقيقة).
4. انشر `firestore.rules` الجديدة.

إزاي بيشتغل: البرنامج بيكتب مواعيد التنبيهات الجاية في `pushq/{uid}`، والـ Worker كل دقيقة بيقرا بس اللي ميعاده جه ويبعته لأجهزة المستخدم (`users/{uid}/devices`). على الآيفون لازم البرنامج يبقى متثبت على الشاشة الرئيسية.
