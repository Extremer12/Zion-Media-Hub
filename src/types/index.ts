// ============================================
// MMS MULTIMEDIA — Type Definitions
// ============================================

export type UserRole = 'admin' | 'member';

export type DepartmentType = 'streaming' | 'photography' | 'social_media';

export type TaskStatus = 
  | 'assigned'
  | 'accepted'
  | 'in_progress'
  | 'delivered'
  | 'reviewed'
  | 'approved'
  | 'changes_requested'
  | 'rejected'
  | 'overdue';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  department: DepartmentType;
  xp: number;
  level: number;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  type: DepartmentType;
  icon: string;
  color: string;
  member_count: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  department: DepartmentType;
  assigned_to: string;
  assigned_to_name: string;
  assigned_to_avatar: string | null;
  created_by: string;
  created_by_name: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  files_count: number;
  comments_count: number;
  priority: 'low' | 'medium' | 'high';
  late_justification?: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  type: 'comment' | 'review' | 'correction' | 'approval';
  created_at: string;
}

export interface TaskFile {
  id: string;
  task_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
}

export interface Schedule {
  id: string;
  date: string;
  department: DepartmentType;
  department_name: string;
  location: string;
  time: string;
  members: ScheduleMember[];
  created_by: string;
  created_at: string;
}

export interface ScheduleMember {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  role_in_service?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  scope: 'general' | DepartmentType;
  created_by: string;
  created_by_name: string;
  created_by_avatar: string | null;
  created_at: string;
  icon: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  department: DepartmentType;
  department_name: string;
  author_id: string;
  author_name: string;
  author_avatar: string | null;
  replies_count: number;
  last_activity: string;
  created_at: string;
}

export interface ForumPost {
  id: string;
  topic_id: string;
  author_id: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  created_at: string;
}

export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  file_type?: string;
  size?: number;
  department: DepartmentType;
  folder: string;
  url?: string;
  thumbnail_url?: string;
  uploaded_by?: string;
  uploaded_by_name?: string;
  tags?: string[];
  created_at: string;
  children_count?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'schedule' | 'announcement' | 'review' | 'deadline' | 'xp';
  read: boolean;
  created_at: string;
  action_url?: string;
}

export interface PerformanceMetrics {
  user_id: string;
  total_tasks: number;
  completed_tasks: number;
  on_time_deliveries: number;
  late_deliveries: number;
  total_participations: number;
  punctuality_percentage: number;
  xp: number;
  level: number;
  xp_to_next_level: number;
  rank?: number;
}

// Department display helpers
export const DEPARTMENT_LABELS: Record<DepartmentType, string> = {
  streaming: 'Streaming',
  photography: 'Fotografía y Video',
  social_media: 'Redes Sociales',
};

export const DEPARTMENT_ICONS: Record<DepartmentType, string> = {
  streaming: '🎥',
  photography: '📸',
  social_media: '📱',
};

export const DEPARTMENT_COLORS: Record<DepartmentType, string> = {
  streaming: 'streaming',
  photography: 'photography',
  social_media: 'social',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  assigned: 'Asignada',
  accepted: 'Aceptada',
  in_progress: 'En progreso',
  delivered: 'Entregada',
  reviewed: 'Revisada',
  approved: 'Aprobada',
  changes_requested: 'Cambios solicitados',
  rejected: 'Rechazada',
  overdue: 'Atrasada',
};

// XP Level system
export const XP_LEVELS = [
  { level: 1, xp_required: 0, title: 'Novato' },
  { level: 2, xp_required: 100, title: 'Aprendiz' },
  { level: 3, xp_required: 250, title: 'Colaborador' },
  { level: 4, xp_required: 500, title: 'Comprometido' },
  { level: 5, xp_required: 800, title: 'Experto' },
  { level: 6, xp_required: 1200, title: 'Veterano' },
  { level: 7, xp_required: 1700, title: 'Líder' },
  { level: 8, xp_required: 2500, title: 'Maestro' },
  { level: 9, xp_required: 3500, title: 'Leyenda' },
  { level: 10, xp_required: 5000, title: 'Élite' },
];

export function getLevelInfo(xp: number) {
  let currentLevel = XP_LEVELS[0];
  let nextLevel = XP_LEVELS[1];
  
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= XP_LEVELS[i].xp_required) {
      currentLevel = XP_LEVELS[i];
      nextLevel = XP_LEVELS[i + 1] || XP_LEVELS[i];
      break;
    }
  }

  const xpInCurrentLevel = xp - currentLevel.xp_required;
  const xpNeededForNext = nextLevel.xp_required - currentLevel.xp_required;
  const progress = xpNeededForNext > 0 ? (xpInCurrentLevel / xpNeededForNext) * 100 : 100;

  return {
    level: currentLevel.level,
    title: currentLevel.title,
    xp,
    xpInCurrentLevel,
    xpNeededForNext,
    progress: Math.min(progress, 100),
    nextLevelTitle: nextLevel.title,
  };
}
