# 🚀 Pokito AI — Vercel Setup Guide

## ⚠️ مهم: إزاي تضيف API Keys على Vercel

### الخطوة 1: ارفع المشروع على Vercel
1. افتح vercel.com
2. New Project
3. ارفع الملف أو Import من GitHub

### الخطوة 2: أضف Environment Variables
**في Vercel Dashboard:**
Settings → Environment Variables → Add New

أضف المتغيرين دول بالضبط:

```
GOOGLE_GEMINI_API_KEY = AIza... (مفتاح الـ Gemini بتاعك)
GROQ_API_KEY          = gsk_... (مفتاح الـ Groq بتاعك)
```

**⚠️ تأكد إن:**
- الـ Environment: اختار "Production" + "Preview" + "Development"
- الأسماء بالضبط زي ما هي فوق (case-sensitive)

### الخطوة 3: Redeploy
بعد ما تضيف المفاتيح:
Deployments → أحدث deployment → ⋯ → Redeploy

---

## 🔑 ملاحظة مهمة على مفاتيحك

### مفتاح Groq ✅
يجب إضافة المفتاح مباشرة في إعدادات Vercel (Environment Variables) للحفاظ على سريته، ولا تقم بكتابته هنا في هذا الملف.

### مفتاح Gemini ❌
تأكد من استخدام مفتاح API صحيح. المفتاح الصحيح لازم يبدأ بـ: `AIza`

### إزاي تجيب مفتاح Gemini الصحيح:
1. افتح: https://aistudio.google.com/app/apikey
2. اضغط **"Create API key"**
3. المفتاح هيبدأ بـ `AIza...`
4. انسخه وحطه في Vercel

---

## الموديلات المستخدمة

| الموديل | API Key | مجاني؟ |
|---------|---------|--------|
| Gemini 2.0 Flash | GOOGLE_GEMINI_API_KEY | ✅ مجاني |
| Llama 3 70B | GROQ_API_KEY | ✅ مجاني |
