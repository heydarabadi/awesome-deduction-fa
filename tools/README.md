<div dir="rtl" align="right">

# نگهداری دوره

محتوای روزها و کتاب‌ها در offline/assets/data.js است. مثال‌ها در offline/assets/practice.js و متن ۱۳۸ صفحهٔ گزیده در offline/assets/pages.js هستند. برای تغییر رابط کاربری، فایل‌های tools/reader را ویرایش کنید. فرمان ساخت، متن‌ها، قلم‌ها، سبک و کد را در offline/index.html یک‌جا قرار می‌دهد. ویرایش مستقیم این خروجی با ساخت بعدی از بین می‌رود. نوشته‌های مستقل هر هفته در docs/fa، معماها در labs و نمونه‌های حل‌شده در examples هستند. هنگام ویرایش، متن درس و نسخهٔ چاپی همان هفته را هم هماهنگ کنید.

از ریشهٔ مخزن با اجرای دستور زیر پیوندهای محلی برنامه را کنترل کنید. بعد از ثبت تغییرات در شاخهٔ main، پوشهٔ offline را در شاخهٔ gh-pages منتشر کنید.

    python tools/build.py
    python tools/check.py
    git subtree push --prefix offline origin gh-pages

منبع انتشار GitHub Pages شاخهٔ gh-pages و پوشهٔ ریشه است. فایل‌های پشتیبان و دفترهای پرشده را وارد مخزن نکنید.

</div>
