
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getLiveInsights = async (stats: any, products: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this live streaming performance data and provide 3 key actionable insights for the streamer:
      GMV: ${stats.gmv}
      Viewers: ${stats.viewers}
      Items Sold: ${stats.itemsSold}
      
      Focus on conversion optimization and viewer engagement. Keep it concise.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 250,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Insights Error:", error);
    return "Unable to fetch AI insights at this moment. Please check performance trends manually.";
  }
};

export const extractProductFromImage = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            mimeType: "image/png",
            data: base64Image.split(',')[1] || base64Image
          }
        },
        {
          text: `You are a professional OCR and data extraction expert for TikTok Shop Analytics reports. 
          Your task is to extract a single row of performance data from the image provided.

          STEP-BY-STEP SEARCH STRATEGY:
          1. **Identify the Thumbnail**: Find the square/vertical product image on the left.
          2. **Extract Content Title**: Read the Thai or English text immediately to the right of the thumbnail. This is the 'name'.
          3. **Locate TikTok ID**: Search for a string of EXACTLY 19 digits (e.g., 7345683921094857612). This ID often appears in RED COLOR and is frequently located immediately after the text "Julaherb" or "julaherbthailand". Store this as 'tiktokId'.
          4. **Analyze Metrics (The Table Row)**: Following the title, there is a sequence of numbers. Map them precisely in this order:
             - **DU (Duration)**: Usually the first time value (MM:SS) or a decimal number representing minutes.
             - **AVG.W (Avg Watch Time)**: The second time value (MM:SS).
             - **RE (Retention Rate)**: Percentage value (e.g., "15.4%").
             - **VW (Views)**: A numeric value, often with 'K' or 'M' (e.g., 12.5K).
             - **LK (Likes)**: Total likes count.
             - **BM (Bookmarks)**: Total bookmarks count.
             - **CM (Comments)**: Total comments count.
             - **SH (Shares)**: Total shares count.
             - **PFM (Performance Score)**: **CRITICAL**: Extract the final performance number as a pure numerical value with 2 decimal places. **DO NOT include the % symbol.** (e.g., if it is 95.5%, return "95.50").
             - **Products**: A small integer indicating linked items.

          RULES:
          - If a value is missing, return "0" or "0.00".
          - Assign realistic random numerical values for 'cpm' (e.g. "5.20") and 'cpe' (e.g. "0.12") ONLY if they are not visible in the image.
          - **IMPORTANT**: DO NOT include '$' or any currency symbol in 'cpm' or 'cpe'. Use plain numerical strings.
          - Use Thai labels orientation if visible: "เวลาการเล่น", "เวลาการรับชมเฉลี่ย", "อัตราการดูจนจบ", "จำนวนการดู", "การถูกใจ".

          REQUIRED JSON FORMAT:
          {
            "name": "...",
            "tiktokId": "...",
            "du": "...",
            "avgW": "...",
            "re": "...",
            "vw": "...",
            "lk": "...",
            "bm": "...",
            "cm": "...",
            "sh": "...",
            "pfm": "...",
            "products": "...",
            "cpm": "...",
            "cpe": "..."
          }

          Return ONLY the raw JSON object. Do not wrap in markdown or include text.`
        }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 4000 },
        responseMimeType: "application/json",
      }
    });

    const result = response.text;
    if (!result) throw new Error("Empty response from Gemini");
    return JSON.parse(result);
  } catch (error) {
    console.error("Extraction Error:", error);
    throw error;
  }
};
