TerraGrid — Independent App Starter (Phase 1)
============================================

هذا مشروع جديد مستقل باسم TerraGrid. ليس تعديلًا على GeoCAD.

الموجود في هذه الحزمة:
- واجهة أولية بهوية TerraGrid.
- شاشة كاميرا ميدانية مع علامة TerraGrid والتاريخ والساعة.
- أذونات الكاميرا وحفظ الصور.
- إعدادات EAS Build للمرحلة القادمة.

غير المنفذ بعد:
- محرك CAD/GIS الأصلي.
- استيراد DXF/DWG والتحقق من دقة قراءة الكيانات والبلوكات والنصوص.
- Mapbox فعليًا.
- لم يتم نشر هذا المشروع إلى GitHub تلقائيًا؛ يلزم رفعه إلى مستودع تملكه.

ماذا عرفنا من أرشيف GeoCAD؟
- الحزمة المجمعة تشير إلى @rnmapbox/maps.
- يوجد استدعاء لوحدة Native باسم Gdal.
- الأرشيف لا يحتوي على مصدر وحدة Gdal أو مشروع Native كامل.
- لا يكفي نسخ JavaScript للحصول على محرك DWG/DXF؛ نحتاج مصدر/SDK وترخيص واعتماديات Native المناسبة.

متطلبات التشغيل على الكمبيوتر:
1) ثبّت Node.js LTS وGit.
2) فك ضغط المشروع وافتح المجلد في Terminal.
3) نفّذ: npm install
4) للتشغيل المحلي: npx expo start
5) لبناء Native: ثبّت EAS CLI عبر npm install -g eas-cli ثم سجّل الدخول: eas login
6) راجع إعدادات iOS/Android قبل تنفيذ eas build.

رفع المشروع إلى GitHub يدويًا:
1) أنشئ Repository جديدًا باسم TerraGrid على GitHub.
2) لا تضف README أو .gitignore من GitHub لأنهما موجودان هنا.
3) داخل مجلد المشروع نفّذ:
   git init
   git add .
   git commit -m "Initial TerraGrid project"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPOSITORY_URL
   git push -u origin main
4) استبدل YOUR_GITHUB_REPOSITORY_URL بالرابط الذي يعطيك GitHub.

ملاحظة مهمة للآيفون:
- بناء نسخة Development على iPhone حقيقي يتطلب إعداد توقيع iOS وحساب Apple Developer مدفوع.
- لا تشارك مفاتيح API أو ملفات التوقيع أو كلمات المرور في المحادثة أو المستودع العام.

تنبيه الاختبار:
- هذه حزمة تأسيسية وليست تطبيقًا نهائيًا.
- التقاط صورة مركبة عبر react-native-view-shot يحتاج اختبارًا فعليًا على جهاز؛ معاينة الكاميرا الأصلية قد لا تُلتقط في بعض البيئات. لا تعتبر ميزة الختم مؤكدة قبل اختبار صورة محفوظة من الجهاز.
