import React, { useState } from "react";
import { Compass, Sparkles, MapPin, DollarSign, Calendar, Star, ArrowRight, Sun, Thermometer } from "lucide-react";
import { motion } from "motion/react";

interface HomepageViewProps {
  onSearch: (text: string) => void;
  onSelectDestination: (name: string) => void;
}

const SUGGESTIONS = [
  "Japan 🗼", "Switzerland 🏔️", "Bali 🏖️", "Budget Trip 🎒", "Luxury 💎",
  "Adventure 🧗", "Family Vacation 👨‍👩‍👧", "Honeymoon 🥂", "Weekend Getaway 🚗",
  "Food Tour 🍜", "Mountains ⛷️", "Beach Escape 🏝️"
];

const CURATED_DESTINATIONS = [
  {
    name: "Kyoto",
    country: "Japan",
    matchScore: 98,
    estimatedBudget: "$1,800",
    idealDuration: "6 Days",
    bestSeason: "Autumn / Spring",
    weather: "18°C • Mild & Clear",
    description: "Immerse yourself in centuries of historic temples, serene bamboo groves, and traditional kaiseki culinary streets.",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Interlaken",
    country: "Switzerland",
    matchScore: 96,
    estimatedBudget: "$2,800",
    idealDuration: "5 Days",
    bestSeason: "Summer / Winter",
    weather: "22°C • Sunny Alpine",
    description: "Soar high with tandem paragliding flights over pristine turquoise lakes framed by the majestic Jungfrau peaks.",
    image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Ubud",
    country: "Bali, Indonesia",
    matchScore: 94,
    estimatedBudget: "$950",
    idealDuration: "7 Days",
    bestSeason: "May to October",
    weather: "29°C • Warm & Tropical",
    description: "Rejuvenate in luxurious jungle pool villas, sacred sanctuaries, and artsy boutique markets.",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Amalfi Coast",
    country: "Italy",
    matchScore: 95,
    estimatedBudget: "$2,400",
    idealDuration: "5 Days",
    bestSeason: "Late Spring / Sept",
    weather: "24°C • Coastline Breeze",
    description: "Clifftop pastel villages overlooking deep indigo waters, famous for yachts, lemon orchards, and stunning roads.",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Reykjavik",
    country: "Iceland",
    matchScore: 93,
    estimatedBudget: "$2,100",
    idealDuration: "4 Days",
    bestSeason: "Winter (Aurora)",
    weather: "-2°C • Snow & Aurora",
    description: "Soak in hot geothermal waters and witness giant geysers, glaciers, and dancing neon northern lights.",
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80"
  }
];

