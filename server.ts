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

    const dynamicSystemInstruction = `${SYSTEM_INSTRUCTION}\n\nRemember: You are TravelGPT, an elite personal travel consultant.\nThe traveler's current profile details are:\n${JSON.stringify(currentProfile || {})}\n\nAlways output raw JSON matching the required schema format. Ensure fields in 'profile' (e.g. travelers, budget) are kept up-to-date. If the user doesn't specify details, infer them.`;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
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
          topExperiences: ["Paragliding over the Eiger", "Scenic Jungfrau train ride", "Serene lake kayaking at Thun Lake"],
          hiddenGems: ["Tandem paragliding routes", "Hidden waterfalls near Staubbach"],
          advantages: ["Breathtaking landscapes", "World-class adventure", "Pristine wilderness"],
          disadvantages: ["Premium pricing", "High altitude weather variability"],
          difficulty: "Moderate"
        },
        {
          name: "Rome, Italy",
          matchScore: 96,
          whyMatches: "Timeless monuments, world-class art, and unparalleled Italian cuisine in a walkable historic center.",
          bestTimeToVisit: "April to June or September to October",
          weather: "Warm and dry, 18-28°C (64-82°F)",
          averageBudget: "$$$ (Mid)",
          flightDuration: "Approx. 7 hours from US East Coast",
          idealDuration: "4-5 Days",
          crowdLevel: "High",
          visaRequirements: "Schengen Visa guidelines apply",
          safety: "Safe (Low crime in tourist areas)",
          topExperiences: ["Vatican Museums & Sistine Chapel", "Colosseum sunset tour", "Cooking class in Trastevere"],
          hiddenGems: ["Underground catacombs", "Palazzo altemps private art collection"],
          advantages: ["World-class history", "Culinary paradise", "Romantic vibes"],
          disadvantages: ["Crowded tourist spots", "Pickpocket risk in busy areas"],
          difficulty: "Easy"
        }
      ]
    };
  }

  return {
    reply: `Wonderful! I'm so excited to help you plan your **${dest}** adventure!`,
    profile: profile
  };
}

// Serve static frontend files
app.use(express.static("dist"));

// Fallback to index.html for SPA routing
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

