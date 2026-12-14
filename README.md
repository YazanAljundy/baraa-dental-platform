# موقع براء — ملف أكاديمي (HTML + CSS + JavaScript + PostgreSQL)

نفس فكرة المشروع الأصلي: موقع عام ثنائي اللغة (عربي/إنجليزي) + لوحة إدارة لنشر الحالات والأعمال والمشاريع.
بدون Node ولا build ولا سيرفر: الصفحات بتحكي **مباشرة** مع قاعدة Postgres عبر Supabase.

## الهيكلية
```
index.html about.html portfolio.html case.html contact.html 404.html   ← الموقع العام
assets/css/site.css      ← نفس تصميم المشروع الأصلي
assets/js/config.js      ← هون بتحط بيانات Supabase (الشي الوحيد اللي بتعدله)
assets/js/translations.js← كل نصوص الموقع (عدّل الصياغة من هون)
admin/index.html         ← لوحة الإدارة  (رابطها: /admin/)
database/schema.sql      ← كل الجداول والصلاحيات وخزنة الصور
```

## خطوات الرفع على النت (مجاناً، حوالي 15 دقيقة)

### 1) قاعدة البيانات (Supabase)
1. أنشئ حساب ومشروع جديد على supabase.com (اختر أقرب منطقة).
2. من **SQL Editor → New query** الصق محتوى `database/schema.sql` واضغط **Run**.
   (بيعمل الجداول + قواعد الأمان RLS + bucket اسمه `portfolio` للصور. آمن لو شغلته مرتين.)
3. من **Authentication → Providers → Email**: عطّل **Allow new users to sign up** (حتى ما يسجّل حدا غيرك).
4. من **Authentication → Users → Add user**: أنشئ حساب الأدمن (إيميل + كلمة سر قوية، فعّل Auto Confirm).
5. من **SQL Editor** شغّل هالسطر بعد ما تبدّل الإيميل (بيعطي هالحساب صلاحية التعديل):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'ايميل-الادمن';
   ```

### 2) ربط الموقع بالقاعدة
من **Project Settings → API** انسخ `Project URL` و `anon public key` وحطهم بـ `assets/js/config.js`.
المفتاح `anon` عام وآمن للنشر؛ الحماية الفعلية من قواعد RLS. **لا تحط مفتاح service_role أبداً.**

### 3) رفع الملفات
ارفع **كل مجلد المشروع** (ما عدا `README.md` و`database/` إذا بدك) على أي استضافة ملفات ثابتة مجانية:
- **Netlify**: ادخل app.netlify.com/drop واسحب المجلد — بيعطيك رابط فوراً.
- أو Cloudflare Pages / GitHub Pages / Vercel (ملفات ثابتة، بدون build command).

بس لو استخدمت GitHub Pages بمجلد فرعي (`user.github.io/repo/`) صفحة 404 رح تطلع بدون تنسيق؛ مع دومين خاص أو Netlify ما في مشكلة.

### 4) الاستخدام
1. افتح `رابط-موقعك/admin/` وسجّل دخول.
2. أضف: **الملف الشخصي** ← **إعدادات الموقع** ← الحالات/الأعمال/المشاريع، وارفع الصور من المحرر.
3. المحتوى بيظهر للزوار فقط إذا حالته **منشور**؛ والحالات السريرية لازم تأكيد **موافقة المريض** قبل النشر.

## شو تغيّر عن المشروع الأصلي (والفكرة نفسها)
| الأصلي | هلأ |
|---|---|
| React + Vite + TypeScript | HTML + CSS + JavaScript صافي |
| Express API + Drizzle | يحكي مباشرة مع Postgres عبر Supabase (REST + RLS) |
| تسجيل دخول بكلمة سر محلية + JWT | Supabase Auth + جدول `admins` |
| صور على Cloudinary | Supabase Storage (بتنضغط لـ WebP وأقصى 2000px قبل الرفع) |
| تحديث تلقائي كل 15 ثانية | بيتحدث عند فتح/تحديث الصفحة |

## ملاحظة أمان
الصلاحيات كلها بالقاعدة (`database/schema.sql`): الزائر بيقرأ المنشور بس، والكتابة للأدمن فقط. حتى لو حدا عدّل كود الموقع بمتصفحه ما بيقدر يكتب شي.
