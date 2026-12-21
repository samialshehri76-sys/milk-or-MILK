export type RightType = 'trademark' | 'patent' | 'copyright' | 'industrial_design' | 'trade_secret';
export type RightStatus = 'registered' | 'under_examination' | 'action_required' | 'expiring_soon' | 'expired' | 'draft';

export interface IPRight {
  id: string;
  name: string;
  type: RightType;
  regNumber: string;
  owner: string;
  filingDate: string;
  registrationDate?: string;
  expiryDate?: string;
  status: RightStatus;
  notes: string;
  extra: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export type DeadlineCategory = 'renewal' | 'legal' | 'followup' | 'other';
export interface Deadline {
  id: string;
  rightId: string;
  title: string;
  category: DeadlineCategory;
  dueDate: string;
  completed: boolean;
  reviewed: boolean;
  notes: string;
  createdAt: string;
}

export interface DocFile {
  id: string;
  rightId: string;
  name: string;
  category: string;
  size: number;
  mime: string;
  dataUrl?: string;
  uploadedAt: string;
}

export interface ActionLog {
  id: string;
  rightId: string;
  date: string;
  title: string;
  description: string;
}

export interface Activity {
  id: string;
  kind: 'create' | 'update' | 'delete' | 'deadline' | 'document' | 'action' | 'settings';
  message: string;
  rightId?: string;
  at: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  at: string;
}

export interface Settings {
  firmName: string;
  lawyerName: string;
  jobTitle: string;
  city: string;
  email: string;
  alertDays: number;
  alertsEnabled: boolean;
}

export interface AppData {
  rights: IPRight[];
  deadlines: Deadline[];
  documents: DocFile[];
  actions: ActionLog[];
  activities: Activity[];
  notices: Notice[];
  settings: Settings;
}
