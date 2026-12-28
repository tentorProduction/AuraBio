"use client";

import { createContext, useContext, useState, ReactNode, useRef, useEffect, useMemo, useCallback } from "react";
import { type FullUser } from "@/lib/features/users/db";

type CustomizeProfileContextType = {
  initialUser: FullUser | null;
  overrides: Partial<FullUser>;
  updateOverrides: (newOverrides: Partial<FullUser>) => void;
  clearOverrides: () => void;
  /** Runs a save, then drops the unsaved values as soon as the saved ones are on the page. */
  saveThenClear: (save: () => Promise<unknown>) => Promise<void>;
  pendingFiles: { avatar?: File; background?: File; banner?: File };
  setPendingFile: (type: "avatar" | "background" | "banner", file?: File) => void;
  clearPendingFiles: () => void;
};

const CustomizeProfileContext = createContext<CustomizeProfileContextType | undefined>(undefined);

export function CustomizeProfileProvider({
  initialUser,
  children,
}: {
  initialUser: FullUser | null;
  children: ReactNode;
}) {
  const [overrides, setOverrides] = useState<Partial<FullUser>>({});
  const [pendingFiles, setPendingFiles] = useState<{ avatar?: File; background?: File; banner?: File }>({});
  const pendingClearRef = useRef(false);
  const hasMounted = useRef(false);

  const shownUser = useRef(initialUser);

  useEffect(() => {
    shownUser.current = initialUser;
    if (hasMounted.current) {
      if (pendingClearRef.current) {
        pendingClearRef.current = false;
        requestAnimationFrame(() => setOverrides({}));
      }
    } else {
      hasMounted.current = true;
    }
  }, [initialUser]);

  const updateOverrides = useCallback((newOverrides: Partial<FullUser>) => {
    setOverrides((prev) => {
      const next = { ...prev, ...newOverrides };
      (Object.keys(next) as Array<keyof Partial<FullUser>>).forEach((key) => {
        if (next[key] === undefined) {
          delete next[key];
        }
      });
      return next;
    });
  }, []);

  const clearOverrides = useCallback(() => {
    setOverrides({});
  }, []);

  // The answer to a save brings the new page with it, sometimes before the save itself reports back.
  const saveThenClear = useCallback(async (save: () => Promise<unknown>) => {
    const before = shownUser.current;
    await save();
    if (shownUser.current !== before) setOverrides({});
    else pendingClearRef.current = true;
  }, []);

  const setPendingFile = useCallback((type: "avatar" | "background" | "banner", file?: File) => {
    setPendingFiles((prev) => ({ ...prev, [type]: file }));
  }, []);

  const clearPendingFiles = useCallback(() => {
    setPendingFiles({});
  }, []);

  const value = useMemo(
    () => ({
      initialUser,
      overrides,
      updateOverrides,
      clearOverrides,
      saveThenClear,
      pendingFiles,
      setPendingFile,
      clearPendingFiles,
    }),
    [
      initialUser,
      overrides,
      updateOverrides,
      clearOverrides,
      saveThenClear,
      pendingFiles,
      setPendingFile,
      clearPendingFiles,
    ]
  );

  return (
    <CustomizeProfileContext.Provider value={value}>
      {children}
    </CustomizeProfileContext.Provider>
  );
}

export function useCustomizeProfile() {
  const context = useContext(CustomizeProfileContext);
  if (!context) {
    throw new Error("useCustomizeProfile must be used within a CustomizeProfileProvider");
  }
  return context;
}
