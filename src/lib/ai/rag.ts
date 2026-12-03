import { MistralAI, MistralAIEmbedding } from "@llamaindex/mistral";
import { MetadataMode, Settings, VectorStoreIndex } from "llamaindex";
import type { Document } from "llamaindex";

function configureModels() {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    throw new Error("Clé Mistral manquante côté serveur.");
  }

  Settings.llm = new MistralAI({
    model: "mistral-small-latest",
    apiKey,
    temperature: 0.2,
  });
  Settings.embedModel = new MistralAIEmbedding({ apiKey });
}

export async function buildIndex(documents: Document[]) {
  configureModels();
  return VectorStoreIndex.fromDocuments(documents);
}

export async function retrieveContext(
  index: VectorStoreIndex,
  query: string,
  topK = 4,
) {
  const retriever = index.asRetriever({ similarityTopK: topK });
  const results = await retriever.retrieve({ query });

  return results.map((result) => ({
    score: result.score,
    texte: result.node.getContent(MetadataMode.NONE),
  }));
}
