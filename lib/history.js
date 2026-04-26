import { getPromptHistory, savePromptHistory } from "./storage.js";

const MAX_HISTORY_ITEMS = 20;

export async function addPromptHistoryItem({ prompt, model }) {
  const now = new Date().toISOString();
  const current = await getPromptHistory();
  const normalizedPrompt = prompt.trim();

  const withoutDuplicate = current.filter((item) => {
    return item.prompt !== normalizedPrompt || item.model !== model;
  });

  const next = [
    {
      id: crypto.randomUUID(),
      prompt: normalizedPrompt,
      model,
      createdAt: now
    },
    ...withoutDuplicate
  ].slice(0, MAX_HISTORY_ITEMS);

  await savePromptHistory(next);
  return next;
}

export async function loadPromptHistory() {
  return getPromptHistory();
}
