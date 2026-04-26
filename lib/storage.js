export const STORAGE_KEYS = Object.freeze({
  apiKey: "xaiApiKey",
  selectedModel: "selectedModel",
  promptHistory: "promptHistory",
  downloadStamp: "downloadStamp"
});

export async function getApiKey() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.apiKey);
  return result[STORAGE_KEYS.apiKey] || "";
}

export async function saveApiKey(apiKey) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.apiKey]: apiKey
  });
}

export async function getSelectedModel(defaultModel = "grok-imagine-image") {
  const result = await chrome.storage.local.get(STORAGE_KEYS.selectedModel);
  return result[STORAGE_KEYS.selectedModel] || defaultModel;
}

export async function saveSelectedModel(model) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.selectedModel]: model
  });
}

export async function getPromptHistory() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.promptHistory);
  return Array.isArray(result[STORAGE_KEYS.promptHistory])
    ? result[STORAGE_KEYS.promptHistory]
    : [];
}

export async function savePromptHistory(history) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.promptHistory]: history
  });
}

export async function getDownloadStamp() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.downloadStamp);
  return result[STORAGE_KEYS.downloadStamp] || null;
}

export async function saveDownloadStamp(stamp) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.downloadStamp]: stamp
  });
}
