import { useState, useEffect } from "react";
import { AccommodationOption, FoodOption, PackingItem, LocalInsights, SafetyAdvisory } from "../types";
import {
  Hotel, Utensils, CheckSquare, Lightbulb, Shield, ShieldAlert, Star,
  MapPin, EyeOff, Navigation, Sparkles, Check, PhoneCall, CheckCircle,
  Map, Info, Plane, Clock, Landmark, Radio, Compass, Wifi, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GuidebookViewProps {
  accommodations?: AccommodationOption[];
  food?: FoodOption[];
  packingList?: PackingItem[];
  localInsights?: LocalInsights;
  safety?: SafetyAdvisory;
  destinationName: string;
}

export default function GuidebookView({
  accommodations,
  food,
  packingList,
  localInsights,
  safety,
  destinationName,
}: GuidebookViewProps) {
  const [subTab, setSubTab] = useState<"stays" | "packing" | "insights" | "safety" | "map">("stays");
  const [localPacking, setLocalPacking] = useState<PackingItem[]>([]);
  const [expandedWisdom, setExpandedWisdom] = useState<Record<string, boolean>>({ customs: true, transit: true });
  const [selectedMapNode, setSelectedMapNode] = useState<string>("hotel");

  // Sync prop changes to state
  useEffect(() => {
    if (packingList && packingList.length > 0) {
      setLocalPacking(packingList);
    } else {
      // Create defaults matching user request if empty
      const defaultList: PackingItem[] = [
        { name: "Valid Passport & Travel Visa documents", category: "Documents", packed: true },
        { name: "Printed Flight & Hotel confirmations", category: "Documents", packed: false },
        { name: "Global Debit/Credit card (no conversion fees)", category: "Documents", packed: false },
        { name: "Versatile layers & comfortable walking shoes", category: "Clothing", packed: false },
        { name: "Light weatherproof jacket", category: "Clothing", packed: false },
        { name: "Swimwear or formal wear based on plan", category: "Clothing", packed: false },
        { name: "Universal travel adapter plug", category: "Electronics", packed: true },
        { name: "High-capacity power bank", category: "Electronics", packed: false },
        { name: "Extra USB-C charging cords", category: "Electronics", packed: false },
        { name: "Personal prescription medicines", category: "Medication", packed: false },
        { name: "Advil, Imodium, & Band-aids", category: "Medication", packed: false },
        { name: "Eco-friendly shampoo & solid soaps", category: "Toiletries", packed: false },
        { name: "SPF 50 Sunscreen & travel toothpaste", category: "Toiletries", packed: false },
        { name: "Noise-cancelling earplugs & eye mask", category: "Other", packed: false },
        { name: "Reusable water bottle (insulated)", category: "Other", packed: false },
        { name: "Emergency cash envelope", category: "Emergency", packed: false }
      ];
      setLocalPacking(defaultList);
    }
  }, [packingList]);

  const togglePackingItem = (itemIdx: number) => {
    const updated = [...localPacking];
    updated[itemIdx].packed = !updated[itemIdx].packed;
    setLocalPacking(updated);
  };

  const getSubTabActive = (tab: typeof subTab) => {
    return subTab === tab
      ? "bg-natural-primary text-white font-bold shadow-sm"
      : "bg-white text-natural-primary/80 border-natural-border/70 hover:bg-natural-aside hover:text-natural-text border";
  };

  const toggleWisdomCard = (key: string) => {
    setExpandedWisdom(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!accommodations && !food && !packingList && !localInsights && !safety) {
    return (
      <div id="guidebook-empty-state" className="bg-white rounded-3xl border border-natural-border p-8 text-center flex flex-col items-center justify-center space-y-3">
        <Lightbulb className="w-12 h-12 text-natural-accent/30 animate-pulse" />
        <h3 className="font-serif italic font-bold text-natural-text text-lg">Digital Guidebook</h3>
        <p className="text-sm text-natural-primary/60 max-w-sm">
          A customized handbook mapping out safe lodgings, dining spots, packing lists, and local safety rules is constructed once your destination is decided.
        </p>
      </div>
    );
  }

  // Calculate dynamic packing stats
  const totalItems = localPacking.length;
  const packedItems = localPacking.filter(item => item.packed).length;
  const packingPct = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  return (
    <div id="guidebook-view-container" className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Compass className="w-4 h-4 animate-spin-slow" /> Local Intelligence Catalog
          </span>
          <h3 className="font-serif italic font-bold text-natural-text text-xl">Digital Guidebook</h3>
          <p className="text-xs text-natural-primary/60">Neighborhood stats, packing lists, route maps & expert insights</p>
        </div>
      </div>

      {/* Sub tabs selector (5 tabs now, fully responsive scroll) */}
      <div className="flex gap-1.5 border-b border-natural-border pb-2 overflow-x-auto scrollbar-none">
        <button
          id="guidebook-tab-stays"
          onClick={() => setSubTab("stays")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${getSubTabActive("stays")}`}
        >
          🏨 Stays & Eats
        </button>
        <button
          id="guidebook-tab-packing"
          onClick={() => setSubTab("packing")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${getSubTabActive("packing")}`}
        >
          🎒 Packing ({packingPct}%)
        </button>
        <button
          id="guidebook-tab-insights"
          onClick={() => setSubTab("insights")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${getSubTabActive("insights")}`}
        >
          💡 Wisdom Expandable
        </button>
        <button
          id="guidebook-tab-safety"
          onClick={() => setSubTab("safety")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${getSubTabActive("safety")}`}
        >
          🛡️ Safety Advisor
        </button>
        <button
          id="guidebook-tab-map"
          onClick={() => setSubTab("map")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${getSubTabActive("map")}`}
        >
          🗺️ Visual Map Explorer
        </button>
      </div>

      {/* SUB TAB: STAYS AND EATS */}
      {subTab === "stays" && (
        <div id="stays-tab-content" className="space-y-6 animate-fade-in">
          {/* Accommodations */}
          <div className="space-y-4">
            <h4 className="font-serif italic font-bold text-natural-text text-base flex items-center gap-2">
              <Hotel className="w-4 h-4 text-natural-accent" /> Curated Stays & Accommodations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {accommodations && accommodations.length > 0 ? (
                accommodations.map((hotel, idx) => (
                  <div key={idx} id={`accommodation-card-${idx}`} className="bg-white rounded-[20px] border border-natural-border p-4 shadow-none space-y-3 hover:border-natural-accent transition-all duration-300">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] bg-natural-accent/15 text-natural-accent font-bold uppercase px-2 py-0.5 rounded border border-natural-accent/10">
                          {hotel.type}
                        </span>
                        <h5 className="font-bold text-natural-text text-sm mt-1">{hotel.name}</h5>
                        <p className="text-xs text-natural-primary/60 font-medium flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-natural-primary/40" /> {hotel.neighborhood}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-natural-text block">{hotel.priceRange}</span>
                        <span className="text-[10px] text-natural-primary/50">/ night</span>
                      </div>
                    </div>

                    <div className="text-xs text-natural-primary/85 font-medium leading-relaxed bg-natural-aside/40 p-2.5 rounded-xl border border-natural-border/40">
                      {hotel.whyFits}
                    </div>

                    {/* Ratings & Transit */}
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-natural-primary/70 bg-natural-aside/25 p-2.5 rounded-xl border border-natural-border/50">
                      <div>
                        <span className="font-semibold block uppercase">Rating:</span>
                        <span className="font-bold text-natural-text flex items-center gap-0.5"><Star className="w-3 h-3 text-natural-accent fill-natural-accent" /> {hotel.rating}</span>
                      </div>
                      <div>
                        <span className="font-semibold block uppercase">Walkability:</span>
                        <span className="font-bold text-natural-text">{hotel.walkability}</span>
                      </div>
                      <div>
                        <span className="font-semibold block uppercase">Safety Score:</span>
                        <span className="font-bold text-emerald-700">{hotel.safetyRating} / 10</span>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div className="flex flex-wrap gap-1">
                      {hotel.amenities.map((amen, aIdx) => (
                        <span key={aIdx} className="bg-natural-aside text-natural-primary/80 text-[10px] px-2 py-0.5 rounded font-semibold border border-natural-border/40">
                          {amen}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-natural-primary/50 italic">No accommodation listings parsed yet.</p>
              )}
            </div>
          </div>

          {/* Dining */}
          <div className="space-y-4 pt-4 border-t border-natural-border/50">
            <h4 className="font-serif italic font-bold text-natural-text text-base flex items-center gap-2">
              <Utensils className="w-4 h-4 text-natural-accent" /> Dining & Local Cuisine Recommendations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {food && food.length > 0 ? (
                food.map((f, idx) => (
                  <div key={idx} id={`food-card-${idx}`} className="bg-white rounded-[20px] border border-natural-border p-4 shadow-none space-y-3 hover:border-natural-accent transition-all duration-300">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] bg-natural-aside text-natural-primary font-bold uppercase px-2 py-0.5 rounded border border-natural-border/50">
                          {f.type}
                        </span>
                        <h5 className="font-bold text-natural-text text-sm mt-1">{f.name}</h5>
                        <p className="text-xs text-natural-primary/60">{f.cuisine} • <span className="font-semibold text-natural-primary">{f.specialty}</span></p>
                      </div>
                      <span className="text-xs font-bold text-natural-text bg-natural-aside/40 px-2.5 py-1 rounded-lg border border-natural-border/50">
                        {f.priceRange}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-natural-primary/60">
                      <MapPin className="w-3.5 h-3.5 text-natural-primary/40" />
                      <span>{f.location}</span>
                    </div>

                    {/* Booking indicators */}
                    <div className="flex gap-2 text-[10px]">
                      {f.reservationNeeded ? (
                        <span className="bg-natural-accent/15 text-natural-accent px-2.5 py-0.5 rounded font-bold uppercase tracking-wider border border-natural-accent/25">
                          Reservation Advised
                        </span>
                      ) : (
                        <span className="bg-natural-aside text-natural-primary px-2.5 py-0.5 rounded font-semibold border border-natural-border/60">
                          Walk-ins Welcome
                        </span>
                      )}
                      {f.veganVegetarianOptions && (
                        <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider border border-emerald-100/50">
                          Veg Friendly 🌱
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-natural-primary/50 italic">No food recommendations parsed yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB: PACKING CHECKLIST */}
      {subTab === "packing" && (
        <div id="packing-tab-content" className="space-y-6 animate-fade-in">
          {/* Detailed Progress ring card */}
          <div className="bg-gradient-to-br from-natural-primary to-natural-text text-white p-6 rounded-[28px] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1.5">
              <span className="text-[9px] text-[#E5D3B3] font-bold uppercase tracking-widest bg-white/10 px-2.5 py-0.5 rounded-full inline-block">
                Packing Metrics
              </span>
              <h4 className="font-serif italic font-bold text-lg">Category Checklist Dashboard</h4>
              <p className="text-xs text-natural-border/80">
                Synchronized automatically for {destinationName || "your planned"} climate profile.
              </p>
            </div>

            {/* Visual Ring progress */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.15)" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="#E5D3B3"
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray="163.3"
                    strokeDashoffset={163.3 - (163.3 * packingPct) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-xs font-extrabold text-white">{packingPct}%</span>
              </div>
              <div className="text-right text-xs">
                <span className="block font-bold text-white">{packedItems} of {totalItems} items</span>
                <span className="text-[#E5D3B3] text-[10px] font-semibold">Packed & Secured</span>
              </div>
            </div>
          </div>

          {localPacking.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Categorize packing items */}
              {["Documents", "Clothing", "Electronics", "Medication", "Toiletries", "Other", "Emergency"].map((cat) => {
                const itemsInCat = localPacking.filter((item) => item.category === cat);
                if (itemsInCat.length === 0) return null;

                const catPackedCount = itemsInCat.filter(i => i.packed).length;
                const catTotalCount = itemsInCat.length;
                const catPct = Math.round((catPackedCount / catTotalCount) * 100);

                return (
                  <div key={cat} id={`pack-cat-${cat}`} className="bg-white p-5 rounded-2xl border border-natural-border space-y-4 hover:border-natural-accent transition-colors duration-200">
                    <div className="flex justify-between items-center border-b border-natural-border/50 pb-2">
                      <h5 className="font-bold text-natural-primary text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4 text-natural-accent" /> {cat}
                      </h5>
                      <span className="text-[10px] font-bold text-natural-primary/60 bg-natural-aside px-2 py-0.5 rounded-lg border border-natural-border/40">
                        {catPackedCount}/{catTotalCount} ({catPct}%)
                      </span>
                    </div>

                    {/* Progress line for this category */}
                    <div className="w-full h-1 bg-natural-aside rounded-full overflow-hidden">
                      <div className="h-full bg-natural-accent rounded-full" style={{ width: `${catPct}%` }} />
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {localPacking.map((item, itemIdx) => {
                        if (item.category !== cat) return null;
                        return (
                          <div
                            key={itemIdx}
                            onClick={() => togglePackingItem(itemIdx)}
                            className="flex items-center gap-2.5 cursor-pointer hover:bg-natural-aside/70 p-2 rounded-xl transition-all select-none border border-transparent hover:border-natural-border/30"
                          >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                              item.packed ? "bg-natural-primary border-natural-primary text-white" : "border-natural-border bg-white"
                            }`}>
                              {item.packed && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className={`text-xs font-medium transition-all ${item.packed ? "line-through text-natural-primary/45" : "text-natural-text"}`}>
                              {item.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center p-8 bg-natural-aside/30 border border-natural-border rounded-2xl text-xs text-natural-primary/50 italic">
              No packing list generated. Ask TravelGPT to curate a customized checklist for your dates and activities!
            </div>
          )}
        </div>
      )}

      {/* SUB TAB: LOCAL WISDOM */}
      {subTab === "insights" && (
        <div id="insights-tab-content" className="space-y-4 animate-fade-in">
          {/* Beautiful modular expandable cards */}
          
          {/* 1. Cultural Etiquette & Local Customs */}
          <div className="bg-white rounded-2xl border border-natural-border overflow-hidden shadow-sm">
            <div
              onClick={() => toggleWisdomCard("customs")}
              className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside/30 to-white hover:from-natural-aside/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-natural-primary/10 rounded-xl border border-natural-primary/20">
                  <Landmark className="w-5 h-5 text-natural-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold italic text-natural-text text-sm md:text-base">Cultural Etiquette & Local Customs</h4>
                  <p className="text-[10px] text-natural-primary/60">Important non-verbal cues and local social behaviors</p>
                </div>
              </div>
              <span className="text-xs text-natural-accent font-extrabold">
                {expandedWisdom.customs ? "Collapse -" : "Expand +"}
              </span>
            </div>

            <AnimatePresence>
              {expandedWisdom.customs && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-natural-border/30 bg-natural-aside/5 p-5 text-xs text-natural-primary/95 font-medium leading-relaxed"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <span className="font-bold text-natural-primary/60 uppercase tracking-wider text-[9px] block">Social Rules:</span>
                      <ul className="space-y-2 list-decimal pl-4 leading-relaxed">
                        {localInsights?.localEtiquette ? localInsights.localEtiquette.map((e, idx) => (
                          <li key={idx}><strong className="text-natural-text">{e.split(":")[0]}:</strong> {e.split(":")[1] || ""}</li>
                        )) : (
                          <>
                            <li><strong className="text-natural-text">Respect Sacred Sites:</strong> Remove shoes when entering temples/homes; dress modestly.</li>
                            <li><strong className="text-natural-text">Tipping Culture:</strong> Highly discouraged; hospitality index is included in standard ledger pricing.</li>
                          </>
                        )}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <span className="font-bold text-natural-primary/60 uppercase tracking-wider text-[9px] block">Local Customs & Rituals:</span>
                      <ul className="space-y-2 list-disc pl-4 leading-relaxed">
                        {localInsights?.culturalCustoms ? localInsights.culturalCustoms.map((c, idx) => (
                          <li key={idx} className="text-natural-primary/80">{c}</li>
                        )) : (
                          <>
                            <li>Speak softly in public compartments and transit cars.</li>
                            <li>Avoid walking while actively consuming food; finish at food stands.</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2. Transit Secrets & Commuter Tips */}
          <div className="bg-white rounded-2xl border border-natural-border overflow-hidden shadow-sm">
            <div
              onClick={() => toggleWisdomCard("transit")}
              className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside/30 to-white hover:from-natural-aside/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-natural-primary/10 rounded-xl border border-natural-primary/20">
                  <Navigation className="w-5 h-5 text-natural-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold italic text-natural-text text-sm md:text-base">Commuter Secrets & Local Transit</h4>
                  <p className="text-[10px] text-natural-primary/60">How locals travel smoothly and cheaply</p>
                </div>
              </div>
              <span className="text-xs text-natural-accent font-extrabold">
                {expandedWisdom.transit ? "Collapse -" : "Expand +"}
              </span>
            </div>

            <AnimatePresence>
              {expandedWisdom.transit && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-natural-border/30 bg-natural-aside/5 p-5 text-xs text-natural-primary/95 font-medium leading-relaxed space-y-3"
                >
                  <p>
                    Local commutes are highly integrated. We suggest obtaining a digital <strong>Smart-Card Pass</strong> (e.g. Suica or Oyster equivalent) and adding it to your smartphone wallet for touchless, discount boarding at railway gates.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="bg-white p-3.5 rounded-xl border border-natural-border/40">
                      <span className="font-bold text-natural-accent block text-[10px] uppercase">Best Commuter Apps</span>
                      <p className="text-natural-primary/80 mt-1">
                        {localInsights?.localApps?.join(", ") || "Google Maps, Transit Transit, Regional Train Companion"}
                      </p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-natural-border/40">
                      <span className="font-bold text-natural-primary block text-[10px] uppercase">Fare Saving Advice</span>
                      <p className="text-natural-primary/80 mt-1">
                        Avoid local cabs during rush hours. Day-passes for underground trains often pay off after just three journeys.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. SIM Cards, Internet & Connectivity */}
          <div className="bg-white rounded-2xl border border-natural-border overflow-hidden shadow-sm">
            <div
              onClick={() => toggleWisdomCard("connectivity")}
              className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside/30 to-white hover:from-natural-aside/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-natural-primary/10 rounded-xl border border-natural-primary/20">
                  <Wifi className="w-5 h-5 text-natural-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold italic text-natural-text text-sm md:text-base">SIM Cards & Internet Connectivity</h4>
                  <p className="text-[10px] text-natural-primary/60">Keep your maps active and your connections stable</p>
                </div>
              </div>
              <span className="text-xs text-natural-accent font-extrabold">
                {expandedWisdom.connectivity ? "Collapse -" : "Expand +"}
              </span>
            </div>

            <AnimatePresence>
              {expandedWisdom.connectivity && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-natural-border/30 bg-natural-aside/5 p-5 text-xs text-natural-primary/95 font-medium leading-relaxed space-y-3"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-natural-text">eSIM is the Premium Choice:</span>
                    <p className="text-natural-primary/85 leading-relaxed">
                      {localInsights?.simCardRecommendations || "Purchase a local eSIM online prior to departure. Alternatively, physical tourist SIM cards can be purchased at the airport arrivals terminal."}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-natural-border/50 text-[10px]">
                    <span className="font-bold text-natural-accent block uppercase">Internet Availability:</span>
                    Free public Wi-Fi is reliable at central terminals and major cafes, but rural transit cars may drop signal. A backup pocket router or eSIM is highly recommended.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. Electrical Plugs, Currency & Local Laws */}
          <div className="bg-white rounded-2xl border border-natural-border overflow-hidden shadow-sm">
            <div
              onClick={() => toggleWisdomCard("laws")}
              className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside/30 to-white hover:from-natural-aside/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-natural-primary/10 rounded-xl border border-natural-primary/20">
                  <Zap className="w-5 h-5 text-natural-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold italic text-natural-text text-sm md:text-base">Electrical Adapters, ATM Fees & Local Laws</h4>
                  <p className="text-[10px] text-natural-primary/60">Practical device compatibility and cash points</p>
                </div>
              </div>
              <span className="text-xs text-natural-accent font-extrabold">
                {expandedWisdom.laws ? "Collapse -" : "Expand +"}
              </span>
            </div>

            <AnimatePresence>
              {expandedWisdom.laws && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-natural-border/30 bg-natural-aside/5 p-5 text-xs text-natural-primary/95 font-medium leading-relaxed"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[10px] uppercase">Electrical Plug Specs:</span>
                      <p className="text-natural-primary/80">
                        {destinationName.includes("Kyoto") || destinationName.includes("Japan") ? "Type A (two flat parallel pins), running at 100V. Universal adapter recommended." : "Dual-pin round plugs. Keep a high-capacity universal adapter packed."}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[10px] uppercase">Cash & ATMs:</span>
                      <p className="text-natural-primary/80">
                        {localInsights?.atmAdvice || "Avoid currency kiosks inside terminals. Utilize ATMs at major local supermarkets/convenience stores for flat, highly competitive rates."}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 5. Genuinely Hidden Gems & Local Traps */}
          <div className="bg-white rounded-2xl border border-natural-border overflow-hidden shadow-sm">
            <div
              onClick={() => toggleWisdomCard("gems")}
              className="p-5 flex items-center justify-between cursor-pointer bg-gradient-to-r from-natural-aside/30 to-white hover:from-natural-aside/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-natural-primary/10 rounded-xl border border-natural-primary/20">
                  <Sparkles className="w-5 h-5 text-natural-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold italic text-natural-text text-sm md:text-base">Expert Hidden Gems vs. Tourist Traps</h4>
                  <p className="text-[10px] text-natural-primary/60">Avoiding crowd swells and finding authentic regional retreats</p>
                </div>
              </div>
              <span className="text-xs text-natural-accent font-extrabold">
                {expandedWisdom.gems ? "Collapse -" : "Expand +"}
              </span>
            </div>

            <AnimatePresence>
              {expandedWisdom.gems && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-natural-border/30 bg-natural-aside/5 p-5 text-xs text-natural-primary/95 font-medium leading-relaxed space-y-4"
                >
                  <div className="space-y-2">
                    <span className="font-bold text-[#CD853F] block text-[10px] uppercase flex items-center gap-1">★ Hidden Treasures</span>
                    <ul className="space-y-1 list-disc pl-4">
                      {localInsights?.hiddenGems ? localInsights.hiddenGems.map((g, idx) => (
                        <li key={idx}><strong className="text-natural-text">{g.split(":")[0]}:</strong> {g.split(":")[1] || ""}</li>
                      )) : (
                        <li>Quiet residential temples on the northern slopes, best visited around sunset.</li>
                      )}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-natural-border/40">
                    <span className="font-bold text-[#C2704E] block text-[10px] uppercase flex items-center gap-1">⚠️ Tourist Traps to Avoid</span>
                    <ul className="space-y-1 list-disc pl-4 text-[#C2704E]/90">
                      {localInsights?.touristTraps ? localInsights.touristTraps.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      )) : (
                        <li>Central shopping malls with inflated prices during seasonal peak rushes.</li>
                      )}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* SUB TAB: SAFETY ADVISOR */}
      {subTab === "safety" && (
        <div id="safety-tab-content" className="space-y-6 animate-fade-in">
          {safety ? (
            <div className="space-y-6">
              {/* Core Safety Advisories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-none space-y-3 hover:border-natural-accent transition-colors">
                  <h5 className="font-serif italic font-bold text-natural-text text-sm flex items-center gap-1.5 uppercase tracking-wider">
                    💅 Women's Safety Guidelines
                  </h5>
                  <p className="text-natural-primary/85 leading-relaxed font-medium">{safety.womensSafety}</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-none space-y-3 hover:border-natural-accent transition-colors">
                  <h5 className="font-serif italic font-bold text-natural-text text-sm flex items-center gap-1.5 uppercase tracking-wider">
                    🌙 Nightlife & Night-Transit Safety
                  </h5>
                  <p className="text-natural-primary/85 leading-relaxed font-medium">{safety.nightSafety}</p>
                </div>
              </div>

              {/* Emergency Contacts card */}
              {localInsights?.emergencyNumbers && (
                <div className="bg-natural-primary text-white p-5 rounded-[24px] flex items-center justify-between shadow-sm">
                  <div>
                    <h5 className="font-serif italic font-bold text-[#E5D3B3] text-sm uppercase tracking-wider">Emergency Hotlines</h5>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2">
                      {localInsights.emergencyNumbers.map((num, idx) => (
                        <div key={idx} className="text-xs flex items-center gap-1.5 bg-[#8C8C64]/30 border border-[#8C8C64]/20 px-3 py-1 rounded">
                          <span className="text-natural-border font-medium">{num.label}:</span>
                          <span className="font-bold text-white flex items-center gap-1"><PhoneCall className="w-3 h-3 text-[#E5D3B3]" /> {num.number}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Precautions & medical facilities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-5 rounded-3xl border border-natural-border space-y-3">
                  <h5 className="font-serif italic font-bold text-natural-text text-sm">Primary Medical Facilities</h5>
                  <p className="text-natural-primary/85 leading-relaxed font-medium">{safety.medicalFacilities}</p>
                </div>

                <div className="bg-natural-aside/45 p-5 rounded-3xl border border-natural-border space-y-3">
                  <h5 className="font-serif italic font-bold text-natural-text text-sm flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-natural-accent" /> Important Precaution Checklist
                  </h5>
                  <ul className="space-y-1.5 text-natural-primary/85 list-disc pl-4 leading-normal font-medium">
                    {safety.precautions.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                    {safety.healthPrecautions && safety.healthPrecautions.map((hp, idx) => (
                      <li key={idx} className="text-natural-accent font-bold">Health precaution: {hp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-natural-primary/50 italic text-center p-8 bg-natural-aside/30 border border-natural-border rounded-xl">Safety advisory report pending.</p>
          )}
        </div>
      )}

      {/* SUB TAB: INTERACTIVE ROUTE MAP */}
      {subTab === "map" && (
        <div id="map-tab-content" className="space-y-6 animate-fade-in">
          {/* Top disclaimer */}
          <div className="bg-white p-5 rounded-3xl border border-natural-border flex flex-col md:flex-row gap-6">
            
            {/* Interactive Vector Map Screen */}
            <div className="flex-1 bg-natural-aside/50 border border-natural-border/70 rounded-2xl h-80 relative overflow-hidden flex items-center justify-center p-4">
              {/* Map grid lines simulation */}
              <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
              
              {/* Simulated visual paths (SVG vector connectors) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                {/* Path from Airport to Hotel */}
                <path d="M 50,220 Q 150,150 180,120" fill="none" stroke="#E5D3B3" strokeWidth="4" strokeDasharray="6,4" className="animate-dash" />
                {/* Path from Hotel to Attraction A */}
                <path d="M 180,120 Q 220,170 300,100" fill="none" stroke="#C2704E" strokeWidth="3" />
                {/* Path from Hotel to Attraction B */}
                <path d="M 180,120 Q 120,80 80,60" fill="none" stroke="#5A5A40" strokeWidth="3" />
              </svg>

              {/* Node 1: Airport */}
              <div
                onClick={() => setSelectedMapNode("airport")}
                className={`absolute cursor-pointer p-2.5 rounded-xl border flex items-center gap-1.5 shadow-sm transition-all hover:scale-105 bottom-8 left-12 ${
                  selectedMapNode === "airport" ? "bg-natural-primary text-white border-natural-accent" : "bg-white border-natural-border text-natural-primary"
                }`}
              >
                <Plane className="w-4 h-4 text-natural-accent" />
                <span className="text-[10px] font-bold">Terminal Ingress</span>
              </div>

              {/* Node 2: Hotel (Center Hub) */}
              <div
                onClick={() => setSelectedMapNode("hotel")}
                className={`absolute cursor-pointer p-3 rounded-xl border flex items-center gap-1.5 shadow-md transition-all hover:scale-105 top-28 left-40 ${
                  selectedMapNode === "hotel" ? "bg-natural-primary text-white border-natural-accent" : "bg-white border-natural-border text-natural-primary"
                }`}
              >
                <Hotel className="w-4.5 h-4.5 text-natural-accent" />
                <span className="text-xs font-extrabold">Primary Hotel Hub</span>
              </div>

              {/* Node 3: Landmark/Attraction A */}
              <div
                onClick={() => setSelectedMapNode("landmark-a")}
                className={`absolute cursor-pointer p-2.5 rounded-xl border flex items-center gap-1.5 shadow-sm transition-all hover:scale-105 top-12 right-12 ${
                  selectedMapNode === "landmark-a" ? "bg-natural-primary text-white border-natural-accent" : "bg-white border-natural-border text-natural-primary"
                }`}
              >
                <Landmark className="w-4 h-4 text-natural-accent" />
                <span className="text-[10px] font-bold">Attraction Alpha</span>
              </div>

              {/* Node 4: Scenic Spot B */}
              <div
                onClick={() => setSelectedMapNode("landmark-b")}
                className={`absolute cursor-pointer p-2.5 rounded-xl border flex items-center gap-1.5 shadow-sm transition-all hover:scale-105 top-8 left-8 ${
                  selectedMapNode === "landmark-b" ? "bg-natural-primary text-white border-natural-accent" : "bg-white border-natural-border text-natural-primary"
                }`}
              >
                <Compass className="w-4 h-4 text-natural-accent" />
                <span className="text-[10px] font-bold">Scenic Beta</span>
              </div>

              {/* Map Instructions */}
              <div className="absolute top-2.5 left-2.5 bg-white/95 px-2.5 py-1 rounded-lg border border-natural-border/70 text-[9px] font-bold tracking-tight shadow-sm text-natural-primary flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-natural-accent" /> Click map nodes to inspect commutes
              </div>
            </div>

            {/* Sidebar Details Panel */}
            <div className="w-full md:w-64 space-y-4 flex-shrink-0">
              <h5 className="font-serif italic font-bold text-natural-text text-sm">Node Information</h5>
              
              <AnimatePresence mode="wait">
                {selectedMapNode === "airport" && (
                  <motion.div
                    key="airport"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-4 bg-natural-aside/40 rounded-xl border border-natural-border/60 space-y-3.5 text-xs font-medium"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[11px] uppercase tracking-wider text-natural-accent">Arrival Terminal</span>
                      <p className="text-natural-primary leading-normal">
                        Your logical entry node. Located approximately 42km south-west of the hotel hub.
                      </p>
                    </div>
                    <div className="space-y-1 text-[10px] border-t border-natural-border/30 pt-2 text-natural-primary/80">
                      <div>🚗 <strong>Cab commute:</strong> 45 mins | Est: $85</div>
                      <div>🚆 <strong>Express train:</strong> 35 mins | Est: $18</div>
                    </div>
                  </motion.div>
                )}

                {selectedMapNode === "hotel" && (
                  <motion.div
                    key="hotel"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-4 bg-natural-aside/40 rounded-xl border border-natural-border/60 space-y-3.5 text-xs font-medium"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[11px] uppercase tracking-wider text-natural-accent">Central Lodging Hub</span>
                      <p className="text-natural-primary leading-normal">
                        Your base stays (such as {accommodations?.[0]?.name || "Boutique Ryokan/Hotel"}). Configured inside neighborhood: <strong>{accommodations?.[0]?.neighborhood || "Central District"}</strong>.
                      </p>
                    </div>
                    <div className="space-y-1 text-[10px] border-t border-natural-border/30 pt-2 text-natural-primary/80">
                      <div>🍿 <strong>Walkability index:</strong> Exceptional (9.5/10)</div>
                      <div>🍛 <strong>Nearby Dining:</strong> Over 12 local food stalls within 300 meters.</div>
                    </div>
                  </motion.div>
                )}

                {selectedMapNode === "landmark-a" && (
                  <motion.div
                    key="landmark-a"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-4 bg-natural-aside/40 rounded-xl border border-natural-border/60 space-y-3.5 text-xs font-medium"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[11px] uppercase tracking-wider text-natural-accent">Historical Landmark Alpha</span>
                      <p className="text-natural-primary leading-normal">
                        Historical temples and bamboo groves. Highlighted in Day 1 Morning schedule.
                      </p>
                    </div>
                    <div className="space-y-1 text-[10px] border-t border-natural-border/30 pt-2 text-natural-primary/80">
                      <div>🚌 <strong>Transit:</strong> Board Bus 205 directly from central hotel hub (12 mins)</div>
                      <div>📸 <strong>Photography peak:</strong> 09:30 AM before tourist swell.</div>
                    </div>
                  </motion.div>
                )}

                {selectedMapNode === "landmark-b" && (
                  <motion.div
                    key="landmark-b"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-4 bg-natural-aside/40 rounded-xl border border-natural-border/60 space-y-3.5 text-xs font-medium"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-natural-text block text-[11px] uppercase tracking-wider text-natural-accent">Scenic Beta Spot</span>
                      <p className="text-natural-primary leading-normal">
                        High altitude panorama overlook. Highlights include sunset vistas and regional tea houses.
                      </p>
                    </div>
                    <div className="space-y-1 text-[10px] border-t border-natural-border/30 pt-2 text-natural-primary/80">
                      <div>🚡 <strong>Transit:</strong> Mountain cablecar or local hiking path (25 mins)</div>
                      <div>🍵 <strong>Rest spot:</strong> Traditional Matcha tea houses on the summit.</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Tips */}
              <div className="bg-natural-aside p-3 rounded-xl border border-natural-border text-[10px] font-medium leading-normal text-natural-primary/80 flex items-start gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-natural-accent flex-shrink-0" />
                <span>Daily GPS loops are compiled inside the Itinerary Board collapsible segments.</span>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
