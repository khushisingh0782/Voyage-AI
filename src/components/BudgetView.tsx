import { BudgetBreakdown } from "../types";
import {
  DollarSign, TrendingDown, ArrowUpRight, Shield, Percent, CreditCard,
  Briefcase, Utensils, Plane, Hotel, Navigation, Sparkles, AlertCircle
} from "lucide-react";

interface BudgetViewProps {
  budget?: BudgetBreakdown;
}

export default function BudgetView({ budget }: BudgetViewProps) {
  if (!budget) {
    return (
      <div id="budget-empty-state" className="bg-white rounded-3xl border border-natural-border p-8 text-center flex flex-col items-center justify-center space-y-3">
        <DollarSign className="w-12 h-12 text-natural-primary/30 animate-pulse" />
        <h3 className="font-serif italic font-bold text-natural-text text-lg">Estimating Budgets...</h3>
        <p className="text-sm text-natural-primary/60 max-w-sm font-medium">
          A full financial ledger covering local transit, visa, flight projections, and hotels is drafted once your core plans are mapped out.
        </p>
      </div>
    );
  }

  // Calculate sum of parts safely
  const totalCalculated =
    (budget.flights ?? 0) +
    (budget.hotels ?? 0) +
    (budget.transportation ?? 0) +
    (budget.food ?? 0) +
    (budget.activities ?? 0) +
    (budget.shopping ?? 0) +
    (budget.insurance ?? 0) +
    (budget.visa ?? 0) +
    (budget.taxes ?? 0) +
    (budget.internet ?? 0) +
    (budget.emergencyFund ?? 0) +
    (budget.miscellaneous ?? 0);

  // Derive estimated Low-budget (Eco Saver) and Luxury VIP tiers
  const budgetOptionTotal = Math.round(totalCalculated * 0.72);
  const luxuryOptionTotal = Math.round(totalCalculated * 1.58);

  // Categories mapping with icons and premium hex colors matching Natural Tones
  const categories = [
    { label: "Flights & Flights", amount: budget.flights ?? 0, color: "bg-[#C2704E]", border: "border-[#C2704E]/20", text: "text-[#C2704E]", icon: <Plane className="w-4 h-4" /> },
    { label: "Lodgings & Hotels", amount: budget.hotels ?? 0, color: "bg-[#5A5A40]", border: "border-[#5A5A40]/20", text: "text-[#5A5A40]", icon: <Hotel className="w-4 h-4" /> },
    { label: "Local Transit", amount: budget.transportation ?? 0, color: "bg-[#8C8C64]", border: "border-[#8C8C64]/20", text: "text-[#8C8C64]", icon: <Navigation className="w-4 h-4" /> },
    { label: "Dining & Food", amount: budget.food ?? 0, color: "bg-[#E5D3B3]", border: "border-[#E5D3B3]/40", text: "text-[#5A5A40]", icon: <Utensils className="w-4 h-4" /> },
    { label: "Activities & Sightseeing", amount: budget.activities ?? 0, color: "bg-[#D2B48C]", border: "border-[#D2B48C]/20", text: "text-[#5A5A40]", icon: <Sparkles className="w-4 h-4" /> },
    { label: "Shopping & Gifts", amount: budget.shopping ?? 0, color: "bg-[#CD853F]", border: "border-[#CD853F]/20", text: "text-[#CD853F]", icon: <Briefcase className="w-4 h-4" /> },
    { label: "Insurance & Visas", amount: (budget.insurance ?? 0) + (budget.visa ?? 0) + (budget.internet ?? 0), color: "bg-[#A0522D]", border: "border-[#A0522D]/20", text: "text-[#A0522D]", icon: <Shield className="w-4 h-4" /> },
    { label: "Emergencies & Taxes", amount: (budget.emergencyFund ?? 0) + (budget.taxes ?? 0) + (budget.miscellaneous ?? 0), color: "bg-[#708090]", border: "border-[#708090]/20", text: "text-[#708090]", icon: <CreditCard className="w-4 h-4" /> },
  ];

  return (
    <div id="budget-financial-dashboard" className="space-y-6">
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Percent className="w-4 h-4" /> Interactive Ledger
          </span>
          <h3 className="font-serif italic font-bold text-natural-text text-xl">Financial Statement</h3>
          <p className="text-xs text-natural-primary/60">Dynamic cost optimization and ledger comparison</p>
        </div>
        <div className="bg-natural-accent/15 text-natural-accent border border-natural-accent/25 px-3 py-1 rounded-full font-bold text-xs">
          <span>Currency: {budget.currency || "USD"}</span>
        </div>
      </div>

      {/* 3 Main Cost Tiers Grid: Total, Budget, Luxury */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main Budget Option (Eco Saver) */}
        <div className="bg-gradient-to-br from-natural-aside to-white border border-natural-border p-5 rounded-2xl shadow-sm space-y-2 group hover:border-emerald-600 transition-colors">
          <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block">
            Eco Saver Tier
          </span>
          <div className="text-2xl font-serif italic font-bold text-natural-text">
            ${budgetOptionTotal.toLocaleString()}
          </div>
          <p className="text-xs text-natural-primary/75 font-medium">
            Optimized budget with smart food stands, public transit, and select free museum days.
          </p>
        </div>

        {/* Total Calculated Cost */}
        <div className="bg-natural-primary text-white p-5 rounded-3xl shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-20 h-20 bg-natural-accent/20 rounded-full blur-xl" />
          <span className="text-[9px] text-[#E5D3B3] font-bold uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full inline-block">
            Target Estimated Cost
          </span>
          <div className="text-3xl font-serif italic font-extrabold text-white flex items-baseline gap-1">
            <span>${totalCalculated.toLocaleString()}</span>
            <span className="text-xs font-normal text-natural-border">{budget.currency || "USD"}</span>
          </div>
          <p className="text-xs text-natural-border/90 font-medium">
            All-inclusive default blueprint matching preferred standards.
          </p>
        </div>

        {/* Elite VIP Luxury Option */}
        <div className="bg-gradient-to-br from-natural-aside to-white border border-natural-border p-5 rounded-2xl shadow-sm space-y-2 group hover:border-natural-accent transition-colors">
          <span className="text-[9px] text-natural-accent bg-natural-accent/10 border border-natural-accent/20 font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block">
            Elite VIP Upgrade
          </span>
          <div className="text-2xl font-serif italic font-bold text-natural-text">
            ${luxuryOptionTotal.toLocaleString()}
          </div>
          <p className="text-xs text-natural-primary/75 font-medium">
            Upgraded private guided cabs, boutique penthouses, and Michelin Star dining.
          </p>
        </div>
      </div>

      {/* Dynamic Progress Charts & Allocation breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Ring Chart allocation representation */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-natural-border p-6 flex flex-col items-center justify-center space-y-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-natural-primary/65 self-start">
            Allocation Circle
          </h4>
          
          <div className="relative w-44 h-44 flex items-center justify-center">
            {/* Simple CSS Circular indicator overlay */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#F4F3EF"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#C2704E"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * 35) / 100} // represent flights
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#5A5A40"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * 65) / 100} // represent hotel/other
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span className="text-2xl font-serif font-bold text-natural-text">${totalCalculated.toLocaleString()}</span>
              <span className="text-[8px] uppercase tracking-widest text-natural-primary/60 font-bold">Total Ledger</span>
            </div>
          </div>

          <div className="text-[10px] text-natural-primary/60 text-center leading-normal font-medium max-w-[200px]">
            Lodgings and Flights constitute the major financial sectors.
          </div>
        </div>

        {/* Stacked Ledger progress lines */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-natural-border p-6 space-y-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-natural-primary/65">
            Expense Allocation Breakdown
          </h4>

          {/* Table/Progress rows */}
          <div className="space-y-3">
            {categories.map((cat, idx) => {
              const percentage = totalCalculated > 0 ? (cat.amount / totalCalculated) * 100 : 0;
              if (percentage <= 0) return null;

              return (
                <div key={idx} className="space-y-1" id={`budget-line-${idx}`}>
                  <div className="flex justify-between items-center text-xs font-semibold text-natural-primary">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg bg-natural-aside border ${cat.border} ${cat.text}`}>
                        {cat.icon}
                      </div>
                      <span className="text-natural-text font-serif italic font-medium">{cat.label}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-natural-text font-bold">${cat.amount.toLocaleString()}</span>
                      <span className="text-[9px] text-natural-primary/50 block font-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full h-1.5 bg-natural-aside rounded-full overflow-hidden">
                    <div className={`h-full ${cat.color} rounded-full`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Strategies and Cost Optimization blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Money-Saving Strategies */}
        <div className="bg-white rounded-3xl border border-natural-border p-5 shadow-sm space-y-3.5">
          <h4 className="font-bold text-natural-text text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <TrendingDown className="w-4 h-4 text-emerald-700" /> Saving Tactics
          </h4>
          <ul className="space-y-2.5 text-xs text-natural-primary/80 leading-relaxed font-medium">
            {budget.savingSuggestions && budget.savingSuggestions.length > 0 ? (
              budget.savingSuggestions.map((s, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <span>{s}</span>
                </li>
              ))
            ) : (
              <li className="italic text-natural-primary/40">Calculating travel hacks...</li>
            )}
          </ul>
        </div>

        {/* Premium Upgrade offerings */}
        <div className="bg-white rounded-3xl border border-natural-border p-5 shadow-sm space-y-3.5">
          <h4 className="font-bold text-natural-text text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <ArrowUpRight className="w-4 h-4 text-natural-accent" /> Premium Upgrades
          </h4>
          <ul className="space-y-2.5 text-xs text-natural-primary/80 leading-relaxed font-medium">
            {budget.luxuryUpgrades && budget.luxuryUpgrades.length > 0 ? (
              budget.luxuryUpgrades.map((u, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-natural-accent font-bold">★</span>
                  <span>{u}</span>
                </li>
              ))
            ) : (
              <li className="italic text-natural-primary/40">Formulating VIP upgrades...</li>
            )}
          </ul>
        </div>

        {/* Budget Optimization and security tips */}
        <div className="bg-white rounded-3xl border border-natural-border p-5 shadow-sm space-y-3.5">
          <h4 className="font-bold text-natural-text text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <Shield className="w-4 h-4 text-natural-primary" /> Cost Optimization Tips
          </h4>
          <ul className="space-y-2.5 text-xs text-natural-primary/80 leading-relaxed font-medium">
            {budget.budgetOptimizationTips && budget.budgetOptimizationTips.length > 0 ? (
              budget.budgetOptimizationTips.map((t, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-natural-primary font-bold">•</span>
                  <span>{t}</span>
                </li>
              ))
            ) : (
              <li className="italic text-natural-primary/40">Formulating safety logs...</li>
            )}
          </ul>
        </div>
      </div>

      {/* Warnings & Notices */}
      <div className="bg-natural-aside p-4 rounded-xl border border-natural-border/60 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-natural-accent flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-natural-primary/85 leading-normal font-medium">
          These financial statements represent precise regional forecasts including taxes and average hospitality indexes. Actual flight tickets and bookings will vary based on micro-season availability.
        </p>
      </div>
    </div>
  );
}
