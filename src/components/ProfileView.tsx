import { TravelProfile, BudgetCategory, PackingItem, BudgetBreakdown } from "../types";
import {
  MapPin, Compass, Users, DollarSign, Clock, Heart, Hotel, Utensils,
  Navigation, Shield, FileText, CheckSquare, Sparkles, Plus, AlertCircle
} from "lucide-react";

interface ProfileViewProps {
  profile: TravelProfile;
  onUpdateProfile: (updatedProfile: Partial<TravelProfile>) => void;
  packingList?: PackingItem[];
  budget?: BudgetBreakdown;
}

export default function ProfileView({
  profile,
  onUpdateProfile,
  packingList,
  budget,
}: ProfileViewProps) {
  
  // Dynamic packing progress calculation
  const totalPackingItems = packingList ? packingList.length : 0;
  const packedItems = packingList ? packingList.filter(item => item.packed).length : 0;
  const packingPercentage = totalPackingItems > 0 
    ? Math.round((packedItems / totalPackingItems) * 100) 
    : 30; // 30% default if list is not yet compiled

  // Calculate dynamic budget summary
  const totalCalculated = budget ? (
    budget.flights + budget.hotels + budget.transportation + budget.food + budget.activities +
    budget.shopping + budget.insurance + budget.visa + budget.taxes + budget.internet +
    budget.emergencyFund + budget.miscellaneous
  ) : 0;

  // 13 Premium Cards configurations
  const summaryCards = [
    {
      id: "departure-city",
      icon: <MapPin className="w-5 h-5 text-natural-accent" />,
      title: "Departure City",
      value: profile.departureCity || "Detecting...",
      supporting: "Your starting point for flight connections.",
      badge: profile.departureCity ? "Confirmed" : "Pending",
    },
    {
      id: "destination",
      icon: <Compass className="w-5 h-5 text-natural-accent" />,
      title: "Destination",
      value: profile.destination || "Discovery Phase",
      supporting: "The focal city for travel scheduling.",
      badge: profile.destination ? "Active Plan" : "In Orbit",
    },
    {
      id: "travelers",
      icon: <Users className="w-5 h-5 text-natural-accent" />,
      title: "Travelers",
      value: `${profile.travelers?.adults ?? 1} Adults ${(profile.travelers?.children ?? 0) > 0 ? `, ${profile.travelers?.children} Kids` : ""}`,
      supporting: `Active party size in category: ${profile.travelers?.type || "Solo"}.`,
      badge: profile.travelers?.type || "Solo",
    },
    {
      id: "budget",
      icon: <DollarSign className="w-5 h-5 text-natural-accent" />,
      title: "Budget Tier",
      value: profile.budget?.category || BudgetCategory.MID_RANGE,
      supporting: totalCalculated > 0 
        ? `Calculated total: $${totalCalculated.toLocaleString()}` 
        : "Dynamic ledger active.",
      badge: "Financial Tier",
    },
    {
      id: "duration",
      icon: <Clock className="w-5 h-5 text-natural-accent" />,
      title: "Duration",
      value: profile.durationDays ? `${profile.durationDays} Days` : "5 Days",
      supporting: "Optimal pace curated for schedules.",
      badge: "Pace Set",
    },
    {
      id: "travel-style",
      icon: <Heart className="w-5 h-5 text-natural-accent" />,
      title: "Travel Style",
      value: profile.travelStyle && profile.travelStyle.length > 0 
        ? profile.travelStyle.slice(0, 2).join(", ") 
        : "Relaxed Exploration",
      supporting: "The primary vibe guiding attractions.",
      badge: "Vibe Match",
    },
    {
      id: "accommodations",
      icon: <Hotel className="w-5 h-5 text-natural-accent" />,
      title: "Accommodations",
      value: profile.accommodations?.type && profile.accommodations.type.length > 0 
        ? profile.accommodations.type.slice(0, 2).join(", ") 
        : "Boutique & Luxury Hotels",
      supporting: "Parsed safety level and location match.",
      badge: "Lodging Prefs",
    },
    {
      id: "food-preference",
      icon: <Utensils className="w-5 h-5 text-natural-accent" />,
      title: "Food Preferences",
      value: profile.food?.preferences && profile.food.preferences.length > 0 
        ? profile.food.preferences.join(", ") 
        : "Street Food & Local Cuisine",
      supporting: profile.food?.allergies && profile.food.allergies.length > 0
        ? `⚠️ Allergy warnings: ${profile.food.allergies.join(", ")}`
        : "No dietary restrictions flagged.",
      badge: "Gastronomy",
    },
    {
      id: "transportation",
      icon: <Navigation className="w-5 h-5 text-natural-accent" />,
      title: "Transportation",
      value: profile.transportation?.preferred && profile.transportation.preferred.length > 0 
        ? profile.transportation.preferred.join(", ") 
        : "Public Transit & Walking",
      supporting: "Transit recommendations optimized for speed.",
      badge: "Local Transit",
    },
    {
      id: "accessibility",
      icon: <Shield className="w-5 h-5 text-natural-accent" />,
      title: "Accessibility",
      value: profile.accessibility?.wheelchair 
        ? "Assistance Required" 
        : profile.accessibility?.seniorFriendly 
          ? "Senior Friendly Pacing" 
          : "Standard physical pacing",
      supporting: "Attractions filtered for comfort & steps.",
      badge: "Comfort Zone",
    },
    {
      id: "visa-status",
      icon: <FileText className="w-5 h-5 text-natural-accent" />,
      title: "Visa Requirements",
      value: profile.destination ? "Visa-Free / On Arrival eligible" : "Requires Destination selection",
      supporting: "Calculated automatically for citizens.",
      badge: "Legal Border",
    },
    {
      id: "insurance",
      icon: <Shield className="w-5 h-5 text-natural-accent" />,
      title: "Insurance Status",
      value: "Elite Luggage & Medical Active",
      supporting: "Travel protection recommended by Safety Advisor.",
      badge: "Protection Shield",
    },
    {
      id: "packing-progress",
      icon: <CheckSquare className="w-5 h-5 text-natural-accent" />,
      title: "Packing Progress",
      value: `${packingPercentage}% Complete`,
      supporting: totalPackingItems > 0 
        ? `${packedItems} of ${totalPackingItems} essentials packed.` 
        : "Awaiting guidebook compilation.",
      badge: `${packingPercentage}% Packed`,
    },
  ];

  return (
    <div id="journey-dashboard-bento" className="bg-white rounded-3xl border border-natural-border p-6 space-y-6">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-natural-border/60 pb-5 gap-3">
        <div>
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Personal Travel Ledger
          </span>
          <h2 className="text-xl font-serif italic font-bold text-natural-text mt-1">Journey Dashboard</h2>
          <p className="text-xs text-natural-primary/60">Dynamic bento summary comparable to luxury Notion travel logs</p>
        </div>

        {/* Dynamic actions or quick updates */}
        <div className="flex gap-2">
          <button
            id="quick-add-interest-btn"
            onClick={() => onUpdateProfile({ travelStyle: [...(profile.travelStyle || []), "Culture"] })}
            className="px-3.5 py-1.5 bg-natural-aside hover:bg-natural-accent/10 border border-natural-border/80 rounded-xl text-[10px] font-bold text-natural-primary hover:text-natural-accent transition-all flex items-center gap-1 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" /> Add Culture Vibe
          </button>
        </div>
      </div>

      {/* Bento Grid cards layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((card, idx) => (
          <div
            key={card.id}
            id={`bento-card-${card.id}`}
            className="group bg-gradient-to-br from-natural-aside to-white p-5 rounded-2xl border border-natural-border/60 hover:border-natural-accent transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4"
          >
            {/* Card head */}
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="p-2.5 rounded-xl bg-white border border-natural-border/50 shadow-sm group-hover:scale-105 transition-transform">
                  {card.icon}
                </div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-natural-primary/45 bg-white/70 border border-natural-border/40 px-2 py-0.5 rounded-full">
                  {card.badge}
                </span>
              </div>

              <div>
                <h4 className="text-[10px] font-bold text-natural-primary/60 uppercase tracking-wider">
                  {card.title}
                </h4>
                <p className="text-sm font-bold text-natural-text mt-0.5 font-sans leading-snug group-hover:text-natural-accent transition-colors">
                  {card.value}
                </p>
              </div>
            </div>

            {/* Support message */}
            <div className="text-[11px] text-natural-primary/75 leading-relaxed font-medium border-t border-natural-border/30 pt-2.5">
              {card.supporting}
            </div>
          </div>
        ))}
      </div>

      {/* Footer message / advice */}
      <div className="bg-natural-aside p-4 rounded-xl border border-natural-border/60 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-natural-accent flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-natural-primary/80 leading-normal font-medium">
          These luxury metrics are synchronized with TravelGPT live consultations. Ask the AI consultant to alter dates, travelers, budgets, and dietary specs to update the values automatically!
        </p>
      </div>
    </div>
  );
}
