import { useState } from "react";
import { Message, TravelProfile, BudgetCategory, DestinationSuggestion, Itinerary, BudgetBreakdown, AccommodationOption, FoodOption, PackingItem, LocalInsights, SafetyAdvisory, ChatResponse } from "./types";
import TravelConsultantChat from "./components/TravelConsultantChat";
import TravelDashboard from "./components/TravelDashboard";
import { Sparkles, MapPin, Compass, AlertCircle, Compass as CompassIcon, RefreshCw, Star, Info } from "lucide-react";

const INITIAL_PROFILE: TravelProfile = {
  departureCity: "",
  destination: "",
  dates: "",
  durationDays: 5, // Default assumption
  travelers: {
    type: "Solo",
    adults: 1,
    children: 0,
    infants: 0,
    seniors: 0,
    pets: false,
  },
  budget: {
    category: BudgetCategory.MID_RANGE,
  },
  travelStyle: [],
  interests: [],
  accommodations: {
    type: [],
    requiredAmenities: [],
  },
  transportation: {
    preferred: [],
  },
  food: {
    preferences: [],
    allergies: [],
    style: [],
  },
  accessibility: {
    wheelchair: false,
    seniorFriendly: false,
    childFriendly: false,
    mobilityAssistance: false,
  },
};

const INITIAL_GREETING: Message = {
  sender: "bot",
  text: "Greetings! I am TravelGPT, your elite personal travel strategist and consultant. \n\nWhether you have a precise city in mind or are looking to discover somewhere entirely fresh, I am here to help you design, optimize, and organize every detail of your journey.\n\nTo start our consultation, tell me: where are we flying out from, and what kind of travel style or destinations are we dreaming of today?",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_GREETING]);
  const [profile, setProfile] = useState<TravelProfile>(INITIAL_PROFILE);
  const [destinations, setDestinations] = useState<DestinationSuggestion[]>([]);
  const [itinerary, setItinerary] = useState<Itinerary | undefined>(undefined);
  const [budget, setBudget] = useState<BudgetBreakdown | undefined>(undefined);
  const [accommodations, setAccommodations] = useState<AccommodationOption[]>([]);
  const [food, setFood] = useState<FoodOption[]>([]);
  const [packingList, setPackingList] = useState<PackingItem[]>([]);
  const [localInsights, setLocalInsights] = useState<LocalInsights | undefined>(undefined);
  const [safety, setSafety] = useState<SafetyAdvisory | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  // Send a message to the backend TravelGPT API
  const handleSendMessage = async (text: string) => {
    // 1. Append user's message immediately
    const userMsg: Message = {
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: updatedMessages,
          currentProfile: profile,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact TravelGPT assistant");
      }

      const data: ChatResponse = await response.json();

      // 2. Append TravelGPT's response
      const botMsg: Message = {
        sender: "bot",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);

      // 3. Update parsed dashboard models
      if (data.profile) setProfile(data.profile);
      if (data.destinations) setDestinations(data.destinations);
      if (data.itinerary) setItinerary(data.itinerary);
      if (data.budget) setBudget(data.budget);
      if (data.accommodations) setAccommodations(data.accommodations);
      if (data.food) setFood(data.food);
      if (data.packingList) setPackingList(data.packingList);
      if (data.localInsights) setLocalInsights(data.localInsights);
      if (data.safety) setSafety(data.safety);

    } catch (err: any) {
      console.error(err);
      const errMsg: Message = {
        sender: "bot",
        text: "I ran into a connection glitch while reviewing flight logs and schedules. Let's try that last message again!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Triggered when a user clicks "Finalize Destination" in the suggested list
  const handleSelectDestination = (destName: string) => {
    // Update local profile first
    setProfile((prev) => ({
      ...prev,
      destination: destName,
    }));
    // Send message to chatbot to trigger full itinerary generation
    handleSendMessage(`Perfect! I have finalized my selection to ${destName}. Please map out my itinerary, lodging, dining guides, packing list, local wisdom, and budget statement!`);
  };

  // Manual Profile Updates (for quick adjustments via forms/shortcuts)
  const handleUpdateProfile = (updatedFields: Partial<TravelProfile>) => {
    const newProfile = { ...profile, ...updatedFields };
    setProfile(newProfile);
    handleSendMessage(`Applying quick update to profile preferences: ${JSON.stringify(updatedFields)}. Please recalculate travel details accordingly.`);
  };

  return (
    <div id="travelgpt-application-root" className="min-h-screen bg-natural-bg flex flex-col font-sans text-natural-text">
      {/* Universal Workspace Header */}
      <header className="bg-natural-bg border-b border-natural-border text-natural-text py-4 px-8 shadow-none flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-natural-primary flex items-center justify-center font-bold text-white text-xs">
            <span>TG</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="font-serif font-bold text-xl italic tracking-tight text-natural-primary flex items-center gap-2">
              TravelGPT
            </h1>
            <span className="text-[10px] font-sans font-medium tracking-wide text-natural-primary/80 bg-natural-aside border border-natural-border px-2.5 py-0.5 rounded-full">
              Elite Planner
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-natural-primary/80">
          <div className="flex items-center gap-1.5 bg-natural-aside px-3 py-1 rounded-full border border-natural-border text-natural-primary font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-natural-accent"></span>
            <span>Concierge Active</span>
          </div>
          <span className="hidden sm:inline text-natural-border">|</span>
          <span className="hidden sm:inline font-mono text-[11px] text-natural-primary/70">khushi.kumari138139@marwadiuniversity.ac.in</span>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        {/* Left column: AI Travel Consultant Chat */}
        <section className="lg:col-span-5 h-[calc(100vh-130px)] min-h-[500px]">
          <TravelConsultantChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </section>

        {/* Right column: Curated Dashboard Portal */}
        <section className="lg:col-span-7 h-[calc(100vh-130px)] min-h-[500px]">
          <TravelDashboard
            profile={profile}
            destinations={destinations}
            itinerary={itinerary}
            budget={budget}
            accommodations={accommodations}
            food={food}
            packingList={packingList}
            localInsights={localInsights}
            safety={safety}
            onSelectDestination={handleSelectDestination}
            onUpdateProfile={handleUpdateProfile}
            onSendMessage={handleSendMessage}
          />
        </section>
      </main>
    </div>
  );
}
