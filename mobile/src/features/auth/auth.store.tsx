import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  loginApi,
  meApi,
  AuthProfile,
  employeeProjectsApi,
  ProjectSummary,
  registerEmployeeApi,
  resendEmployeeVerificationApi,
  verifyEmployeeEmailApi,
} from './auth.api';
import { clearToken, getToken, setToken } from './token.storage';
import { clearActiveProjectId, getActiveProjectId, setActiveProjectId } from './project.storage';

type AuthCtx = {
  loading: boolean;
  projectLoading: boolean;
  profile: AuthProfile | null;
  projects: ProjectSummary[];
  activeProject: ProjectSummary | null;
  login: (email: string, password: string) => Promise<AuthProfile>;
  registerEmployee: (payload: { fullName: string; email: string; password: string }) => Promise<{ message: string; devVerificationCode?: string }>;
  verifyEmployeeEmail: (payload: { email: string; code: string }) => Promise<string>;
  resendEmployeeVerification: (email: string) => Promise<{ message: string; devVerificationCode?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  refreshProjects: () => Promise<void>;
  selectActiveProject: (projectId: string) => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [projectLoading, setProjectLoading] = useState(false);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectSummary | null>(null);

  const syncActiveProject = async (nextProjects: ProjectSummary[]) => {
    const storedId = await getActiveProjectId();
    if (!storedId) {
      setActiveProject(null);
      return;
    }
    const found = nextProjects.find((p) => p._id === storedId) || null;
    setActiveProject(found);
    if (!found) await clearActiveProjectId();
  };

  const refreshProjects = async () => {
    if (!profile || profile.role !== 'EMPLOYEE') {
      setProjects([]);
      setActiveProject(null);
      return;
    }

    setProjectLoading(true);
    try {
      const next = await employeeProjectsApi();
      setProjects(next);
      await syncActiveProject(next);
    } finally {
      setProjectLoading(false);
    }
  };

  const refresh = async () => {
    try {
      const me = await meApi();
      setProfile(me);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (token) {
        await refresh();
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) {
      refreshProjects();
    }
  }, [loading, profile?.id]);

  const value = useMemo(
    () => ({
      loading,
      projectLoading,
      profile,
      projects,
      activeProject,
      login: async (email: string, password: string) => {
        const data = await loginApi(email, password);
        await setToken(data.token);
        setProfile(data.profile);
        if (data.profile.role === 'EMPLOYEE') {
          const nextProjects = await employeeProjectsApi();
          setProjects(nextProjects);
          await syncActiveProject(nextProjects);
        } else {
          setProjects([]);
          setActiveProject(null);
          await clearActiveProjectId();
        }
        return data.profile;
      },
      registerEmployee: async (payload: { fullName: string; email: string; password: string }) => {
        const result = await registerEmployeeApi(payload);
        return { message: result.message, devVerificationCode: result.devVerificationCode };
      },
      verifyEmployeeEmail: async (payload: { email: string; code: string }) => {
        const result = await verifyEmployeeEmailApi(payload);
        return result.message;
      },
      resendEmployeeVerification: async (email: string) => {
        const result = await resendEmployeeVerificationApi({ email });
        return { message: result.message, devVerificationCode: result.devVerificationCode };
      },
      logout: async () => {
        await clearToken();
        await clearActiveProjectId();
        setProfile(null);
        setProjects([]);
        setActiveProject(null);
      },
      refresh,
      refreshProjects,
      selectActiveProject: async (projectId: string) => {
        await setActiveProjectId(projectId);
        const found = projects.find((p) => p._id === projectId) || null;
        setActiveProject(found);
      },
    }),
    [loading, projectLoading, profile, projects, activeProject]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthStore() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthStore must be used within AuthProvider');
  return ctx;
}
