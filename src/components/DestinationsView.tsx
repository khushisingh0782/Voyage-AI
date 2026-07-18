import React, { useState } from "react";
import { DestinationSuggestion } from "../types";
import {
  CheckCircle, Info, Compass, ChevronDown, ChevronUp, Star, Sun, Clock,
  Users, Flame, Landmark, Heart, Bookmark, ArrowRight, CloudSun
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DestinationsViewProps {
  suggestions: DestinationSuggestion[];
  onSelectDestination: (name: string) => void;
  onSendMessage?: (text: string) => void;
}

// Background images mapping
const getDestinationImage = (name: string) => {
  const norm = name.toLowerCase();
  if (norm.includes("kyoto") || norm.includes("japan")) {
    return "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=500&q=80";
  }
  if (norm.includes("interlaken") || norm.includes("switzerland") || norm.includes("swiss")) {
    return "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=500&q=80";
  }
  if (norm.includes("ubud") || norm.includes("bali")) {
    return "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=500&q=80";
  }
  if (norm.includes("amalfi") || norm.includes("italy")) {
    return "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=500&q=80";
  }
  if (norm.includes("reykjavik") || norm.includes("iceland")) {
    return "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=500&q=80";
  }
  return "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=500&q=80"; // Default beautiful travel photo
};

export default function DestinationsView({
  suggestions,
  onSelectDestination,
  onSendMessage,
}: DestinationsViewProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [saved, setSaved] = useState<Record<number, boolean>>({});

  if (!suggestions || suggestions.length === 0) {
    return (
      <div id="destinations-empty-state" className="bg-white rounded-3xl border border-natural-border p-8 text-center flex flex-col items-center justify-center space-y-3">
        <Compass className="w-12 h-12 text-natural-primary/30 animate-spin-slow" />
        <h3 className="font-serif italic font-bold text-natural-text text-lg">Curating Destinations...</h3>
        <p className="text-sm text-natural-primary/80 max-w-sm leading-relaxed">
          Start chatting with TravelGPT to state your vibe, budget, or favorite styles, and I will generate personalized world destinations for you.
        </p>
      </div>
    );
  }

  const toggleFavorite = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleSaved = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSaved(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleExplore = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSendMessage) {
      onSendMessage(`Tell me more about exploring ${name}, including unique dining and transit ideas!`);
    }
  };

  return (
    <div id="destinations-view-container" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Flame className="w-4 h-4 animate-pulse" /> Hot Blueprints
          </span>
          <h3 className="font-serif italic font-bold text-natural-text text-xl">Curated Destinations</h3>
          <p className="text-xs text-natural-primary/60">Ranked by your traveler match score</p>
        </div>
        <div className="bg-natural-accent/15 text-natural-accent border border-natural-accent/25 px-3.5 py-1.5 rounded-full font-bold text-xs">
          {suggestions.length} Recommendations
        </div>
      </div>

      <div className="space-y-4">
        {suggestions.map((dest, idx) => {
          const isExpanded = expandedIndex === idx;
          const bgImg = getDestinationImage(dest.name);
          const isFav = !!favorites[idx];
          const isSaved = !!saved[idx];

          return (
            <div
              key={idx}
              id={`destination-card-${idx}`}
              className={`bg-white rounded-[28px] border transition-all duration-300 shadow-sm overflow-hidden ${
                isExpanded ? "border-natural-accent ring-4 ring-natural-accent/10" : "border-natural-border/70"
              }`}
            >
              {/* Header card block with high-quality landscape photo */}
              <div
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="cursor-pointer relative overflow-hidden group"
              >
                {/* Visual Image Backdrop */}
                <div className="h-44 md:h-52 w-full relative overflow-hidden">
                  <img
                    src={bgImg}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                </div>

                {/* Badges on overlay */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-natural-primary/90 text-white border border-natural-accent/40 px-2.5 py-1 rounded-full text-[9px] font-bold shadow-sm backdrop-blur-sm flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#E5D3B3] fill-[#E5D3B3]" />
                    <span>AI Index: {(dest.matchScore / 10).toFixed(1)}/10</span>
                  </span>
                  
                  <span className="bg-emerald-600/95 text-white px-2.5 py-1 rounded-full text-[9px] font-bold shadow-sm backdrop-blur-sm flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    <span>Trending Choice</span>
                  </span>
                </div>

                {/* Quick actions bookmark/heart overlay */}
                <div className="absolute top-4 right-4 flex gap-1.5">
                  <button
                    id={`fav-btn-${idx}`}
                    onClick={(e) => toggleFavorite(idx, e)}
                    className={`p-2 rounded-full border shadow-sm transition-all backdrop-blur-sm ${
                      isFav 
                        ? "bg-rose-500 border-rose-600 text-white" 
                        : "bg-white/90 border-white/40 text-rose-500 hover:scale-110"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                  </button>
                  <button
                    id={`save-btn-${idx}`}
                    onClick={(e) => toggleSaved(idx, e)}
                    className={`p-2 rounded-full border shadow-sm transition-all backdrop-blur-sm ${
                      isSaved 
                        ? "bg-natural-accent border-natural-accent text-white" 
                        : "bg-white/90 border-white/40 text-natural-primary hover:scale-110"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
                  </button>
                </div>

                {/* Bottom title info on image overlay */}
                <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold opacity-75">Curated Destination Suggestion</span>
                    <h4 className="text-xl md:text-2xl font-serif italic font-bold leading-none">{dest.name}</h4>
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <span className="text-[9px] uppercase tracking-wider opacity-60 block">Est. Cost</span>
                    <span className="text-sm font-bold text-[#E5D3B3]">{dest.averageBudget}</span>
                  </div>
                </div>
              </div>

              {/* Expansion block */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden border-t border-natural-border/50 bg-natural-aside/10"
                  >
                    <div className="p-6 space-y-6 text-sm">
                      {/* Summary of Match justification */}
                      <div className="bg-white p-4 rounded-2xl border border-natural-border/50 shadow-sm flex gap-3 items-start">
                        <Info className="w-5 h-5 text-natural-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-[10px] text-natural-primary/60 uppercase block">Why TravelGPT recommends {dest.name}:</span>
                          <p className="text-xs text-natural-primary leading-relaxed font-medium mt-1">
                            {dest.whyMatches}
                          </p>
                        </div>
                      </div>

                      {/* Grid key facts */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 flex items-center gap-3 shadow-sm">
                          <CloudSun className="w-4 h-4 text-natural-accent flex-shrink-0" />
                          <div>
                            <span className="text-[9px] text-natural-primary/50 block font-semibold uppercase">Weather & Months</span>
                            <span className="text-xs text-natural-text font-bold">{dest.bestTimeToVisit}</span>
                            <span className="text-[10px] text-natural-primary/70 block leading-tight mt-0.5">{dest.weather}</span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 flex items-center gap-3 shadow-sm">
                          <Clock className="w-4 h-4 text-natural-accent flex-shrink-0" />
                          <div>
                            <span className="text-[9px] text-natural-primary/50 block font-semibold uppercase">Ideal Duration</span>
                            <span className="text-xs text-natural-text font-bold">{dest.idealDuration}</span>
                            <span className="text-[10px] text-natural-primary/70 block leading-tight mt-0.5">{dest.flightDuration} travel</span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 flex items-center gap-3 shadow-sm">
                          <Users className="w-4 h-4 text-natural-accent flex-shrink-0" />
                          <div>
                            <span className="text-[9px] text-natural-primary/50 block font-semibold uppercase">Crowds & Vibe</span>
                            <span className="text-xs text-natural-text font-bold">{dest.crowdLevel} Crowds</span>
                            <span className="text-[10px] text-natural-primary/70 block leading-tight mt-0.5">{dest.difficulty} Vibe</span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-natural-border/50 flex items-center gap-3 shadow-sm">
                          <Info className="w-4 h-4 text-natural-accent flex-shrink-0" />
                          <div>
                            <span className="text-[9px] text-natural-primary/50 block font-semibold uppercase">Visa & Safety</span>
                            <span className="text-xs text-natural-text font-bold">{dest.visaRequirements}</span>
                            <span className="text-[10px] text-natural-primary/70 block leading-tight mt-0.5">{dest.safety}</span>
                          </div>
                        </div>
                      </div>

                      {/* Experiences & Famous attractions */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-natural-border/50 space-y-2.5 shadow-sm">
                          <h5 className="font-bold text-natural-primary text-[10px] flex items-center gap-1.5 uppercase tracking-wider">
                            <Landmark className="w-4 h-4 text-natural-accent" /> Famous attractions & Experiences
                          </h5>
                          <ul className="space-y-1.5">
                            {dest.topExperiences.map((exp, eIdx) => (
                              <li key={eIdx} className="text-xs text-natural-text/90 flex items-start gap-1.5 leading-normal font-medium">
                                <span className="text-natural-accent font-bold">•</span>
                                <span>{exp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-white p-4 rounded-xl border border-natural-border/50 space-y-2.5 shadow-sm">
                          <h5 className="font-bold text-natural-primary text-[10px] flex items-center gap-1.5 uppercase tracking-wider">
                            <Compass className="w-4 h-4 text-natural-accent" /> Hidden Gems (Curated)
                          </h5>
                          <ul className="space-y-1.5">
                            {dest.hiddenGems.map((gem, gIdx) => (
                              <li key={gIdx} className="text-xs text-natural-text/90 flex items-start gap-1.5 leading-normal font-medium">
                                <span className="text-natural-accent font-bold">•</span>
                                <span>{gem}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Pros & Cons */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-emerald-50/25 p-4 rounded-xl border border-emerald-100 space-y-2">
                          <h5 className="font-bold text-emerald-800 text-[10px] flex items-center gap-1.5 uppercase tracking-wider">
                            👍 Advantages & Pros
                          </h5>
                          <ul className="space-y-1.5 text-xs text-emerald-800 leading-normal font-medium">
                            {dest.advantages.map((adv, aIdx) => (
                              <li key={aIdx} className="flex items-start gap-1.5">
                                <span>✓</span>
                                <span>{adv}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-rose-50/15 p-4 rounded-xl border border-rose-100 space-y-2">
                          <h5 className="font-bold text-rose-800 text-[10px] flex items-center gap-1.5 uppercase tracking-wider">
                            👎 Disadvantages & Trade-offs
                          </h5>
                          <ul className="space-y-1.5 text-xs text-rose-800 leading-normal font-medium">
                            {dest.disadvantages.map((dis, dIdx) => (
                              <li key={dIdx} className="flex items-start gap-1.5">
                                <span>×</span>
                                <span>{dis}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Call To Action button to select */}
                      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-natural-border/60 pt-5 gap-3">
                        <div className="flex gap-2">
                          <button
                            id={`explore-dest-btn-${idx}`}
                            onClick={(e) => handleExplore(dest.name, e)}
                            className="px-4 py-2 bg-natural-aside hover:bg-natural-accent/15 border border-natural-border text-natural-primary hover:text-natural-accent rounded-xl text-xs font-bold transition-all active:scale-95"
                          >
                            Ask to Explore
                          </button>
                        </div>
                        <button
                          id={`finalize-btn-${idx}`}
                          onClick={() => onSelectDestination(dest.name)}
                          className="px-5 py-2.5 rounded-xl bg-natural-accent hover:bg-natural-primary text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-2 active:scale-95"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Finalize {dest.name} & Create Plan
                        </button>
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
