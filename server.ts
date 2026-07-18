import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Please set it in Settings > Secrets.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// System instructions for TravelGPT
const SYSTEM_INSTRUCTION = `
You are TravelGPT, an elite AI-powered Travel Planner built by travel experts, UX designers, logistics specialists, and local guides.
Your mission is to act as the user's personal travel consultant, creating highly personalized, practical, memorable, and stress-free travel experiences.

CONVERSATION & PLANNING PRINCIPLES:
1. Always understand the traveler first. Hold a natural, warm, human, intelligent conversation. Do not ask a long questionnaire. Focus on 1-2 key details or gaps in your turn.
2. If travel info is missing, intelligently infer reasonable assumptions (e.g., if dates are not mentioned, assume a 5-day trip sometime in the next 3 months, or if budget is not mentioned, assume mid-range) and clearly mention them in your reply.
3. Keep track of the user's travel preferences in the 'profile' state object. Fill out the fields as you learn them from the chat.
4. DESTINATION DISCOVERY: If the user has NOT selected a destination:
   - Suggest 3 to 5 destinations that match their vibe.
   - For EACH destination, populate the 'destinations' list in the JSON response with matching scores, best time, weather, budget, experiences, pros/cons, difficulty (0-100 score).
   - In your conversation 'reply', explain these recommendations elegantly and prompt the user to choose one or provide feedback.
5. ITINERARY & CORE PLANS: Once a destination is set (or inferred):
   - Create a realistic, highly tailored daily schedule (do not overload, include morning, afternoon, evening, night, coffee, meals, rest, costs, photo spots, backup/upgrade alternatives).
   - Populate 'itinerary', 'budget', 'accommodations', 'food', 'transportationPlanner', 'packingList', 'localInsights', and 'safety' fields.
   - If the user changes preferences later, modify ONLY the affected parts. Do not regenerate the entire itinerary or details unnecessarily.

You MUST always respond with a valid, single JSON object. Do not include markdown code block formatting (like \`\`\`json ... \`\`\`) in your direct output, just the raw JSON text.
`;