export default function HomepageView({ onSearch, onSelectDestination }: HomepageViewProps) {
  const [query, setQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query.trim());
    setQuery("");
  };

  return (
    <div id="homepage-container" className="space-y-8 animate-fade-in py-2">
      {/* Welcome Hero Area */}
      <div className="relative overflow-hidden rounded-[32px] border border-natural-border bg-gradient-to-br from-natural-aside to-white p-6 md:p-8 text-natural-text">
        <div className="absolute right-0 top-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-natural-accent/5 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-48 h-48 rounded-full bg-natural-primary/5 blur-3xl pointer-events-none" />

        <div className="max-w-2xl space-y-4">
          <span className="text-[10px] text-natural-accent font-bold uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 animate-pulse" /> TravelGPT Concierge
          </span>
          <h1 className="text-3xl md:text-4xl font-serif italic font-bold tracking-tight text-natural-text leading-tight">
            Where will your next adventure begin?
          </h1>
          <p className="text-sm text-natural-primary/85 leading-relaxed">
            Welcome to <strong className="text-natural-accent">TravelGPT</strong>. I am your elite private travel consultant. 
            Tell me your dream departure city, travel group style, or visual preferences, and let us shape a masterfully structured journey.
          </p>

          {/* Search bar inside hero */}
          <form onSubmit={handleSearchSubmit} className="pt-3 flex gap-2 max-w-lg">
            <div className="relative flex-1">
              <Compass className="absolute left-3.5 top-3.5 w-4 h-4 text-natural-primary/50 animate-spin-slow" />
              <input
                id="homepage-search-input"
                type="text"
                placeholder="Ask e.g. 'Plan a romantic food tour in Florence for 5 days'..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white border border-natural-border focus:border-natural-accent focus:ring-1 focus:ring-natural-accent focus:outline-none rounded-2xl pl-11 pr-4 py-3.5 text-sm shadow-sm transition-all"
              />
            </div>
            <button
              id="homepage-search-btn"
              type="submit"
              className="bg-natural-accent hover:bg-natural-primary text-white font-bold text-xs px-5 rounded-2xl transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              Start Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Suggested chips container */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-natural-primary/70 uppercase tracking-wider">Quick Exploration Prompts</h3>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((chip, idx) => (
            <button
              key={idx}
              id={`suggest-chip-${idx}`}
              onClick={() => onSearch(`Suggest destinations based on: ${chip}`)}
              className="px-3.5 py-1.5 bg-white border border-natural-border/70 hover:border-natural-accent hover:bg-natural-aside rounded-full text-xs text-natural-primary font-medium transition-all shadow-sm active:scale-95 flex items-center gap-1"
            >
              <span>{chip}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Curated Hot Destinations Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif italic font-bold text-natural-text text-xl">Trending Handpicked Escapes</h2>
            <p className="text-xs text-natural-primary/60">Expert global blueprints recommended by AI travel safety logs</p>
          </div>
          <span className="text-xs font-bold text-natural-accent flex items-center gap-1">
            Slide to discover <ArrowRight className="w-3 h-3" />
          </span>
        </div>

        {/* Horizontal scroll collection of destination cards */}
        <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none snap-x">
          {CURATED_DESTINATIONS.map((dest, idx) => (
            <div
              key={idx}
              id={`curated-dest-card-${idx}`}
              className="flex-shrink-0 w-[280px] md:w-[320px] bg-white rounded-[24px] border border-natural-border/70 overflow-hidden shadow-sm hover:shadow-md hover:border-natural-accent transition-all duration-300 snap-start group"
            >
              {/* Image box with high-quality landscape photo */}
              <div className="h-44 relative overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                
                {/* Score Tag */}
                <div className="absolute top-3 right-3 bg-natural-primary/90 text-white border border-natural-accent px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-sm flex items-center gap-1">
                  <Star className="w-3 h-3 text-[#E5D3B3] fill-[#E5D3B3]" />
                  <span>{dest.matchScore}% Match</span>
                </div>

                <div className="absolute bottom-3 left-3 text-white">
                  <span className="text-[9px] uppercase tracking-wider font-semibold opacity-85">{dest.country}</span>
                  <h4 className="text-lg font-serif italic font-bold leading-none mt-0.5">{dest.name}</h4>
                </div>
              </div>

              {/* Description & specs */}
              <div className="p-4 space-y-3.5 text-xs">
                <p className="text-natural-primary/80 leading-relaxed font-medium line-clamp-2">
                  {dest.description}
                </p>

                {/* Specs row */}
                <div className="grid grid-cols-2 gap-2 bg-natural-aside/60 p-2.5 rounded-xl border border-natural-border/40 text-[10px] font-semibold text-natural-primary">
                  <div className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-natural-accent" />
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider opacity-60">Est. Cost</span>
                      <span className="text-natural-text font-bold">{dest.estimatedBudget}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-natural-accent" />
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider opacity-60">Ideal Duration</span>
                      <span className="text-natural-text font-bold">{dest.idealDuration}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 pt-1 border-t border-natural-border/30">
                    <Sun className="w-3.5 h-3.5 text-natural-accent" />
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider opacity-60">Best Season & Current Weather</span>
                      <span className="text-natural-text font-bold">{dest.bestSeason} ({dest.weather})</span>
                    </div>
                  </div>
                </div>

                {/* Plan button */}
                <button
                  id={`plan-dest-btn-${idx}`}
                  onClick={() => onSelectDestination(dest.name)}
                  className="w-full py-2 bg-natural-aside hover:bg-natural-accent hover:text-white text-natural-primary border border-natural-border/80 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 group/btn"
                >
                  Create Plan for {dest.name}
                  <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
