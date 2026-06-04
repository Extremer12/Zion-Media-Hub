import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  Task, 
  Schedule, 
  Announcement, 
  ForumTopic, 
  ForumPost, 
  FileItem, 
  Notification, 
  UserRole, 
  DepartmentType, 
  TaskStatus,
  getLevelInfo
} from '../types';
import { toast } from 'sonner';
import { db, auth, googleProvider } from '../lib/firebase';
import { 
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  updateDoc, 
  deleteDoc,
  onSnapshot, 
  getDocs,
  writeBatch
} from 'firebase/firestore';

interface AppContextType {
  currentUser: User;
  users: User[];
  tasks: Task[];
  schedules: Schedule[];
  announcements: Announcement[];
  forumTopics: ForumTopic[];
  forumPosts: Record<string, ForumPost[]>;
  files: FileItem[];
  notifications: Notification[];
  activeDept: DepartmentType;
  
  // Auth state
  isOnboarding: boolean;
  loadingAuth: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  completeOnboarding: (role: UserRole, department: DepartmentType) => Promise<void>;

  // Actions
  switchRole: (role: UserRole) => void;
  switchDepartment: (dept: DepartmentType) => void;
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'files_count' | 'comments_count' | 'status' | 'assigned_to_name' | 'assigned_to_avatar' | 'created_by' | 'created_by_name'>) => void;
  acceptTask: (taskId: string) => void;
  startTask: (taskId: string) => void;
  deliverTask: (taskId: string, fileUrl: string, fileName: string) => void;
  reviewTask: (taskId: string, approved: boolean, comment: string) => void;
  addAnnouncement: (title: string, content: string, scope: 'general' | DepartmentType, icon: string) => void;
  deleteAnnouncement: (announcementId: string) => void;
  addSchedule: (schedule: Omit<Schedule, 'id' | 'created_at' | 'created_by'>) => void;
  deleteSchedule: (scheduleId: string) => void;
  addForumTopic: (title: string) => void;
  addForumPost: (topicId: string, content: string) => void;
  uploadFile: (name: string, fileType: string, size: number, folder: string) => void;
  addNotification: (title: string, message: string, type: Notification['type']) => void;
  markNotificationsAsRead: () => void;
  joinSchedule: (scheduleId: string) => void;
  leaveSchedule: (scheduleId: string) => void;
  updateUserXP: (userId: string, xpAmount: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial dummy user for typescript safety when not logged in
const DUMMY_USER: User = {
  id: 'dummy',
  email: '',
  full_name: 'Invitado',
  avatar_url: '',
  role: 'member',
  department: 'streaming',
  xp: 0,
  level: 1,
  created_at: new Date().toISOString()
};



export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(DUMMY_USER);
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [forumTopics, setForumTopics] = useState<ForumTopic[]>([]);
  const [forumPosts, setForumPosts] = useState<Record<string, ForumPost[]>>({});
  const [files, setFiles] = useState<FileItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeDept, setActiveDept] = useState<DepartmentType>('streaming');

  // Firebase Auth states
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [isOnboarding, setIsOnboarding] = useState(false);

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setLoadingAuth(true);
      if (firebaseUser) {
        // Logged in via Google Auth, check Firestore for user profile
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            // Profile exists
            const profile = userDocSnap.data() as User;
            setCurrentUser(profile);
            setActiveDept(profile.department);
            setIsOnboarding(false);
          } else {
            // Profile doesn't exist, user needs to complete onboarding
            const tempProfile: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              full_name: firebaseUser.displayName || 'Miembro',
              avatar_url: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
              role: 'member', // Default, onboarding will change this
              department: 'streaming', // Default, onboarding will change this
              xp: 0,
              level: 1,
              created_at: new Date().toISOString()
            };
            setCurrentUser(tempProfile);
            setActiveDept('streaming');
            setIsOnboarding(true);
          }
        } catch (err) {
          console.error("Error reading user doc:", err);
          toast.error("Error al obtener perfil del servidor.");
        }
      } else {
        // Not logged in
        setCurrentUser(DUMMY_USER);
        setIsOnboarding(false);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, [users]);

  // Google Sign In
  const signInWithGoogle = async () => {
    setLoadingAuth(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Inicio de sesión exitoso");
    } catch (err) {
      console.error("Google Auth Error:", err);
      toast.error("Error de autenticación con Google");
      setLoadingAuth(false);
    }
  };

  // Sign Out
  const signOutUser = async () => {
    try {
      await signOut(auth);
      toast.info("Sesión cerrada");
    } catch (err) {
      console.error("Sign Out Error:", err);
    }
  };

  // Complete Onboarding
  const completeOnboarding = async (role: UserRole, department: DepartmentType) => {
    if (!currentUser || currentUser.id === 'dummy') return;

    try {
      const finalProfile: User = {
        ...currentUser,
        role,
        department,
        created_at: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', currentUser.id), finalProfile);
      setCurrentUser(finalProfile);
      setActiveDept(department);
      setIsOnboarding(false);
      toast.success("¡Registro completado! Bienvenido a MMS Multimedia.");
    } catch (err) {
      console.error("Error completing onboarding:", err);
      toast.error("Ocurrió un error al guardar tu perfil.");
    }
  };



  // Firestore Real-time Subscriptions
  useEffect(() => {
    // 1. Users
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const uList: User[] = [];
      snap.forEach(doc => uList.push(doc.data() as User));
      setUsers(uList);
    });

    // 2. Tasks
    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      const tList: Task[] = [];
      snap.forEach(doc => tList.push(doc.data() as Task));
      tList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setTasks(tList);
    });

    // 3. Schedules
    const unsubSchedules = onSnapshot(collection(db, 'schedules'), (snap) => {
      const sList: Schedule[] = [];
      snap.forEach(doc => sList.push(doc.data() as Schedule));
      setSchedules(sList);
    });

    // 4. Announcements
    const unsubAnnouncements = onSnapshot(collection(db, 'announcements'), (snap) => {
      const aList: Announcement[] = [];
      snap.forEach(doc => aList.push(doc.data() as Announcement));
      aList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setAnnouncements(aList);
    });

    // 5. Forum Topics
    const unsubTopics = onSnapshot(collection(db, 'forum_topics'), (snap) => {
      const ftList: ForumTopic[] = [];
      snap.forEach(doc => ftList.push(doc.data() as ForumTopic));
      ftList.sort((a, b) => new Date(b.last_activity).getTime() - new Date(a.last_activity).getTime());
      setForumTopics(ftList);
    });

    // 6. Forum Posts
    const unsubPosts = onSnapshot(collection(db, 'forum_posts'), (snap) => {
      const postsMap: Record<string, ForumPost[]> = {};
      snap.forEach(doc => {
        const post = doc.data() as ForumPost;
        if (!postsMap[post.topic_id]) {
          postsMap[post.topic_id] = [];
        }
        postsMap[post.topic_id].push(post);
      });
      Object.keys(postsMap).forEach(topicId => {
        postsMap[topicId].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      });
      setForumPosts(postsMap);
    });

    // 7. Files
    const unsubFiles = onSnapshot(collection(db, 'files'), (snap) => {
      const fList: FileItem[] = [];
      snap.forEach(doc => fList.push(doc.data() as FileItem));
      fList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setFiles(fList);
    });

    // 8. Notifications
    const unsubNotifications = onSnapshot(collection(db, 'notifications'), (snap) => {
      const nList: Notification[] = [];
      snap.forEach(doc => nList.push(doc.data() as Notification));
      nList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setNotifications(nList);
    });

    return () => {
      unsubUsers();
      unsubTasks();
      unsubSchedules();
      unsubAnnouncements();
      unsubTopics();
      unsubPosts();
      unsubFiles();
      unsubNotifications();
    };
  }, []);

  const addNotification = async (title: string, message: string, type: Notification['type']) => {
    const id = `notif-${Date.now()}`;
    const newNotif: Notification = {
      id,
      title,
      message,
      type,
      read: false,
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(db, 'notifications', id), newNotif);
  };

  const switchRole = (role: UserRole) => {
    const targetUser = users.find(u => u.role === role && u.department === activeDept) 
      || users.find(u => u.role === role);
    
    if (targetUser) {
      setCurrentUser(targetUser);
      setActiveDept(targetUser.department);
      toast.success(`Rol cambiado a: ${role === 'admin' ? 'Administrador' : 'Miembro'} (${targetUser.full_name})`);
    }
  };

  const switchDepartment = (dept: DepartmentType) => {
    setActiveDept(dept);
    if (currentUser.id !== 'dummy') {
      setCurrentUser(prev => {
        const updated = { ...prev, department: dept };
        updateDoc(doc(db, 'users', prev.id), { department: dept }).catch(console.error);
        return updated;
      });
    }
    toast.info(`Departamento cambiado a: ${dept.toUpperCase()}`);
  };

  const updateUserXP = async (userId: string, xpAmount: number) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (!userToUpdate) return;

    const newXp = Math.max(0, userToUpdate.xp + xpAmount);
    const levelInfo = getLevelInfo(newXp);
    
    if (levelInfo.level > userToUpdate.level) {
      addNotification("¡Subida de Nivel!", `¡Felicitaciones! Has alcanzado el Nivel ${levelInfo.level}: ${levelInfo.title}! ✨`, "xp");
      toast.success(`✨ ¡Subida de Nivel! Mateo ha alcanzado el Nivel ${levelInfo.level}! ✨`, {
        duration: 5000
      });
    } else if (xpAmount > 0) {
      addNotification("XP Recibidos", `Has obtenido +${xpAmount} XP por completar tus tareas.`, "xp");
      toast.success(`+${xpAmount} XP Obtenidos`);
    }

    const updatedData = { xp: newXp, level: levelInfo.level };
    await updateDoc(doc(db, 'users', userId), updatedData);
    
    if (userId === currentUser.id) {
      setCurrentUser(prev => ({ ...prev, ...updatedData }));
    }
  };

  const addTask = async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'files_count' | 'comments_count' | 'status' | 'assigned_to_name' | 'assigned_to_avatar' | 'created_by' | 'created_by_name'>) => {
    const assignedUser = users.find(u => u.id === taskData.assigned_to);
    const id = `task-${Date.now()}`;

    const newTask: Task = {
      ...taskData,
      id,
      status: 'assigned',
      assigned_to_name: assignedUser?.full_name || 'Desconocido',
      assigned_to_avatar: assignedUser?.avatar_url || null,
      created_by: currentUser.id,
      created_by_name: currentUser.full_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      files_count: 0,
      comments_count: 0
    };

    await setDoc(doc(db, 'tasks', id), newTask);
    addNotification("Nueva Tarea Asignada", `Se ha creado una nueva tarea: "${newTask.title}" en tu departamento.`, "task");
    toast.success("Tarea creada y asignada con éxito");
  };

  const acceptTask = async (taskId: string) => {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: 'accepted',
      updated_at: new Date().toISOString()
    });
    toast.info("Tarea Aceptada");
  };

  const startTask = async (taskId: string) => {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: 'in_progress',
      updated_at: new Date().toISOString()
    });
    toast.info("Tarea en Progreso");
  };

  const deliverTask = async (taskId: string, fileUrl: string, fileName: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newFileId = `f-del-${Date.now()}`;
    const newFile: FileItem = {
      id: newFileId,
      name: fileName,
      type: 'file',
      file_type: fileName.split('.').pop() || 'zip',
      size: 15400000,
      department: task.department,
      folder: 'root',
      url: fileUrl,
      uploaded_by: currentUser.id,
      uploaded_by_name: currentUser.full_name,
      tags: ['entrega', task.title.toLowerCase().replace(/\s+/g, '-')],
      created_at: new Date().toISOString(),
    };
    
    await setDoc(doc(db, 'files', newFileId), newFile);
    
    const commentId = `cmt-${Date.now()}`;
    const newComment: ForumPost = {
      id: commentId,
      topic_id: taskId,
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      content: `Entregado el archivo: ${fileName}. Listo para revisión.`,
      created_at: new Date().toISOString()
    };
    
    await setDoc(doc(db, 'forum_posts', commentId), newComment);

    await updateDoc(doc(db, 'tasks', taskId), {
      status: 'delivered',
      files_count: task.files_count + 1,
      comments_count: task.comments_count + 1,
      updated_at: new Date().toISOString()
    });

    toast.success("Entrega realizada con éxito. Esperando aprobación.");
  };

  const reviewTask = async (taskId: string, approved: boolean, comment: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const nextStatus: TaskStatus = approved ? 'approved' : 'changes_requested';
    
    const commentId = `cmt-${Date.now()}`;
    const newComment: ForumPost = {
      id: commentId,
      topic_id: taskId,
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      content: `[REVISIÓN - ${approved ? 'APROBADA' : 'CAMBIOS SOLICITADOS'}]: ${comment}`,
      created_at: new Date().toISOString()
    };

    await setDoc(doc(db, 'forum_posts', commentId), newComment);

    if (approved) {
      const rewardAmount = task.priority === 'high' ? 200 : task.priority === 'medium' ? 120 : 80;
      updateUserXP(task.assigned_to, rewardAmount);
    }

    await updateDoc(doc(db, 'tasks', taskId), {
      status: nextStatus,
      comments_count: task.comments_count + 1,
      updated_at: new Date().toISOString()
    });

    toast.success(approved ? "Tarea Aprobada con éxito" : "Correcciones enviadas al miembro");
  };

  const addAnnouncement = async (title: string, content: string, scope: 'general' | DepartmentType, icon: string) => {
    const id = `ann-${Date.now()}`;
    const newAnn: Announcement = {
      id,
      title,
      content,
      scope,
      created_by: currentUser.id,
      created_by_name: currentUser.full_name,
      created_by_avatar: currentUser.avatar_url,
      created_at: new Date().toISOString(),
      icon
    };

    await setDoc(doc(db, 'announcements', id), newAnn);
    addNotification("Nuevo Anuncio", title, "announcement");
    toast.success("Anuncio publicado con éxito");
  };

  const deleteAnnouncement = async (announcementId: string) => {
    try {
      await deleteDoc(doc(db, 'announcements', announcementId));
      toast.success("Anuncio eliminado");
    } catch (err) {
      console.error("Error deleting announcement:", err);
      toast.error("Error al eliminar el anuncio");
    }
  };

  const addSchedule = async (scheduleData: Omit<Schedule, 'id' | 'created_at' | 'created_by'>) => {
    const id = `sch-${Date.now()}`;
    const newSchedule: Schedule = {
      ...scheduleData,
      id,
      created_by: currentUser.id,
      created_at: new Date().toISOString()
    };

    await setDoc(doc(db, 'schedules', id), newSchedule);
    addNotification("Nuevo Cronograma", `Se ha programado un servicio de ${scheduleData.department_name} para el ${scheduleData.date}`, "schedule");
    toast.success("Cronograma creado con éxito");
  };

  const deleteSchedule = async (scheduleId: string) => {
    try {
      await deleteDoc(doc(db, 'schedules', scheduleId));
      toast.success("Cronograma eliminado");
    } catch (err) {
      console.error("Error deleting schedule:", err);
      toast.error("Error al eliminar el cronograma");
    }
  };

  const addForumTopic = async (title: string) => {
    const topicId = `top-${Date.now()}`;
    const newTopic: ForumTopic = {
      id: topicId,
      title,
      department: activeDept,
      department_name: activeDept === 'streaming' ? 'Streaming' : activeDept === 'photography' ? 'Fotografía y Video' : 'Redes Sociales',
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      replies_count: 0,
      last_activity: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    const firstPost: ForumPost = {
      id: `pst-init-${Date.now()}`,
      topic_id: topicId,
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      content: `Tema iniciado por ${currentUser.full_name}. ¡Hablemos al respecto!`,
      created_at: new Date().toISOString()
    };

    await setDoc(doc(db, 'forum_topics', topicId), newTopic);
    await setDoc(doc(db, 'forum_posts', firstPost.id), firstPost);

    toast.success("Nuevo tema creado en el foro");
  };

  const addForumPost = async (topicId: string, content: string) => {
    const postId = `pst-${Date.now()}`;
    const newPost: ForumPost = {
      id: postId,
      topic_id: topicId,
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      content,
      created_at: new Date().toISOString()
    };

    await setDoc(doc(db, 'forum_posts', postId), newPost);

    const topic = forumTopics.find(t => t.id === topicId);
    if (topic) {
      await updateDoc(doc(db, 'forum_topics', topicId), {
        replies_count: topic.replies_count + 1,
        last_activity: new Date().toISOString()
      });
    }

    toast.success("Respuesta enviada");
  };

  const uploadFile = async (name: string, fileType: string, size: number, folder: string) => {
    const id = `f-up-${Date.now()}`;
    const newFile: FileItem = {
      id,
      name,
      type: 'file',
      file_type: fileType,
      size,
      department: activeDept,
      folder,
      url: '#',
      uploaded_by: currentUser.id,
      uploaded_by_name: currentUser.full_name,
      tags: ['subida-directa'],
      created_at: new Date().toISOString()
    };

    await setDoc(doc(db, 'files', id), newFile);
    toast.success("Archivo subido correctamente");
  };

  const markNotificationsAsRead = async () => {
    const batch = writeBatch(db);
    notifications.forEach(n => {
      if (!n.read) {
        batch.update(doc(db, 'notifications', n.id), { read: true });
      }
    });
    await batch.commit();
  };

  const joinSchedule = async (scheduleId: string) => {
    const schedule = schedules.find(s => s.id === scheduleId);
    if (!schedule) return;

    if (schedule.members.some(m => m.user_id === currentUser.id)) return;
    
    const newMember = {
      id: `sm-${Date.now()}`,
      user_id: currentUser.id,
      full_name: currentUser.full_name,
      avatar_url: currentUser.avatar_url,
      role_in_service: currentUser.department === 'streaming' ? 'Operador' : currentUser.department === 'photography' ? 'Cámara' : 'Redes'
    };

    await updateDoc(doc(db, 'schedules', scheduleId), {
      members: [...schedule.members, newMember]
    });
    toast.success("Te has anotado en el servicio");
  };

  const leaveSchedule = async (scheduleId: string) => {
    const schedule = schedules.find(s => s.id === scheduleId);
    if (!schedule) return;

    await updateDoc(doc(db, 'schedules', scheduleId), {
      members: schedule.members.filter(m => m.user_id !== currentUser.id)
    });
    toast.info("Te has desanotado del servicio");
  };

  return (
    <AppContext.Provider value={{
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
      isOnboarding,
      loadingAuth,
      signInWithGoogle,
      signOutUser,
      completeOnboarding,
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
      addNotification,
      markNotificationsAsRead,
      joinSchedule,
      leaveSchedule,
      updateUserXP
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
