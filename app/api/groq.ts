import axios from "axios";


const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_KEY;

export async function getAIResponse(messages: any[]) {
  if (!GROQ_API_KEY) {
    console.error("GROQ_API_KEY is not set");
    return "⚠️ API key not configured.";
  }

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama3-8b-8192",
        messages: messages,
        temperature: 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    return (
      response.data?.choices?.[0]?.message?.content ??
      "Hmm... I couldn't think of a response."
    );

  } catch (error: any) {
    console.error("AI error:", error);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
      return `⚠️ Error contacting AI: ${error.response.data?.error?.message || error.response.statusText}`;
    } else if (error.request) {
      console.error("No response received:", error.request);
      return "⚠️ Network error: Unable to reach AI service.";
    } else {
      console.error("Request setup error:", error.message);
      return "⚠️ Error: " + error.message;
    }
  }
}
