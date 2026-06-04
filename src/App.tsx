import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { useTheme } from './hooks/useTheme';
import { 
  DEPARTMENT_LABELS, 
  STATUS_LABELS, 
  Task, 
  UserRole, 
  DepartmentType,
  getLevelInfo 
} from './types';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  FolderOpen, 
  MessageSquare, 
  Users, 
  Bell, 
  Sun, 
  Moon, 
  Plus, 
  Award, 
  FileText, 
  Upload, 
  LogOut,
  Send,
  Camera,
  Settings,
  X,
  ChevronRight,
  Search,
  ThumbsUp,
  Download,
  Info,
  CheckCircle2,
  FileImage,
  Menu,
  Play,
  ClipboardList,
  Star,
  Megaphone,
  MessageCircle,
  Video,
  Image as ImageIcon,
  Home,
  MoreHorizontal,
  ChevronLeft,
  Coffee,
  User,
  Shield,
  Palette,
  Globe,
  BellRing,
  HelpCircle,
  Smartphone,
  Zap,
  Lock,
  UserCog,
  Building2,
  ChevronDown,
  Trash2,
  BarChart3,
  Clock,
  MapPin,
  TrendingUp,
  Activity,
  Eye,
  Edit3,
  AlertTriangle,
  Filter,
  Hash,
  Sparkles,
  Target,
  ArrowUpRight,
  CircleDot,
  PieChart,
  CalendarDays,
  CalendarPlus,
  ListChecks,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

