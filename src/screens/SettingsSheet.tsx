import { useState } from "react";
import { Sheet } from "../components/ui";
import { useStore } from "../store";
import { currencies } from "../types/profile";

export function SettingsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { profile, baseline, setBaseline, updateProfile, resetAllData } = useStore();
  const [name, setName] = useState(profile.name);
  const [currCode, setCurrCode] = useState(profile.currencyCode);
  const [base, setBase] = useState(baseline);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleSave = () => {
    const cur = currencies.find((c) => c.code === currCode);
    updateProfile({
      name: name.trim() || profile.name,
      currency: cur?.symbol ?? profile.currency,
      currencyCode: cur?.code ?? profile.currencyCode,
      handle: (name.trim() || profile.name)
        .split(" ")
        .map((w) => w[0]?.toUpperCase())
        .filter(Boolean)
        .slice(0, 2)
        .join("") || "ME",
    });
    setBaseline(Number(base) || 3000);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Account & Preferences">
      <div className="space-y-4">
        {/* User profile section */}
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-black/5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-sub">Your Details</p>
          <div>
            <label className="block text-[11px] font-semibold text-sub2 mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-black/[0.04] px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-h-teal/40"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-sub2 mb-1">Currency</label>
            <select
              value={currCode}
              onChange={(e) => setCurrCode(e.target.value)}
              className="w-full rounded-xl bg-black/[0.04] px-3.5 py-2.5 text-sm font-semibold text-ink outline-none"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-sub2 mb-1">
              Monthly Baseline Wage
            </label>
            <input
              type="number"
              value={base}
              onChange={(e) => setBase(Number(e.target.value))}
              className="w-full rounded-xl bg-black/[0.04] px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-h-teal/40"
            />
          </div>

          <button
            onClick={handleSave}
            className="press w-full rounded-xl bg-h-blue py-2.5 text-sm font-bold text-white shadow-sm mt-1"
          >
            Save Changes
          </button>
        </div>

        {/* Clean Slate / Reset section */}
        <div className="rounded-2xl bg-h-red/[0.06] border border-h-red/20 p-4 space-y-2">
          <p className="text-xs font-bold text-h-red uppercase tracking-wider">Clean Slate</p>
          <p className="text-xs text-sub leading-relaxed">
            Wipe all stored jars, saved balances, and transactions to start over with a fresh slate.
          </p>

          {showConfirmReset ? (
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  resetAllData();
                  setShowConfirmReset(false);
                  onClose();
                }}
                className="press flex-1 rounded-xl bg-h-red py-2.5 text-xs font-bold text-white shadow-sm"
              >
                Yes, Reset All Data
              </button>
              <button
                onClick={() => setShowConfirmReset(false)}
                className="press px-3 rounded-xl bg-black/[0.06] py-2.5 text-xs font-bold text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowConfirmReset(true)}
              className="press w-full rounded-xl bg-h-red/10 border border-h-red/30 py-2.5 text-xs font-bold text-h-red mt-1"
            >
              Reset App (Clean Slate)
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
