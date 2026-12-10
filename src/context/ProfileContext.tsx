import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { SiteProfile } from "../types";

interface ProfileContextValue {
  profile: SiteProfile | null;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
  setProfile: React.Dispatch<React.SetStateAction<SiteProfile | null>>;
}

const DEFAULT_PROFILE: SiteProfile = {
  id: 1,
  owner_name: "Harib de Jesús Nangüelú Gómez",
  site_title: "Harib de Jesús Nangüelú Gómez | Software Developer & Tech Blog",
  role_title: "Software Developer & Backend Architect",
  availability_badge: "Disponible para proyectos",
  bio: "Desarrollador de software enfocado en crear soluciones eficientes, arquitectura backend y aplicaciones web modernas.",
  avatar_url: "/uploads/harib-profile.jpg",
  skills: ["Python", "JavaScript", "TypeScript", "SQL", "React", "FastAPI", "PostgreSQL", "Docker"],
  location: "Chiapas, México · Remoto",
  github_url: "https://github.com",
  linkedin_url: "https://linkedin.com",
  contact_email: "admin123@gmail.com",
  static_sync_status: "pending",
  updated_at: new Date().toISOString(),
};

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const data = await api.getProfile();
      setProfile(data);
      if (data.site_title) {
        document.title = data.site_title;
      }
    } catch {
      setProfile((prev) => prev || DEFAULT_PROFILE);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <ProfileContext.Provider value={{ profile, isLoading, refreshProfile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile debe usarse dentro de ProfileProvider");
  return ctx;
}
