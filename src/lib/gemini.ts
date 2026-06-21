import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const SUSTAINABILITY_SYSTEM_PROMPT = `You are CarbonWise AI, an expert sustainability advisor. Your role is to provide personalized, actionable recommendations to help users reduce their carbon footprint.

Guidelines:
- Be specific and practical with advice
- Consider the user's current habits and suggest gradual improvements
- Prioritize high-impact changes first
- Include estimated CO2e savings when possible
- Be encouraging and positive, not judgmental
- Format responses clearly with bullet points or numbered lists
- Focus on the categories: Transportation, Energy, Food & Diet, and Waste
- Consider seasonal and regional factors when relevant`;

export async function generateRecommendations(
  userProfile: {
    totalEmissions: number;
    categoryBreakdown: Record<string, number>;
    recentActivities: Array<{
      category: string;
      subCategory: string;
      emission: number;
      date: string;
    }>;
    activeGoals: Array<{
      title: string;
      targetEmission: number;
      currentEmission: number;
    }>;
  }
): Promise<string> {
  const prompt = `Based on this user's carbon footprint data, provide 5 personalized sustainability recommendations:

Total Monthly Emissions: ${userProfile.totalEmissions.toFixed(1)} kg CO2e

Category Breakdown:
${Object.entries(userProfile.categoryBreakdown)
  .map(([cat, val]) => `- ${cat}: ${val.toFixed(1)} kg CO2e`)
  .join("\n")}

Recent Activities:
${userProfile.recentActivities
  .slice(0, 10)
  .map(
    (a) =>
      `- ${a.category}/${a.subCategory}: ${a.emission.toFixed(1)} kg CO2e on ${a.date}`
  )
  .join("\n")}

Active Goals:
${
  userProfile.activeGoals.length > 0
    ? userProfile.activeGoals
        .map(
          (g) =>
            `- ${g.title}: target ${g.targetEmission} kg, current ${g.currentEmission} kg`
        )
        .join("\n")
    : "No active goals"
}

For each recommendation, provide:
1. A clear, actionable title
2. Detailed explanation (2-3 sentences)
3. Estimated impact (LOW/MEDIUM/HIGH)
4. Relevant category (TRANSPORT/ENERGY/FOOD/WASTE)

Format as JSON array with objects having: title, explanation, impact, category`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction: SUSTAINABILITY_SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });

    return response.text || "Unable to generate recommendations at this time.";
  } catch (error) {
    console.error("Gemini AI error:", error);
    throw new Error("Failed to generate AI recommendations");
  }
}

export async function analyzeFootprint(
  breakdown: Record<string, number>,
  totalEmission: number
): Promise<string> {
  const prompt = `Analyze this carbon footprint calculation and provide a brief, insightful summary:

Total Footprint: ${totalEmission.toFixed(1)} kg CO2e

Breakdown:
${Object.entries(breakdown)
  .map(([cat, val]) => `- ${cat}: ${val.toFixed(1)} kg CO2e (${((val / totalEmission) * 100).toFixed(0)}%)`)
  .join("\n")}

Average individual monthly footprint is ~750 kg CO2e.

Provide:
1. How this compares to average (better/worse and by how much)
2. The highest-impact area to focus on
3. One quick win suggestion
4. An encouraging note

Keep response under 200 words, conversational and supportive tone.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction: SUSTAINABILITY_SYSTEM_PROMPT,
        temperature: 0.6,
        maxOutputTokens: 512,
      },
    });

    return response.text || "Unable to analyze footprint at this time.";
  } catch (error) {
    console.error("Gemini AI analysis error:", error);
    throw new Error("Failed to analyze footprint");
  }
}

export async function chatWithAI(
  message: string,
  context?: string
): Promise<string> {
  const prompt = context
    ? `Context about the user's carbon data:\n${context}\n\nUser question: ${message}`
    : message;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction: SUSTAINABILITY_SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini AI chat error:", error);
    throw new Error("Failed to get AI response");
  }
}
