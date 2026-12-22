import type { AppData, IPRight, Deadline, DocFile, ActionLog, Activity, Notice } from './types';

const ts = (d: string) => `${d}T10:00:00.000Z`;

const r = (id: string, o: Omit<IPRight, 'id' | 'createdAt' | 'updatedAt'>): IPRight => ({
  id,
  ...o,
  createdAt: ts(o.filingDate),
  updatedAt: ts('2026-12-15'),
});

export function buildSeed(): AppData {
  const rights: IPRight[] = [
    r('r1', { name: 'نَخلة الواحة', type: 'trademark', regNumber: 'TM-1443-008712', owner: 'شركة واحة الأحساء للتمور', filingDate: '2024-02-11', registrationDate: '2024-09-03', expiryDate: '2034-02-11', status: 'registered', notes: 'علامة مركبة تستخدم على عبوات التمور الفاخرة وخطوط التصدير الخليجية.', extra: { niceClasses: '29، 31، 35', markType: 'مركبة' } }),
    r('r2', { name: 'سُرى للضيافة', type: 'trademark', regNumber: 'TM-1445-021340', owner: 'مجموعة سُرى للفنادق والضيافة', filingDate: '2025-06-18', status: 'under_examination', notes: 'تم استلام إشعار الفحص الشكلي، بانتظار الفحص الموضوعي.', extra: { niceClasses: '43', markType: 'لفظية' } }),
    r('r3', { name: 'دُرّة الجنوب', type: 'trademark', regNumber: 'TM-1438-004417', owner: 'مؤسسة دُرّة الجنوب التجارية', filingDate: '2017-01-09', registrationDate: '2017-07-22', expiryDate: '2027-01-09', status: 'expiring_soon', notes: 'العلامة على وشك الانتهاء؛ يلزم الحصول على تعليمات العميل بشأن التجديد.', extra: { niceClasses: '3، 21', markType: 'تصويرية' } }),
    r('r4', { name: 'مَرسى', type: 'trademark', regNumber: 'TM-1446-030118', owner: 'شركة مرسى للخدمات اللوجستية', filingDate: '2026-03-02', status: 'action_required', notes: 'ورد اعتراض من طرف ثالث بتاريخ 14 نوفمبر 2026 يلزم الرد عليه.', extra: { niceClasses: '39', markType: 'مركبة' } }),
    r('r5', { name: 'منظومة تحلية بالطاقة الشمسية منخفضة الضغط', type: 'patent', regNumber: 'SA-PT-2024-11872', owner: 'شركة رِفد للتقنيات البيئية', filingDate: '2024-04-15', registrationDate: '2026-02-10', expiryDate: '2044-04-15', status: 'registered', notes: 'يستحق الرسم السنوي للسنة الرابعة خلال أبريل 2027.', extra: { inventorName: 'فريق أبحاث المياه والطاقة', technicalField: 'هندسة المياه والطاقة المتجددة', publicationNumber: 'SA-PUB-2025-3381' } }),
    r('r6', { name: 'طريقة لحفظ حليب الإبل بالتجفيف البارد', type: 'patent', regNumber: 'SA-PT-2025-04419', owner: 'مركز أبحاث تقنيات الأغذية', filingDate: '2025-08-27', status: 'under_examination', notes: 'تقرير البحث الأولي إيجابي، نترقب رأي الفاحص.', extra: { inventorName: 'باحث في تقنيات الأغذية', technicalField: 'تقنيات الأغذية', publicationNumber: '' } }),
    r('r7', { name: 'حساس ذكي لرصد تسرب خطوط الغاز', type: 'patent', regNumber: 'SA-PT-2023-09903', owner: 'شركة نُظم الخليج الصناعية', filingDate: '2023-10-30', status: 'action_required', notes: 'طلب الفاحص تعديل عناصر الحماية 3 و7. المهلة الممنوحة من الجهة: حتى 10 ديسمبر 2026.', extra: { inventorName: 'فريق الهندسة الصناعية', technicalField: 'الأجهزة الصناعية والاستشعار', publicationNumber: 'SA-PUB-2024-1207' } }),
    r('r8', { name: 'منصة «رواق» للتعليم الإلكتروني', type: 'copyright', regNumber: 'CR-2024-77310', owner: 'شركة رواق المعرفة', filingDate: '2024-05-20', registrationDate: '2024-06-12', status: 'registered', notes: 'تسجيل الشيفرة المصدرية للإصدار 2.0.', extra: { workType: 'برنامج حاسب آلي', authorName: 'فريق التطوير التقني' } }),
    r('r9', { name: 'رواية «ظلال الحِجر»', type: 'copyright', regNumber: 'CR-2025-81952', owner: 'دار مدار للنشر (نموذج تجريبي)', filingDate: '2025-11-03', registrationDate: '2025-12-01', status: 'registered', notes: 'يجري التفاوض على ترخيص التحويل إلى عمل درامي.', extra: { workType: 'مصنف أدبي', authorName: 'مؤلف مستقل' } }),
    r('r10', { name: 'هوية حملة «نجد الخضراء»', type: 'copyright', regNumber: 'CR-2026-90215', owner: 'وكالة سَمت للإبداع', filingDate: '2026-11-25', status: 'draft', notes: 'بانتظار استكمال إقرار التنازل من المصممين المستقلين.', extra: { workType: 'مصنف فني', authorName: 'فريق التصميم الإبداعي' } }),
    r('r11', { name: 'قارورة عطر «سُدو»', type: 'industrial_design', regNumber: 'ID-2024-02281', owner: 'دار سُدو للعطور', filingDate: '2024-01-14', registrationDate: '2024-08-19', expiryDate: '2034-01-14', status: 'registered', notes: 'نقش مستوحى من نسيج السدو التقليدي.', extra: { locarnoClass: '09-01', designerName: 'مصمم صناعي معتمد — أ' } }),
    r('r12', { name: 'مقعد الحدائق العامة «فَيء»', type: 'industrial_design', regNumber: 'ID-2016-00934', owner: 'شركة أثاث المدن المحدودة', filingDate: '2016-03-08', registrationDate: '2016-09-30', expiryDate: '2026-03-08', status: 'expired', notes: 'انتهت مدة الحماية ولم يطلب العميل التجديد.', extra: { locarnoClass: '06-01', designerName: 'مصمم صناعي معتمد — ب' } }),
    r('r13', { name: 'لوحة تحكم مركبة «سَير»', type: 'industrial_design', regNumber: 'ID-2025-03390', owner: 'شركة سَير للتنقل الكهربائي', filingDate: '2025-09-21', status: 'under_examination', notes: '', extra: { locarnoClass: '12-16', designerName: 'فريق تصميم المركبات' } }),
    r('r14', { name: 'تركيبة بهارات «كبسة الديرة»', type: 'trade_secret', regNumber: 'TS-INT-0042', owner: 'مطاعم الديرة الشعبية', filingDate: '2024-07-01', status: 'registered', notes: 'سجل داخلي، الاطلاع مقصور على ثلاثة موظفين.', extra: { confidentialityLevel: 'سري للغاية', responsibleDepartment: 'إدارة الإنتاج المركزي', ndaReference: 'NDA-DR-2024-017' } }),
    r('r15', { name: 'خوارزمية تسعير الشحن الديناميكي', type: 'trade_secret', regNumber: 'TS-INT-0057', owner: 'شركة مرسى للخدمات اللوجستية', filingDate: '2025-02-16', status: 'action_required', notes: 'يلزم تحديث اتفاقيات عدم الإفصاح بعد انضمام فريق جديد.', extra: { confidentialityLevel: 'محظور التداول', responsibleDepartment: 'إدارة البيانات والتحليلات', ndaReference: 'NDA-MR-2025-004' } }),
  ];

  const d = (id: string, rightId: string, title: string, category: Deadline['category'], dueDate: string, completed = false, reviewed = true, notes = ''): Deadline => ({ id, rightId, title, category, dueDate, completed, reviewed, notes, createdAt: ts('2026-11-01') });
  const deadlines: Deadline[] = [
    d('d1', 'r3', 'تقديم طلب تجديد العلامة', 'renewal', '2027-01-09', false, true, 'تم إرسال خطاب للعميل بتاريخ 2 ديسمبر.'),
    d('d2', 'r4', 'تقديم الرد على الاعتراض', 'legal', '2026-12-29', false, true, 'المهلة مُدخلة وفق الإشعار الوارد من الجهة.'),
    d('d3', 'r7', 'إيداع عناصر الحماية المعدلة', 'legal', '2026-12-10', false, true),
    d('d4', 'r5', 'سداد الرسم السنوي للسنة الرابعة', 'renewal', '2027-04-15', false, false, 'يحتاج التحقق من مبلغ الرسم المحدث.'),
    d('d5', 'r15', 'توقيع اتفاقيات عدم إفصاح للفريق الجديد', 'followup', '2026-12-24', false, true),
    d('d6', 'r2', 'متابعة نتيجة الفحص الموضوعي', 'followup', '2027-02-01', false, false),
    d('d7', 'r10', 'استلام إقرارات التنازل من المصممين', 'followup', '2026-12-14', false, true),
    d('d8', 'r6', 'الرد المتوقع على تقرير الفاحص', 'legal', '2027-03-18', false, false, 'تاريخ تقديري يحتاج مراجعة عند ورود الإشعار.'),
    d('d9', 'r1', 'تحديث بيانات المالك بعد تغيير الاسم التجاري', 'other', '2026-11-30', true, true),
    d('d10', 'r9', 'مراجعة مسودة عقد الترخيص الدرامي', 'followup', '2027-01-20', false, true),
  ];

  const doc = (id: string, rightId: string, name: string, category: string, size: number, mime = 'application/pdf', at = '2026-10-10'): DocFile => ({ id, rightId, name, category, size, mime, uploadedAt: ts(at) });
  const documents: DocFile[] = [
    doc('f1', 'r1', 'شهادة تسجيل نخلة الواحة.pdf', 'شهادة تسجيل', 412880, 'application/pdf', '2024-09-05'),
    doc('f2', 'r4', 'إشعار الاعتراض - مرسى.pdf', 'مراسلات رسمية', 228410, 'application/pdf', '2026-11-15'),
    doc('f3', 'r5', 'المواصفة الكاملة للاختراع.pdf', 'رسومات ومواصفات', 1834221, 'application/pdf', '2024-04-15'),
    doc('f4', 'r7', 'تقرير الفاحص.pdf', 'مراسلات رسمية', 301774, 'application/pdf', '2026-09-12'),
    doc('f5', 'r11', 'رسومات القارورة.png', 'رسومات ومواصفات', 954112, 'image/png', '2024-01-14'),
    doc('f6', 'r14', 'اتفاقية عدم الإفصاح.docx', 'عقد', 88412, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2024-07-02'),
    doc('f7', 'r3', 'وكالة شرعية - دُرّة الجنوب.pdf', 'وكالة شرعية', 145002, 'application/pdf', '2025-12-02'),
    doc('f8', 'r9', 'مسودة عقد الترخيص.docx', 'عقد', 62310, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-12-08'),
  ];

  const a = (id: string, rightId: string, date: string, title: string, description: string): ActionLog => ({ id, rightId, date, title, description });
  const actions: ActionLog[] = [
    a('a1', 'r4', '2026-11-14', 'ورود اعتراض', 'استلام إشعار اعتراض من شركة منافسة بدعوى التشابه.'),
    a('a2', 'r4', '2026-11-20', 'اجتماع مع العميل', 'مراجعة أدلة الاستخدام السابق للعلامة وجمع الفواتير.'),
    a('a3', 'r7', '2026-09-12', 'ورود تقرير الفاحص', 'طلب تعديل عناصر الحماية 3 و7.'),
    a('a4', 'r5', '2026-02-10', 'منح البراءة', 'صدور قرار المنح ونشره.'),
    a('a5', 'r3', '2026-12-02', 'مراسلة العميل', 'إرسال خطاب بشأن التجديد وطلب التعليمات.'),
    a('a6', 'r9', '2026-12-08', 'استلام مسودة العقد', 'وردت مسودة عقد الترخيص من شركة الإنتاج.'),
  ];

  const ago = (h: number) => new Date(Date.now() - h * 3600000).toISOString();
  const activities: Activity[] = [
    { id: 'ac1', kind: 'document', message: 'أُرفق مستند «مسودة عقد الترخيص» إلى رواية «ظلال الحِجر»', rightId: 'r9', at: ago(3) },
    { id: 'ac2', kind: 'deadline', message: 'أُضيف موعد «تقديم الرد على الاعتراض» لعلامة مَرسى', rightId: 'r4', at: ago(20) },
    { id: 'ac3', kind: 'update', message: 'تحدّثت حالة «دُرّة الجنوب» إلى قريب الانتهاء', rightId: 'r3', at: ago(46) },
    { id: 'ac4', kind: 'create', message: 'أُضيف حق جديد: هوية حملة «نجد الخضراء»', rightId: 'r10', at: ago(90) },
    { id: 'ac5', kind: 'action', message: 'سُجّل إجراء «اجتماع مع العميل» على علامة مَرسى', rightId: 'r4', at: ago(140) },
  ];

  const notices: Notice[] = [
    { id: 'n1', title: 'مهلة متأخرة', body: 'إيداع عناصر الحماية المعدلة — حساس رصد تسرب الغاز', link: '/app/rights/r7', read: false, at: ago(2) },
    { id: 'n2', title: 'موعد خلال 8 أيام', body: 'تقديم الرد على الاعتراض — علامة مَرسى', link: '/app/rights/r4', read: false, at: ago(5) },
    { id: 'n3', title: 'حق قريب الانتهاء', body: 'علامة «دُرّة الجنوب» تنتهي في 9 يناير 2027', link: '/app/rights/r3', read: false, at: ago(26) },
    { id: 'n4', title: 'مواعيد بانتظار المراجعة', body: 'هناك 3 مواعيد لم تتم مراجعتها بعد', link: '/app/deadlines', read: true, at: ago(72) },
  ];

  return {
    rights,
    deadlines,
    documents,
    actions,
    activities,
    notices,
    settings: {
      firmName: 'مكتب إدارة الملكية الفكرية — نموذج عرض',
      lawyerName: 'مستشار قانوني',
      jobTitle: 'إدارة محافظ الملكية الفكرية',
      city: 'الرياض',
      email: 'workspace@milk-demo.local',
      alertDays: 30,
      alertsEnabled: true,
    },
  };
}
