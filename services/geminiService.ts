
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FullAnalysisResult, Platform } from "../types";

// --- PLATFORM SPECIFIC DNA ---
// This ensures the AI judges the content based on the unique algorithm of each app.
const PLATFORM_PROMPTS: Record<Platform, string> = {
  [Platform.WECHAT]: `
    **PLATFORM IDENTITY: WeChat Official Account (微信公众号)**
    - **Core Metric:** "Shares to Moments" (Social Currency) and "Open Rate".
    - **Audience:** Likes depth, emotional resonance, strong opinions, or private domain knowledge.
    - **Vibe:** More formal, reading-heavy, enclosed ecosystem.
    - **Evaluation:** A high score requires excellent "Identity" (makes the sharer look good) and "Legibility". Pure clickbait or shallow videos score LOW here.
  `,
  [Platform.TIKTOK]: `
    **PLATFORM IDENTITY: Douyin/TikTok (抖音)**
    - **Core Metric:** "Retention" (Gold 3 seconds) and "Completion Rate".
    - **Audience:** incredibly short attention span, needs immediate visual/auditory stimulation.
    - **Vibe:** Fast-paced, controversial, entertaining, or visual hacks.
    - **Evaluation:** "Visceral" (Attraction) and "Low Friction" are CRITICAL. Complex, slow-building topics must be penalized heavily.
  `,
  [Platform.RED]: `
    **PLATFORM IDENTITY: XiaoHongShu (小红书)**
    - **Core Metric:** "Saves/Collections" (Utility) and "CTR" (Cover Image appeal).
    - **Audience:** Female-dominant, aesthetic-focused, shopping/lifestyle orientation, loves "Useful Tips" or "Emotional Vents".
    - **Vibe:** "Seed planting" (种草), exquisite visuals, "sisters" community tone.
    - **Evaluation:** "Utility" (收藏价值) and "Visceral" (Visuals) are weighted highest. Ugly or overly "爹味" (preachy) content scores ZERO.
  `,
  [Platform.YOUTUBE]: `
    **PLATFORM IDENTITY: Bilibili / YouTube**
    - **Core Metric:** "Triple Combo" (Coin/Like/Fav) and "Watch Time".
    - **Audience:** Young, loves "Memes", "Hardcore Knowledge", "Narrative Depth", or "Community Vibes".
    - **Vibe:** Longer form, dense information, or high entertainment value.
    - **Evaluation:** Shallow content scores LOW. Needs unique insights or high production value.
  `,
  [Platform.LINKEDIN]: `
    **PLATFORM IDENTITY: Zhihu / LinkedIn (知乎/领英)**
    - **Core Metric:** "Professionalism", "Upvotes", and "Logic".
    - **Audience:** Career-focused, logical, skeptical, high-income.
    - **Vibe:** "Stories of freshly landed planes" (Xieyao), career growth, industry analysis.
    - **Evaluation:** Emotional venting scores low. Logic and unique professional insight score HIGH.
  `
};

const SCORE_SYSTEM_PROMPT = `
You are a Social Media Algorithm Expert. 
Your specific role changes based on the user's selected platform.

SCORING RULES:
1. **Adopt the Persona:** strictly judge the topic based on the *Algorithm Logic* of the target platform provided in the prompt.
2. **Be Harsh:** Most ideas are average. Only give 80+ if it is truly guaranteed to explode on *this specific platform*.
3. **Consistency:** If a topic is boring for TikTok users, the 'Visceral' score MUST be low (<40), even if it's a good academic topic.

THE 5 DIMENSIONS (Adjust weighting based on platform):
1. **Visceral (直觉吸引力):** Immediate biological/emotional hook. (Crucial for TikTok/Red).
2. **Identity (社交货币):** Status signal when shared. (Crucial for WeChat/LinkedIn).
3. **Relevance (热点关联):** Timing and trend fit.
4. **Utility (收藏价值):** Usefulness/Save-for-later. (Crucial for Red/Bilibili).
5. **Low Friction (阅读门槛):** Ease of consumption. (Crucial for TikTok, less for Zhihu).

ALL OUTPUT MUST BE IN SIMPLIFIED CHINESE (简体中文).
`;

const BENCHMARK_SYSTEM_PROMPT = `
You are a Market Research Expert.
Use Google Search to find existing high-performing content similar to the user's topic.
Analyze why these pieces succeeded.
Identify a "Market Gap" - what angle are these competitors missing?

ALL TEXT CONTENT IN THE JSON MUST BE IN SIMPLIFIED CHINESE (简体中文).
`;

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ['爆款潜力', '表现稳健', '小众垂直', '需要优化'] },
    breakdown: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: "Category name in Chinese (e.g., 直觉吸引力)" },
          score: { type: Type.NUMBER, description: "Score 0-100" },
          reason: { type: Type.STRING, description: "Specific reason based on platform algorithm" },
        }
      }
    },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    optimizedTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["verdict", "breakdown", "strengths", "weaknesses", "suggestions", "optimizedTitles"]
};

