import { useState } from "react";
import { currencies } from "../types/profile";
import { useStore } from "../store";

const jarPresets = [
  { name: "Tax Pot", glyph: "🧾", target: 5000, rate: 25 },
  { name: "Rent & Bills", glyph: "🏠", target: 3000, rate: 20 },
  { name: "Emergency Buffer", glyph: "🌊", target: 6000, rate: 15 },
  { name: "Equipment & Gear", glyph: "🎨", target: 1500, rate: 5 },
  { name: "Guilt-free Fun", glyph: "☕️", target: 600, rate: 5 },
];

export default function Onboarding() {
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState(currencies[0]);
  const [baseline, setBaseline] = useState(3000);
  const [selectedJars, setSelectedJars] = useState<typeof jarPresets>([
    jarPresets[0],
    jarPresets[1],
    jarPresets[2],
  ]);

  const toggleJar = (jar: (typeof jarPresets)[0]) => {
    if (selectedJars.some((j) => j.name === jar.name)) {
      setSelectedJars((prev) => prev.filter((j) => j.name !== jar.name));
    } else {
      setSelectedJars((prev) => [...prev, jar]);
    }
  };

  const handleFinish = () => {
    completeOnboarding({
      name: name.trim() || "Freelancer",
      currency: selectedCurrency.symbol,
      currencyCode: selectedCurrency.code,
      baseline: Number(baseline) || 3000,
      initialVaults: selectedJars,
    });
  };

  return (
    <div className="flex h-full flex-col justify-between p-6 bg-gradient-to-b from-[#0b0e14] to-[#12151d] text-white overflow-y-auto no-scrollbar">
      {/* Progress header */}
      <div className="pt-2">
        <div className="flex items-center justify-between text-xs text-white/50 mb-2 font-medium tracking-wide">
          <span>STEP {step} OF 3</span>
          <span className="text-h-teal font-semibold">
            {step === 1 ? "Profile" : step === 2 ? "Salary Target" : "Jars Setup"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-300 ${step >= 1 ? "bg-h-teal" : "bg-transparent"}`} />
          <div className={`h-full rounded-full transition-all duration-300 ${step >= 2 ? "bg-h-teal" : "bg-transparent"}`} />
          <div className={`h-full rounded-full transition-all duration-300 ${step >= 3 ? "bg-h-teal" : "bg-transparent"}`} />
        </div>
      </div>

      {/* Step Contents */}
      <div className="my-auto py-8">
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-h-teal to-h-blue text-2xl shadow-lg shadow-h-teal/20">
                👋
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Welcome to Basin</h2>
              <p className="text-sm leading-relaxed text-white/60">
                Your personal neobank designed for freelancers. Clean slate, real numbers, zero dummy clutter.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-2">
                  What should we call you?
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Miller"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.08] border border-white/10 px-4 py-3.5 text-base text-white placeholder-white/30 focus:outline-none focus:border-h-teal transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-2">
                  Your Currency
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {currencies.map((curr) => {
                    const active = selectedCurrency.code === curr.code;
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => setSelectedCurrency(curr)}
                        className={`press flex flex-col items-center justify-center py-2.5 rounded-xl border transition ${
                          active
                            ? "bg-h-teal/20 border-h-teal text-white shadow-sm shadow-h-teal/30"
                            : "bg-white/[0.04] border-white/10 text-white/70 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className="text-lg font-bold">{curr.symbol}</span>
                        <span className="text-[10px] tracking-wider text-white/50">{curr.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-h-blue to-h-indigo text-2xl shadow-lg shadow-h-blue/20">
                🌤
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Monthly Baseline Wage</h2>
              <p className="text-sm leading-relaxed text-white/60">
                The fixed monthly amount you want to pay yourself regardless of whether work was feast or famine.
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-5 text-center space-y-3">
              <span className="text-xs uppercase tracking-wider text-white/50 font-semibold">Your Steady Paycheck</span>
              <div className="flex items-center justify-center text-4xl font-extrabold text-white tracking-tight">
                <span>{selectedCurrency.symbol}</span>
                <span>{baseline.toLocaleString()}</span>
              </div>
              <p className="text-xs text-white/40">Smooths incoming invoices into regular predictable earnings</p>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="1000"
                max="12000"
                step="250"
                value={baseline}
                onChange={(e) => setBaseline(Number(e.target.value))}
                className="w-full accent-h-teal cursor-pointer"
              />
              <div className="flex justify-between text-xs text-white/40 font-mono">
                <span>{selectedCurrency.symbol}1,000</span>
                <span>{selectedCurrency.symbol}6,000</span>
                <span>{selectedCurrency.symbol}12,000</span>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="space-y-1">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-h-orange to-h-pink text-2xl shadow-lg shadow-h-orange/20">
                🫙
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Pick Your Initial Jars</h2>
              <p className="text-xs leading-relaxed text-white/60">
                Select the buckets for your automated weekly ritual sweeps (you can customize or add more anytime).
              </p>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {jarPresets.map((jar) => {
                const isSelected = selectedJars.some((j) => j.name === jar.name);
                return (
                  <div
                    key={jar.name}
                    onClick={() => toggleJar(jar)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? "bg-white/[0.12] border-h-teal/60 text-white"
                        : "bg-white/[0.04] border-white/5 text-white/50 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{jar.glyph}</span>
                      <div>
                        <p className="text-sm font-semibold text-white">{jar.name}</p>
                        <p className="text-xs text-white/45">
                          Target {selectedCurrency.symbol}{jar.target.toLocaleString()} · {jar.rate}% sweep
                        </p>
                      </div>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-full flex items-center justify-center border transition ${
                        isSelected
                          ? "bg-h-teal border-h-teal text-black"
                          : "border-white/30"
                      }`}
                    >
                      {isSelected && (
                        <svg className="h-3 w-3 fill-current font-bold" viewBox="0 0 20 20">
                          <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                        </svg>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="pt-4 flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as any)}
            className="press px-5 py-3.5 rounded-xl bg-white/[0.08] text-white/80 font-semibold text-sm hover:bg-white/[0.12] transition"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (step < 3) {
              setStep((s) => (s + 1) as any);
            } else {
              handleFinish();
            }
          }}
          className="press flex-1 py-3.5 rounded-xl bg-gradient-to-r from-h-teal to-h-blue font-bold text-sm text-white shadow-lg shadow-teal-500/25 text-center transition"
        >
          {step === 3 ? "Launch My Bank" : "Continue"}
        </button>
      </div>
    </div>
  );
}