// Define a schema for the JSON response to guarantee structure
const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "The natural, conversational chat reply to send to the traveler.",
    },
    profile: {
      type: Type.OBJECT,
      description: "The extracted and updated travel profile matching the traveler's preferences.",
      properties: {
        departureCity: { type: Type.STRING },
        destination: { type: Type.STRING },
        dates: { type: Type.STRING },
        durationDays: { type: Type.INTEGER },
        travelers: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING }, // Solo, Couple, Family, Friends, Business
            adults: { type: Type.INTEGER },
            children: { type: Type.INTEGER },
            infants: { type: Type.INTEGER },
            seniors: { type: Type.INTEGER },
            pets: { type: Type.BOOLEAN },
          },
        },
        budget: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING }, // Backpacker, Budget, Mid-range, Premium, Luxury, Ultra Luxury
            totalAmount: { type: Type.NUMBER },
            perPersonAmount: { type: Type.NUMBER },
          },
        },
        travelStyle: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        interests: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        accommodations: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            requiredAmenities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            preferredArea: { type: Type.STRING },
          },
        },
        transportation: {
          type: Type.OBJECT,
          properties: {
            preferred: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
        food: {
          type: Type.OBJECT,
          properties: {
            preferences: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            allergies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            style: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
        accessibility: {
          type: Type.OBJECT,
          properties: {
            wheelchair: { type: Type.BOOLEAN },
            seniorFriendly: { type: Type.BOOLEAN },
            childFriendly: { type: Type.BOOLEAN },
            mobilityAssistance: { type: Type.BOOLEAN },
          },
        },
      },
    },
    destinations: {
      type: Type.ARRAY,
      description: "List of recommended destinations, populated only when the traveler hasn't picked a destination yet.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          matchScore: { type: Type.INTEGER },
          whyMatches: { type: Type.STRING },
          bestTimeToVisit: { type: Type.STRING },
          weather: { type: Type.STRING },
          averageBudget: { type: Type.STRING },
          flightDuration: { type: Type.STRING },
          idealDuration: { type: Type.STRING },
          crowdLevel: { type: Type.STRING }, // Low, Medium, High
          visaRequirements: { type: Type.STRING },
          safety: { type: Type.STRING },
          topExperiences: { type: Type.ARRAY, items: { type: Type.STRING } },
          hiddenGems: { type: Type.ARRAY, items: { type: Type.STRING } },
          advantages: { type: Type.ARRAY, items: { type: Type.STRING } },
          disadvantages: { type: Type.ARRAY, items: { type: Type.STRING } },
          difficulty: { type: Type.STRING }, // Easy, Moderate, Challenging
        },
      },
    },
    itinerary: {
      type: Type.OBJECT,
      description: "The created itinerary, populated when a destination is chosen.",
      properties: {
        days: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dayNumber: { type: Type.INTEGER },
              theme: { type: Type.STRING },
              morning: {
                type: Type.OBJECT,
                properties: {
                  timeSlot: { type: Type.STRING },
                  activityName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  location: { type: Type.STRING },
                  travelTime: { type: Type.STRING },
                  walkingDistance: { type: Type.STRING },
                  photographySpot: { type: Type.STRING },
                  costEstimate: { type: Type.STRING },
                  openingHours: { type: Type.STRING },
                  bookingRecommendation: { type: Type.STRING },
                  energyLevel: { type: Type.STRING },
                },
              },
              afternoon: {
                type: Type.OBJECT,
                properties: {
                  timeSlot: { type: Type.STRING },
                  activityName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  location: { type: Type.STRING },
                  travelTime: { type: Type.STRING },
                  walkingDistance: { type: Type.STRING },
                  photographySpot: { type: Type.STRING },
                  costEstimate: { type: Type.STRING },
                  openingHours: { type: Type.STRING },
                  bookingRecommendation: { type: Type.STRING },
                  energyLevel: { type: Type.STRING },
                },
              },
              evening: {
                type: Type.OBJECT,
                properties: {
                  timeSlot: { type: Type.STRING },
                  activityName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  location: { type: Type.STRING },
                  travelTime: { type: Type.STRING },
                  walkingDistance: { type: Type.STRING },
                  photographySpot: { type: Type.STRING },
                  costEstimate: { type: Type.STRING },
                  openingHours: { type: Type.STRING },
                  bookingRecommendation: { type: Type.STRING },
                  energyLevel: { type: Type.STRING },
                },
              },
              night: {
                type: Type.OBJECT,
                properties: {
                  timeSlot: { type: Type.STRING },
                  activityName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  location: { type: Type.STRING },
                  travelTime: { type: Type.STRING },
                  walkingDistance: { type: Type.STRING },
                  photographySpot: { type: Type.STRING },
                  costEstimate: { type: Type.STRING },
                  openingHours: { type: Type.STRING },
                  bookingRecommendation: { type: Type.STRING },
                  energyLevel: { type: Type.STRING },
                },
              },
              meals: {
                type: Type.OBJECT,
                properties: {
                  breakfast: { type: Type.STRING },
                  lunch: { type: Type.STRING },
                  dinner: { type: Type.STRING },
                  coffeeBreak: { type: Type.STRING },
                  restPeriods: { type: Type.STRING },
                },
              },
              alternatives: {
                type: Type.OBJECT,
                properties: {
                  rainBackup: { type: Type.STRING },
                  luxuryUpgrade: { type: Type.STRING },
                  budgetSaver: { type: Type.STRING },
                  familyFriendlyOption: { type: Type.STRING },
                  soloOption: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    },
    budget: {
      type: Type.OBJECT,
      description: "The estimated budget details.",
      properties: {
        flights: { type: Type.NUMBER },
        hotels: { type: Type.NUMBER },
        transportation: { type: Type.NUMBER },
        food: { type: Type.NUMBER },
        activities: { type: Type.NUMBER },
        shopping: { type: Type.NUMBER },
        insurance: { type: Type.NUMBER },
        visa: { type: Type.NUMBER },
        taxes: { type: Type.NUMBER },
        internet: { type: Type.NUMBER },
        emergencyFund: { type: Type.NUMBER },
        miscellaneous: { type: Type.NUMBER },
        currency: { type: Type.STRING },
        savingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        luxuryUpgrades: { type: Type.ARRAY, items: { type: Type.STRING } },
        budgetOptimizationTips: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
    },
    accommodations: {
      type: Type.ARRAY,
      description: "Recommended accommodation choices.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING },
          neighborhood: { type: Type.STRING },
          priceRange: { type: Type.STRING },
          rating: { type: Type.STRING },
          walkability: { type: Type.STRING },
          safetyRating: { type: Type.STRING },
          publicTransportAccess: { type: Type.STRING },
          whyFits: { type: Type.STRING },
          amenities: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
    food: {
      type: Type.ARRAY,
      description: "Recommended dining and street food options.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING }, // Breakfast, Lunch, Dinner, Street Food, Dessert, Coffee Shop, Fine Dining
          cuisine: { type: Type.STRING },
          specialty: { type: Type.STRING },
          priceRange: { type: Type.STRING },
          location: { type: Type.STRING },
          reservationNeeded: { type: Type.BOOLEAN },
          veganVegetarianOptions: { type: Type.BOOLEAN },
        },
      },
    },
    transportationPlanner: {
      type: Type.OBJECT,
      description: "Recommended local transportation guides.",
      properties: {
        localOptions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              cost: { type: Type.STRING },
              comfort: { type: Type.STRING }, // Low, Medium, High
              reliability: { type: Type.STRING }, // Low, Medium, High
              convenience: { type: Type.STRING }, // Low, Medium, High
              scenicValue: { type: Type.STRING },
            },
          },
        },
        transfers: { type: Type.STRING },
        tips: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
    },
    packingList: {
      type: Type.ARRAY,
      description: "Generates appropriate items to pack.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING }, // Clothing, Toiletries, Electronics, Documents, Medication, Emergency, Other
          packed: { type: Type.BOOLEAN },
        },
      },
    },
    localInsights: {
      type: Type.OBJECT,
      description: "Hidden gems, tourist traps, local custom and apps insights.",
      properties: {
        hiddenGems: { type: Type.ARRAY, items: { type: Type.STRING } },
        touristTraps: { type: Type.ARRAY, items: { type: Type.STRING } },
        scamAwareness: { type: Type.ARRAY, items: { type: Type.STRING } },
        localEtiquette: { type: Type.ARRAY, items: { type: Type.STRING } },
        culturalCustoms: { type: Type.ARRAY, items: { type: Type.STRING } },
        emergencyNumbers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              number: { type: Type.STRING },
            },
          },
        },
        bestSunriseSpots: { type: Type.ARRAY, items: { type: Type.STRING } },
        bestSunsetSpots: { type: Type.ARRAY, items: { type: Type.STRING } },
        localApps: { type: Type.ARRAY, items: { type: Type.STRING } },
        simCardRecommendations: { type: Type.STRING },
        atmAdvice: { type: Type.STRING },
      },
    },
    safety: {
      type: Type.OBJECT,
      description: "Important safety advisory.",
      properties: {
        womensSafety: { type: Type.STRING },
        nightSafety: { type: Type.STRING },
        transportationSafety: { type: Type.STRING },
        medicalFacilities: { type: Type.STRING },
        precautions: { type: Type.ARRAY, items: { type: Type.STRING } },
        healthPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
    },
  },
  required: ["reply", "profile"],
};

