export enum BudgetCategory {
  BACKPACKER = "Backpacker",
  BUDGET = "Budget",
  MID_RANGE = "Mid-range",
  PREMIUM = "Premium",
  LUXURY = "Luxury",
  ULTRA_LUXURY = "Ultra Luxury"
}

export interface TravelProfile {
  departureCity: string;
  destination: string;
  dates: string;
  durationDays: number;
  travelers: {
    type: "Solo" | "Couple" | "Family" | "Friends" | "Business";
    adults: number;
    children: number;
    infants: number;
    seniors: number;
    pets: boolean;
  };
  budget: {
    category: BudgetCategory;
    totalAmount?: number;
    perPersonAmount?: number;
  };
  travelStyle: string[]; // e.g. Adventure, Relaxation, Culture, Nature, Food
  interests: string[]; // e.g. Museums, Street Food, Hiking
  accommodations: {
    type: string[]; // e.g. Hotels, Hostels, Resorts
    requiredAmenities: string[];
    preferredArea?: string;
  };
  transportation: {
    preferred: string[]; // e.g. Flights, Train, Rental Car
  };
  food: {
    preferences: string[]; // e.g. Vegetarian, Vegan, Halal, Kosher
    allergies: string[];
    style: string[]; // e.g. Fine dining, Street food
  };
  accessibility: {
    wheelchair: boolean;
    seniorFriendly: boolean;
    childFriendly: boolean;
    mobilityAssistance: boolean;
  };
}

export interface DestinationSuggestion {
  name: string;
  matchScore: number; // 0 - 100
  whyMatches: string;
  bestTimeToVisit: string;
  weather: string;
  averageBudget: string;
  flightDuration: string;
  idealDuration: string;
  crowdLevel: "Low" | "Medium" | "High";
  visaRequirements: string;
  safety: string;
  topExperiences: string[];
  hiddenGems: string[];
  advantages: string[];
  disadvantages: string[];
  difficulty: "Easy" | "Moderate" | "Challenging";
}

export interface ActivitySlot {
  timeSlot: "Morning" | "Afternoon" | "Evening" | "Night";
  activityName: string;
  description: string;
  location: string;
  travelTime?: string;
  walkingDistance?: string;
  photographySpot?: string;
  costEstimate?: string;
  openingHours?: string;
  bookingRecommendation?: string;
  energyLevel: "Low" | "Medium" | "High";
}

export interface ItineraryDay {
  dayNumber: number;
  theme: string;
  morning: ActivitySlot;
  afternoon: ActivitySlot;
  evening: ActivitySlot;
  night: ActivitySlot;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    coffeeBreak?: string;
    restPeriods?: string;
  };
  alternatives: {
    rainBackup: string;
    luxuryUpgrade: string;
    budgetSaver: string;
    familyFriendlyOption?: string;
    soloOption?: string;
  };
}

export interface Itinerary {
  days: ItineraryDay[];
}

export interface BudgetBreakdown {
  flights: number;
  hotels: number;
  transportation: number;
  food: number;
  activities: number;
  shopping: number;
  insurance: number;
  visa: number;
  taxes: number;
  internet: number;
  emergencyFund: number;
  miscellaneous: number;
  currency: string;
  savingSuggestions: string[];
  luxuryUpgrades: string[];
  budgetOptimizationTips: string[];
}

export interface AccommodationOption {
  name: string;
  type: string;
  neighborhood: string;
  priceRange: string;
  rating: string;
  walkability: string;
  safetyRating: string;
  publicTransportAccess: string;
  whyFits: string;
  amenities: string[];
}

export interface FoodOption {
  name: string;
  type: "Breakfast" | "Lunch" | "Dinner" | "Street Food" | "Dessert" | "Coffee Shop" | "Fine Dining";
  cuisine: string;
  specialty: string;
  priceRange: string;
  location: string;
  reservationNeeded: boolean;
  veganVegetarianOptions: boolean;
}

export interface TransportationGuide {
  localOptions: {
    type: string;
    cost: string;
    comfort: "Low" | "Medium" | "High";
    reliability: "Low" | "Medium" | "High";
    convenience: "Low" | "Medium" | "High";
    scenicValue: string;
  }[];
  transfers: string;
  tips: string[];
}

export interface PackingItem {
  name: string;
  category: "Clothing" | "Toiletries" | "Electronics" | "Documents" | "Medication" | "Emergency" | "Other";
  packed: boolean;
}

export interface LocalInsights {
  hiddenGems: string[];
  touristTraps: string[];
  scamAwareness: string[];
  localEtiquette: string[];
  culturalCustoms: string[];
  emergencyNumbers: { label: string; number: string }[];
  bestSunriseSpots: string[];
  bestSunsetSpots: string[];
  localApps: string[];
  simCardRecommendations: string;
  atmAdvice: string;
}

export interface SafetyAdvisory {
  womensSafety: string;
  nightSafety: string;
  transportationSafety: string;
  medicalFacilities: string;
  precautions: string[];
  healthPrecautions: string[];
}

export interface ChatResponse {
  reply: string;
  profile: TravelProfile;
  destinations?: DestinationSuggestion[];
  itinerary?: Itinerary;
  budget?: BudgetBreakdown;
  accommodations?: AccommodationOption[];
  food?: FoodOption[];
  transportationPlanner?: TransportationGuide;
  packingList?: PackingItem[];
  localInsights?: LocalInsights;
  safety?: SafetyAdvisory;
}

export interface Message {
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}
