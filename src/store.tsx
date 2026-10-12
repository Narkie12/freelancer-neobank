import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type Txn, type Vault, setCurrencySymbol } from "./data";
import { type UserProfile, defaultProfile } from "./types/profile";

type NewVault = { name: string; glyph: string; target: number; rate: number };

type Store = {
  profile: UserProfile;
  vaults: Vault[];
  txns: Txn[];
  streak: number;
  baseline: number;
  ritualDone: boolean;
  ritualWeek: number;
  totalSaved: number;
  runwayDays: number;
  updateProfile: (p: Partial<UserProfile>) => void;
  completeOnboarding: (data: {
    name: string;
    currency: string;
    currencyCode: string;
    baseline: number;
    initialVaults?: { name: string; glyph: string; target: number; rate: number }[];
  }) => void;
  resetAllData: () => void;
  allocate: (alloc: { id: string; amount: number; rate: number }[], total: number) => void;
  topUp: (id: string, amount: number) => void;
  addVault: (v: NewVault) => void;
  setRate: (id: string, rate: number) => void;
  setBaseline: (n: number) => void;
  payYourself: () => void;
  addTxn: (t: Omit<Txn, "id">) => void;
};

const STORAGE_KEY = "basin_user_data_v2";

const Ctx = createContext<Store | null>(null);

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.profile?.currency) {
        setCurrencySymbol(parsed.profile.currency);
      }
      return parsed;
    }
  } catch (e) {
    console.error("Failed to load state", e);
  }
  return null;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadInitialState(), []);

  const [profile, setProfile] = useState<UserProfile>(initial?.profile || defaultProfile);
  const [vaults, setVaults] = useState<Vault[]>(initial?.vaults || []);
  const [txns, setTxns] = useState<Txn[]>(initial?.txns || []);
  const [streak, setStreak] = useState<number>(initial?.streak ?? 0);
  const [baseline, setBaselineState] = useState<number>(initial?.baseline ?? 0);
  const [ritualDone, setRitualDone] = useState<boolean>(initial?.ritualDone ?? false);
  const [ritualWeek, setRitualWeek] = useState<number>(initial?.ritualWeek ?? 0);

  // Sync active currency symbol
  useEffect(() => {
    if (profile.currency) {
      setCurrencySymbol(profile.currency);
    }
  }, [profile.currency]);

  // Persist to LocalStorage on state change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          vaults,
          txns,
          streak,
          baseline,
          ritualDone,
          ritualWeek,
        })
      );
    } catch (e) {
      console.error("Failed to persist state", e);
    }
  }, [profile, vaults, txns, streak, baseline, ritualDone, ritualWeek]);

  const totalSaved = useMemo(
    () => vaults.reduce((s, v) => s + v.saved, 0),
    [vaults]
  );

  const runwayDays = useMemo(() => {
    if (baseline <= 0) return 0;
    const daily = baseline / 30.4;
    return Math.round(totalSaved / daily);
  }, [totalSaved, baseline]);

  const updateProfile = useCallback((p: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...p }));
  }, []);

  const completeOnboarding = useCallback(
    ({
      name,
      currency,
      currencyCode,
      baseline: newBaseline,
      initialVaults = [],
    }: {
      name: string;
      currency: string;
      currencyCode: string;
      baseline: number;
      initialVaults?: { name: string; glyph: string; target: number; rate: number }[];
    }) => {
      const initials = name
        .trim()
        .split(" ")
        .map((w) => w[0]?.toUpperCase())
        .filter(Boolean)
        .slice(0, 2)
        .join("") || "ME";

      setProfile({
        name: name.trim(),
        handle: initials,
        currency,
        currencyCode,
        onboarded: true,
      });

      setCurrencySymbol(currency);
      setBaselineState(newBaseline);

      const createdVaults: Vault[] = initialVaults.map((iv, idx) => ({
        id: `v-${Date.now()}-${idx}`,
        name: iv.name,
        glyph: iv.glyph,
        tone: (["orange", "blue", "teal", "purple", "pink", "green"][idx % 6]) as any,
        saved: 0,
        target: iv.target,
        rate: iv.rate,
        cadence: `${iv.rate}% of every invoice`,
        note: `Custom jar for ${iv.name}`,
        history: [0, 0, 0, 0, 0, 0, 0, 0],
      }));

      setVaults(createdVaults);
      setTxns([]);
      setStreak(0);
      setRitualDone(false);
      setRitualWeek(0);
    },
    []
  );

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("basin_user_data_v1");
    setProfile(defaultProfile);
    setVaults([]);
    setTxns([]);
    setStreak(0);
    setBaselineState(0);
    setRitualDone(false);
    setRitualWeek(0);
    setCurrencySymbol("$");
  }, []);

  const allocate = useCallback(
    (alloc: { id: string; amount: number; rate: number }[], total: number) => {
      setVaults((prev) =>
        prev.map((v) => {
          const a = alloc.find((x) => x.id === v.id);
          if (!a) return v;
          return {
            ...v,
            saved: v.saved + a.amount,
            rate: a.rate,
            history: [...v.history.slice(1), v.saved + a.amount],
          };
        })
      );
      setTxns((prev) => [
        {
          id: `sweep-${Date.now()}`,
          label: `Ritual sweep · ${alloc.filter((a) => a.amount > 0).length} jars`,
          sub: "Weekly set-aside",
          glyph: "🫙",
          tone: "indigo",
          amount: -total,
          kind: "sweep",
          day: "Today",
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        },
        ...prev,
      ]);
      setRitualDone(true);
      setRitualWeek((w) => w + 1);
      setStreak((s) => s + 1);
    },
    []
  );

  const topUp = useCallback((id: string, amount: number) => {
    let jarName = "Jar";
    let jarGlyph = "🫙";
    setVaults((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          jarName = v.name;
          jarGlyph = v.glyph;
          return {
            ...v,
            saved: v.saved + amount,
            history: [...v.history.slice(1), v.saved + amount],
          };
        }
        return v;
      })
    );
    setTxns((prev) => [
      {
        id: `top-${Date.now()}`,
        label: `${jarName} top-up`,
        sub: "Manual transfer",
        glyph: jarGlyph,
        tone: "indigo",
        amount: -amount,
        kind: "sweep",
        day: "Today",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      },
      ...prev,
    ]);
  }, []);

  const addVault = useCallback((nv: NewVault) => {
    setVaults((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        name: nv.name,
        glyph: nv.glyph,
        tone: "green",
        saved: 0,
        target: nv.target,
        rate: nv.rate,
        cadence: `${nv.rate}% of every invoice`,
        note: "Custom jar created by you.",
        history: [0, 0, 0, 0, 0, 0, 0, 0],
      },
    ]);
  }, []);

  const setRate = useCallback((id: string, rate: number) => {
    setVaults((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, rate, cadence: `${rate}% of every invoice` } : v
      )
    );
  }, []);

  const setBaseline = useCallback((n: number) => {
    setBaselineState(n);
  }, []);

  const payYourself = useCallback(() => {
    setTxns((prev) => [
      {
        id: `draw-${Date.now()}`,
        label: "Pay yourself",
        sub: "Baseline draw",
        glyph: "🌤",
        tone: "blue",
        amount: baseline,
        kind: "draw",
        day: "Today",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      },
      ...prev,
    ]);
  }, [baseline]);

  const addTxn = useCallback((t: Omit<Txn, "id">) => {
    setTxns((prev) => [{ ...t, id: `txn-${Date.now()}` }, ...prev]);
  }, []);

  const value: Store = {
    profile,
    vaults,
    txns,
    streak,
    baseline,
    ritualDone,
    ritualWeek,
    totalSaved,
    runwayDays,
    updateProfile,
    completeOnboarding,
    resetAllData,
    allocate,
    topUp,
    addVault,
    setRate,
    setBaseline,
    payYourself,
    addTxn,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
