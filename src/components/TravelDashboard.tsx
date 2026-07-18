import { useState, useEffect } from "react";
import { TravelProfile, DestinationSuggestion, Itinerary, BudgetBreakdown, AccommodationOption, FoodOption, PackingItem, LocalInsights, SafetyAdvisory } from "../types";
import ProfileView from "./ProfileView";
import DestinationsView from "./DestinationsView";
import ItineraryView from "./ItineraryView";
import BudgetView from "./BudgetView";
import GuidebookView from "./GuidebookView";
import HomepageView from "./HomepageView";
import { User, Compass, Calendar, DollarSign, BookOpen, MapPin, Sparkles, Home } from "lucide-react";

interface TravelDashboardProps {
  profile: TravelProfile;
  destinations?: DestinationSuggestion[];
  itinerary?: Itinerary;
  budget?: BudgetBreakdown;
  accommodations?: AccommodationOption[];
  food?: FoodOption[];
  packingList?: PackingItem[];
  localInsights?: LocalInsights;
  safety?: SafetyAdvisory;
  onSelectDestination: (name: string) => void;
  onUpdateProfile: (updatedProfile: Partial<TravelProfile>) => void;
  onSendMessage: (text: string) => void;
}

type TabType = "profile" | "destinations" | "itinerary" | "budget" | "guidebook";

export default function TravelDashboard({
  profile,
  destinations,
  itinerary,
  budget,
  accommodations,
  food,
  packingList,
  localInsights,
  safety,
  onSelectDestination,
  onUpdateProfile,
  onSendMessage,
}: TravelDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>("profile");

  // Automatically switch tabs based on planning status
  useEffect(() => {
    if (!profile.destination && destinations && destinations.length > 0) {
      setActiveTab("destinations");
    } else if (profile.destination && itinerary && itinerary.days && itinerary.days.length > 0) {
      setActiveTab("itinerary");
    }
  }, [profile.destination, destinations, itinerary]);

  const getTabClass = (tab: TabType) => {
    return activeTab === tab
      ? "flex items-center gap-2 py-3 px-4 text-xs font-bold bg-natural-primary text-white rounded-xl shadow-sm transition-all whitespace-nowrap"
      : "flex items-center gap-2 py-3 px-4 text-xs font-semibold text-natural-primary/80 hover:text-natural-accent hover:bg-natural-aside/70 rounded-xl transition-all whitespace-nowrap";
  };

  return (
    <div id="travel-portal-dashboard" className="h-full flex flex-col bg-natural-bg/50 rounded-3xl border border-natural-border p-6 space-y-6">
      {/* Top Welcome Title & Vibe Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-natural-border">
        <div>
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Curated Portal Dashboard
          </span>
          <h1 className="text-2xl font-serif font-bold italic text-natural-text mt-1.5 tracking-tight">
            {profile.destination ? `${profile.destination} Adventure` : "Your Personalized Travel Lounge"}
          </h1>
          {profile.dates && (
            <p className="text-xs text-natural-primary/70 mt-1 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-natural-accent" /> Scheduled: {profile.dates}
            </p>
          )}
        </div>

        {profile.destination && (
          <div className="flex items-center gap-2 bg-natural-accent text-white px-4 py-2.5 rounded-xl border border-natural-border/20 shadow-sm">
            <MapPin className="w-4 h-4 text-[#E5D3B3]" />
            <div className="text-left">
              <span className="text-[9px] text-[#E5D3B3] block font-medium uppercase tracking-wider leading-none">Destination Set</span>
              <span className="text-xs font-bold">{profile.destination}</span>
            </div>
          </div>
        )}
      </div>

      {/* Primary Tabs Navigation bar */}
      <div className="flex gap-1 bg-white border border-natural-border p-1 rounded-2xl overflow-x-auto scrollbar-none">
        <button id="dashboard-tab-profile" onClick={() => setActiveTab("profile")} className={getTabClass("profile")}>
          {profile.destination ? <User className="w-4 h-4" /> : <Home className="w-4 h-4" />}
          <span>{profile.destination ? "Journey Dashboard" : "Home & Profile"}</span>
        </button>

        <button id="dashboard-tab-destinations" onClick={() => setActiveTab("destinations")} className={getTabClass("destinations")}>
          <Compass className="w-4 h-4" />
          <span>Curated Cities</span>
          {!profile.destination && destinations && destinations.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-natural-accent animate-pulse" />
          )}
        </button>

        <button id="dashboard-tab-itinerary" onClick={() => setActiveTab("itinerary")} className={getTabClass("itinerary")}>
          <Calendar className="w-4 h-4" />
          <span>Itinerary Board</span>
        </button>

        <button id="dashboard-tab-budget" onClick={() => setActiveTab("budget")} className={getTabClass("budget")}>
          <DollarSign className="w-4 h-4" />
          <span>Cost statement</span>
        </button>

        <button id="dashboard-tab-guidebook" onClick={() => setActiveTab("guidebook")} className={getTabClass("guidebook")}>
          <BookOpen className="w-4 h-4" />
          <span>Digital Guidebook</span>
        </button>
      </div>

      {/* Main Panel View Area with lazy content loading */}
      <div id="tab-content-area" className="flex-1 overflow-y-auto">
        {activeTab === "profile" && (
          profile.destination ? (
            <ProfileView profile={profile} onUpdateProfile={onUpdateProfile} packingList={packingList} budget={budget} />
          ) : (
            <div className="space-y-8">
              <HomepageView onSearch={onSendMessage} onSelectDestination={onSelectDestination} />
              <div className="border-t border-natural-border pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-serif italic font-bold text-natural-text text-lg">Traveler Profile & Demographics</h3>
                    <p className="text-xs text-natural-primary/60">Configure your route preferences to help TravelGPT customize suggestions</p>
                  </div>
                </div>
                <ProfileView profile={profile} onUpdateProfile={onUpdateProfile} packingList={packingList} budget={budget} />
              </div>
            </div>
          )
        )}

        {activeTab === "destinations" && (
          <DestinationsView suggestions={destinations || []} onSelectDestination={onSelectDestination} />
        )}

        {activeTab === "itinerary" && (
          <ItineraryView itinerary={itinerary} destinationName={profile.destination} />
        )}

        {activeTab === "budget" && (
          <BudgetView budget={budget} />
        )}

        {activeTab === "guidebook" && (
          <GuidebookView
            accommodations={accommodations}
            food={food}
            packingList={packingList}
            localInsights={localInsights}
            safety={safety}
            destinationName={profile.destination}
          />
        )}
      </div>
    </div>
  );
}