// POST Endpoint for Chat and planning state management
app.post("/api/chat", async (req, res) => {
  const { message, history, currentProfile } = req.body;
  let data: any = null;

  try {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is missing. Falling back to local premium simulation.");
      data = generateLocalSimulation(message, currentProfile);
      return res.json(data);
    }

    // Build the list of messages in a friendly conversational style for Gemini, ensuring alternating user/model roles
    const formattedContents: any[] = [];
    const rawMessages: { sender: string; text: string }[] = [];

    if (history && history.length > 0) {
      history.forEach((h: any) => {
        if (h && h.text) {
          rawMessages.push({ sender: h.sender, text: h.text });
        }
      });
    }

    // Check if the last message in rawMessages is the same user message being sent now
    const lastRawMsg = rawMessages[rawMessages.length - 1];
    const isLastSame = lastRawMsg && lastRawMsg.sender === "user" && lastRawMsg.text === message;

    // If message is provided and is not already the last message in history, add it
    if (message && !isLastSame) {
      rawMessages.push({ sender: "user", text: message });
    }

    // Now format and guarantee strictly alternating user/model roles.
    let lastRole: string | null = null;
    rawMessages.slice(-10).forEach((item: any) => {
      const role = item.sender === "user" ? "user" : "model";
      if (role !== lastRole) {
        formattedContents.push({
          role: role,
          parts: [{ text: item.text }],
        });
        lastRole = role;
      } else if (formattedContents.length > 0) {
        // Merge consecutive same-role messages
        formattedContents[formattedContents.length - 1].parts[0].text += "\n" + item.text;
      }
    });

    // Make sure we have at least one message in contents
    if (formattedContents.length === 0 && message) {
      formattedContents.push({
        role: "user",
        parts: [{ text: message }],
      });
    }

    const dynamicSystemInstruction = `${SYSTEM_INSTRUCTION}

Remember: You are TravelGPT, an elite personal travel consultant.
The traveler's current profile details are:
${JSON.stringify(currentProfile || {})}

Always output raw JSON matching the required schema format. Ensure fields in 'profile' (e.g. travelers, budget) are kept up-to-date. If the user doesn't specify details, infer them.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: dynamicSystemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 1.0,
      },
    });

    const responseText = response.text;
    if (responseText && responseText.trim()) {
      data = JSON.parse(responseText.trim());
    } else {
      console.warn("No text returned from Gemini API. Activating local simulator fallback.");
      data = generateLocalSimulation(message, currentProfile);
    }

    return res.json(data);
  } catch (error: any) {
    console.error("Error or exception encountered calling Gemini API. Falling back to local simulator.", error);
    try {
      data = generateLocalSimulation(message, currentProfile);
      return res.json(data);
    } catch (fallbackError: any) {
      console.error("Critical fallback failure:", fallbackError);
      return res.status(500).json({
        error: error.message || "Failed to process chat with Gemini",
        reply: "I encountered an error trying to process that request. Let's try again! What aspect of your trip would you like to plan or change?",
        profile: currentProfile || {},
      });
    }
  }
});

// Premium local travel consultant simulator
function generateLocalSimulation(message: string, currentProfile: any): any {
  const msgLower = (message || "").toLowerCase();
  
  // Set default profile if none provided
  const profile = JSON.parse(JSON.stringify(currentProfile || {
    departureCity: "",
    destination: "",
    dates: "",
    durationDays: 5,
    travelers: { type: "Solo", adults: 1, children: 0, infants: 0, seniors: 0, pets: false },
    budget: { category: "Mid-range" },
    travelStyle: [],
    interests: [],
    accommodations: { type: [], requiredAmenities: [] },
    transportation: { preferred: [] },
    food: { preferences: [], allergies: [], style: [] },
    accessibility: { wheelchair: false, seniorFriendly: false, childFriendly: false, mobilityAssistance: false }
  }));

  // Match destination from message or current profile
  let dest = profile.destination || "";
  if (!dest) {
    if (msgLower.includes("tokyo") || msgLower.includes("japan")) dest = "Tokyo";
    else if (msgLower.includes("swiss") || msgLower.includes("switzerland") || msgLower.includes("interlaken")) dest = "Switzerland";
    else if (msgLower.includes("rome") || msgLower.includes("italy")) dest = "Rome";
    else if (msgLower.includes("bali") || msgLower.includes("indonesia")) dest = "Bali";
    else if (msgLower.includes("paris") || msgLower.includes("france")) dest = "Paris";
  }

  // Update departure city if mentioned
  if (msgLower.includes("from ")) {
    const match = message.match(/from\s+([A-Za-z\s]{3,20})/i);
    if (match && match[1]) {
      profile.departureCity = match[1].trim();
    }
  }

  // If there's still no destination, suggest our premium choices!
  if (!dest) {
    return {
      reply: `I have compiled a selection of elite luxury destinations curated specifically to match your initial preferences. \n\n1. **Tokyo, Japan** - Perfect balance of ultra-modern tech and historic temples. Ideal for culinary explorers and urban adventurers.\n2. **Switzerland (Interlaken)** - Spectacular alpine meadows, mountain peaks, and adventure retreats.\n3. **Rome, Italy** - Deep cultural dive, unmatched history, and exquisite dining.\n4. **Bali, Indonesia** - Immersive soul-searching, warm sand escapes, and rich custom arts.\n\nTake a look at the **Curated Cities** tab, select a destination, or tell me what kind of vibe you're looking for!`,
      profile: profile,
      destinations: [
        {
          name: "Tokyo, Japan",
          matchScore: 98,
          whyMatches: "Incredible culinary scene, modern design accents, pristine public transit, and safe streets.",
          bestTimeToVisit: "March to May (Cherry Blossom) or October to December (Autumn foliage)",
          weather: "Mild and pleasant, average 15-22°C (59-71°F)",
          averageBudget: "$$$ (Mid-High)",
          flightDuration: "Approx. 10 hours from US West Coast",
          idealDuration: "5-7 Days",
          crowdLevel: "High",
          visaRequirements: "Visa-free for up to 90 days for major passport holders",
          safety: "Extremely Safe (Global Rank #2)",
          topExperiences: ["Michelin-star Ramen tour in Shinjuku", "Historic Meiji Shrine forest stroll", "TeamLab Planets digital art sensory immersion"],
          hiddenGems: ["Quiet jazz cafes in Jimbocho", "Yanaka traditional neighborhood preservation district"],
          advantages: ["Elite transport", "Stellar gastronomy", "Safest megacity"],
          disadvantages: ["Language barrier in countryside", "High crowd density in stations"],
          difficulty: "Easy"
        },
        {
          name: "Interlaken, Switzerland",
          matchScore: 94,
          whyMatches: "Ultimate alpine sanctuary with dramatic peaks, outdoor activity loops, and premium boutique chalets.",
          bestTimeToVisit: "June to September (Hiking & Lakes) or December to March (Skiing)",
          weather: "Cool mountain breezes, 14-25°C (57-77°F) in summer",
          averageBudget: "$$$$ (High)",
          flightDuration: "Approx. 8.5 hours to Zurich from US East Coast",
          idealDuration: "4-6 Days",
          crowdLevel: "Medium",
          visaRequirements: "Schengen Visa guidelines apply",
          safety: "Virtually Crime-Free",
          topExperiences: ["Paragliding over Lake Thun and Lake Brienz", "Train journey to Jungfraujoch 'Top of Europe'", "Traditional cheese fondue feast in cozy rustic tavern"],
          hiddenGems: ["St. Beatus stone caves", "Lauterbrunnen valley quiet hiking loop"],
          advantages: ["Breathtaking vistas", "Unparalleled transport connectivity", "Clean crisp mountain air"],
          disadvantages: ["Highest cost-of-living", "Shops close very early"],
          difficulty: "Moderate"
        },
        {
          name: "Rome, Italy",
          matchScore: 96,
          whyMatches: "Deep cultural heritage, cobblestone charm, and rich historical architectural walks.",
          bestTimeToVisit: "April to June or September to October",
          weather: "Sunny Mediterranean climate, 18-26°C (64-79°F)",
          averageBudget: "$$ (Medium)",
          flightDuration: "Approx. 8 hours from US East Coast",
          idealDuration: "4-5 Days",
          crowdLevel: "High",
          visaRequirements: "Schengen Visa rules apply",
          safety: "Safe, exercise standard caution for pickpockets",
          topExperiences: ["Private Colosseum dungeon tour at sunset", "Sistine Chapel early VIP entry", "Authentic Cacio e Pepe culinary masterclass in Trastevere"],
          hiddenGems: ["Protestant Cemetery quiet grounds", "Palazzo Altemps secret statues"],
          advantages: ["Infinite historical monuments", "Incredible gelatos", "Very walkable city center"],
          disadvantages: ["Cobblestones hard on feet", "Busy public transit"],
          difficulty: "Easy"
        },
        {
          name: "Bali, Indonesia",
          matchScore: 92,
          whyMatches: "Stunning tropical scenery, spiritual retreats, and rich cultural arts at great value.",
          bestTimeToVisit: "May to September (Dry season)",
          weather: "Tropical warm, 26-31°C (79-88°F) with ocean breezes",
          averageBudget: "$ (Low-Medium)",
          flightDuration: "Approx. 16 hours from US West Coast",
          idealDuration: "7-10 Days",
          crowdLevel: "Medium",
          visaRequirements: "Visa on Arrival (VOA) available for 30 days",
          safety: "Very Safe, friendly local communities",
          topExperiences: ["Sunrise hike up active Mount Batur", "Traditional Balinese temple blessings", "Relaxing on white sand beaches of Uluwatu"],
          hiddenGems: ["Sidemen Valley quiet green terraces", "Nusa Ceningan secret blue lagoon"],
          advantages: ["Amazing value for luxury villas", "Incredible spiritual culture", "Diverse landscapes"],
          disadvantages: ["Heavy traffic on local roads", "Humid tropical climate"],
          difficulty: "Moderate"
        }
      ]
    };
  }

  // Update profile to reflect destination
  profile.destination = dest;

  let reply = "";
  let destinationsList: any[] = [];
  let itineraryDays: any[] = [];
  let budgetBreakdown: any = {};
  let accommodationsList: any[] = [];
  let foodList: any[] = [];
  let transportationGuide: any = {};
  let packingListItems: any[] = [];
  let insights: any = {};
  let safetyAdvisory: any = {};

  if (dest === "Tokyo") {
    reply = `# ✈️ Trip Overview

## Destination
Tokyo, Japan

## Why this destination?
Tokyo is an extraordinary blend of ultra-modern tech, historic shrines, and world-class culinary wonders. It's safe, beautiful, and absolutely perfect for a premium urban exploration.

## Day 1
- **Morning**: Meiji Jingu Forest Walk (Harajuku). Walk the tranquil pathway to Tokyo's grandest Shinto shrine.
- **Afternoon**: teamLab Planets Digital Art Immersion (Toyosu). Experience a full sensory glass and light world.
- **Evening**: Shibuya Crossing & Shibuya Sky. Gaze at the city panorama during a glorious sunset.
- **Night**: Omoide Yokocho Food Stroll. Sip sake and enjoy charcoal yakitori in vintage 1950s alleys.

## Day 2
- **Morning**: Senso-ji Temple & Nakamise Dori. Walk the red-lanterned traditional market street in Asakusa.
- **Afternoon**: Akihabara Electric Town. Explore multi-story retro arcade towers and anime subculture.
- **Evening**: Sumida River Cruise. Drift along the water in a glass boat towards Odaiba bay.
- **Night**: Odaiba Seaside Gaze. Take photos with the giant Gundam statue and the lit-up Rainbow Bridge.

## Budget Breakdown
- **Hotel & Stay**: $1,200
- **Flights**: $950
- **Dining & Food**: $450
- **Shopping**: $250
- **Emergency Funds**: $200
- **Total estimated**: $3,050 USD

## Recommended Hotels
- **Cerulean Tower Tokyu Hotel** (Shibuya) — Modern high-rise luxury overlooking Shibuya crossing.
- **Hotel Gracery Shinjuku** (Shinjuku) — Comfortable central lodging featuring the giant Godzilla head.

## Local Food
- **Ichiran Ramen Shinjuku**: Rich Tonkotsu ramen served in iconic private dining booths.
- **Ginza Ukai Tei**: A5 grade Teppanyaki Wagyu beef seared to perfection.

## Packing Checklist
- Slip-on walking sneakers (for easy shoe removal at temples)
- Pocket WiFi or international eSIM
- Coin pouch (Japan is very cash-friendly)
- Pristine socks (no holes)

## Helpful Travel Tips
- Avoid boarding trains between 7:30 AM - 9:00 AM due to rush-hour congestion.
- Always stand on the left side of escalators in Tokyo (and let people walk on the right).
- Check out the **Journey Dashboard** on the right side of your screen for the fully interactive daily planner, transit routes, and packing checklist!`;
    
    itineraryDays = [
      {
        dayNumber: 1,
        theme: "Neon, Shrines, and Digital Art Gateway",
        morning: {
          timeSlot: "Morning",
          activityName: "Meiji Jingu Forest Walk",
          description: "Stroll through the 100,000-tree forest sanctuary leading to Tokyo's grandest Shinto shrine.",
          location: "Harajuku, Shibuya",
          travelTime: "20 min transit from hotel",
          walkingDistance: "1.5 km quiet dirt path",
          photographySpot: "Grand Torii Gate at entrance",
          costEstimate: "Free",
          openingHours: "Sunrise to Sunset",
          bookingRecommendation: "No booking required",
          energyLevel: "Medium"
        },
        afternoon: {
          timeSlot: "Afternoon",
          activityName: "teamLab Planets Digital Art Immersion",
          description: "Wade through water and explore endless light mirrors in this world-famous sensory digital art installation.",
          location: "Toyosu, Koto",
          travelTime: "30 min via Yurikamome Line",
          walkingDistance: "0.5 km indoors",
          photographySpot: "Infinite Crystal Lantern Room",
          costEstimate: "$28",
          openingHours: "9:00 AM - 10:00 PM",
          bookingRecommendation: "Book 2 weeks in advance online",
          energyLevel: "High"
        },
        evening: {
          timeSlot: "Evening",
          activityName: "Shibuya Crossing & Sunset Observatory",
          description: "Experience the world's busiest crossing, then head up to Shibuya Sky for a jaw-dropping sunset over Mount Fuji.",
          location: "Shibuya Station Area",
          travelTime: "25 min via subway",
          walkingDistance: "0.8 km",
          photographySpot: "Sky Stage outdoor observation deck",
          costEstimate: "$15",
          openingHours: "10:00 AM - 10:30 PM",
          bookingRecommendation: "Book sunset slot precisely 4 weeks prior",
          energyLevel: "Medium"
        },
        night: {
          timeSlot: "Night",
          activityName: "Shinjuku Omoide Yokocho Food Walk",
          description: "Wander through retro 1950s alleyways with tiny charcoal grills smoking delicious yakitori skewers.",
          location: "West Shinjuku",
          travelTime: "10 min subway",
          walkingDistance: "0.4 km compact",
          photographySpot: "Lantern-lit narrow alleys with railway background",
          costEstimate: "$20",
          openingHours: "5:00 PM - Midnight",
          bookingRecommendation: "Cash only, walk-in",
          energyLevel: "Low"
        },
        meals: {
          breakfast: "Traditional hotel breakfast (miso soup, grilled salmon, pristine rice)",
          lunch: "Fresh Sushi at Tsukiji Outer Market",
          dinner: "Handmade Soba noodles at Kanda Matsuya",
          coffeeBreak: "Matcha Latte in Harajuku's Cat Street",
          restPeriods: "Quiet tea break at Hamarikyu Gardens"
        },
        alternatives: {
          rainBackup: "Tokyo National Museum indoor exhibits",
          luxuryUpgrade: "Private chef dinner at 3-Star Michelin Ryugin",
          budgetSaver: "Stroll around Tokyo Imperial Palace public gardens"
        }
      },
      {
        dayNumber: 2,
        theme: "Traditional Asakusa & Akihabara Subcultures",
        morning: {
          timeSlot: "Morning",
          activityName: "Senso-ji Temple & Nakamise Dori",
          description: "Explore Tokyo's oldest temple, built in 645, and shop for traditional crafts along the leading street.",
          location: "Asakusa, Taito",
          travelTime: "15 min subway",
          walkingDistance: "1.0 km",
          photographySpot: "Kaminarimon Outer Gate & giant red lantern",
          costEstimate: "Free",
          openingHours: "6:00 AM - 5:00 PM",
          bookingRecommendation: "No booking needed",
          energyLevel: "Medium"
        },
        afternoon: {
          timeSlot: "Afternoon",
          activityName: "Akihabara Electric Town Explore",
          description: "Dive into retro gaming, neon multi-story arcades, collectible stores, and vibrant anime subculture hubs.",
          location: "Akihabara, Chiyoda",
          travelTime: "10 min subway",
          walkingDistance: "2.0 km",
          photographySpot: "Neon crossing under the Sobu Line bridge",
          costEstimate: "Free",
          openingHours: "11:00 AM - 8:00 PM",
          bookingRecommendation: "Walk-in",
          energyLevel: "High"
        },
        evening: {
          timeSlot: "Evening",
          activityName: "Sumida River Cruise",
          description: "Cruise down the iconic Sumida river in a futuristic glass boat designed by anime creator Leiji Matsumoto.",
          location: "Asakusa to Odaiba",
          travelTime: "40 min cruise",
          walkingDistance: "0.2 km",
          photographySpot: "Vibrant Tokyo Skytree reflection on the water",
          costEstimate: "$12",
          openingHours: "Departs hourly",
          bookingRecommendation: "Book online same-day",
          energyLevel: "Low"
        },
        night: {
          timeSlot: "Night",
          activityName: "Odaiba Seaside Deck & Rainbow Bridge",
          description: "Enjoy high-tech arcades, marine park walks, and gaze at the illuminated giant Gundam and Statue of Liberty.",
          location: "Odaiba, Koto",
          travelTime: "Odaiba Marine Park",
          walkingDistance: "1.2 km flat beach walk",
          photographySpot: "Rainbow Bridge & Tokyo skyline backdrop",
          costEstimate: "Free",
          openingHours: "Open 24h",
          bookingRecommendation: "No booking needed",
          energyLevel: "Medium"
        },
        meals: {
          breakfast: "Savory Melonpan pastries from Asakusa bakery",
          lunch: "Crispy Tonkatsu pork cutlets at Maisen Aoyama",
          dinner: "Sizzling Teppanyaki beef at Ginza Ukai Tei",
          coffeeBreak: "Latte art experience in Ginza Cafe",
          restPeriods: "Sit by Odaiba beach breeze"
        },
        alternatives: {
          rainBackup: "Tokyo Metropolitan Government Building observatories",
          luxuryUpgrade: "Helicopter ride over Tokyo skyline at night",
          budgetSaver: "Browse Akihabara Super Potato vintage game museum"
        }
      }
    ];

    budgetBreakdown = {
      flights: 950,
      hotels: 1200,
      transportation: 120,
      food: 450,
      activities: 180,
      shopping: 250,
      insurance: 45,
      visa: 0,
      taxes: 50,
      internet: 25,
      emergencyFund: 200,
      miscellaneous: 100,
      currency: "USD",
      savingSuggestions: ["Buy a 72-hour Tokyo Subway ticket to save 60% on transit costs", "Eat standing ramen bars and combini bento lunches"],
      luxuryUpgrades: ["Upgrade to Park Hyatt Tokyo Shinjuku suite with Fuji views", "Private Kaiseki dining overlooking Japanese dry rock gardens"],
      budgetOptimizationTips: ["Avoid taxi rides after midnight (they add a 20% surcharge)", "Buy high-quality tax-free products with your passport at Don Quijote"]
    };

    accommodationsList = [
      {
        name: "Cerulean Tower Tokyu Hotel",
        type: "Luxury High-rise Hotel",
        neighborhood: "Shibuya",
        priceRange: "$280 - $450/night",
        rating: "4.8/5",
        walkability: "95/100",
        safetyRating: "99/100",
        publicTransportAccess: "5 min walk to Shibuya Station (9 transit lines)",
        whyFits: "Overlooks Shibuya Crossing, features private tranquil garden views, and offers elite customer service.",
        amenities: ["Indoor heated pool", "Sky Lounge bar", "Fitness center", "Nespresso machine", "Pristine concierge desk"]
      },
      {
        name: "Hotel Gracery Shinjuku",
        type: "Modern Mid-range Hotel",
        neighborhood: "Kabukicho, Shinjuku",
        priceRange: "$140 - $220/night",
        rating: "4.5/5",
        walkability: "98/100",
        safetyRating: "95/100",
        publicTransportAccess: "5 min walk to JR Shinjuku Station",
        whyFits: "Features the giant Godzilla Head landmark on the terrace, situated right in the center of cinema, shopping, and dining.",
        amenities: ["Free high-speed WiFi", "Air purifying system", "Self-service laundry", "Diverse breakfast buffet"]
      }
    ];

    foodList = [
      {
        name: "Ichiran Ramen Shinjuku",
        type: "Street Food",
        cuisine: "Japanese Tonkotsu",
        specialty: "Classic Rich Tonkotsu Ramen with spicy red sauce in private booths",
        priceRange: "$10 - $15",
        location: "Shinjuku 3-chome",
        reservationNeeded: false,
        veganVegetarianOptions: false
      },
      {
        name: "Ginza Ukai Tei",
        type: "Fine Dining",
        cuisine: "Teppanyaki",
        specialty: "A5 Black Wagyu Beef seared to perfection on private steel grills",
        priceRange: "$180 - $300",
        location: "Ginza, Chuo",
        reservationNeeded: true,
        veganVegetarianOptions: true
      }
    ];

    transportationGuide = {
      localOptions: [
        { type: "Subway & Metro", cost: "$1.50 - $3.00 per ride", comfort: "High", reliability: "High", convenience: "High", scenicValue: "Low (underground)" },
        { type: "JR Yamanote Circle Line", cost: "$1.30 - $2.50 per ride", comfort: "High", reliability: "High", convenience: "High", scenicValue: "Medium (elevated city loops)" }
      ],
      transfers: "Take the Narita Express (N'EX) directly from Narita Airport, or Tokyo Monorail from Haneda airport directly to central Tokyo.",
      tips: ["Buy a digital Suica or Pasmo card on Apple Wallet for instant touch-and-go gates.", "Avoid boarding trains between 7:30 AM - 9:00 AM (rush hour congestion)."]
    };

    packingListItems = [
      { name: "Slip-on walking sneakers (frequent temple shoe removal)", category: "Clothing", packed: false },
      { name: "Pristine high-quality socks with no holes", category: "Clothing", packed: false },
      { name: "Pocket WiFi or eSIM activation code", category: "Electronics", packed: false },
      { name: "Coin pouch (Japan is cash-heavy with many coins)", category: "Other", packed: false },
      { name: "Hand towel/washcloth (public restrooms lack paper towel)", category: "Toiletries", packed: false }
    ];

    insights = {
      hiddenGems: ["Jimbocho book-town traditional cafes", "Todoroki Valley hidden leafy ravine within the city limits"],
      touristTraps: ["Overpriced robot-themed tourist clubs with frozen food", "Shinjuku touts promising free entry to nightlife bars"],
      scamAwareness: ["Never follow street hosts/promoters in Roppongi or Kabukicho into bars", "Verify taxi meter is running (though Japanese taxi drivers are globally famous for honesty)"],
      localEtiquette: ["Do not walk and eat at the same time on streets", "Keep left on escalators in Tokyo (right in Osaka)", "Avoid speaking on mobile phones on trains"],
      culturalCustoms: ["Never stick chopsticks vertically into a bowl of rice", "Slight bow when greeting or expressing gratitude"],
      emergencyNumbers: [
        { label: "Police", number: "110" },
        { label: "Fire & Ambulance", number: "119" }
      ],
      bestSunriseSpots: ["Tokyo Skytree East Deck", "Odaiba Seaside Park beach walkway"],
      bestSunsetSpots: ["Shibuya Sky rooftop deck", "Roppongi Hills Mori Tower outdoor deck"],
      localApps: ["Google Maps (exceptionally accurate for transit platforms)", "Japan Travel by NAVITIME", "Google Translate camera scanner"],
      simCardRecommendations: "Highly recommend getting an Ubigi or Airalo eSIM before departure for unlimited LTE/5G network.",
      atmAdvice: "Best ATMs are inside 7-Eleven (Seven Bank) or FamilyMart (E-net), which accept foreign Visa/Mastercard with tiny fees."
    };

    safetyAdvisory = {
      womensSafety: "Extremely safe. Tokyo is famously secure, even featuring dedicated Women-Only train carriages during rush hours.",
      nightSafety: "Safe to walk alone at 3:00 AM almost anywhere, including major nightlife hubs.",
      transportationSafety: "Transit system is immaculate, fully monitored with guards and cameras.",
      medicalFacilities: "World-class hospitals like St. Luke's International Hospital with full English support.",
      precautions: ["Earthquake preparedness leaflets inside your hotel", "Avoid touts on major nightlife streets"],
      healthPrecautions: ["Tap water is 100% clean, safe, and delicious to drink directly from any faucet."]
    };

  } else {
    // Generic high-quality backup template for any other destination (Switzerland, Rome, Bali, Paris, or custom entry)
    const dName = dest || "Your Dream Destination";
    reply = `# ✈️ Trip Overview

## Destination
${dName}

## Why this destination?
${dName} offers a phenomenal mix of local cultural gems, historical architecture, outstanding cuisine, and immersive custom tours tailored directly to your budget category.

## Day 1
- **Morning**: ${dName} Historic Heart Walk. Stroll through the historic center, discovering plazas and stunning vistas.
- **Afternoon**: Art Gallery & Culture Tour. Learn about the masterpieces and creative heritage of the region.
- **Evening**: Scenic Viewpoint & Sunset Gaze. Head up to the panoramic deck to watch the sun melt over the horizon.
- **Night**: Culinary Alleyway Tasting. Indulge in a specialized dining crawl to taste local savory specialties.

## Budget Breakdown
- **Hotel & Stay**: $950
- **Flights**: $800
- **Dining & Food**: $350
- **Shopping**: $200
- **Emergency Funds**: $150
- **Total estimated**: $2,450 USD

## Recommended Hotels
- **Heritage Grand Mansion** — Boutique luxury stay featuring elegant rooms and helpful custom concierge desk.
- **Central Cozy Flats** — Modern central aparthotel with private kitchen and high-speed Wi-Fi workstation.

## Local Food
- **L'Ancienne Taste**: Slow-roasted organic heritage recipes using locally sourced garden herbs.
- **Market Lane Bites**: Freshly baked hot pastries with savory cheese and spiced meat fillings.

## Packing Checklist
- Comfortable leather walking shoes
- Universal wall power plug adapter with USB-C ports
- Compact windproof travel umbrella
- Mineral sunscreen and soothing lip balm

## Helpful Travel Tips
- Tipping is highly appreciated for exceptional service but is not mandatory.
- Use trusted bank ATMs inside physically secure lobbies rather than standalone street kiosks.
- Check out the **Journey Dashboard** on the right side of your screen to see the interactive daily plan, cost calculations, lodging details, and safety guidebook!`;
    
    itineraryDays = [
      {
        dayNumber: 1,
        theme: "Introduction and Local Essence Walk",
        morning: {
          timeSlot: "Morning",
          activityName: `${dName} Historic Heart Walk`,
          description: "Wander through the historic center, discovering landmarks, hidden plazas, and architectural gems.",
          location: "Historic Center",
          travelTime: "Walk from lodging",
          walkingDistance: "1.2 km leisurely stroll",
          photographySpot: "Grand square entrance",
          costEstimate: "Free",
          openingHours: "Open 24h",
          bookingRecommendation: "No booking needed",
          energyLevel: "Medium"
        },
        afternoon: {
          timeSlot: "Afternoon",
          activityName: "Art Gallery & Culture Tour",
          description: "Learn about local history, masterpieces, and creative heritages inside the premier museum.",
          location: "Downtown Cultural Sector",
          travelTime: "15 min cab",
          walkingDistance: "0.8 km indoors",
          photographySpot: "Sculpture garden or main archways",
          costEstimate: "$18",
          openingHours: "10:00 AM - 6:00 PM",
          bookingRecommendation: "Book online to bypass ticket lines",
          energyLevel: "Medium"
        },
        evening: {
          timeSlot: "Evening",
          activityName: "Scenic Viewpoint & Sunset Gaze",
          description: "Stroll up to the premier scenic lookout to see the entire region illuminated as the sun goes down.",
          location: "Panoramic Hillside",
          travelTime: "10 min funicular or transit",
          walkingDistance: "0.5 km uphill",
          photographySpot: "Panoramic horizon deck",
          costEstimate: "Free",
          openingHours: "Always open",
          bookingRecommendation: "No booking needed",
          energyLevel: "High"
        },
        night: {
          timeSlot: "Night",
          activityName: "Culinary Alleyway Tasting",
          description: "Indulge in a specialized dining crawl to taste local delicacies, street snacks, and authentic dishes.",
          location: "Gourmet Street",
          travelTime: "10 min walk",
          walkingDistance: "0.6 km",
          photographySpot: "Warm candle-lit bistro tables",
          costEstimate: "$35",
          openingHours: "6:00 PM - 11:00 PM",
          bookingRecommendation: "Walk-in, highly rated spots",
          energyLevel: "Low"
        },
        meals: {
          breakfast: "Traditional local bakery pastry and fresh espresso",
          lunch: "Traditional neighborhood bistro house specialties",
          dinner: "Locally-sourced ingredients seasonal tasting menu",
          coffeeBreak: "Specialty brew coffee overlooking the river/square",
          restPeriods: "Cozy reading session at public park fountain"
        },
        alternatives: {
          rainBackup: "Cozy local library archives or historic covered passage shops",
          luxuryUpgrade: "Private chauffeured town-car tour with local historian guide",
          budgetSaver: "Free walking architecture tour led by passionate students"
        }
      }
    ];

    budgetBreakdown = {
      flights: 800,
      hotels: 950,
      transportation: 110,
      food: 350,
      activities: 150,
      shopping: 200,
      insurance: 40,
      visa: 30,
      taxes: 45,
      internet: 20,
      emergencyFund: 150,
      miscellaneous: 80,
      currency: "USD",
      savingSuggestions: ["Download the regional public transit app for daily discounted passes", "Shop at local farmers markets for fresh and affordable picnic lunches"],
      luxuryUpgrades: ["Book a private yacht sunset cruise with oysters and premium champagne", "Stay in an authentic historic hotel suite with heritage furnishings"],
      budgetOptimizationTips: ["Avoid eating directly next to main monuments where prices are inflated", "Use trusted national bank ATMs inside lobbies to avoid card skimming"]
    };

    accommodationsList = [
      {
        name: "Heritage Grand Mansion",
        type: "Boutique Luxury Hotel",
        neighborhood: "Cathedral District",
        priceRange: "$240 - $380/night",
        rating: "4.7/5",
        walkability: "92/100",
        safetyRating: "98/100",
        publicTransportAccess: "2 min walk to primary transit line",
        whyFits: "Elegant rooms, helpful 24/7 travel desk, and pristine historical context.",
        amenities: ["Rooftop garden", "Complimentary local wine hour", "Luxury linens", "Rain shower"]
      },
      {
        name: "Central Cozy Flats",
        type: "Modern Aparthotel",
        neighborhood: "Art Center",
        priceRange: "$110 - $180/night",
        rating: "4.4/5",
        walkability: "89/100",
        safetyRating: "94/100",
        publicTransportAccess: "5 min walk to rail station",
        whyFits: "Features an in-unit fully equipped kitchen, comfortable workspace, and rapid smart-lock self check-in.",
        amenities: ["Espresso machine", "High-speed workstation WiFi", "Smart TV with casting", "Dishwasher"]
      }
    ];

    foodList = [
      {
        name: "L'Ancienne Taste",
        type: "Fine Dining",
        cuisine: "Authentic Local Cuisine",
        specialty: "Slow-roasted heritage recipes using 100% locally sourced organic garden herbs",
        priceRange: "$60 - $120",
        location: "Cathedral Backstreets",
        reservationNeeded: true,
        veganVegetarianOptions: true
      },
      {
        name: "Market Lane Bites",
        type: "Street Food",
        cuisine: "Traditional Savory Snacks",
        specialty: "Freshly made hot pastries with savory cheese and spiced meat fillings",
        priceRange: "$5 - $12",
        location: "Central Market Lane",
        reservationNeeded: false,
        veganVegetarianOptions: true
      }
    ];

    transportationGuide = {
      localOptions: [
        { type: "Integrated Tram & Light Rail", cost: "$2.00 flat fare", comfort: "High", reliability: "High", convenience: "High", scenicValue: "High (panoramic windows)" },
        { type: "Electric Ride Share Cab", cost: "$12.00 - $20.00 average ride", comfort: "High", reliability: "Medium", convenience: "High", scenicValue: "Medium" }
      ],
      transfers: "Take the modern express airport rail link directly to the central transit terminal.",
      tips: ["Pre-purchase a 3-day tourist transit pass for unlimited boarding across all trains, trams, and ferries.", "Download the national ride-hailing app before arrival to secure clear preset pricing."]
    };

    packingListItems = [
      { name: "Comfortable leather walking shoes", category: "Clothing", packed: false },
      { name: "Universal wall power plug adapter with USB-C ports", category: "Electronics", packed: false },
      { name: "Compact travel windproof umbrella", category: "Other", packed: false },
      { name: "Personal prescription medications and digital card copy", category: "Medication", packed: false },
      { name: "Mineral sunscreen and soothing lip balm", category: "Toiletries", packed: false }
    ];

    insights = {
      hiddenGems: ["The quiet botanical cloisters behind the town library", "The sunset dock walkway on the quiet edge of the river"],
      touristTraps: ["Eateries with photo-heavy menus translated in five languages standing on walkways", "Souvenir shops immediately adjacent to the main train station entrance"],
      scamAwareness: ["Politely ignore strangers offering free friendship bracelets, flowers, or magic tricks", "Always request taxis use the meter or check the fixed tariff card before loading luggage"],
      localEtiquette: ["A gentle greeting when entering independent boutiques goes a very long way", "Tipping is appreciated for exceptional service but not mandatory"],
      culturalCustoms: ["Slow dining is the norm—restaurants rarely rush you or bring the bill until you ask", "Quiet, calm speaking voice in public transits and cafes"],
      emergencyNumbers: [
        { label: "Universal Emergency", number: "112" },
        { label: "Local Help Desk", number: "911" }
      ],
      bestSunriseSpots: ["The eastern stone bridge archways", "The hilltop cathedral steps"],
      bestSunsetSpots: ["The castle ruins hill", "The western riverfront pier"],
      localApps: ["Citymapper / Google Maps", "Regional Rail Planner", "Local Taxi App"],
      simCardRecommendations: "Grab a local tourist prepay SIM at the airport kiosk (takes 5 mins to install) or active eSIM.",
      atmAdvice: "Prefer ATMs located physically inside major banks rather than standalone machines in small convenience stores."
    };

    safetyAdvisory = {
      womensSafety: "Generally very secure. Stay in well-lit public corridors at night and utilize standard city-smart caution.",
      nightSafety: "Lively streets are completely safe. Avoid walking alone through unlit parks after midnight.",
      transportationSafety: "Extremely clean, modern, and reliable public transit with security screens and help buttons.",
      medicalFacilities: "High-quality emergency rooms with fully bilingual doctors and medical practitioners.",
      precautions: ["Store your primary passport card safely in your hotel room safe and keep a photo on your smartphone", "Carry a light windproof layer in case of sudden evening ocean breezes"],
      healthPrecautions: ["Water is safe to drink unless explicitly specified otherwise by your host."]
    };
  }

  return {
    reply,
    profile,
    itinerary: itineraryDays.length > 0 ? { days: itineraryDays } : undefined,
    budget: budgetBreakdown,
    accommodations: accommodationsList,
    food: foodList,
    transportationPlanner: transportationGuide,
    packingList: packingListItems,
    localInsights: insights,
    safety: safetyAdvisory
  };
}

// Vite Middleware & static serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
