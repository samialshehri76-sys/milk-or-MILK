import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppData, IPRight, Deadline, DocFile, ActionLog, Activity, Notice, Settings } from './types';
import { buildSeed } from './seed';
import { uid } from './labels';

const KEY = 'milk-ip-data-v1';

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      // استبدال بيانات البذرة القديمة التي تضمنت أسماء أشخاص ومكاتب غير عامة
      if (parsed?.settings?.firmName === 'مكتب آل نَهار والسديري للمحاماة والملكية الفكرية') {
        const fresh = buildSeed();
        localStorage.setItem(KEY, JSON.stringify(fresh));
        return fresh;
      }
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return buildSeed();
}

type RightInput = Omit<IPRight, 'id' | 'createdAt' | 'updatedAt'>;

interface Store extends AppData {
  addRight: (r: RightInput, docs?: Omit<DocFile, 'id' | 'rightId' | 'uploadedAt'>[]) => IPRight;
  updateRight: (id: string, r: Partial<RightInput>, docs?: Omit<DocFile, 'id' | 'rightId' | 'uploadedAt'>[]) => void;
  deleteRight: (id: string) => void;
  addDeadline: (d: Omit<Deadline, 'id' | 'createdAt'>) => void;
  updateDeadline: (id: string, d: Partial<Deadline>) => void;
  deleteDeadline: (id: string) => void;
  addDocument: (d: Omit<DocFile, 'id' | 'uploadedAt'>) => boolean;
  deleteDocument: (id: string) => void;
  addAction: (a: Omit<ActionLog, 'id'>) => void;
  deleteAction: (id: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  updateSettings: (s: Partial<Settings>) => void;
  resetDemo: () => void;
  rightById: (id: string) => IPRight | undefined;
  // ui
  formState: { open: boolean; editing?: IPRight };
  openRightForm: (r?: IPRight) => void;
  closeRightForm: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  const [formState, setFormState] = useState<{ open: boolean; editing?: IPRight }>({ open: false });
  const failed = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      failed.current = false;
    } catch {
      failed.current = true;
    }
  }, [data]);

  const log = (d: AppData, kind: Activity['kind'], message: string, rightId?: string): AppData => ({
    ...d,
    activities: [{ id: uid(), kind, message, rightId, at: new Date().toISOString() }, ...d.activities].slice(0, 80),
  });
  const notify = (d: AppData, n: Omit<Notice, 'id' | 'read' | 'at'>): AppData =>
    d.settings.alertsEnabled ? { ...d, notices: [{ ...n, id: uid(), read: false, at: new Date().toISOString() }, ...d.notices].slice(0, 50) } : d;

  const addRight = useCallback<Store['addRight']>((input, docs) => {
    const now = new Date().toISOString();
    const right: IPRight = { ...input, id: uid(), createdAt: now, updatedAt: now };
    setData((d) => {
      let n: AppData = { ...d, rights: [right, ...d.rights] };
      if (docs?.length) n.documents = [...docs.map((x) => ({ ...x, id: uid(), rightId: right.id, uploadedAt: now })), ...n.documents];
      n = log(n, 'create', `أُضيف حق جديد: ${right.name}`, right.id);
      if (right.status === 'action_required') n = notify(n, { title: 'حق يتطلب إجراء', body: right.name, link: `/app/rights/${right.id}` });
      return n;
    });
    return right;
  }, []);

  const updateRight = useCallback<Store['updateRight']>((id, patch, docs) => {
    const now = new Date().toISOString();
    setData((d) => {
      const old = d.rights.find((r) => r.id === id);
      if (!old) return d;
      let n: AppData = { ...d, rights: d.rights.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r)) };
      if (docs?.length) n.documents = [...docs.map((x) => ({ ...x, id: uid(), rightId: id, uploadedAt: now })), ...n.documents];
      n = log(n, 'update', `حُدّثت بيانات «${patch.name ?? old.name}»`, id);
      return n;
    });
  }, []);

  const deleteRight = useCallback((id: string) => {
    setData((d) => {
      const old = d.rights.find((r) => r.id === id);
      const n: AppData = {
        ...d,
        rights: d.rights.filter((r) => r.id !== id),
        deadlines: d.deadlines.filter((x) => x.rightId !== id),
        documents: d.documents.filter((x) => x.rightId !== id),
        actions: d.actions.filter((x) => x.rightId !== id),
      };
      return log(n, 'delete', `حُذف الحق «${old?.name ?? ''}» من المحفظة`);
    });
  }, []);

  const addDeadline = useCallback<Store['addDeadline']>((input) => {
    setData((d) => {
      const right = d.rights.find((r) => r.id === input.rightId);
      let n: AppData = { ...d, deadlines: [...d.deadlines, { ...input, id: uid(), createdAt: new Date().toISOString() }] };
      n = log(n, 'deadline', `أُضيف موعد «${input.title}» إلى ${right?.name ?? ''}`, input.rightId);
      n = notify(n, { title: 'موعد جديد', body: `${input.title} — ${right?.name ?? ''}`, link: '/app/deadlines' });
      return n;
    });
  }, []);

  const updateDeadline = useCallback<Store['updateDeadline']>((id, patch) => {
    setData((d) => {
      const old = d.deadlines.find((x) => x.id === id);
      if (!old) return d;
      const n: AppData = { ...d, deadlines: d.deadlines.map((x) => (x.id === id ? { ...x, ...patch } : x)) };
      const msg = patch.completed === true ? `أُنجز موعد «${old.title}»` : patch.completed === false ? `أُعيد فتح موعد «${old.title}»` : patch.reviewed === true ? `روجع موعد «${old.title}»` : `حُدّث موعد «${patch.title ?? old.title}»`;
      return log(n, 'deadline', msg, old.rightId);
    });
  }, []);

  const deleteDeadline = useCallback((id: string) => {
    setData((d) => {
      const old = d.deadlines.find((x) => x.id === id);
      return log({ ...d, deadlines: d.deadlines.filter((x) => x.id !== id) }, 'delete', `حُذف موعد «${old?.title ?? ''}»`, old?.rightId);
    });
  }, []);

  const addDocument = useCallback<Store['addDocument']>((input) => {
    setData((d) => {
      const right = d.rights.find((r) => r.id === input.rightId);
      const n: AppData = { ...d, documents: [{ ...input, id: uid(), uploadedAt: new Date().toISOString() }, ...d.documents] };
      return log(n, 'document', `أُرفق مستند «${input.name}» إلى ${right?.name ?? ''}`, input.rightId);
    });
    return true;
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setData((d) => {
      const old = d.documents.find((x) => x.id === id);
      return log({ ...d, documents: d.documents.filter((x) => x.id !== id) }, 'delete', `حُذف مستند «${old?.name ?? ''}»`, old?.rightId);
    });
  }, []);

  const addAction = useCallback<Store['addAction']>((input) => {
    setData((d) => {
      const right = d.rights.find((r) => r.id === input.rightId);
      return log({ ...d, actions: [...d.actions, { ...input, id: uid() }] }, 'action', `سُجّل إجراء «${input.title}» على ${right?.name ?? ''}`, input.rightId);
    });
  }, []);

  const deleteAction = useCallback((id: string) => {
    setData((d) => ({ ...d, actions: d.actions.filter((x) => x.id !== id) }));
  }, []);

  const markRead = useCallback((id: string) => setData((d) => ({ ...d, notices: d.notices.map((n) => (n.id === id ? { ...n, read: true } : n)) })), []);
  const markAllRead = useCallback(() => setData((d) => ({ ...d, notices: d.notices.map((n) => ({ ...n, read: true })) })), []);
  const updateSettings = useCallback((s: Partial<Settings>) => setData((d) => log({ ...d, settings: { ...d.settings, ...s } }, 'settings', 'حُدّثت إعدادات المكتب')), []);
  const resetDemo = useCallback(() => setData(buildSeed()), []);

  const openRightForm = useCallback((r?: IPRight) => setFormState({ open: true, editing: r }), []);
  const closeRightForm = useCallback(() => setFormState((s) => ({ ...s, open: false })), []);

  const value = useMemo<Store>(
    () => ({
      ...data,
      addRight, updateRight, deleteRight, addDeadline, updateDeadline, deleteDeadline, addDocument, deleteDocument,
      addAction, deleteAction, markRead, markAllRead, updateSettings, resetDemo,
      rightById: (id: string) => data.rights.find((r) => r.id === id),
      formState, openRightForm, closeRightForm,
    }),
    [data, formState, addRight, updateRight, deleteRight, addDeadline, updateDeadline, deleteDeadline, addDocument, deleteDocument, addAction, deleteAction, markRead, markAllRead, updateSettings, resetDemo, openRightForm, closeRightForm],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore must be used inside StoreProvider');
  return c;
}

export const MAX_INLINE = 400 * 1024;
export function readFileAsDoc(file: File, rightId: string, category: string): Promise<Omit<DocFile, 'id' | 'uploadedAt'>> {
  return new Promise((resolve) => {
    const base = { rightId, name: file.name, category, size: file.size, mime: file.type || 'application/octet-stream' };
    if (file.size > MAX_INLINE) return resolve(base);
    const fr = new FileReader();
    fr.onload = () => resolve({ ...base, dataUrl: String(fr.result) });
    fr.onerror = () => resolve(base);
    fr.readAsDataURL(file);
  });
}
