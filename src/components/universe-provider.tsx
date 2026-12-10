import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";
type Reading = Database["public"]["Tables"]["reading_lists"]["Row"];
type Context = {
  language: string;
  theme: string;
  setLanguage: (s: string) => void;
  setTheme: (s: string) => void;
  t: (en: string, fr: string) => string;
  user: User | null;
  ready: boolean;
  requireUser: () => User | null;
  refresh: () => Promise<void>;
  reading: Reading[];
};
const UniverseContext = createContext<Context | null>(null);
export function UniverseProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState("EN");
  const [theme, setAtmosphere] = useState("fantasy");
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const qc = useQueryClient();
  useEffect(() => {
    const l = localStorage.getItem("mythora-language");
    const th = localStorage.getItem("mythora-theme");
    if (l) setLang(l);
    if (th) {
      setAtmosphere(th);
      document.documentElement.dataset["theme"] = th;
    }
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_IN" || event === "USER_UPDATED") void qc.invalidateQueries();
      if (event === "SIGNED_OUT") qc.removeQueries({ queryKey: ["private"] });
    });
    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);
  const setLanguage = (s: string) => {
    setLang(s);
    localStorage.setItem("mythora-language", s);
    document.documentElement.lang = s.toLowerCase();
  };
  const setTheme = (s: string) => {
    setAtmosphere(s);
    localStorage.setItem("mythora-theme", s);
    document.documentElement.dataset["theme"] = s;
  };
  const t = (en: string, fr: string) => (language === "FR" ? fr : en);
  const requireUser = () => {
    if (!user)
      toast.info(
        t("Sign in to take part in the story.", "Connectez-vous pour participer à l’histoire."),
      );
    return user;
  };
  const { data: reading = [] } = useQuery({
    queryKey: ["private", "reading", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const r = await supabase.from("reading_lists").select("*").eq("user_id", user.id).limit(100);
      if (r.error) throw r.error;
      return r.data;
    },
  });
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["universe"] });
    await qc.invalidateQueries({ queryKey: ["private"] });
  };
  return (
    <UniverseContext.Provider
      value={{
        language,
        theme,
        setLanguage,
        setTheme,
        t,
        user,
        ready,
        requireUser,
        refresh,
        reading,
      }}
    >
      {children}
    </UniverseContext.Provider>
  );
}
export function useUniverse() {
  const value = useContext(UniverseContext);
  if (!value) throw new Error("MYTHORA provider missing");
  return value;
}
export async function uploadImage(file: File, userId: string) {
  if (file.size > 5 * 1024 * 1024) throw new Error("Maximum image size: 5 MB");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("JPEG, PNG or WebP required");
  const path = `${userId}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const { error } = await supabase.storage.from("reader-images").upload(path, file);
  if (error) throw error;
  return path;
}
