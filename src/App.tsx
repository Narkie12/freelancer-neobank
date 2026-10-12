import { useEffect, useRef, useState } from "react";
import { HomeIndicator, Icon, StatusBar } from "./components/ui";
import { PhoneFrame, TabBar, type TabKey } from "./components/Shell";
import { StoreProvider, useStore } from "./store";
import Today from "./screens/Today";
import Ritual from "./screens/Ritual";
import Jars from "./screens/Jars";
import Activity from "./screens/Activity";
import Trends from "./screens/Trends";
import Onboarding from "./screens/Onboarding";
import { SettingsSheet } from "./screens/SettingsSheet";
import { MetricSheet, VaultSheet } from "./screens/Sheets";
import { money, type Vault } from "./data";

const headers: Record<TabKey, { title: string; sub: string; icon?: string }> = {
  today: { title: "Today", sub: "Sunday, 8 March", icon: "bell" },
  ritual: { title: "Ritual", sub: "Weekly set-aside · 8:00 pm" },
  jars: { title: "Set Aside", sub: "Your custom jars & sweeps", icon: "plus" },
  activity: { title: "Activity", sub: "Recent transactions", icon: "share" },
  trends: { title: "Trends", sub: "Trailing performance", icon: "gear" },
};

function AppInner() {
  const [tab, setTab] = useState<TabKey>("today");
  const [vaultId, setVaultId] = useState<string | null>(null);
  const [metric, setMetric] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const { vaults, streak, totalSaved, ritualDone, txns, profile } = useStore();

  const vault: Vault | null = vaults.find((v) => v.id === vaultId) ?? null;
  const h = headers[tab];

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [tab]);

  const go = (t: TabKey) => setTab(t);

  if (!profile.onboarded) {
    return (
      <PhoneFrame>
        <Onboarding />
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame>
      <div className="flex h-full flex-col">
        <StatusBar />

        {/* header */}
        <header className="shrink-0 px-4 pb-2.5 pt-1">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[12px] font-semibold tracking-tight text-sub">{h.sub}</p>
              <h1 className="text-[32px] font-bold leading-[1.06] tracking-[-0.04em] text-ink">
                {h.title}
              </h1>
            </div>
            <div className="flex items-center gap-2.5 pb-1.5">
              {tab === "today" && !ritualDone && (
                <button
                  onClick={() => setTab("ritual")}
                  className="press flex items-center gap-1 rounded-full bg-h-orange/12 px-2 py-1 text-[10px] font-bold text-h-orange"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-h-orange breathe" />
                  Sweep due
                </button>
              )}
              {tab === "ritual" && (
                <span className="flex items-center gap-1 rounded-full bg-h-orange/12 px-2 py-1 text-[10.5px] font-bold text-h-orange">
                  <Icon name="flame" className="h-3 w-3" strokeWidth={2.4} />
                  {streak} wk
                </span>
              )}
              {tab === "jars" && (
                <span className="text-[11.5px] font-bold text-sub tnum">{money(totalSaved)}</span>
              )}
              {tab === "activity" && (
                <span className="text-[11.5px] font-bold text-sub tnum">{txns.length} events</span>
              )}
              {h.icon ? (
                <button
                  onClick={() => {
                    if (h.icon === "bell") setTab("ritual");
                    if (h.icon === "gear") setSettingsOpen(true);
                  }}
                  className="press relative grid h-8 w-8 place-items-center rounded-full bg-black/[0.055] text-ink"
                  aria-label={h.icon}
                >
                  <Icon name={h.icon} className="h-4 w-4" strokeWidth={2} />
                  {h.icon === "bell" && !ritualDone && (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-h-red ring-2 ring-white" />
                  )}
                </button>
              ) : null}
              <button
                onClick={() => setSettingsOpen(true)}
                className="press grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-h-teal to-h-blue text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(0,122,255,0.35)]"
                title="Account Settings"
              >
                {profile.handle || "ME"}
              </button>
            </div>
          </div>
        </header>

        {/* body */}
        <div
          key={tab}
          ref={scroller}
          className="no-scrollbar fade flex-1 overflow-y-auto overscroll-contain"
        >
          {tab === "today" && (
            <Today openVault={setVaultId} openDetail={setMetric} go={go} />
          )}
          {tab === "ritual" && <Ritual go={go} />}
          {tab === "jars" && <Jars openVault={setVaultId} />}
          {tab === "activity" && <Activity />}
          {tab === "trends" && <Trends openDetail={setMetric} />}
        </div>

        <TabBar active={tab} onChange={setTab} badge={ritualDone ? 0 : 3} />
        <HomeIndicator />
      </div>

      <VaultSheet vault={vault} onClose={() => setVaultId(null)} />
      <MetricSheet kind={metric} onClose={() => setMetric(null)} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </PhoneFrame>
  );
}


export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