// --- OFFICIAL LOGO COMPONENT ---
const ZionLogo: React.FC<{ className?: string; size?: number; showText?: boolean }> = ({ 
  className = '', 
  size = 32,
  showText = true 
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src="/logo.jpg" 
        alt="MMS Multimedia" 
        className="rounded-full object-cover shrink-0" 
        style={{ width: size, height: size }}
      />
      {showText && (
        <div className="flex flex-col text-left">
          <span className="text-sm font-black tracking-wider text-slate-800 dark:text-white leading-none">MMS</span>
          <span className="text-[8px] font-black tracking-[0.15em] text-blue-500 dark:text-blue-400 leading-none mt-0.5">MULTIMEDIA</span>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const { toggleTheme } = useTheme();
  const { 
    currentUser, 
    users, 
    tasks, 
    schedules, 
    announcements, 
    forumTopics, 
    forumPosts, 
    files, 
    notifications, 
    activeDept,
    switchRole,
    switchDepartment,
    addTask,
    acceptTask,
    startTask,
    deliverTask,
    reviewTask,
    addAnnouncement,
    deleteAnnouncement,
    addSchedule,
    deleteSchedule,
    addForumTopic,
    addForumPost,
    uploadFile,
    markNotificationsAsRead,
    joinSchedule,
    leaveSchedule,
    
    isOnboarding,
    loadingAuth,
    signInWithGoogle,
    signOutUser,
    completeOnboarding
  } = useApp();

  // Onboarding local states
  const [onboardRole, setOnboardRole] = useState<'admin' | 'member' | null>(null);
  const [onboardDept, setOnboardDept] = useState<DepartmentType | null>(null);
  
  // Navigation
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'schedule' | 'forum' | 'more'>('dashboard');
  
  // Schedule state
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  
  // Tasks Filtering State
  const [taskFilter, setTaskFilter] = useState<'todos' | 'pendientes' | 'progreso' | 'completadas'>('todos');
  const [taskSearch, setTaskSearch] = useState('');

  // Forum Filtering State
  const [forumFilter, setForumFilter] = useState<'todos' | 'general' | 'avisos'>('todos');

  // Modal & Creation state
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddAnnouncementModal, setShowAddAnnouncementModal] = useState(false);
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Form values
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskAssignedTo, setNewTaskAssignedTo] = useState('user-member-1');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnScope, setNewAnnScope] = useState<'general' | DepartmentType>('general');

  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [forumActiveTopic, setForumActiveTopic] = useState<string | null>(null);
  const [newReplyContent, setNewReplyContent] = useState('');

  // Task upload/delivery state
  const [deliveryFile, setDeliveryFile] = useState('');
  
  // Admin task review state
  const [reviewComment, setReviewComment] = useState('');

  // Admin panel sub-view state
  const [adminSubView, setAdminSubView] = useState<'dashboard' | 'schedules' | 'announcements' | 'members' | 'settings'>('dashboard');

  // Admin schedule creation form
  const [newSchDate, setNewSchDate] = useState('');
  const [newSchTime, setNewSchTime] = useState('');
  const [newSchLocation, setNewSchLocation] = useState('');
  const [newSchDept, setNewSchDept] = useState<DepartmentType>('streaming');
  const [showAddScheduleModal, setShowAddScheduleModal] = useState(false);
  const [schSelectedMembers, setSchSelectedMembers] = useState<string[]>([]);
  const [schMemberRoles, setSchMemberRoles] = useState<Record<string, string>>({});

  // Enhanced Admin Panel states
  const [adminMemberSearch, setAdminMemberSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<{ type: 'schedule' | 'announcement'; id: string } | null>(null);
  const [schMemberSearch, setSchMemberSearch] = useState('');

  // Notification count (unread)
  const unreadNotifCount = notifications.filter(n => !n.read).length;

  // Pending tasks count
  const pendingTasksCount = tasks.filter(t => (t.status === 'assigned' || t.status === 'accepted') && (currentUser.role === 'admin' ? t.department === activeDept : t.assigned_to === currentUser.id)).length;

  // Admin schedule creation handler
  const handleCreateScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchDate || !newSchTime || !newSchLocation) {
      toast.error("Por favor completa todos los campos del cronograma");
      return;
    }
    
    const serviceMembers = users
      .filter(u => schSelectedMembers.includes(u.id))
      .map(u => ({
        id: `sm-${Date.now()}-${u.id}`,
        user_id: u.id,
        full_name: u.full_name,
        avatar_url: u.avatar_url,
        role_in_service: schMemberRoles[u.id] || 'Servidor'
      }));

    addSchedule({
      date: newSchDate,
      time: newSchTime,
      location: newSchLocation,
      department: newSchDept,
      department_name: DEPARTMENT_LABELS[newSchDept],
      members: serviceMembers
    });

    setNewSchDate('');
    setNewSchTime('');
    setNewSchLocation('');
    setSchSelectedMembers([]);
    setSchMemberRoles({});
    setSchMemberSearch('');
    setShowAddScheduleModal(false);
  };

  // Task creation handler
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskDesc || !newTaskDueDate) return;
    
    addTask({
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      assigned_to: newTaskAssignedTo,
      due_date: new Date(newTaskDueDate).toISOString(),
      department: activeDept
    });

    // Reset
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskDueDate('');
    setShowAddTaskModal(false);
  };

  // Announcement creation
  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle || !newAnnContent) return;

    addAnnouncement(
      newAnnTitle,
      newAnnContent,
      newAnnScope,
      newAnnScope === 'general' ? 'general' : newAnnScope
    );

    setNewAnnTitle('');
    setNewAnnContent('');
    setShowAddAnnouncementModal(false);
  };

  // Forum Topic creation
  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle) return;
    addForumTopic(newTopicTitle);
    setNewTopicTitle('');
    setShowAddTopicModal(false);
  };

  // Forum Reply submission
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forumActiveTopic || !newReplyContent) return;
    addForumPost(forumActiveTopic, newReplyContent);
    setNewReplyContent('');
  };

  // Task Deliver Submit
  const handleDeliverTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !deliveryFile) return;
    deliverTask(selectedTask.id, '#', deliveryFile);
    setSelectedTask(null);
    setDeliveryFile('');
  };

  // Task Review Submit
  const handleReviewTask = (approved: boolean) => {
    if (!selectedTask || !reviewComment) return;
    reviewTask(selectedTask.id, approved, reviewComment);
    setSelectedTask(null);
    setReviewComment('');
  };

  // Helper date formatter
  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getDaysLeftText = (dueDateString: string) => {
    const due = new Date(dueDateString);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Atrasada';
    if (diffDays === 0) return 'Vence hoy';
    if (diffDays === 1) return 'Falta 1 día';
    return `Faltan ${diffDays} de plazo`;
  };

  // Filter tasks based on view role, active department and selected tab filter
  const filteredTasks = tasks.filter(t => {
    const belongsToScope = currentUser.role === 'admin' 
      ? t.department === activeDept
      : t.assigned_to === currentUser.id;

    if (!belongsToScope) return false;

    if (taskFilter === 'pendientes' && t.status !== 'assigned' && t.status !== 'accepted') return false;
    if (taskFilter === 'progreso' && t.status !== 'in_progress' && t.status !== 'changes_requested') return false;
    if (taskFilter === 'completadas' && t.status !== 'approved' && t.status !== 'delivered') return false;

    if (taskSearch) {
      return t.title.toLowerCase().includes(taskSearch.toLowerCase()) || 
             t.description.toLowerCase().includes(taskSearch.toLowerCase());
    }

    return true;
  });

  const levelInfo = getLevelInfo(currentUser.xp);

  // Loading Screen
  if (loadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold tracking-wide text-slate-400">Cargando sesión...</p>
      </div>
    );
  }

  // Google Sign In Screen
  if (currentUser.id === 'dummy') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#080d19] overflow-hidden relative">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="w-full max-w-sm card-glass p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/5 space-y-8 flex flex-col items-center relative z-10 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center space-y-3 flex flex-col items-center w-full">
            <div className="p-4 bg-white/5 dark:bg-slate-900/50 rounded-2xl border border-white/10 shadow-inner">
              <ZionLogo size={70} showText={false} />
            </div>
            <div className="space-y-1">
              <h2 className="text-3xl font-black tracking-tight text-white mt-2">MMS Multimedia</h2>
              <p className="text-xs font-bold text-blue-400/90 uppercase tracking-widest">Monte de Sion</p>
            </div>
            <p className="text-sm text-slate-400 pt-2 font-medium">Plataforma de gestión para el equipo de servidores multimedia.</p>
          </div>

          <div className="w-full space-y-4 pt-2">
            <button 
              onClick={signInWithGoogle} 
              className="w-full flex items-center justify-center gap-3 py-3.5 bg-white text-slate-900 hover:bg-slate-50 font-bold rounded-2xl shadow-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-sm leading-none"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.26-.63-.39-1.3-.39-2.08s.13-1.45.39-2.08z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Iniciar sesión con Google
            </button>
          </div>

          <div className="text-[10px] text-slate-500 font-medium text-center pt-4">
            Solo cuentas autorizadas · MMS Multimedia 2026
          </div>
        </div>
      </div>
    );
  }

  // Onboarding Screen (Profile configuration)
  if (isOnboarding) {
    const handleOnboardSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!onboardRole) {
        toast.error("Por favor selecciona un rol");
        return;
      }
      if (onboardRole === 'member' && !onboardDept) {
        toast.error("Por favor selecciona tu área de trabajo");
        return;
      }
      completeOnboarding(onboardRole, onboardRole === 'admin' ? 'streaming' : onboardDept!);
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#080d19] overflow-hidden relative">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-md card-glass p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/5 space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="text-center space-y-2 flex flex-col items-center">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <ZionLogo size={48} showText={false} />
            </div>
            <h2 className="text-2xl font-black text-white mt-2">Completa tu Registro</h2>
            <p className="text-xs text-slate-400 font-medium">Configura tu perfil para empezar a colaborar.</p>
          </div>

          <form onSubmit={handleOnboardSubmit} className="space-y-6">
            {/* STEP 1: SELECT ROLE */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">¿Cuál es tu rol?</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setOnboardRole('admin'); setOnboardDept(null); }}
                  className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-200 text-center ${
                    onboardRole === 'admin'
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10 scale-[1.02]'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Shield size={24} className={onboardRole === 'admin' ? 'text-blue-400' : 'text-slate-500'} />
                  <div className="text-xs font-bold">Administrador</div>
                </button>

                <button
                  type="button"
                  onClick={() => setOnboardRole('member')}
                  className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-200 text-center ${
                    onboardRole === 'member'
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10 scale-[1.02]'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Users size={24} className={onboardRole === 'member' ? 'text-blue-400' : 'text-slate-500'} />
                  <div className="text-xs font-bold">Usuario Común</div>
                </button>
              </div>
            </div>

            {/* STEP 2: SELECT DEPARTMENT (Only if Member is selected) */}
            {onboardRole === 'member' && (
              <div className="space-y-3 onboarding-dept-anim">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Selecciona tu Área de Trabajo</label>
                <div className="space-y-2">
                  {[
                    { key: 'social_media', label: 'Redes Sociales', desc: 'Edición de Reels, miniaturas, flyers y publicaciones.', icon: <Globe size={18} /> },
                    { key: 'photography', label: 'Fotografía y Video', desc: 'Tomas en vivo, edición de video y cobertura de eventos.', icon: <Camera size={18} /> },
                    { key: 'streaming', label: 'Streaming', desc: 'Operación de OBS, cámaras en vivo, consolas y transmisión.', icon: <Play size={18} /> }
                  ].map(dept => {
                    const isSelected = onboardDept === dept.key;
                    return (
                      <button
                        key={dept.key}
                        type="button"
                        onClick={() => setOnboardDept(dept.key as DepartmentType)}
                        className={`flex items-start gap-4 p-4 w-full rounded-2xl border text-left transition-all duration-200 ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 text-white'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-400'}`}>
                          {dept.icon}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{dept.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{dept.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={!onboardRole || (onboardRole === 'member' && !onboardDept)}
                className="w-full py-3.5 bg-gradient-primary disabled:opacity-50 text-white font-bold rounded-2xl shadow-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] text-sm"
              >
                Completar y Entrar
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-0 sm:p-4 md:p-8">
      
      {/* PHONE FRAME CONTAINER FOR DESKTOP VIEWS - PURE NATIVE DEVICE EMULATION */}
      <div className="relative w-full max-w-md bg-slate-50 dark:bg-slate-950 min-h-screen sm:min-h-[850px] sm:max-h-[880px] sm:rounded-[40px] sm:shadow-2xl overflow-hidden border border-border flex flex-col justify-between">
        
        {/* iOS Home Indicator bar at the bottom */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-50 pointer-events-none" />

        {/* Headers are now handled inside each section individually */}

        {/* MAIN SCROLLABLE APP BODY */}
        <main className="flex-grow overflow-y-auto w-full max-w-full overflow-x-hidden bg-[#f4f6fa] dark:bg-[#090d16] pb-24 scrollbar-none">

          {/* ========================================================
              VIEW: DASHBOARD (INICIO)
              ======================================================== */}
          {activeTab === 'dashboard' && (
            <div className="animate-in fade-in duration-300">
              
              {/* ═══════════════════════════════════════════
                  HERO HEADER — Dark gradient with crowd overlay
                  ═══════════════════════════════════════════ */}
              <div className="relative text-white pt-10 pb-20 px-5 overflow-hidden" style={{ background: 'linear-gradient(175deg, #0c2044 0%, #0a1628 50%, #060e1a 100%)' }}>
                {/* Crowd background image */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80')" }} 
                />
                {/* Soft blue/purple glow orbs */}
                <div className="absolute top-0 right-0 w-56 h-56 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-32 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

                {/* ── TOP BAR: Logo + Actions ── */}
                <div className="relative flex justify-between items-center z-10">
                  <div className="flex items-center gap-2.5">
                    <svg width="28" height="28" viewBox="0 0 100 100" fill="none" className="drop-shadow-[0_0_10px_rgba(59,130,246,0.6)] shrink-0">
                      <circle cx="50" cy="50" r="38" stroke="#60a5fa" strokeWidth="5" />
                      <path d="M50 22V78" stroke="#60a5fa" strokeWidth="5" strokeLinecap="round" />
                      <path d="M32 42H68" stroke="#60a5fa" strokeWidth="5" strokeLinecap="round" />
                    </svg>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-black tracking-widest text-white leading-none">ZION</span>
                      <span className="text-[7px] font-bold tracking-[0.2em] text-blue-400 leading-none mt-0.5">MEDIA HUB</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button onClick={toggleTheme} className="text-white/60 hover:text-white transition-colors">
                      <Sun size={16} className="hidden dark:block" />
                      <Moon size={16} className="block dark:hidden" />
                    </button>
                    <div className="relative">
                      <button 
                        onClick={() => { setShowNotificationCenter(!showNotificationCenter); markNotificationsAsRead(); }}
                        className="text-white/60 hover:text-white transition-colors"
                      >
                        <Bell size={17} />
                        {unreadNotifCount > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[7px] font-black text-white shadow-lg border-2 border-[#0c2044]">
                            {unreadNotifCount}
                          </span>
                        )}
                      </button>
                    </div>
                    <div className="relative shrink-0">
                      <img 
                        src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'} 
                        alt={currentUser.full_name} 
                        className="w-9 h-9 rounded-full object-cover border-2 border-white/20 shadow-lg"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0c2044]" />
                    </div>
                  </div>
                </div>

                {/* ── GREETING ── */}
                <div className="relative z-10 text-left mt-8">
                  <h2 className="text-[22px] font-black tracking-tight text-white leading-tight">
                    ¡Hola, {currentUser.full_name.split(' ')[0]}! 👋
                  </h2>
                  <p className="text-[12px] text-blue-300/80 font-semibold mt-1.5">
                    {DEPARTMENT_LABELS[activeDept]}
                  </p>
                </div>
              </div>

              {/* ═══════════════════════════════════════════
                  CONTENT — Overlapping cards on rounded bg
                  ═══════════════════════════════════════════ */}
              <div className="relative -mt-12 z-20">
                <div className="bg-[#f0f3f8] dark:bg-[#0b1120] rounded-t-[32px] pt-6 pb-4 px-4 space-y-5 min-h-[200px]">

                  {/* ─────────────────────────────────────────
                      CARD 1: PRÓXIMO SERVICIO
                      ───────────────────────────────────────── */}
                  {(() => {
                    const deptSchedules = schedules.filter(s => s.department === activeDept);
                    const sch = deptSchedules[0];
                    const dateObj = sch ? new Date(sch.date + 'T00:00:00') : new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
                    const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase().replace('.', '');
                    const dayNum = dateObj.getDate();
                    const monthName = dateObj.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase().replace('.', '');
                    const title = sch ? sch.department_name : 'Cobertura General';
                    const time = sch ? sch.time.split(' - ')[0] : '8:00 AM';
                    const location = sch ? sch.location.split(' - ')[0] : 'Auditorio Principal';

                    return (
                      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 overflow-hidden">
                        {/* Header label */}
                        <div className="px-4 pt-3.5 pb-0">
                          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em]">Próximo servicio</span>
                        </div>

                        {/* Card body */}
                        <div className="flex items-center px-4 py-3 gap-3">
                          
                          {/* Purple Date Pill */}
                          <div className="flex flex-col items-center justify-center w-16 h-20 rounded-xl shrink-0 shadow-sm" style={{ background: 'linear-gradient(180deg, #6c5ce7 0%, #5041d9 100%)' }}>
                            <span className="text-[9px] font-bold text-white/80 tracking-widest uppercase">{dayName}</span>
                            <span className="text-[26px] font-black text-white leading-none my-0.5">{dayNum}</span>
                            <span className="text-[9px] font-bold text-white/90 tracking-widest uppercase">{monthName}</span>
                          </div>

                          {/* Middle Info */}
                          <div className="flex-1 min-w-0 space-y-1">
                            <h4 className="text-[13px] font-extrabold text-slate-800 dark:text-slate-100 leading-tight truncate">{title}</h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{time}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium truncate">{location}</p>
                            <button 
                              onClick={() => setActiveTab('schedule')}
                              className="mt-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              Ver detalles →
                            </button>
                          </div>

                          {/* Camera Image */}
                          <div className="w-24 h-20 shrink-0 flex items-center justify-center">
                            <img 
                              src="https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=200&q=80" 
                              className="w-full h-full object-contain drop-shadow-lg"
                              alt="camera"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}


                  {/* ─────────────────────────────────────────
                      CARD 2: MIS TAREAS
                      ───────────────────────────────────────── */}
                  <div>
                    <div className="flex justify-between items-center mb-2.5 px-0.5">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em]">Mis tareas</span>
                      <button onClick={() => setActiveTab('tasks')} className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline">Ver todas</button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60">
                      {filteredTasks.slice(0, 3).map((task, i) => {
                        const colors = ['#f59e0b', '#6366f1', '#3b82f6'];
                        const isInProg = task.status === 'in_progress' || task.status === 'changes_requested';
                        return (
                          <div 
                            key={task.id}
                            onClick={() => setSelectedTask(task)}
                            className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                            style={{ borderLeft: `4px solid ${colors[i] || '#94a3b8'}` }}
                          >
                            <div className="min-w-0 pr-3 space-y-0.5">
                              <h4 className="text-[12px] font-bold text-slate-800 dark:text-slate-100 truncate leading-snug">{task.title}</h4>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Entrega: {formatDate(task.due_date)}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold ${
                                isInProg 
                                  ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' 
                                  : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                              }`}>
                                {isInProg ? 'En progreso' : 'Pendiente'}
                              </span>
                              <ChevronRight size={14} className="text-slate-300 dark:text-slate-600" />
                            </div>
                          </div>
                        );
                      })}
                      {filteredTasks.length === 0 && (
                        <div className="px-4 py-6 text-center text-[11px] text-slate-400 dark:text-slate-500">No tienes tareas pendientes</div>
                      )}
                    </div>
                  </div>


                  {/* ─────────────────────────────────────────
                      CARD 3: CRONOGRAMA PRÓXIMO (Calendar Row)
                      ───────────────────────────────────────── */}
                  <div>
                    <div className="flex justify-between items-center mb-2.5 px-0.5">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em]">Cronograma próximo</span>
                      <button onClick={() => setActiveTab('schedule')} className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline">Ver calendario</button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 p-4 space-y-4">
                      
                      {/* Horizontal Date Chips */}
                      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                        {(() => {
                          const today = new Date();
                          const nextSunday = new Date(today);
                          nextSunday.setDate(today.getDate() + ((7 - today.getDay()) % 7 || 7));
                          
                          const dates = [0, 1, 2, 3].map(i => {
                            const d = new Date(nextSunday);
                            d.setDate(nextSunday.getDate() + i * 7);
                            return d;
                          });

                          return dates.map((d, i) => {
                            const m = d.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase().replace('.', '');
                            const dn = d.getDate();
                            const dw = d.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase().replace('.', '');
                            const isActive = i === 0;

                            return (
                              <div 
                                key={i}
                                className={`flex flex-col items-center justify-center shrink-0 w-14 h-[70px] rounded-2xl cursor-pointer transition-all duration-200 ${
                                  isActive 
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 scale-[1.02]' 
                                    : 'bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                <span className={`text-[8px] font-bold tracking-wider ${isActive ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>{m}</span>
                                <span className={`text-[18px] font-black leading-none my-0.5 ${isActive ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>{dn}</span>
                                <span className={`text-[8px] font-bold tracking-wider ${isActive ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>{dw}</span>
                              </div>
                            );
                          });
                        })()}
                      </div>

                      {/* Service assignment info */}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        {(() => {
                          const nextUserSchedule = [...schedules]
                            .filter(s => s.members.some(m => m.user_id === currentUser.id))
                            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

                          if (nextUserSchedule) {
                            return (
                              <>
                                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                                  Te toca: {nextUserSchedule.department_name} ({nextUserSchedule.members.find(m => m.user_id === currentUser.id)?.role_in_service || 'Servidor'})
                                </span>
                                <div className="flex items-center">
                                  {nextUserSchedule.members.slice(0, 3).map((m, idx) => (
                                    <img 
                                      key={m.id || idx}
                                      src={m.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'}
                                      className={`w-7 h-7 rounded-full object-cover border-2 border-white dark:border-slate-900 shadow-sm ${idx > 0 ? '-ml-2' : ''}`}
                                      alt={m.full_name}
                                      title={m.full_name}
                                    />
                                  ))}
                                  {nextUserSchedule.members.length > 3 && (
                                    <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[9px] font-black text-slate-500 dark:text-slate-400 -ml-2 shadow-sm">
                                      +{nextUserSchedule.members.length - 3}
                                    </div>
                                  )}
                                </div>
                              </>
                            );
                          }
                          return (
                            <>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sin turnos próximos asignados</span>
                              <div className="text-[9px] font-bold text-slate-400">Libre</div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>


                  {/* ─────────────────────────────────────────
                      CARD 4: AVISOS RECIENTES
                      ───────────────────────────────────────── */}
                  <div>
                    <div className="flex justify-between items-center mb-2.5 px-0.5">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em]">Avisos recientes</span>
                      <button onClick={() => setActiveTab('forum')} className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline">Ver todos</button>
                    </div>

                    {announcements.length > 0 ? (
                      <div 
                        onClick={() => setActiveTab('forum')}
                        className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 p-4 flex items-center gap-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all"
                      >
                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                          <Megaphone size={17} />
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <h4 className="text-[12px] font-bold text-slate-800 dark:text-slate-100 truncate leading-snug">{announcements[0].title}</h4>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5 line-clamp-1">{announcements[0].content}</p>
                        </div>
                        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600 shrink-0" />
                      </div>
                    ) : (
                      <div className="bg-[#f0f3f8] dark:bg-slate-900 rounded-2xl p-6 text-center text-[11px] text-slate-450 dark:text-slate-500 border border-dashed border-slate-300 dark:border-slate-800">
                        No hay avisos recientes
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              VIEW: TASKS LIST
              ======================================================== */}
          {activeTab === 'tasks' && (
            <div className="animate-in fade-in duration-300">
              
              {/* PREMIUM TASKS HEADER */}
              <div className="relative text-white pt-10 pb-6 px-5 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0c1e3a 0%, #1a365d 50%, #1e3a5f 100%)' }}>
                <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative z-10 flex justify-between items-start">
                  <div className="flex items-center gap-2.5">
                    <ZionLogo size={22} showText={false} />
                    <div>
                      <h2 className="text-lg font-black tracking-tight text-white leading-tight">Mis Tareas</h2>
                      <p className="text-[11px] text-blue-300/70 font-semibold mt-0.5">{DEPARTMENT_LABELS[activeDept]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={toggleTheme} className="text-white/50 hover:text-white transition p-1">
                      <Sun size={16} className="hidden dark:block" />
                      <Moon size={16} className="block dark:hidden" />
                    </button>
                    <div className="relative">
                      <button onClick={() => { setShowNotificationCenter(!showNotificationCenter); markNotificationsAsRead(); }} className="text-white/50 hover:text-white transition p-1">
                        <Bell size={16} />
                        {unreadNotifCount > 0 && (
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center text-[7px] font-black text-white border border-[#1a365d]">
                            {unreadNotifCount}
                          </span>
                        )}
                      </button>
                    </div>
                    {currentUser.role === 'admin' && (
                      <button 
                        onClick={() => setShowAddTaskModal(true)}
                        className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 hover:bg-blue-400 transition"
                      >
                        <Plus size={18} />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Stats row */}
                <div className="relative z-10 flex gap-3 mt-5">
                  <div className="flex-1 bg-white/[0.07] rounded-xl px-3.5 py-2.5 border border-white/[0.06]">
                    <span className="text-[9px] text-blue-300/60 font-bold uppercase tracking-wider">Pendientes</span>
                    <p className="text-xl font-black text-white leading-tight mt-0.5">{tasks.filter(t => (t.status === 'assigned' || t.status === 'accepted') && (currentUser.role === 'admin' ? t.department === activeDept : t.assigned_to === currentUser.id)).length}</p>
                  </div>
                  <div className="flex-1 bg-white/[0.07] rounded-xl px-3.5 py-2.5 border border-white/[0.06]">
                    <span className="text-[9px] text-amber-300/60 font-bold uppercase tracking-wider">En Progreso</span>
                    <p className="text-xl font-black text-white leading-tight mt-0.5">{tasks.filter(t => (t.status === 'in_progress' || t.status === 'changes_requested') && (currentUser.role === 'admin' ? t.department === activeDept : t.assigned_to === currentUser.id)).length}</p>
                  </div>
                  <div className="flex-1 bg-white/[0.07] rounded-xl px-3.5 py-2.5 border border-white/[0.06]">
                    <span className="text-[9px] text-emerald-300/60 font-bold uppercase tracking-wider">Aprobadas</span>
                    <p className="text-xl font-black text-white leading-tight mt-0.5">{tasks.filter(t => t.status === 'approved' && (currentUser.role === 'admin' ? t.department === activeDept : t.assigned_to === currentUser.id)).length}</p>
                  </div>
                </div>
              </div>
              
              <div className="px-4.5 pt-5 space-y-5">

              {/* SEARCH BAR */}
              <div className="relative group">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Buscar tareas..." 
                  value={taskSearch}
                  onChange={e => setTaskSearch(e.target.value)}
                  className="w-full text-sm pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
                />
              </div>

              {/* FILTER TABS */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button 
                  onClick={() => setTaskFilter('todos')}
                  className={`px-4 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                    taskFilter === 'todos' 
                      ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900 shadow-md scale-[1.02]' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Todas las tareas
                </button>
                <button 
                  onClick={() => setTaskFilter('pendientes')}
                  className={`px-4 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                    taskFilter === 'pendientes' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 scale-[1.02]' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Pendientes
                </button>
                <button 
                  onClick={() => setTaskFilter('progreso')}
                  className={`px-4 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                    taskFilter === 'progreso' 
                      ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-[1.02]' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  En progreso
                </button>
              </div>

              {/* TASKS LIST */}
              <div className="space-y-3 pb-4">
                {filteredTasks.length > 0 ? filteredTasks.map((task, index) => {
                  const colors = ['#f59e0b', '#6366f1', '#3b82f6', '#ec4899', '#10b981'];
                  const color = colors[index % colors.length];
                  const isInProg = task.status === 'in_progress' || task.status === 'changes_requested';
                  const isApproved = task.status === 'approved';
                  
                  const badgeBg = isInProg ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" : (isApproved ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400" : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400");
                  const badgeText = isInProg ? "En progreso" : (isApproved ? "Aprobada" : "Pendiente");

                  return (
                    <div 
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-slate-800 p-4 cursor-pointer hover:shadow-md transition-all duration-200 flex flex-col gap-3"
                      style={{ borderLeft: `4px solid ${isApproved ? '#10b981' : color}` }}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-1 flex-1">
                          <h4 className="font-extrabold text-[13px] text-slate-800 dark:text-slate-100 leading-tight">{task.title}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{task.description}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold shrink-0 mt-0.5 ${badgeBg}`}>
                          {badgeText}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800/80">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-400" />
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Vence: {formatDate(task.due_date)}
                          </span>
                        </div>
                        <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-md">
                          {getDaysLeftText(task.due_date)}
                        </span>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-10 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 border-dashed">
                    <CheckSquare size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">No se encontraron tareas</p>
                    <p className="text-[11px] text-slate-400 mt-1">Intenta con otros filtros de búsqueda.</p>
                  </div>
                )}
              </div>
              </div>
            </div>
          )}

          {/* ========================================================
              VIEW: SCHEDULE (AGENDA)
              ======================================================== */}
          {activeTab === 'schedule' && (
            <div className="animate-in fade-in duration-300">
              {(() => {
                const monthName = currentCalendarDate.toLocaleDateString('es-ES', { month: 'long' }).toUpperCase();
                const year = currentCalendarDate.getFullYear();
                const deptSchedules = schedules.filter(s => s.department === activeDept);
                const isStreaming = activeDept === 'streaming';
                
                // Colors based on dept
                const themeColorClass = isStreaming ? 'bg-[#0f52ba]' : 'bg-[#eab308]';
                const themeTextClass = isStreaming ? 'text-[#0f52ba]' : 'text-[#eab308]';
                const bgHeaderClass = isStreaming ? 'bg-[#040f26]' : 'bg-[#081224]';

                // Calendar generation
                const firstDay = new Date(year, currentCalendarDate.getMonth(), 1);
                const lastDay = new Date(year, currentCalendarDate.getMonth() + 1, 0);
                const daysInMonth = lastDay.getDate();
                const startingDay = firstDay.getDay() || 7; // 1 (Mon) to 7 (Sun)
                
                const calendarDays = [];
                for (let i = 1; i < startingDay; i++) calendarDays.push(null);
                for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

                const nextMonth = () => setCurrentCalendarDate(new Date(year, currentCalendarDate.getMonth() + 1, 1));
                const prevMonth = () => setCurrentCalendarDate(new Date(year, currentCalendarDate.getMonth() - 1, 1));

                return (
                  <div className="min-h-full pb-10 bg-[#f4f6fa] dark:bg-[#090d16]">
                    
                    {/* CUSTOM HEADER */}
                    <div className="pt-10 pb-6 px-6 text-center space-y-1 relative overflow-hidden bg-white dark:bg-[#090d16] border-b border-slate-100 dark:border-white/5">
                      {/* Ambient light for dark mode header */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-650/5 dark:bg-blue-600/10 rounded-full blur-[60px] pointer-events-none" />
                      
                      <h2 className="text-slate-900 dark:text-white text-2xl font-bold tracking-[0.2em] italic uppercase">Cronograma</h2>
                      <h1 className={`${themeTextClass} text-5xl font-black tracking-tighter leading-[0.9] italic uppercase mt-1 drop-shadow-sm`}>
                        {activeDept === 'streaming' ? 'Streaming' : (activeDept === 'photography' ? 'Fotografía\ny Video' : 'Redes')}
                      </h1>
                      
                      <div className="flex items-center justify-center gap-4 mt-8 relative z-10">
                        <button onClick={prevMonth} className="text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white transition p-2"><ChevronLeft size={20}/></button>
                        <div className="px-6 py-1.5 border-b border-slate-200 dark:border-white/20">
                          <span className="text-slate-800 dark:text-white font-bold tracking-[0.2em] uppercase text-sm">{monthName} {year}</span>
                        </div>
                        <button onClick={nextMonth} className="text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white transition p-2"><ChevronRight size={20}/></button>
                      </div>
                    </div>

                    {/* CALENDAR WIDGET */}
                    <div className="px-4 mb-8 mt-5">
                      <div className="bg-white dark:bg-slate-900/60 rounded-2xl p-4 border border-slate-200/60 dark:border-white/5 shadow-sm dark:shadow-inner">
                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => (
                            <div key={d} className="text-[10px] font-bold text-slate-400 dark:text-white/40">{d}</div>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center">
                          {calendarDays.map((day, idx) => {
                            if (!day) return <div key={idx} className="h-8"></div>;
                            
                            const dateStr = `${year}-${String(currentCalendarDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const hasActivity = deptSchedules.some(s => s.date.startsWith(dateStr));
                            const amIAssigned = deptSchedules.some(s => s.date.startsWith(dateStr) && s.members.some(m => m.user_id === currentUser.id));

                            let dayClass = "h-8 w-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ";
                            
                            if (amIAssigned) {
                              dayClass += `${themeColorClass} text-white shadow-lg shadow-black/10 scale-110`;
                            } else if (hasActivity) {
                              dayClass += "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white font-black";
                            } else {
                              dayClass += "text-slate-400 dark:text-white/30 hover:bg-slate-100 dark:hover:bg-white/5";
                            }

                            return (
                              <div key={idx} className={dayClass}>
                                {day}
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex justify-center gap-4 mt-4 text-[9px] font-bold text-slate-500 dark:text-white/50 uppercase tracking-wider">
                          <div className="flex items-center gap-1.5"><div className={`w-2 h-2 rounded-full ${themeColorClass}`}></div> Tu turno</div>
                          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-white/20"></div> Actividad</div>
                        </div>
                      </div>
                    </div>

                    {/* LIST OF EVENTS */}
                    <div className="px-4 space-y-4">
                      {deptSchedules
                        .filter(s => {
                          const sDate = new Date(s.date + 'T00:00:00');
                          return sDate.getMonth() === currentCalendarDate.getMonth() && sDate.getFullYear() === currentCalendarDate.getFullYear();
                        })
                        .sort((a, b) => a.date.localeCompare(b.date))
                        .map(sch => {
                        const dateObj = new Date(sch.date + 'T00:00:00');
                        const dayNum = String(dateObj.getDate()).padStart(2, '0');
                        const monthStr = dateObj.toLocaleDateString('es-ES', { month: 'long' }).toUpperCase();
                        const hasJoined = sch.members.some(m => m.user_id === currentUser.id);

                        let IconRender = Users;
                        if (sch.department === 'streaming') IconRender = Coffee; // Mate fallback
                        if (sch.department === 'photography') IconRender = Camera;
                        
                        return (
                          <div key={sch.id} className="flex bg-white dark:bg-slate-900 rounded-[14px] shadow-sm border border-slate-100 dark:border-white/5 relative group overflow-hidden">
                            
                            {/* Left Date Column */}
                            <div className={`${themeColorClass} w-[85px] flex flex-col items-center justify-center py-4 text-white shrink-0 relative z-10 rounded-l-[14px]`}>
                              <span className="text-[34px] font-black leading-none">{dayNum}</span>
                              <span className="text-[10px] font-bold tracking-wider mt-1 text-center uppercase">DE {monthStr}</span>
                              
                              {/* The little notch pointing right */}
                              <div className={`absolute -right-1 top-1/2 -translate-y-1/2 w-3 h-3 ${themeColorClass} rotate-45`}></div>
                            </div>
                            
                            {/* Right Content Column */}
                            <div className="flex-1 p-3.5 pl-6 relative bg-white dark:bg-slate-900 flex flex-col justify-center gap-2">
                              
                              <div className="flex items-center gap-4">
                                {/* Icon */}
                                {sch.department === 'streaming' && (
                                  <div className="w-[45px] h-[45px] rounded-full border-[2px] border-slate-900 bg-slate-900 flex items-center justify-center shrink-0">
                                    <IconRender className={themeTextClass} size={22} strokeWidth={2.5} />
                                  </div>
                                )}
                                {sch.department === 'photography' && (
                                  <div className="w-[45px] h-[45px] flex items-center justify-center shrink-0 text-[#eab308]">
                                    <Camera size={36} strokeWidth={1.5} />
                                  </div>
                                )}

                                {/* Title */}
                                <div className="flex-1 pr-2">
                                  <h4 className="font-black text-slate-900 dark:text-white text-[13px] leading-tight uppercase italic text-left">
                                    {sch.location === 'Auditorio Principal' ? (sch.department === 'streaming' ? 'CON MATE Y BIBLIA' : 'COBERTURA GENERAL') : sch.location.toUpperCase()}
                                    <br />
                                    <span className="text-[11px] font-bold text-slate-555 dark:text-slate-400 not-italic">{sch.department_name.toUpperCase()}</span>
                                  </h4>
                                </div>
                              </div>
                                
                              {/* Divider */}
                              <div className="h-px w-full bg-slate-100 dark:bg-slate-800 my-1"></div>
                              
                              {/* Members List */}
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase italic">
                                  <div className={`w-5 h-5 rounded-full ${themeColorClass} flex items-center justify-center text-white shrink-0`}>
                                    <User size={12} strokeWidth={3} />
                                  </div>
                                  <span className="leading-tight text-left">
                                    <span className="font-medium text-slate-400 dark:text-slate-500 mr-1">
                                      {sch.department === 'streaming' ? 'PARTE TÉCNICA:' : ''}
                                    </span> 
                                    {sch.members.map(m => `${m.full_name.split(' ')[0]} (${m.role_in_service || 'Servidor'})`).join(', ') || 'S/ ASIGNAR'}
                                  </span>
                                </div>
                                
                                <button 
                                  onClick={() => {
                                    if (hasJoined) leaveSchedule(sch.id);
                                    else joinSchedule(sch.id);
                                  }}
                                  className={`shrink-0 text-[10px] px-3 py-1.5 rounded-full font-black uppercase tracking-wider transition-all ${
                                    hasJoined 
                                      ? 'bg-slate-100 dark:bg-slate-850 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800' 
                                      : `${themeColorClass} text-white hover:opacity-90`
                                  }`}
                                >
                                  {hasJoined ? 'Salir' : 'Anotarme'}
                                </button>
                              </div>

                            </div>
                          </div>
                        );
                      })}
                      
                      {deptSchedules.filter(s => new Date(s.date + 'T00:00:00').getMonth() === currentCalendarDate.getMonth()).length === 0 && (
                        <div className="text-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
                          <p className="text-slate-400 dark:text-white/40 text-sm font-bold">No hay servicios programados para este mes.</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================
              VIEW: FORUM (FORO) — WhatsApp-style Group Chat
              ======================================================== */}
          {activeTab === 'forum' && (
            <div className="animate-in fade-in duration-300 flex flex-col" style={{ minHeight: 'calc(100vh - 140px)' }}>
              
              {/* ── STATE: TOPIC LIST (WhatsApp chat list) ── */}
              {!forumActiveTopic && (
                <div className="flex flex-col h-full">
                  {/* WhatsApp-style header */}
                  <div className="bg-[#075e54] dark:bg-[#1f2c34] px-4 pt-10 pb-3">
                    <div className="flex justify-between items-center">
                      <h2 className="text-white text-xl font-bold tracking-tight">Foro MMS</h2>
                      <div className="flex items-center gap-4">
                        <button onClick={toggleTheme} className="text-white/70 hover:text-white transition">
                          <Sun size={18} className="hidden dark:block" />
                          <Moon size={18} className="block dark:hidden" />
                        </button>
                        <button 
                          onClick={() => setShowAddTopicModal(true)}
                          className="text-white/70 hover:text-white transition"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                    </div>
                    {/* Search bar */}
                    <div className="mt-3 relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                      <input 
                        type="text" 
                        placeholder="Buscar tema..." 
                        className="w-full bg-[#064e46] dark:bg-[#2a3942] text-white text-[13px] pl-9 pr-4 py-2 rounded-lg placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-white/20"
                      />
                    </div>
                  </div>

                  {/* Chat list */}
                  <div className="flex-1 bg-white dark:bg-[#111b21] divide-y divide-slate-100 dark:divide-slate-800/50">
                    {forumTopics.map(topic => {
                      const topicPosts = forumPosts[topic.id] || [];
                      const lastPost = topicPosts[topicPosts.length - 1];
                      const lastMessage = lastPost ? lastPost.content : 'Toca para unirte a la conversación';
                      const lastAuthor = lastPost ? lastPost.author_name.split(' ')[0] : '';
                      const lastTime = lastPost 
                        ? new Date(lastPost.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
                        : '';
                      const unread = topic.replies_count;

                      return (
                        <div 
                          key={topic.id}
                          onClick={() => setForumActiveTopic(topic.id)}
                          className="flex items-center gap-3.5 px-4 py-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#1a2830] transition-colors active:bg-slate-100 dark:active:bg-[#22333d]"
                        >
                          {/* Group avatar */}
                          <div className="relative shrink-0">
                            <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-br from-[#00a884] to-[#075e54] flex items-center justify-center text-white shadow-md">
                              <MessageCircle size={24} strokeWidth={2} />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline gap-2">
                              <h4 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate leading-tight">{topic.title}</h4>
                              <span className="text-[11px] text-[#00a884] dark:text-[#00a884] font-medium shrink-0">{lastTime}</span>
                            </div>
                            <div className="flex justify-between items-center mt-1 gap-2">
                              <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate leading-snug">
                                {lastAuthor && <span className="font-semibold text-slate-600 dark:text-slate-300">{lastAuthor}: </span>}
                                {lastMessage.length > 55 ? lastMessage.slice(0, 55) + '…' : lastMessage}
                              </p>
                              {unread > 0 && (
                                <span className="shrink-0 w-5 h-5 rounded-full bg-[#25d366] flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                  {unread}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {forumTopics.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-[#00a884]/10 flex items-center justify-center mb-4">
                          <MessageCircle size={28} className="text-[#00a884]" />
                        </div>
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No hay temas aún</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Toca + para crear un nuevo tema de discusión</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── STATE: ACTIVE CHAT (WhatsApp group chat view) ── */}
              {forumActiveTopic && (() => {
                const activeTopic = forumTopics.find(t => t.id === forumActiveTopic);
                const posts = forumPosts[forumActiveTopic] || [];
                const memberCount = new Set(posts.map(p => p.author_id)).size;

                return (
                  <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 140px)' }}>
                    
                    {/* Chat Header (WhatsApp teal) */}
                    <div className="bg-[#075e54] dark:bg-[#1f2c34] px-3 pt-10 pb-3 flex items-center gap-3 shadow-md z-10">
                      <button 
                        onClick={() => setForumActiveTopic(null)} 
                        className="text-white/80 hover:text-white transition p-1 -ml-1"
                      >
                        <ChevronLeft size={22} />
                      </button>
                      
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00a884] to-[#075e54] flex items-center justify-center text-white shadow shrink-0">
                        <MessageCircle size={18} strokeWidth={2.5} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white text-[14px] font-semibold truncate leading-tight">
                          {activeTopic?.title || 'Tema'}
                        </h4>
                        <p className="text-[11px] text-white/60 mt-0.5 truncate">
                          {activeTopic?.department_name} · {memberCount} participante{memberCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>

                    {/* Chat Messages Area */}
                    <div 
                      className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5"
                      style={{
                        backgroundColor: '#efeae2',
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d5cec5' fill-opacity='0.25'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                      }}
                    >
                      {/* System message: topic creation */}
                      <div className="flex justify-center mb-3">
                        <div className="bg-[#d9fdd3]/80 dark:bg-[#1d3a2f] px-4 py-1.5 rounded-lg shadow-sm">
                          <span className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                            {activeTopic?.author_name} creó el grupo "{activeTopic?.title?.slice(0, 30)}…"
                          </span>
                        </div>
                      </div>

                      {posts.map((post, idx) => {
                        const isOwn = post.author_id === currentUser.id;
                        const showAuthor = idx === 0 || posts[idx - 1]?.author_id !== post.author_id;
                        const time = new Date(post.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                        
                        // Generate a consistent color for each author
                        const authorColors = ['#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#00897b', '#e65100', '#2e7d32', '#1565c0'];
                        const colorIdx = post.author_name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % authorColors.length;
                        const authorColor = authorColors[colorIdx];

                        return (
                          <div 
                            key={post.id} 
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'} ${showAuthor ? 'mt-2' : ''}`}
                          >
                            {/* Avatar for other people (only on first in sequence) */}
                            {!isOwn && showAuthor && (
                              <img 
                                src={post.author_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'} 
                                alt={post.author_name}
                                className="w-7 h-7 rounded-full object-cover mr-1.5 mt-1 shrink-0 shadow-sm"
                              />
                            )}
                            {!isOwn && !showAuthor && <div className="w-7 mr-1.5 shrink-0" />}

                            <div 
                              className={`relative max-w-[82%] px-3 py-2 shadow-sm ${
                                isOwn 
                                  ? 'bg-[#d9fdd3] dark:bg-[#005c4b] rounded-2xl rounded-tr-md' 
                                  : 'bg-white dark:bg-[#1f2c34] rounded-2xl rounded-tl-md'
                              }`}
                              style={{ minWidth: '100px' }}
                            >
                              {/* Tail notch */}
                              {showAuthor && (
                                <div 
                                  className={`absolute top-0 w-3 h-3 ${
                                    isOwn 
                                      ? '-right-1.5 bg-[#d9fdd3] dark:bg-[#005c4b]' 
                                      : '-left-1.5 bg-white dark:bg-[#1f2c34]'
                                  }`}
                                  style={{
                                    clipPath: isOwn 
                                      ? 'polygon(0 0, 100% 0, 0 100%)' 
                                      : 'polygon(100% 0, 0 0, 100% 100%)'
                                  }}
                                />
                              )}

                              {/* Author name (only for others, on first message in sequence) */}
                              {!isOwn && showAuthor && (
                                <span 
                                  className="text-[12px] font-bold block mb-0.5 leading-tight" 
                                  style={{ color: authorColor }}
                                >
                                  {post.author_name}
                                </span>
                              )}

                              {/* Message content + time */}
                              <div>
                                <p className={`text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                                  isOwn 
                                    ? 'text-slate-800 dark:text-slate-100' 
                                    : 'text-slate-800 dark:text-slate-200'
                                }`}>
                                  {post.content}
                                </p>
                                <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? 'justify-end' : 'justify-end'}`}>
                                  <span className={`text-[10px] ${
                                    isOwn 
                                      ? 'text-slate-500/70 dark:text-slate-400/60' 
                                      : 'text-slate-400 dark:text-slate-500'
                                  }`}>
                                    {time}
                                  </span>
                                  {isOwn && (
                                    <svg width="16" height="10" viewBox="0 0 16 10" className="text-[#53bdeb] dark:text-[#53bdeb]" fill="currentColor">
                                      <path d="M15.01 1.26L6.68 9.58l-.02-.02-.03.03L1.3 4.26l1.42-1.42 3.92 3.92L13.59.84l1.42 1.42z"/>
                                      <path d="M11.01 1.26L6.68 5.58 5.27 4.17l-1.42 1.42 2.84 2.83 5.75-5.75-1.43-1.41z" opacity=".5"/>
                                    </svg>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {posts.length === 0 && (
                        <div className="flex justify-center mt-6">
                          <div className="bg-[#fcf4cb] dark:bg-[#3b3522] px-5 py-3 rounded-lg shadow-sm max-w-[85%] text-center">
                            <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              🔒 Los mensajes de este grupo están protegidos. Solo los miembros del ministerio pueden participar.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Input Bar (WhatsApp-style) */}
                    <div className="bg-[#f0f0f0] dark:bg-[#1f2c34] px-2.5 py-2 flex items-end gap-2 border-t border-slate-200/50 dark:border-slate-700/30">
                      <form onSubmit={handleSendReply} className="flex items-end gap-2 w-full">
                        <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-3xl px-4 py-2.5 flex items-center shadow-sm">
                          <input 
                            type="text" 
                            placeholder="Mensaje" 
                            value={newReplyContent}
                            onChange={e => setNewReplyContent(e.target.value)}
                            required
                            className="flex-1 bg-transparent text-[14px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                          />
                        </div>
                        <button 
                          type="submit" 
                          className="w-11 h-11 rounded-full bg-[#00a884] hover:bg-[#00957a] text-white flex items-center justify-center shadow-md transition-colors shrink-0"
                        >
                          <Send size={18} className="ml-0.5" />
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })()}

            </div>
          )}

          {/* ========================================================
              VIEW: MORE (CONFIGURACIÓN COMPLETA / PANEL ADMIN)
              ======================================================== */}
          {activeTab === 'more' && (
            currentUser.role === 'admin' ? (
              <div className="animate-in fade-in duration-300">
                {/* ── PREMIUM ADMIN HEADER ── */}
                <div className="relative text-white pt-10 pb-8 px-5 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0c1222 0%, #131c35 40%, #0f1729 70%, #0a0f1d 100%)' }}>
                  {/* Ambient Light Effects */}
                  <div className="absolute top-0 right-0 w-44 h-44 bg-blue-500/15 rounded-full blur-[80px] pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-36 h-36 bg-indigo-500/10 rounded-full blur-[60px] pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
                  
                  {/* Top Bar */}
                  <div className="relative z-10 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                        <Shield size={20} className="text-white" />
                      </div>
                      <div className="text-left">
                        <h2 className="text-[17px] font-black tracking-tight text-white leading-tight">Admin Panel</h2>
                        <p className="text-[10px] text-blue-300/60 font-semibold mt-0.5 flex items-center gap-1">
                          <CircleDot size={8} className="text-emerald-400" />
                          {currentUser.full_name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={toggleTheme} className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all">
                        <Sun size={14} className="hidden dark:block" />
                        <Moon size={14} className="block dark:hidden" />
                      </button>
                      <div className="relative">
                        <button onClick={() => { setShowNotificationCenter(!showNotificationCenter); markNotificationsAsRead(); }} className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all">
                          <Bell size={14} />
                          {unreadNotifCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[8px] font-black text-white border-2 border-[#131c35]">
                              {unreadNotifCount}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Admin Profile Card */}
                  <div className="relative z-10 mt-5 bg-white/[0.04] backdrop-blur-md rounded-2xl border border-white/[0.08] p-4 flex items-center gap-4">
                    <img 
                      src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'} 
                      alt={currentUser.full_name} 
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-white/10 shadow-xl"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/20">
                          Administrador
                        </span>
                      </div>
                      <h3 className="text-[14px] font-black text-white truncate leading-tight">{currentUser.full_name}</h3>
                      <p className="text-[10px] text-slate-400 truncate">{currentUser.email}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[18px] font-black text-white">{users.length}</div>
                      <div className="text-[9px] text-slate-400 font-semibold">Miembros</div>
                    </div>
                  </div>

                  {/* Subview Nav Tabs - Pill Style */}
                  <div className="relative z-10 flex gap-1 mt-5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { key: 'dashboard', label: 'Resumen', icon: <PieChart size={13} /> },
                      { key: 'schedules', label: 'Cronogramas', icon: <CalendarDays size={13} /> },
                      { key: 'announcements', label: 'Avisos', icon: <Megaphone size={13} /> },
                      { key: 'members', label: 'Equipo', icon: <Users size={13} /> },
                      { key: 'settings', label: 'Ajustes', icon: <Settings size={13} /> }
                    ].map(sub => {
                      const isActive = adminSubView === sub.key;
                      return (
                        <button
                          key={sub.key}
                          onClick={() => setAdminSubView(sub.key as any)}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all duration-300 ${
                            isActive
                              ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                              : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200 border border-white/[0.05]'
                          }`}
                        >
                          {sub.icon}
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ── CONTENT AREA ── */}
                <div className="relative z-20">
                  <div className="bg-[#f0f3f8] dark:bg-[#0b1120] rounded-t-[24px] -mt-2 pt-6 pb-8 px-4 space-y-5 min-h-[500px]">
                    
                    {/* ============ DASHBOARD / RESUMEN ============ */}
                    {adminSubView === 'dashboard' && (
                      <div className="space-y-5 animate-in fade-in duration-200">
                        
                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Total Members */}
                          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full -translate-y-4 translate-x-4" />
                            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center mb-2.5">
                              <Users size={18} className="text-blue-500" />
                            </div>
                            <span className="text-[26px] font-black text-slate-800 dark:text-white leading-none block">{users.length}</span>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 block">Miembros Totales</span>
                          </div>

                          {/* Active Tasks */}
                          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full -translate-y-4 translate-x-4" />
                            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center mb-2.5">
                              <ListChecks size={18} className="text-amber-500" />
                            </div>
                            <span className="text-[26px] font-black text-slate-800 dark:text-white leading-none block">
                              {tasks.filter(t => t.status !== 'approved' && t.status !== 'rejected').length}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 block">Tareas Activas</span>
                          </div>

                          {/* Approved Tasks */}
                          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full -translate-y-4 translate-x-4" />
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-2.5">
                              <CheckCircle2 size={18} className="text-emerald-500" />
                            </div>
                            <span className="text-[26px] font-black text-slate-800 dark:text-white leading-none block">
                              {tasks.filter(t => t.status === 'approved').length}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 block">Completadas</span>
                          </div>

                          {/* Schedules */}
                          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full -translate-y-4 translate-x-4" />
                            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-2.5">
                              <CalendarDays size={18} className="text-indigo-500" />
                            </div>
                            <span className="text-[26px] font-black text-slate-800 dark:text-white leading-none block">
                              {schedules.length}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 block">Cronogramas</span>
                          </div>
                        </div>

                        {/* Department Breakdown */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100/80 dark:border-slate-800/60 shadow-sm text-left">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                              <BarChart3 size={14} className="text-indigo-500" />
                            </div>
                            <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Distribución por Área</span>
                          </div>
                          <div className="space-y-3.5">
                            {(['streaming', 'photography', 'social_media'] as DepartmentType[]).map(dept => {
                              const deptUsers = users.filter(u => u.department === dept);
                              const deptTasks = tasks.filter(t => t.department === dept);
                              const completedTasks = deptTasks.filter(t => t.status === 'approved');
                              const percentage = users.length > 0 ? Math.round((deptUsers.length / users.length) * 100) : 0;
                              const deptColors: Record<string, { bg: string; bar: string; text: string; icon: React.ReactNode }> = {
                                streaming: { bg: 'bg-purple-500/10', bar: 'bg-gradient-to-r from-purple-500 to-fuchsia-500', text: 'text-purple-600 dark:text-purple-400', icon: <Play size={14} /> },
                                photography: { bg: 'bg-rose-500/10', bar: 'bg-gradient-to-r from-rose-500 to-orange-500', text: 'text-rose-600 dark:text-rose-400', icon: <Camera size={14} /> },
                                social_media: { bg: 'bg-cyan-500/10', bar: 'bg-gradient-to-r from-cyan-500 to-blue-500', text: 'text-cyan-600 dark:text-cyan-400', icon: <Globe size={14} /> }
                              };
                              const c = deptColors[dept];
                              return (
                                <div key={dept}>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <div className="flex items-center gap-2">
                                      <div className={`w-7 h-7 rounded-lg ${c.bg} flex items-center justify-center ${c.text}`}>
                                        {c.icon}
                                      </div>
                                      <div>
                                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block leading-tight">{DEPARTMENT_LABELS[dept]}</span>
                                        <span className="text-[9px] text-slate-400">{deptUsers.length} miembros · {completedTasks.length}/{deptTasks.length} tareas</span>
                                      </div>
                                    </div>
                                    <span className="text-[11px] font-black text-slate-500 dark:text-slate-400">{percentage}%</span>
                                  </div>
                                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${c.bar} transition-all duration-700`} style={{ width: `${percentage}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100/80 dark:border-slate-800/60 shadow-sm text-left">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                              <Sparkles size={14} className="text-blue-500" />
                            </div>
                            <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Acciones Rápidas</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <button 
                              onClick={() => { setNewSchDept(activeDept); setShowAddScheduleModal(true); }}
                              className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 hover:scale-[1.03] transition-all duration-200"
                            >
                              <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center shadow-md shadow-indigo-500/30">
                                <CalendarPlus size={18} className="text-white" />
                              </div>
                              <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 leading-tight text-center">Nuevo Cronograma</span>
                            </button>
                            <button 
                              onClick={() => { setNewAnnScope('general'); setShowAddAnnouncementModal(true); }}
                              className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 hover:scale-[1.03] transition-all duration-200"
                            >
                              <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shadow-md shadow-amber-500/30">
                                <Megaphone size={18} className="text-white" />
                              </div>
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 leading-tight text-center">Nuevo Aviso</span>
                            </button>
                            <button 
                              onClick={() => setShowAddTaskModal(true)}
                              className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 hover:scale-[1.03] transition-all duration-200"
                            >
                              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/30">
                                <ClipboardList size={18} className="text-white" />
                              </div>
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 leading-tight text-center">Nueva Tarea</span>
                            </button>
                          </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100/80 dark:border-slate-800/60 shadow-sm text-left">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <Activity size={14} className="text-emerald-500" />
                            </div>
                            <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Actividad Reciente</span>
                          </div>
                          <div className="space-y-0">
                            {notifications.slice(0, 5).map((notif, idx) => (
                              <div key={notif.id} className={`flex items-start gap-3 py-2.5 ${idx < 4 ? 'border-b border-slate-50 dark:border-slate-800/50' : ''}`}>
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                  notif.type === 'task' ? 'bg-blue-500/10 text-blue-500' :
                                  notif.type === 'schedule' ? 'bg-indigo-500/10 text-indigo-500' :
                                  notif.type === 'announcement' ? 'bg-amber-500/10 text-amber-500' :
                                  notif.type === 'xp' ? 'bg-emerald-500/10 text-emerald-500' :
                                  'bg-slate-500/10 text-slate-500'
                                }`}>
                                  {notif.type === 'task' ? <ClipboardList size={13} /> :
                                   notif.type === 'schedule' ? <Calendar size={13} /> :
                                   notif.type === 'announcement' ? <Megaphone size={13} /> :
                                   notif.type === 'xp' ? <Zap size={13} /> :
                                   <Bell size={13} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug truncate">{notif.title}</p>
                                  <p className="text-[10px] text-slate-400 truncate">{notif.message}</p>
                                </div>
                                <span className="text-[9px] text-slate-400 font-medium shrink-0 mt-0.5">
                                  {new Date(notif.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                                </span>
                              </div>
                            ))}
                            {notifications.length === 0 && (
                              <div className="text-center py-6">
                                <Activity size={24} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                                <p className="text-[11px] text-slate-400">No hay actividad reciente</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ============ SCHEDULES / CRONOGRAMAS ============ */}
                    {adminSubView === 'schedules' && (
                      <div className="space-y-4 animate-in fade-in duration-200">
                        <div className="flex justify-between items-center px-1">
                          <div className="text-left">
                            <span className="text-[13px] font-black text-slate-800 dark:text-white block leading-tight">Cronogramas</span>
                            <span className="text-[10px] text-slate-400 font-medium">{schedules.length} servicios programados</span>
                          </div>
                          <button 
                            onClick={() => {
                              setNewSchDept(activeDept);
                              setSchSelectedMembers([]);
                              setSchMemberSearch('');
                              setShowAddScheduleModal(true);
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-[11px] font-bold shadow-md shadow-blue-500/25 transition-all hover:scale-[1.03]"
                          >
                            <Plus size={14} />
                            Nuevo Servicio
                          </button>
                        </div>

                        {/* Department Filter Chips */}
                        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                          {(['streaming', 'photography', 'social_media'] as DepartmentType[]).map(dept => {
                            const isActive = activeDept === dept;
                            const count = schedules.filter(s => s.department === dept).length;
                            return (
                              <button
                                key={dept}
                                onClick={() => switchDepartment(dept)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                                  isActive
                                    ? 'bg-blue-500 text-white shadow-sm'
                                    : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-100 dark:border-slate-800 hover:bg-slate-50'
                                }`}
                              >
                                {DEPARTMENT_LABELS[dept]}
                                <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black ${isActive ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>{count}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Schedule Cards */}
                        <div className="space-y-3">
                          {schedules.filter(s => s.department === activeDept).map(sch => {
                            const schedDate = new Date(sch.date + 'T00:00:00');
                            const dayName = schedDate.toLocaleDateString('es-ES', { weekday: 'long' });
                            const dayNum = schedDate.getDate();
                            const monthName = schedDate.toLocaleDateString('es-ES', { month: 'short' });
                            return (
                              <div key={sch.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden text-left">
                                <div className="flex">
                                  {/* Calendar Date Side */}
                                  <div className="w-[72px] shrink-0 bg-gradient-to-b from-blue-500 to-indigo-600 flex flex-col items-center justify-center py-3 px-2">
                                    <span className="text-[9px] font-bold text-blue-200 uppercase">{dayName.slice(0, 3)}</span>
                                    <span className="text-[28px] font-black text-white leading-none mt-0.5">{dayNum}</span>
                                    <span className="text-[10px] font-bold text-blue-200 uppercase mt-0.5">{monthName}</span>
                                  </div>
                                  
                                  {/* Content */}
                                  <div className="flex-1 p-3.5 flex flex-col justify-between min-w-0">
                                    <div>
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[9px] font-black text-blue-500 uppercase tracking-wide">{DEPARTMENT_LABELS[sch.department]}</span>
                                      </div>
                                      <h4 className="text-[13px] font-black text-slate-800 dark:text-white leading-snug flex items-center gap-1.5">
                                        <MapPin size={12} className="text-slate-400 shrink-0" />
                                        <span className="truncate">{sch.location}</span>
                                      </h4>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                                        <Clock size={11} className="text-slate-400 shrink-0" />
                                        {sch.time}
                                      </p>
                                    </div>
                                    
                                    <div className="flex items-center justify-between mt-2.5">
                                      {/* Member Avatars */}
                                      <div className="flex items-center">
                                        <div className="flex -space-x-2">
                                          {sch.members.slice(0, 4).map((m, i) => (
                                            <img 
                                              key={m.id} 
                                              src={m.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.full_name)}&background=3b82f6&color=fff&size=32`}
                                              alt={m.full_name}
                                              className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                                              title={m.full_name}
                                            />
                                          ))}
                                        </div>
                                        {sch.members.length > 4 && (
                                          <span className="text-[9px] font-bold text-slate-400 ml-1.5">+{sch.members.length - 4}</span>
                                        )}
                                        {sch.members.length === 0 && (
                                          <span className="text-[10px] text-slate-400 italic">Sin asignar</span>
                                        )}
                                      </div>
                                      
                                      {/* Delete Button */}
                                      <button
                                        onClick={() => setConfirmDeleteId({ type: 'schedule', id: sch.id })}
                                        className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-950/30 flex items-center justify-center transition-all"
                                        title="Eliminar"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          
                          {schedules.filter(s => s.department === activeDept).length === 0 && (
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 text-center">
                              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
                                <CalendarDays size={24} className="text-slate-300 dark:text-slate-600" />
                              </div>
                              <p className="text-[12px] font-bold text-slate-500 dark:text-slate-400">No hay cronogramas para {DEPARTMENT_LABELS[activeDept]}</p>
                              <p className="text-[10px] text-slate-400 mt-1">Crea uno nuevo con el botón de arriba</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ============ ANNOUNCEMENTS / AVISOS ============ */}
                    {adminSubView === 'announcements' && (
                      <div className="space-y-4 animate-in fade-in duration-200">
                        <div className="flex justify-between items-center px-1">
                          <div className="text-left">
                            <span className="text-[13px] font-black text-slate-800 dark:text-white block leading-tight">Avisos</span>
                            <span className="text-[10px] text-slate-400 font-medium">{announcements.length} publicaciones</span>
                          </div>
                          <button 
                            onClick={() => {
                              setNewAnnScope('general');
                              setShowAddAnnouncementModal(true);
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[11px] font-bold shadow-md shadow-amber-500/25 transition-all hover:scale-[1.03]"
                          >
                            <Plus size={14} />
                            Nuevo Aviso
                          </button>
                        </div>

                        <div className="space-y-3">
                          {announcements.map(ann => {
                            const scopeConfig: Record<string, { color: string; bg: string; border: string }> = {
                              general: { color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-100 dark:border-blue-500/20' },
                              streaming: { color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-100 dark:border-purple-500/20' },
                              photography: { color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/10', border: 'border-rose-100 dark:border-rose-500/20' },
                              social_media: { color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-500/10', border: 'border-cyan-100 dark:border-cyan-500/20' }
                            };
                            const sc = scopeConfig[ann.scope] || scopeConfig.general;
                            return (
                              <div key={ann.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden text-left">
                                {/* Colored top accent */}
                                <div className={`h-1 w-full ${
                                  ann.scope === 'general' ? 'bg-gradient-to-r from-blue-500 to-cyan-400' :
                                  ann.scope === 'streaming' ? 'bg-gradient-to-r from-purple-500 to-fuchsia-400' :
                                  ann.scope === 'photography' ? 'bg-gradient-to-r from-rose-500 to-orange-400' :
                                  'bg-gradient-to-r from-cyan-500 to-blue-400'
                                }`} />
                                <div className="p-4">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0 space-y-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`text-[9px] font-black ${sc.bg} ${sc.color} ${sc.border} border px-2 py-0.5 rounded-full uppercase`}>
                                          {ann.scope === 'general' ? '📢 General' : DEPARTMENT_LABELS[ann.scope as DepartmentType]}
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-semibold flex items-center gap-1">
                                          <Clock size={9} />
                                          {formatDate(ann.created_at)}
                                        </span>
                                      </div>
                                      <h4 className="text-[13px] font-black text-slate-800 dark:text-white leading-snug">{ann.title}</h4>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-pre-line leading-relaxed">{ann.content}</p>
                                      {ann.created_by_name && (
                                        <div className="flex items-center gap-2 pt-1">
                                          <img 
                                            src={ann.created_by_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(ann.created_by_name)}&background=3b82f6&color=fff&size=24`}
                                            alt={ann.created_by_name}
                                            className="w-5 h-5 rounded-full object-cover"
                                          />
                                          <span className="text-[10px] font-semibold text-slate-400">por {ann.created_by_name}</span>
                                        </div>
                                      )}
                                    </div>
                                    <button
                                      onClick={() => setConfirmDeleteId({ type: 'announcement', id: ann.id })}
                                      className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-950/30 flex items-center justify-center transition-all shrink-0"
                                      title="Eliminar"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          {announcements.length === 0 && (
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 text-center">
                              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
                                <Megaphone size={24} className="text-slate-300 dark:text-slate-600" />
                              </div>
                              <p className="text-[12px] font-bold text-slate-500 dark:text-slate-400">No hay avisos publicados</p>
                              <p className="text-[10px] text-slate-400 mt-1">Los avisos mantienen informado al equipo</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ============ MEMBERS / EQUIPO ============ */}
                    {adminSubView === 'members' && (
                      <div className="space-y-4 animate-in fade-in duration-200">
                        <div className="px-1 text-left">
                          <span className="text-[13px] font-black text-slate-800 dark:text-white block leading-tight">Equipo</span>
                          <span className="text-[10px] text-slate-400 font-medium">{users.length} miembros activos</span>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="text"
                            placeholder="Buscar miembros..."
                            value={adminMemberSearch}
                            onChange={e => setAdminMemberSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-[12px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all"
                          />
                        </div>

                        {/* Department Summary Chips */}
                        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                          {(['streaming', 'photography', 'social_media'] as DepartmentType[]).map(dept => {
                            const count = users.filter(u => u.department === dept).length;
                            const chipColors: Record<string, string> = {
                              streaming: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-500/20',
                              photography: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20',
                              social_media: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-100 dark:border-cyan-500/20'
                            };
                            return (
                              <div key={dept} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border ${chipColors[dept]}`}>
                                {DEPARTMENT_LABELS[dept]}
                                <span className="font-black">{count}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Member List */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 overflow-hidden">
                          {users
                            .filter(u => adminMemberSearch ? u.full_name.toLowerCase().includes(adminMemberSearch.toLowerCase()) : true)
                            .map((u, idx, arr) => {
                              const lvl = getLevelInfo(u.xp);
                              const roleColors: Record<string, string> = {
                                admin: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
                                member: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20'
                              };
                              return (
                                <div 
                                  key={u.id} 
                                  className={`flex items-center gap-3.5 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition ${
                                    idx < arr.length - 1 ? 'border-b border-slate-50 dark:border-slate-800/50' : ''
                                  }`}
                                >
                                  <div className="relative">
                                    <img 
                                      src={u.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.full_name)}&background=3b82f6&color=fff&size=40`}
                                      alt={u.full_name} 
                                      className="w-11 h-11 rounded-xl object-cover shadow-sm border border-slate-200 dark:border-slate-800"
                                    />
                                    {u.role === 'admin' && (
                                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 flex items-center justify-center">
                                        <Shield size={8} className="text-white" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0 text-left">
                                    <h4 className="text-[13px] font-black text-slate-800 dark:text-slate-100 truncate leading-snug">{u.full_name}</h4>
                                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase ${roleColors[u.role]}`}>
                                        {u.role === 'admin' ? 'Admin' : DEPARTMENT_LABELS[u.department]}
                                      </span>
                                      <span className="text-[9px] font-medium text-slate-400">
                                        Nv. {lvl.level} · {lvl.title}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                                    <span className="text-[12px] font-black text-amber-500">{u.xp}</span>
                                    <span className="text-[9px] text-slate-400 font-medium">XP</span>
                                  </div>
                                </div>
                              );
                            })}
                          {users.filter(u => adminMemberSearch ? u.full_name.toLowerCase().includes(adminMemberSearch.toLowerCase()) : true).length === 0 && (
                            <div className="text-center py-8">
                              <Search size={24} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                              <p className="text-[11px] text-slate-400">No se encontraron miembros</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ============ SETTINGS / AJUSTES ============ */}
                    {adminSubView === 'settings' && (
                      <div className="space-y-4 animate-in fade-in duration-200 text-left">
                        
                        {/* Department Selector */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100/80 dark:border-slate-800/60 overflow-hidden">
                          <div className="px-4 pt-3.5 pb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <Building2 size={14} className="text-blue-500" />
                              </div>
                              <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Departamento Activo</span>
                            </div>
                          </div>
                          <div className="px-3 pb-3.5 grid grid-cols-3 gap-2">
                            {(['streaming', 'photography', 'social_media'] as DepartmentType[]).map(dept => {
                              const isActive = activeDept === dept;
                              const icons: Record<string, React.ReactNode> = {
                                streaming: <Play size={18} />,
                                photography: <Camera size={18} />,
                                social_media: <Globe size={18} />
                              };
                              const labels: Record<string, string> = {
                                streaming: 'Streaming',
                                photography: 'Foto/Video',
                                social_media: 'Redes'
                              };
                              return (
                                <button
                                  key={dept}
                                  onClick={() => switchDepartment(dept)}
                                  className={`flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl text-center transition-all duration-200 ${
                                    isActive
                                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 scale-[1.03]'
                                      : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  {icons[dept]}
                                  <span className="text-[10px] font-bold leading-tight">{labels[dept]}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Appearance & Settings */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                          <button onClick={toggleTheme} className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                                <Palette size={17} className="text-indigo-500" />
                              </div>
                              <div className="text-left">
                                <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Apariencia</span>
                                <span className="text-[10px] text-slate-400">Cambiar tema claro / oscuro</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Sun size={14} className="hidden dark:block text-amber-400" />
                              <Moon size={14} className="block dark:hidden text-indigo-400" />
                              <ChevronRight size={16} className="text-slate-300" />
                            </div>
                          </button>
                          <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center">
                                <BellRing size={17} className="text-rose-500" />
                              </div>
                              <div className="text-left">
                                <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Notificaciones</span>
                                <span className="text-[10px] text-slate-400">Push, sonidos y recordatorios</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-emerald-500">Activadas</span>
                              <ChevronRight size={16} className="text-slate-300" />
                            </div>
                          </button>
                        </div>

                        {/* About */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                          <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <HelpCircle size={17} className="text-blue-500" />
                              </div>
                              <div className="text-left">
                                <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Centro de Ayuda</span>
                                <span className="text-[10px] text-slate-400">Preguntas frecuentes y soporte</span>
                              </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300" />
                          </button>
                          <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-slate-500/10 flex items-center justify-center">
                                <Info size={17} className="text-slate-500" />
                              </div>
                              <div className="text-left">
                                <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Acerca de Zion Hub</span>
                                <span className="text-[10px] text-slate-400">Versión 1.0.0 · MMS Multimedia</span>
                              </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300" />
                          </button>
                        </div>

                        {/* Sign Out */}
                        <button 
                          onClick={signOutUser}
                          className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-red-100 dark:border-red-900/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition shadow-sm"
                        >
                          <LogOut size={16} />
                          <span className="text-[13px] font-bold">Cerrar Sesión</span>
                        </button>

                        {/* Footer */}
                        <div className="text-center pt-2 pb-4">
                          <ZionLogo size={20} showText={false} className="mx-auto mb-1.5 justify-center" />
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Zion Media Hub · v1.0.0</p>
                          <p className="text-[9px] text-slate-300 dark:text-slate-600 mt-0.5">Para la Gloria de Dios 💙</p>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in duration-300">
                
                {/* ── PROFILE HEADER ── */}
                <div className="relative text-white pt-10 pb-16 px-5 overflow-hidden" style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}>
                  <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="relative z-10 flex justify-between items-start">
                    <div className="flex items-center gap-2.5">
                      <ZionLogo size={22} showText={false} />
                      <span className="text-xs font-black text-white uppercase tracking-widest">Configuración</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={toggleTheme} className="text-white/50 hover:text-white transition p-1">
                        <Sun size={16} className="hidden dark:block" />
                        <Moon size={16} className="block dark:hidden" />
                      </button>
                      <div className="relative">
                        <button onClick={() => { setShowNotificationCenter(!showNotificationCenter); markNotificationsAsRead(); }} className="text-white/50 hover:text-white transition p-1">
                          <Bell size={16} />
                          {unreadNotifCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center text-[7px] font-black text-white border border-[#1e293b]">
                              {unreadNotifCount}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Profile Card */}
                  <div className="relative z-10 flex items-center gap-4 mt-7 text-left">
                    <div className="relative">
                      <img 
                        src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'} 
                        alt={currentUser.full_name} 
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-xl"
                      />
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-[#1e293b] flex items-center justify-center">
                        <CheckCircle2 size={10} className="text-white" />
                      </span>
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-white leading-tight">{currentUser.full_name}</h2>
                      <p className="text-[11px] text-blue-300/70 font-semibold mt-0.5">{currentUser.email}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
                          Miembro
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-white/10 text-white/70 border border-white/5">
                          Nivel {getLevelInfo(currentUser.xp).level} · {getLevelInfo(currentUser.xp).title}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── CONTENT CARDS ── */}
                <div className="relative -mt-8 z-20">
                  <div className="bg-[#f0f3f8] dark:bg-[#0b1120] rounded-t-[28px] pt-6 pb-8 px-4 space-y-4 min-h-[300px]">

                    {/* Department Selector */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 overflow-hidden">
                      <div className="px-4 pt-3.5 pb-2">
                        <div className="flex items-center gap-2">
                          <Building2 size={14} className="text-blue-500" />
                          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em]">Departamento Activo</span>
                        </div>
                      </div>
                      <div className="px-3 pb-3.5 grid grid-cols-3 gap-2">
                        {(['streaming', 'photography', 'social_media'] as DepartmentType[]).map(dept => {
                          const isActive = activeDept === dept;
                          const icons: Record<string, React.ReactNode> = {
                            streaming: <Play size={16} />,
                            photography: <Camera size={16} />,
                            social_media: <Globe size={16} />
                          };
                          const labels: Record<string, string> = {
                            streaming: 'Streaming',
                            photography: 'Foto/Video',
                            social_media: 'Redes'
                          };
                          return (
                            <button
                              key={dept}
                              onClick={() => switchDepartment(dept)}
                              className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl text-center transition-all duration-200 ${
                                isActive
                                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-[1.03]'
                                  : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {icons[dept]}
                              <span className="text-[10px] font-bold leading-tight">{labels[dept]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Settings List */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60">
                      
                      {/* Appearance */}
                      <button onClick={toggleTheme} className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                            <Palette size={16} className="text-indigo-500" />
                          </div>
                          <div className="text-left">
                            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Apariencia</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">Cambiar tema claro / oscuro</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Sun size={14} className="hidden dark:block text-amber-400" />
                          <Moon size={14} className="block dark:hidden text-indigo-400" />
                          <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                        </div>
                      </button>

                      {/* Notifications */}
                      <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                            <BellRing size={16} className="text-rose-500" />
                          </div>
                          <div className="text-left">
                            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Notificaciones</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">Push, sonidos y recordatorios</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-emerald-500">Activadas</span>
                          <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                        </div>
                      </button>

                      {/* Gamification / XP */}
                      <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                            <Zap size={16} className="text-amber-500" />
                          </div>
                          <div className="text-left">
                            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Puntos y Niveles</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">{currentUser.xp} XP totales acumulados</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-amber-500/10 text-amber-500">Nv. {getLevelInfo(currentUser.xp).level}</span>
                          <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                        </div>
                      </button>
                    </div>

                    {/* XP Progress */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-left">
                          <Award size={16} className="text-amber-500" />
                          <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">Progreso a Nivel {getLevelInfo(currentUser.xp).level + 1}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{Math.round(getLevelInfo(currentUser.xp).progress)}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500" 
                          style={{ 
                            width: `${getLevelInfo(currentUser.xp).progress}%`,
                            background: 'linear-gradient(90deg, #f59e0b, #ef4444, #8b5cf6)' 
                          }} 
                        />
                      </div>
                      <div className="flex justify-between mt-2">
                        <span className="text-[10px] text-slate-400 font-medium">{getLevelInfo(currentUser.xp).title}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{getLevelInfo(currentUser.xp).xpInCurrentLevel} / {getLevelInfo(currentUser.xp).xpNeededForNext} XP</span>
                      </div>
                    </div>

                    {/* About & Help */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-slate-100/80 dark:border-slate-800/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60">
                      <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <HelpCircle size={16} className="text-blue-500" />
                          </div>
                          <div className="text-left">
                            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Centro de Ayuda</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">Preguntas frecuentes y soporte</span>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                      </button>
                      <button className="flex items-center justify-between w-full px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-500/10 flex items-center justify-center">
                            <Info size={16} className="text-slate-500" />
                          </div>
                          <div className="text-left">
                            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block leading-tight">Acerca de Zion Hub</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">Versión 1.0.0 · MMS Multimedia</span>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                      </button>
                    </div>

                    {/* Sign Out */}
                    <button 
                      onClick={signOutUser}
                      className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] border border-red-100 dark:border-red-900/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <LogOut size={16} />
                      <span className="text-[13px] font-bold">Cerrar Sesión</span>
                    </button>

                    {/* Footer branding */}
                    <div className="text-center pt-2 pb-4">
                      <ZionLogo size={20} showText={false} className="mx-auto mb-1.5 justify-center" />
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Zion Media Hub · v1.0.0</p>
                      <p className="text-[9px] text-slate-300 dark:text-slate-600 mt-0.5">Para la Gloria de Dios 💙</p>
                    </div>

                  </div>
                </div>
              </div>
            )
          )}

        </main>

        {/* STICKY BOTTOM NAVIGATION BAR */}
        <footer className="sticky bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-100 dark:border-slate-800/80 py-2.5 px-4 flex justify-between items-center safe-bottom w-full shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
          
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`flex flex-col items-center gap-1 shrink-0 ${activeTab === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 transition'}`}
          >
            <Home size={20} className={activeTab === 'dashboard' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
            <span className="text-[9px] font-extrabold mt-0.5">Inicio</span>
          </button>

          <button 
            onClick={() => { setActiveTab('tasks'); setTaskFilter('todos'); }} 
            className={`flex flex-col items-center gap-1 shrink-0 relative ${activeTab === 'tasks' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 transition'}`}
          >
            <ClipboardList size={20} className={activeTab === 'tasks' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
            {pendingTasksCount > 0 && (
              <span className="absolute top-0 right-3.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[8px] font-black text-white shadow-sm border border-white">
                {pendingTasksCount}
              </span>
            )}
            <span className="text-[9px] font-extrabold mt-0.5">Tareas</span>
          </button>

          <button 
            onClick={() => setActiveTab('schedule')} 
            className={`flex flex-col items-center gap-1 shrink-0 ${activeTab === 'schedule' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 transition'}`}
          >
            <Calendar size={20} className={activeTab === 'schedule' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
            <span className="text-[9px] font-extrabold mt-0.5">Cronograma</span>
          </button>

          <button 
            onClick={() => setActiveTab('forum')} 
            className={`flex flex-col items-center gap-1 shrink-0 ${activeTab === 'forum' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 transition'}`}
          >
            <MessageSquare size={20} className={activeTab === 'forum' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
            <span className="text-[9px] font-extrabold mt-0.5">Foro</span>
          </button>

          <button 
            onClick={() => setActiveTab('more')} 
            className={`flex flex-col items-center gap-1 shrink-0 ${activeTab === 'more' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 transition'}`}
          >
            {currentUser.role === 'admin' ? (
              <>
                <Shield size={20} className={activeTab === 'more' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
                <span className="text-[9px] font-extrabold mt-0.5">Admin</span>
              </>
            ) : (
              <>
                <MoreHorizontal size={20} className={activeTab === 'more' ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
                <span className="text-[9px] font-extrabold mt-0.5">Más</span>
              </>
            )}
          </button>
        </footer>

      </div>

      {/* DETAILED TASK DRAWER */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              className="bg-card w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 border overflow-y-auto max-h-[85vh] space-y-4 safe-bottom"
            >
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-[10px] font-black text-primary uppercase tracking-wider">Detalle de tarea</span>
                <button onClick={() => setSelectedTask(null)} className="text-muted-foreground hover:text-foreground">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-md font-black tracking-modern text-foreground">{selectedTask.title}</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border bg-amber-500/10 text-amber-500 border-amber-500/20">
                  {STATUS_LABELS[selectedTask.status]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-muted/40 p-3 rounded-xl border text-[11px]">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-muted-foreground font-semibold uppercase block">Entrega</span>
                  <span className="font-extrabold text-foreground">{formatDate(selectedTask.due_date)}</span>
                </div>
                <div className="space-y-0.5 border-l pl-3">
                  <span className="text-[9px] text-muted-foreground font-semibold uppercase block">Faltan</span>
                  <span className="font-extrabold text-primary">{getDaysLeftText(selectedTask.due_date)}</span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider block">Descripción</span>
                <p className="text-muted-foreground leading-normal bg-muted/15 p-3 rounded-xl border">
                  {selectedTask.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t">
                {currentUser.role === 'member' && currentUser.id === selectedTask.assigned_to && (
                  <div className="space-y-2">
                    {selectedTask.status === 'assigned' && (
                      <button 
                        onClick={() => acceptTask(selectedTask.id)}
                        className="w-full py-2.5 bg-gradient-primary text-white text-xs font-black rounded-xl shadow"
                      >
                        Aceptar Tarea
                      </button>
                    )}
                    {selectedTask.status === 'accepted' && (
                      <button 
                        onClick={() => startTask(selectedTask.id)}
                        className="w-full py-2.5 bg-gradient-primary text-white text-xs font-black rounded-xl shadow"
                      >
                        Iniciar Desarrollo
                      </button>
                    )}
                    {(selectedTask.status === 'in_progress' || selectedTask.status === 'changes_requested') && (
                      <form 
                        onSubmit={handleDeliverTask}
                        className="p-3 bg-muted/30 border rounded-xl space-y-2 text-xs"
                      >
                        <span className="font-extrabold text-primary block text-[10px]">Cargar archivo de entrega</span>
                        <input 
                          type="text" 
                          placeholder="Nombre del archivo (ej. banner_v1.png)" 
                          value={deliveryFile}
                          onChange={e => setDeliveryFile(e.target.value)}
                          required
                          className="w-full px-3 py-2 text-xs border rounded-lg bg-card focus:outline-none"
                        />
                        <button 
                          type="submit"
                          className="w-full py-2.5 bg-gradient-primary text-white text-xs font-black rounded-xl shadow"
                        >
                          Subir entrega
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD TASK MODAL (ADMIN ONLY) --- */}
      <AnimatePresence>
        {showAddTaskModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card w-full max-w-sm rounded-2xl shadow-2xl p-5 border space-y-4 text-xs"
            >
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-xs uppercase text-foreground">Asignar Tarea</span>
                <button onClick={() => setShowAddTaskModal(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Título</label>
                  <input 
                    type="text" 
                    placeholder="ej. Editar Reel de Campamento" 
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border rounded-lg bg-background/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Instrucciones</label>
                  <textarea 
                    placeholder="Instrucciones del trabajo..." 
                    value={newTaskDesc}
                    onChange={e => setNewTaskDesc(e.target.value)}
                    required
                    rows={3}
                    className="w-full text-xs p-2.5 border rounded-lg bg-background/50 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Prioridad</label>
                    <select 
                      value={newTaskPriority}
                      onChange={e => setNewTaskPriority(e.target.value as any)}
                      className="w-full text-xs px-2 py-2 border rounded-lg bg-background/50 focus:outline-none"
                    >
                      <option value="low">Baja (80 XP)</option>
                      <option value="medium">Media (120 XP)</option>
                      <option value="high">Alta (200 XP)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Vencimiento</label>
                    <input 
                      type="date" 
                      value={newTaskDueDate}
                      onChange={e => setNewTaskDueDate(e.target.value)}
                      required
                      className="w-full text-xs px-2 py-2 border rounded-lg bg-background/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase">Asignar a</label>
                  <select 
                    value={newTaskAssignedTo}
                    onChange={e => setNewTaskAssignedTo(e.target.value)}
                    className="w-full text-xs px-3 py-2 border rounded-lg bg-background/50 focus:outline-none"
                  >
                    {users.filter(u => u.role === 'member').map(u => (
                      <option key={u.id} value={u.id}>{u.full_name}</option>
                    ))}
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-gradient-primary text-white font-bold text-xs rounded-xl shadow mt-2"
                >
                  Asignar Tarea
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD ANNOUNCEMENT MODAL (ADMIN ONLY) --- */}
      <AnimatePresence>
        {showAddAnnouncementModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl p-5 border border-slate-800 space-y-4 text-xs text-left text-white"
            >
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <span className="font-bold text-xs uppercase text-white">Crear Nuevo Aviso</span>
                <button onClick={() => setShowAddAnnouncementModal(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateAnnouncement} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Título</label>
                  <input 
                    type="text" 
                    placeholder="ej. Reunión General de Equipo" 
                    value={newAnnTitle}
                    onChange={e => setNewAnnTitle(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Contenido</label>
                  <textarea 
                    placeholder="Escribe el aviso aquí..." 
                    value={newAnnContent}
                    onChange={e => setNewAnnContent(e.target.value)}
                    required
                    rows={4}
                    className="w-full text-xs p-2.5 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Alcance (Visibilidad)</label>
                  <select 
                    value={newAnnScope}
                    onChange={e => setNewAnnScope(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none text-white"
                  >
                    <option value="general">Todo el Ministerio (General)</option>
                    <option value="streaming">Área de Streaming</option>
                    <option value="photography">Área de Fotografía y Video</option>
                    <option value="social_media">Área de Redes Sociales</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-gradient-primary text-white font-bold text-xs rounded-xl shadow mt-2"
                >
                  Publicar Aviso
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD SCHEDULE MODAL (ADMIN ONLY) --- */}
      <AnimatePresence>
        {showAddScheduleModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl p-5 border border-slate-800 space-y-4 text-xs max-h-[90vh] overflow-y-auto text-left text-white"
            >
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <span className="font-bold text-xs uppercase text-white">Programar Servicio</span>
                <button onClick={() => setShowAddScheduleModal(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateScheduleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Fecha</label>
                  <input 
                    type="date" 
                    value={newSchDate}
                    onChange={e => setNewSchDate(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Horario</label>
                  <input 
                    type="text" 
                    placeholder="ej. 19:30 - 21:00" 
                    value={newSchTime}
                    onChange={e => setNewSchTime(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Lugar</label>
                  <input 
                    type="text" 
                    placeholder="ej. Auditorio Principal o Templo" 
                    value={newSchLocation}
                    onChange={e => setNewSchLocation(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Área / Departamento</label>
                  <select 
                    value={newSchDept}
                    onChange={e => setNewSchDept(e.target.value as DepartmentType)}
                    className="w-full text-xs px-3 py-2 border border-slate-800 rounded-lg bg-slate-950 focus:outline-none text-white"
                  >
                    <option value="streaming">Streaming</option>
                    <option value="photography">Fotografía y Video</option>
                    <option value="social_media">Redes Sociales</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Buscar y Asignar Servidores</label>
                  <div className="relative mb-2">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Buscar por nombre o rol..."
                      value={schMemberSearch}
                      onChange={e => setSchMemberSearch(e.target.value)}
                      className="w-full text-[11px] pl-8 pr-3 py-1.5 border border-slate-800 rounded-lg bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    />
                  </div>

                  <div className="flex gap-1.5 mb-2">
                    <button
                      type="button"
                      onClick={() => setSchMemberSearch('')}
                      className="px-2.5 py-1 rounded-lg text-[9px] font-extrabold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                    >
                      Mostrar Todos
                    </button>
                    <button
                      type="button"
                      onClick={() => setSchMemberSearch(DEPARTMENT_LABELS[newSchDept])}
                      className="px-2.5 py-1 rounded-lg text-[9px] font-extrabold bg-blue-900/40 text-blue-300 hover:bg-blue-900/60 border border-blue-500/20 transition-all"
                    >
                      Filtrar por {DEPARTMENT_LABELS[newSchDept]}
                    </button>
                  </div>

                  <div className="max-h-48 overflow-y-auto border border-slate-800 rounded-lg p-2 space-y-2 bg-slate-950">
                    {users
                      .filter(u => u.role === 'member')
                      .filter(u => {
                        const searchLower = schMemberSearch.toLowerCase();
                        if (!searchLower) return true;
                        return u.full_name.toLowerCase().includes(searchLower) || 
                               DEPARTMENT_LABELS[u.department].toLowerCase().includes(searchLower);
                      })
                      .map(u => {
                        const isSelected = schSelectedMembers.includes(u.id);
                        return (
                          <div key={u.id} className="space-y-1.5 p-2 rounded border border-slate-800/40 bg-slate-900/30">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={isSelected}
                                onChange={() => {
                                  if (isSelected) {
                                    setSchSelectedMembers(schSelectedMembers.filter(id => id !== u.id));
                                    const updatedRoles = { ...schMemberRoles };
                                    delete updatedRoles[u.id];
                                    setSchMemberRoles(updatedRoles);
                                  } else {
                                    setSchSelectedMembers([...schSelectedMembers, u.id]);
                                    setSchMemberRoles({
                                      ...schMemberRoles,
                                      [u.id]: u.department === 'streaming' ? 'Operador' : u.department === 'photography' ? 'Cámara' : 'Redes'
                                    });
                                  }
                                }}
                                className="rounded text-blue-600 bg-slate-900 border-slate-850 focus:ring-blue-500"
                              />
                              <span className="text-[11px] font-semibold text-slate-250">
                                {u.full_name} <span className="text-[9px] text-slate-500 font-medium">({DEPARTMENT_LABELS[u.department]})</span>
                              </span>
                            </label>
                            
                            {/* If selected, show role assignment option */}
                            {isSelected && (
                              <div className="pl-6 pr-1 py-1 flex items-center gap-1.5 border-t border-slate-800/40 mt-1.5 pt-1.5">
                                <span className="text-[9px] text-slate-400 font-bold uppercase shrink-0">Rol:</span>
                                <input 
                                  type="text"
                                  placeholder="Ej: Switcher, Cámara 1, Audio..."
                                  value={schMemberRoles[u.id] || ''}
                                  onChange={e => setSchMemberRoles({ ...schMemberRoles, [u.id]: e.target.value })}
                                  className="w-full text-[10px] px-2 py-0.5 border border-slate-800 rounded bg-slate-950 text-white focus:outline-none focus:border-slate-700/50"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    {users.filter(u => u.role === 'member').length === 0 && (
                      <div className="text-center py-4 text-slate-500 italic">No hay miembros disponibles</div>
                    )}
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-gradient-primary text-white font-bold text-xs rounded-xl shadow mt-2 hover:opacity-95 transition-all"
                >
                  Guardar Cronograma
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- CONFIRM DELETE MODAL (ADMIN ONLY) --- */}
      <AnimatePresence>
        {confirmDeleteId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl p-5 border border-slate-800 space-y-4 text-xs text-left text-white"
            >
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle size={20} />
                <span className="font-bold text-xs uppercase">Confirmar Eliminación</span>
              </div>
              
              <p className="text-slate-350 text-[11px] leading-relaxed">
                ¿Estás seguro de que deseas eliminar este {confirmDeleteId.type === 'schedule' ? 'servicio del cronograma' : 'aviso del ministerio'}? Esta acción no se puede deshacer y se borrará permanentemente de la base de datos.
              </p>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (confirmDeleteId.type === 'schedule') {
                        await deleteSchedule(confirmDeleteId.id);
                        toast.success("Servicio eliminado del cronograma");
                      } else {
                        await deleteAnnouncement(confirmDeleteId.id);
                        toast.success("Aviso eliminado");
                      }
                    } catch (err) {
                      toast.error("Error al eliminar");
                    }
                    setConfirmDeleteId(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-650 text-white font-bold hover:bg-red-700 transition shadow-lg shadow-red-600/20"
                >
                  Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default App;
