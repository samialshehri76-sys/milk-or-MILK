-- ============================================================================
-- «مِلك | MILK» — Supabase (PostgreSQL) Database Schema
-- Intellectual Property Management Platform for Law Firms in Saudi Arabia
-- ============================================================================
-- ملاحظة: هذا الملف جاهز للتنفيذ في Supabase SQL Editor بعد مراجعة المخطط واعتماده.
-- لا يحذف أو يستبدل بيانات localStorage الحالية.
-- ============================================================================

-- 1. الامتدادات المطلوبة
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. الأنواع المخصّصة (ENUMs) لضمان سلامة القيم
DO $$ BEGIN
  CREATE TYPE public.ip_right_type AS ENUM (
    'trademark',          -- العلامات التجارية
    'patent',             -- براءات الاختراع
    'copyright',          -- حقوق المؤلف
    'industrial_design',  -- التصميمات الصناعية
    'trade_secret'        -- الأسرار التجارية
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.ip_right_status AS ENUM (
    'registered',         -- مسجل
    'under_examination',  -- قيد الفحص
    'action_required',    -- يتطلب إجراء
    'expiring_soon',      -- قريب الانتهاء
    'expired',            -- منتهي
    'draft'               -- مسودة
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.deadline_category AS ENUM (
    'renewal',            -- إجراء تجديد
    'legal',              -- مهلة قانونية
    'followup',           -- متابعة
    'other'               -- أخرى
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.activity_kind AS ENUM (
    'create',
    'update',
    'delete',
    'deadline',
    'document',
    'action',
    'settings'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.firm_role AS ENUM (
    'owner',              -- مالك المكتب
    'partner',            -- شريك
    'lawyer',             -- محامٍ
    'paralegal',          -- باحث قانوني / مساعد
    'viewer'              -- اطلاع فقط
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. دالة تحديث updated_at تلقائيًا
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 4. الجداول الرئيسية
-- ============================================================================

-- 4.1 مكاتب المحاماة وإعدادات كل مكتب (نواة العزل بين المكاتب Multi-Tenancy)
CREATE TABLE IF NOT EXISTS public.firms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_name       TEXT NOT NULL,
  lawyer_name     TEXT NOT NULL DEFAULT '',
  job_title       TEXT NOT NULL DEFAULT '',
  city            TEXT NOT NULL DEFAULT 'الرياض',
  email           TEXT NOT NULL DEFAULT '',
  alert_days      INTEGER NOT NULL DEFAULT 30 CHECK (alert_days BETWEEN 1 AND 365),
  alerts_enabled  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.2 أعضاء المكتب (لربط مستخدمي Supabase Auth بالمكتب وصلاحياتهم مستقبلًا)
CREATE TABLE IF NOT EXISTS public.firm_members (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id         UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role            public.firm_role NOT NULL DEFAULT 'lawyer',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (firm_id, user_id)
);

-- 4.3 حقوق الملكية الفكرية (الأنواع الخمسة + حقولها الخاصة في extra_details)
CREATE TABLE IF NOT EXISTS public.ip_rights (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id            UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  legacy_local_id    TEXT, -- لتفادي التكرار عند نقل البيانات من localStorage
  name               TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  type               public.ip_right_type NOT NULL,
  reg_number         TEXT NOT NULL DEFAULT '',
  owner_name         TEXT NOT NULL CHECK (char_length(trim(owner_name)) > 0),
  filing_date        DATE NOT NULL,
  registration_date  DATE,
  expiry_date        DATE,
  status             public.ip_right_status NOT NULL DEFAULT 'under_examination',
  notes              TEXT NOT NULL DEFAULT '',
  -- الحقول الديناميكية الخاصة بكل نوع حق:
  -- trademark:         { niceClasses, markType }
  -- patent:            { inventorName, technicalField, publicationNumber }
  -- copyright:         { workType, authorName }
  -- industrial_design: { locarnoClass, designerName }
  -- trade_secret:      { confidentialityLevel, responsibleDepartment, ndaReference }
  extra_details      JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(extra_details) = 'object'),
  created_by         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (firm_id, legacy_local_id)
);

-- منع تكرار رقم التسجيل داخل نفس المكتب (عند إدخاله)
CREATE UNIQUE INDEX IF NOT EXISTS uq_ip_rights_firm_reg_number
  ON public.ip_rights (firm_id, reg_number)
  WHERE reg_number <> '';

-- 4.4 المواعيد والمهل المرتبطة بالحقوق
CREATE TABLE IF NOT EXISTS public.ip_deadlines (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  right_id         UUID NOT NULL REFERENCES public.ip_rights(id) ON DELETE CASCADE,
  legacy_local_id  TEXT,
  title            TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  category         public.deadline_category NOT NULL DEFAULT 'followup',
  due_date         DATE NOT NULL,
  completed        BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at     TIMESTAMPTZ,
  reviewed         BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_at      TIMESTAMPTZ,
  notes            TEXT NOT NULL DEFAULT '',
  created_by       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (firm_id, legacy_local_id)
);

-- 4.5 المستندات المرتبطة بالحقوق (تُخزَّن الملفات في Supabase Storage والبيانات الوصفية هنا)
CREATE TABLE IF NOT EXISTS public.ip_documents (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  right_id         UUID NOT NULL REFERENCES public.ip_rights(id) ON DELETE CASCADE,
  legacy_local_id  TEXT,
  name             TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  category         TEXT NOT NULL DEFAULT 'أخرى',
  size_bytes       BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  mime_type        TEXT NOT NULL DEFAULT 'application/octet-stream',
  storage_bucket   TEXT NOT NULL DEFAULT 'ip-documents',
  storage_path     TEXT, -- مثال: {firm_id}/{right_id}/{document_id}_{filename}
  uploaded_by      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (firm_id, legacy_local_id)
);

-- 4.6 سجل الإجراءات القانونية لكل حق (Action Log)
CREATE TABLE IF NOT EXISTS public.ip_actions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  right_id         UUID NOT NULL REFERENCES public.ip_rights(id) ON DELETE CASCADE,
  legacy_local_id  TEXT,
  action_date      DATE NOT NULL,
  title            TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  description      TEXT NOT NULL DEFAULT '',
  created_by       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (firm_id, legacy_local_id)
);

-- 4.7 سجل النشاط والتغييرات على مستوى المحفظة (Audit / Activity Log)
-- ملاحظة: right_id يستخدم ON DELETE SET NULL للاحتفاظ بسجل حذف الحق بعد حذفه
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  right_id         UUID REFERENCES public.ip_rights(id) ON DELETE SET NULL,
  kind             public.activity_kind NOT NULL,
  message          TEXT NOT NULL,
  metadata         JSONB NOT NULL DEFAULT '{}'::jsonb,
  actor_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  occurred_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.8 التنبيهات والإشعارات
CREATE TABLE IF NOT EXISTS public.notifications (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL = إشعار عام للمكتب
  right_id         UUID REFERENCES public.ip_rights(id) ON DELETE SET NULL,
  deadline_id      UUID REFERENCES public.ip_deadlines(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  body             TEXT NOT NULL DEFAULT '',
  link             TEXT NOT NULL DEFAULT '/',
  is_read          BOOLEAN NOT NULL DEFAULT FALSE,
  read_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. المحفزات (Triggers) لتحديث updated_at وضمان تطابق firm_id
-- ============================================================================

DROP TRIGGER IF EXISTS trg_firms_updated_at ON public.firms;
CREATE TRIGGER trg_firms_updated_at
  BEFORE UPDATE ON public.firms
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_ip_rights_updated_at ON public.ip_rights;
CREATE TRIGGER trg_ip_rights_updated_at
  BEFORE UPDATE ON public.ip_rights
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_ip_deadlines_updated_at ON public.ip_deadlines;
CREATE TRIGGER trg_ip_deadlines_updated_at
  BEFORE UPDATE ON public.ip_deadlines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ضمان أن أي موعد أو مستند أو إجراء يتبع نفس firm_id الخاص بالحق المرتبط به
CREATE OR REPLACE FUNCTION public.enforce_right_firm_match()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  parent_firm_id UUID;
BEGIN
  SELECT firm_id INTO parent_firm_id FROM public.ip_rights WHERE id = NEW.right_id;
  IF parent_firm_id IS NULL THEN
    RAISE EXCEPTION 'الحق المرتبط غير موجود (right_id=%)', NEW.right_id;
  END IF;
  IF NEW.firm_id <> parent_firm_id THEN
    RAISE EXCEPTION 'تعارض عزل المكتب: لا يمكن ربط السجل بحق يتبع مكتبًا آخر';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_deadlines_firm_match ON public.ip_deadlines;
CREATE TRIGGER trg_deadlines_firm_match
  BEFORE INSERT OR UPDATE OF firm_id, right_id ON public.ip_deadlines
  FOR EACH ROW EXECUTE FUNCTION public.enforce_right_firm_match();

DROP TRIGGER IF EXISTS trg_documents_firm_match ON public.ip_documents;
CREATE TRIGGER trg_documents_firm_match
  BEFORE INSERT OR UPDATE OF firm_id, right_id ON public.ip_documents
  FOR EACH ROW EXECUTE FUNCTION public.enforce_right_firm_match();

DROP TRIGGER IF EXISTS trg_actions_firm_match ON public.ip_actions;
CREATE TRIGGER trg_actions_firm_match
  BEFORE INSERT OR UPDATE OF firm_id, right_id ON public.ip_actions
  FOR EACH ROW EXECUTE FUNCTION public.enforce_right_firm_match();

-- ============================================================================
-- 6. الفهارس (Indexes) لتسريع البحث والتصفية والتقارير والعزل
-- ============================================================================

-- firm_members
CREATE INDEX IF NOT EXISTS idx_firm_members_user_id ON public.firm_members (user_id);

-- ip_rights
CREATE INDEX IF NOT EXISTS idx_ip_rights_firm_type    ON public.ip_rights (firm_id, type);
CREATE INDEX IF NOT EXISTS idx_ip_rights_firm_status  ON public.ip_rights (firm_id, status);
CREATE INDEX IF NOT EXISTS idx_ip_rights_firm_expiry  ON public.ip_rights (firm_id, expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_ip_rights_firm_filing  ON public.ip_rights (firm_id, filing_date DESC);
CREATE INDEX IF NOT EXISTS idx_ip_rights_firm_owner   ON public.ip_rights (firm_id, owner_name);
CREATE INDEX IF NOT EXISTS idx_ip_rights_extra_gin    ON public.ip_rights USING GIN (extra_details);

-- ip_deadlines
CREATE INDEX IF NOT EXISTS idx_ip_deadlines_firm_open_due ON public.ip_deadlines (firm_id, completed, due_date);
CREATE INDEX IF NOT EXISTS idx_ip_deadlines_right_due     ON public.ip_deadlines (right_id, due_date);
CREATE INDEX IF NOT EXISTS idx_ip_deadlines_firm_category ON public.ip_deadlines (firm_id, category);

-- ip_documents
CREATE INDEX IF NOT EXISTS idx_ip_documents_right_uploaded ON public.ip_documents (right_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_ip_documents_firm_category  ON public.ip_documents (firm_id, category);

-- ip_actions
CREATE INDEX IF NOT EXISTS idx_ip_actions_right_date ON public.ip_actions (right_id, action_date DESC);

-- activity_logs
CREATE INDEX IF NOT EXISTS idx_activity_logs_firm_occurred ON public.activity_logs (firm_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_right_id      ON public.activity_logs (right_id) WHERE right_id IS NOT NULL;

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_firm_unread ON public.notifications (firm_id, is_read, created_at DESC);

-- ============================================================================
-- 7. سياسات عزل وحماية البيانات (Row Level Security - RLS)
-- ============================================================================
-- دالة مساعدة للتحقق من عضوية المستخدم الحالي في المكتب
CREATE OR REPLACE FUNCTION public.is_firm_member(target_firm_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.firm_members fm
    WHERE fm.firm_id = target_firm_id
      AND fm.user_id = auth.uid()
  );
$$;

-- دالة مساعدة للتحقق من صلاحية الكتابة (استبعاد دور viewer)
CREATE OR REPLACE FUNCTION public.can_write_firm(target_firm_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.firm_members fm
    WHERE fm.firm_id = target_firm_id
      AND fm.user_id = auth.uid()
      AND fm.role IN ('owner', 'partner', 'lawyer', 'paralegal')
  );
$$;

-- تفعيل RLS على جميع الجداول
ALTER TABLE public.firms          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.firm_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_rights      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_deadlines   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_documents   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_actions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications  ENABLE ROW LEVEL SECURITY;

-- سياسات firms
CREATE POLICY firms_select_member ON public.firms
  FOR SELECT USING (public.is_firm_member(id));
CREATE POLICY firms_update_admin ON public.firms
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.firm_members fm
      WHERE fm.firm_id = id AND fm.user_id = auth.uid() AND fm.role IN ('owner', 'partner')
    )
  );

-- سياسات firm_members
CREATE POLICY firm_members_select_same_firm ON public.firm_members
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY firm_members_manage_owner ON public.firm_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.firm_members fm
      WHERE fm.firm_id = firm_id AND fm.user_id = auth.uid() AND fm.role = 'owner'
    )
  );

-- سياسات ip_rights
CREATE POLICY ip_rights_select ON public.ip_rights
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY ip_rights_insert ON public.ip_rights
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_rights_update ON public.ip_rights
  FOR UPDATE USING (public.can_write_firm(firm_id)) WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_rights_delete ON public.ip_rights
  FOR DELETE USING (public.can_write_firm(firm_id));

-- سياسات ip_deadlines
CREATE POLICY ip_deadlines_select ON public.ip_deadlines
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY ip_deadlines_insert ON public.ip_deadlines
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_deadlines_update ON public.ip_deadlines
  FOR UPDATE USING (public.can_write_firm(firm_id)) WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_deadlines_delete ON public.ip_deadlines
  FOR DELETE USING (public.can_write_firm(firm_id));

-- سياسات ip_documents
CREATE POLICY ip_documents_select ON public.ip_documents
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY ip_documents_insert ON public.ip_documents
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_documents_delete ON public.ip_documents
  FOR DELETE USING (public.can_write_firm(firm_id));

-- سياسات ip_actions
CREATE POLICY ip_actions_select ON public.ip_actions
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY ip_actions_insert ON public.ip_actions
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY ip_actions_delete ON public.ip_actions
  FOR DELETE USING (public.can_write_firm(firm_id));

-- سياسات activity_logs (سجل تدقيق قابل للقراءة والإضافة فقط لحماية الأثر الرقابي)
CREATE POLICY activity_logs_select ON public.activity_logs
  FOR SELECT USING (public.is_firm_member(firm_id));
CREATE POLICY activity_logs_insert ON public.activity_logs
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));

-- سياسات notifications
CREATE POLICY notifications_select ON public.notifications
  FOR SELECT USING (public.is_firm_member(firm_id) AND (user_id IS NULL OR user_id = auth.uid()));
CREATE POLICY notifications_insert ON public.notifications
  FOR INSERT WITH CHECK (public.can_write_firm(firm_id));
CREATE POLICY notifications_update ON public.notifications
  FOR UPDATE USING (public.is_firm_member(firm_id) AND (user_id IS NULL OR user_id = auth.uid()));

-- ============================================================================
-- 8. إعداد حاوية تخزين المستندات (Supabase Storage — اختياري عند التفعيل)
-- ============================================================================
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('ip-documents', 'ip-documents', FALSE)
-- ON CONFLICT (id) DO NOTHING;
--
-- سياسة Storage المقترحة: المسار يبدأ بـ {firm_id}/ ويُسمح بالوصول فقط عبر:
-- public.is_firm_member((storage.foldername(name))[1]::uuid)
