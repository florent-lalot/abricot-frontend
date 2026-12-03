import { MistralAI } from "@llamaindex/mistral";

export async function GET() {
  const llm = new MistralAI({
    model: "mistral-small-latest",
    apiKey: process.env.MISTRAL_API_KEY,
  });

  const response = await llm.chat({
    messages: [
      { role: "user", content: "Réponds uniquement par : Bonjour Abricot" },
    ],
  });

  return Response.json({ reponse: response.message.content });
}
