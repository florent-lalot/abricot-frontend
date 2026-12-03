import { MistralAI, MistralAIEmbedding } from "@llamaindex/mistral";
import { MetadataMode, Settings, VectorStoreIndex } from "llamaindex";
import type { Document } from "llamaindex";

// Par défaut LlamaIndex utilise OpenAI : on branche Mistral pour la génération
// (llm) et pour les vecteurs (embedModel). La clé reste côté serveur.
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

// L'index vit en mémoire et est reconstruit à chaque demande : pas de base
// vectorielle externe, ce qui suffit pour un projet de quelques dizaines de tâches.
export async function buildIndex(documents: Document[]) {
  configureModels();
  return VectorStoreIndex.fromDocuments(documents);
}

// Retrouve les topK documents dont le sens est le plus proche de la demande.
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