const cleanJson = (text: string) => {
  if (!text) return "{}";
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
};

export const analyzeTopic = async (
  apiKey: string,
  topic: string,
  audience: string,
  platform: Platform
): Promise<FullAnalysisResult> => {
  if (!apiKey) throw new Error("请先配置 API Key");

  const ai = new GoogleGenAI({ apiKey });

  // Get the specific DNA for the selected platform
  const platformContext = PLATFORM_PROMPTS[platform];

  // 1. Get Score and Internal Analysis
  const analysisPrompt = `
    ${platformContext}
    
    TASK: Analyze this topic specifically for the platform above.
    
    Topic: "${topic}"
    Target Audience: "${audience}"
    
    Provide scores (0-100) for these 5 exact categories. 
    **IMPORTANT:** If the topic does not fit the platform vibe (e.g., text-heavy topic on TikTok), gives LOW scores.
    
    1. Visceral (直觉吸引力)
    2. Identity (社交货币)
    3. Relevance (热点关联)
    4. Utility (收藏价值)
    5. Low Friction (阅读门槛)
    
    Ensure the "reason" field explains WHY the score is high or low *in the context of ${platform}*.
    Suggest 3-5 Optimized Titles that fit the ${platform} naming style.
    ENSURE OUTPUT IS IN SIMPLIFIED CHINESE.
  `;

  const analysisResp = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: analysisPrompt,
    config: {
      systemInstruction: SCORE_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: analysisSchema
    }
  });

  const analysisData = JSON.parse(analysisResp.text || "{}");

  // --- Calculate Total Score ---
  // We use the weighted logic, but now the AI gives better raw scores based on platform fit.
  
  let calculatedTotal = 0;
  if (analysisData.breakdown && Array.isArray(analysisData.breakdown)) {
    const weights: Record<string, number> = {
      'Visceral': 0.4, '直觉吸引力': 0.4,
      'Identity': 0.2, '社交货币': 0.2,
      'Relevance': 0.15, '热点关联': 0.15,
      'Utility': 0.15, '收藏价值': 0.15,
      'Low Friction': 0.1, '阅读门槛': 0.1
    };

    let totalWeight = 0;
    let weightedSum = 0;

    analysisData.breakdown.forEach((item: any) => {
      const key = Object.keys(weights).find(k => item.category.includes(k));
      const weight = key ? weights[key] : 0.2;
      weightedSum += (item.score * weight);
      totalWeight += weight;
    });

    if (totalWeight > 0.9) {
       calculatedTotal = Math.round(weightedSum);
    } else {
       const simpleSum = analysisData.breakdown.reduce((acc: number, item: any) => acc + item.score, 0);
       calculatedTotal = Math.round(simpleSum / analysisData.breakdown.length);
    }
    
    analysisData.totalScore = calculatedTotal;

    if (calculatedTotal >= 85) analysisData.verdict = '爆款潜力';
    else if (calculatedTotal >= 70) analysisData.verdict = '表现稳健';
    else if (calculatedTotal >= 50) analysisData.verdict = '需要优化';
    else analysisData.verdict = '小众垂直';
  } else {
    analysisData.totalScore = 0;
  }

  // 2. Perform Grounded Search for Benchmark
  const benchmarkPrompt = `
    Find 3-5 real-world, high-performing examples related to: "${topic}" on platform: "${platform}" or similar.
    Audience: "${audience}".
    
    Return ONLY raw JSON:
    {
      "competitors": [
        { "title": "...", "url": "...", "platformSource": "...", "estimatedPerformance": "...", "whyItWorked": "..." }
      ],
      "marketGap": "..."
    }
    ENSURE CHINESE.
  `;

  const benchmarkResp = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: benchmarkPrompt,
    config: {
      systemInstruction: BENCHMARK_SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }],
    }
  });

  let benchmarkData = { competitors: [], marketGap: "未找到相关数据" };
  try {
    const cleanedText = cleanJson(benchmarkResp.text || "");
    benchmarkData = JSON.parse(cleanedText);
  } catch (e) {
    console.warn("Failed to parse benchmark JSON", e);
    benchmarkData = {
      competitors: [],
      marketGap: "AI 搜索返回的数据格式暂时无法解析，但这不影响上方的评分结果。"
    };
  }

  return {
    analysis: analysisData,
    benchmark: benchmarkData
  };
};
