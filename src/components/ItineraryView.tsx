import { useState } from "react";
import { Itinerary, ItineraryDay, ActivitySlot } from "../types";
import {
  Calendar, Clock, MapPin, Coffee, Utensils, CloudRain, Sparkles,
  TrendingDown, Footprints, Camera, ExternalLink, ChevronDown, ChevronUp, Sun
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ItineraryViewProps {
  itinerary?: Itinerary;
  destinationName: string;
}

// Visual category photo mapping based on activity context
const getActivityImage = (activityName: string, timeSlot: string) => {
  const norm = activityName.toLowerCase();
  if (norm.includes("temple") || norm.includes("shrine") || norm.includes("church") || norm.includes("cathedral") || norm.includes("mosque")) {
    return "https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&w=400&q=80"; // Temple/Culture
  }
  if (norm.includes("park") || norm.includes("hike") || norm.includes("mountain") || norm.includes("forest") || norm.includes("garden") || norm.includes("trail")) {
    return "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80"; // Nature/Outdoors
  }
  if (norm.includes("dining") || norm.includes("food") || norm.includes("market") || norm.includes("sushi") || norm.includes("lunch") || norm.includes("dinner") || norm.includes("cafe") || norm.includes("ramen") || norm.includes("breakfast") || norm.includes("eats")) {
    return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80"; // Dining
  }
  if (norm.includes("museum") || norm.includes("art") || norm.includes("palace") || norm.includes("castle") || norm.includes("gallery") || norm.includes("exhibit")) {
    return "https://images.unsplash.com/photo-1545987796-200677ee1011?auto=format&fit=crop&w=400&q=80"; // Museum/Arts
  }
  if (norm.includes("shopping") || norm.includes("mall") || norm.includes("store") || norm.includes("bazaar") || norm.includes("street") || norm.includes("district")) {
    return "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80"; // Shopping
  }
  if (norm.includes("beach") || norm.includes("sea") || norm.includes("island") || norm.includes("boat") || norm.includes("cruise") || norm.includes("surf") || norm.includes("water")) {
    return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80"; // Water/Beach
  }
  
  // Fallbacks by slot time
  if (timeSlot === "Morning") return "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=400&q=80"; // Sunrise Morning
  if (timeSlot === "Afternoon") return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=400&q=80"; // Afternoon Sunny Road
  if (timeSlot === "Evening") return "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=400&q=80"; // Evening Sunset/Cafes
  return "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=400&q=80"; // Starry Night
};

export default function ItineraryView({ itinerary, destinationName }: ItineraryViewProps) {
  // Store expanded days keys, defaulting Day 1 as expanded
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true });

  if (!itinerary || !itinerary.days || itinerary.days.length === 0) {
    return (
      <div id="itinerary-empty-state" className="bg-white rounded-3xl border border-natural-border shadow-none p-8 text-center flex flex-col items-center justify-center space-y-3">
        <Calendar className="w-12 h-12 text-natural-primary/30 animate-pulse" />
        <h3 className="font-serif italic font-bold text-natural-text text-lg">Awaiting Your Selection</h3>
        <p className="text-sm text-natural-primary/60 max-w-sm">
          Once you finalize your destination ({destinationName || "or ask TravelGPT to plan a specific city"}), I will lay out a highly optimized, day-by-day expert timeline for you.
        </p>
      </div>
    );
  }

  const toggleDayExpanded = (dayNum: number) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayNum]: !prev[dayNum]
    }));
  };

  const getSlotIcon = (timeSlot: "Morning" | "Afternoon" | "Evening" | "Night" | string) => {
    switch (timeSlot) {
      case "Morning": return "🌅";
      case "Afternoon": return "☀️";
      case "Evening": return "🌇";
      case "Night": return "🌙";
      default: return "📍";
    }
  };

  const getEnergyColor = (energy: string) => {
    switch (energy) {
      case "High": return "bg-[#C2704E]/15 text-[#C2704E] border-[#C2704E]/20";
      case "Medium": return "bg-[#E5D3B3]/25 text-[#5A5A40] border-[#E5D3B3]/45";
      case "Low": return "bg-[#5A5A40]/10 text-[#5A5A40] border-[#5A5A40]/15";
      default: return "bg-natural-aside text-natural-primary border-natural-border";
    }
  };

  const renderActivitySlot = (slot: ActivitySlot, idx: number) => {
    if (!slot || !slot.activityName) return null;
    const categoryImage = getActivityImage(slot.activityName, slot.timeSlot);

    return (
      <div key={idx} className="relative pl-8 pb-8 border-l-2 border-natural-border/60 last:pb-2">
        {/* Timeline connector circle node */}
        <div className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-white border-2 border-natural-accent flex items-center justify-center text-[10px] font-bold text-natural-accent shadow-sm">
          {idx + 1}
        </div>

        {/* Bento Activity Card */}
        <div className="bg-gradient-to-br from-natural-aside/40 to-white rounded-2xl border border-natural-border/60 overflow-hidden shadow-sm hover:border-natural-accent hover:shadow-md transition-all duration-300">
          <div className="flex flex-col md:flex-row">
            {/* Context Image block */}
            <div className="w-full md:w-44 h-32 md:h-auto relative overflow-hidden flex-shrink-0 bg-natural-aside">
              <img
                src={categoryImage}
                alt={slot.activityName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/50 via-black/10 to-transparent" />
              <div className="absolute bottom-2 left-3 text-white">
                <span className="text-[10px] uppercase font-semibold tracking-wider opacity-85">
                  {getSlotIcon(slot.timeSlot)} {slot.timeSlot}
                </span>
              </div>
            </div>

            {/* Core Card Details */}
            <div className="p-4 flex-1 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex justify-between items-start gap-4">
                  <h4 className="font-serif font-bold text-natural-text text-sm md:text-base leading-snug">
                    {slot.activityName}
                  </h4>
                  {slot.costEstimate && (
                    <span className="text-xs font-bold text-[#C2704E] bg-[#C2704E]/10 px-2.5 py-1 rounded-lg border border-[#C2704E]/20 whitespace-nowrap">
                      {slot.costEstimate}
                    </span>
                  )}
                </div>
                <p className="text-xs text-natural-primary/80 leading-relaxed font-medium">
                  {slot.description}
                </p>
              </div>

              {/* Transit specs */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-natural-border/30 text-[11px] font-medium text-natural-primary/75">
                {slot.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-natural-accent/85" />
                    <span className="text-natural-text font-bold">{slot.location}</span>
                  </div>
                )}
                {slot.travelTime && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 opacity-60" />
                    <span>Transit: <strong>{slot.travelTime}</strong></span>
                  </div>
                )}
                {slot.walkingDistance && (
                  <div className="flex items-center gap-1">
                    <Footprints className="w-3.5 h-3.5 opacity-60" />
                    <span>Walking: <strong>{slot.walkingDistance}</strong></span>
                  </div>
                )}
                {slot.photographySpot && (
                  <div className="flex items-center gap-1 text-[#C2704E] font-semibold">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Spot: <strong className="italic">{slot.photographySpot}</strong></span>
                  </div>
                )}
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded border ${getEnergyColor(slot.energyLevel)}`}>
                  {slot.energyLevel} Energy
                </span>
              </div>

              {/* Opening hours & smart Booking Recommendations */}
              {(slot.openingHours || slot.bookingRecommendation) && (
                <div className="bg-white p-2.5 rounded-xl border border-natural-border/40 text-[10px] space-y-1">
                  {slot.openingHours && (
                    <div className="text-natural-primary/80 font-medium">
                      <span className="font-bold">Opening Hours:</span> {slot.openingHours}
                    </div>
                  )}
                  {slot.bookingRecommendation && (
                    <div className="text-natural-accent font-bold flex items-center gap-1">
                      <ExternalLink className="w-3 h-3 text-natural-accent" />
                      <span>Booking Guidance: {slot.bookingRecommendation}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="itinerary-timeline-container" className="space-y-6">
      {/* Top Title */}
      <div>
        <h3 className="font-serif italic font-bold text-natural-text text-xl">Visual Timeline Plan</h3>
        <p className="text-xs text-natural-primary/60">Expert chronological path mapped directly with custom routes</p>
      </div>

      {/* Accordion List for Itinerary Days */}
      <div className="space-y-4">
        {itinerary.days.map((day) => {
          const isExpanded = !!expandedDays[day.dayNumber];

          return (
            <div
              key={day.dayNumber}
              id={`itinerary-day-card-${day.dayNumber}`}
              className={`bg-white rounded-3xl border transition-all duration-300 shadow-sm overflow-hidden ${
                isExpanded ? "border-natural-accent ring-4 ring-natural-accent/10" : "border-natural-border/70"
              }`}
            >
              {/* Collapsible Day Summary Bar */}
              <div
                onClick={() => toggleDayExpanded(day.dayNumber)}
                className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside to-white hover:from-natural-aside/80 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {/* Circular Calendar icon with day */}
                  <div className="w-12 h-12 rounded-2xl bg-natural-primary text-white flex flex-col items-center justify-center border-2 border-natural-accent/30 shadow-inner">
                    <span className="text-[8px] font-extrabold uppercase tracking-wider text-[#E5D3B3] leading-none">Day</span>
                    <span className="text-base font-extrabold leading-tight">{day.dayNumber}</span>
                  </div>

                  <div>
                    <h4 className="font-serif font-bold italic text-natural-text text-base flex items-center gap-2">
                      {day.theme || "Exploration Vibe"}
                    </h4>
                    <p className="text-xs text-natural-primary/60 font-medium">Click to inspect daily schedules & dining logs</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Weather forecast tag */}
                  <span className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-natural-border/60 text-[10px] font-bold text-natural-primary">
                    <Sun className="w-3.5 h-3.5 text-natural-accent" /> Clear Forecast
                  </span>
                  
                  <div className="p-2 rounded-xl bg-white border border-natural-border/60">
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-natural-primary" /> : <ChevronDown className="w-4 h-4 text-natural-primary" />}
                  </div>
                </div>
              </div>

              {/* Collapsible day slots details */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-natural-border/40 bg-natural-aside/10"
                  >
                    <div className="p-6 space-y-6">
                      {/* Timeline Slots */}
                      <div className="space-y-1">
                        <h5 className="text-[10px] font-bold uppercase tracking-widest text-natural-primary/50 mb-3">Daily Chronology</h5>
                        <div className="relative">
                          {renderActivitySlot(day.morning, 0)}
                          {renderActivitySlot(day.afternoon, 1)}
                          {renderActivitySlot(day.evening, 2)}
                          {renderActivitySlot(day.night, 3)}
                        </div>
                      </div>

                      {/* Daily Eats */}
                      <div className="bg-white rounded-2xl border border-natural-border p-5 space-y-4">
                        <h5 className="font-serif italic font-bold text-natural-text text-sm flex items-center gap-1.5 border-b border-natural-aside pb-2.5">
                          <Utensils className="w-4 h-4 text-natural-accent" /> Culinary Selections
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div className="p-3 rounded-xl bg-natural-aside/40 border border-natural-border/40 space-y-1">
                            <span className="font-bold text-natural-primary">🥞 Breakfast:</span>
                            <p className="text-natural-text font-medium leading-normal">{day.meals?.breakfast || "Local cafe or stay accommodations."}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-natural-aside/40 border border-natural-border/40 space-y-1">
                            <span className="font-bold text-natural-primary">🥗 Lunch:</span>
                            <p className="text-natural-text font-medium leading-normal">{day.meals?.lunch || "Curated local food markets."}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-natural-aside/40 border border-natural-border/40 space-y-1">
                            <span className="font-bold text-natural-primary">🥩 Dinner:</span>
                            <p className="text-natural-text font-medium leading-normal">{day.meals?.dinner || "Authentic specialty restaurant."}</p>
                          </div>
                        </div>

                        {(day.meals?.coffeeBreak || day.meals?.restPeriods) && (
                          <div className="bg-natural-aside/40 p-3.5 rounded-xl border border-natural-border/40 flex flex-col sm:flex-row gap-4 text-xs font-medium">
                            {day.meals.coffeeBreak && (
                              <div className="flex-1">
                                <span className="font-bold text-natural-accent flex items-center gap-1"><Coffee className="w-3.5 h-3.5" /> Coffee & Sweets Break:</span>
                                <p className="text-natural-text mt-0.5">{day.meals.coffeeBreak}</p>
                              </div>
                            )}
                            {day.meals.restPeriods && (
                              <div className="flex-1">
                                <span className="font-bold text-natural-primary">🛌 Rest & Recharge:</span>
                                <p className="text-natural-primary/85 mt-0.5">{day.meals.restPeriods}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Rainy contingency */}
                      <div className="bg-natural-aside/10 rounded-2xl border border-natural-border p-5 space-y-3">
                        <h5 className="font-bold text-natural-primary text-[10px] flex items-center gap-1.5 uppercase tracking-wider">
                          🛠️ Rainy Contingency & Upgrade Options
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 space-y-1">
                            <span className="font-bold text-sky-800 flex items-center gap-1">
                              <CloudRain className="w-3.5 h-3.5 text-sky-500" /> Rain Backup Plan
                            </span>
                            <p className="text-natural-primary/80 font-medium leading-normal">{day.alternatives?.rainBackup || "Indoor exhibits or galleries."}</p>
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 space-y-1">
                            <span className="font-bold text-natural-accent flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-natural-accent" /> Premium VIP alternative
                            </span>
                            <p className="text-natural-primary/80 font-medium leading-normal">{day.alternatives?.luxuryUpgrade || "Exclusive VIP tours or private drivers."}</p>
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 space-y-1">
                            <span className="font-bold text-emerald-800 flex items-center gap-1">
                              <TrendingDown className="w-3.5 h-3.5 text-emerald-500" /> Budget Saver alternative
                            </span>
                            <p className="text-natural-primary/80 font-medium leading-normal">{day.alternatives?.budgetSaver || "Free walking tour or public landscapes."}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
