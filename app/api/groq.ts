import axios from "axios";


const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_KEY;

export async function getAIResponse(messages: any[]) {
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

  } catch (error) {
    console.log("AI error:", error);
    return "⚠️ Error contacting AI.";
  }
}
