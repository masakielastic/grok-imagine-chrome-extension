import { saveGenerationDownloads } from "./lib/downloads.js";
import { addPromptHistoryItem, loadPromptHistory } from "./lib/history.js";
import {
  getApiKey,
  getSelectedModel,
  saveApiKey,
  saveSelectedModel
} from "./lib/storage.js";
import { generateImage } from "./lib/xaiClient.js";
import {
  formatReadableLocalTime,
  isSupportedModel,
  safeErrorMessage,
  truncateText
} from "./lib/utils.js";

const elements = {
  apiKeyInput: document.querySelector("#apiKeyInput"),
  saveApiKeyButton: document.querySelector("#saveApiKeyButton"),
  apiKeyState: document.querySelector("#apiKeyState"),
  modelSelect: document.querySelector("#modelSelect"),
  promptInput: document.querySelector("#promptInput"),
  generateButton: document.querySelector("#generateButton"),
  runningIndicator: document.querySelector("#runningIndicator"),
  messageArea: document.querySelector("#messageArea"),
  previewEmpty: document.querySelector("#previewEmpty"),
  imagePreview: document.querySelector("#imagePreview"),
  latestFilename: document.querySelector("#latestFilename"),
  historyList: document.querySelector("#historyList")
};

let savedApiKey = "";
let isGenerating = false;

init();

async function init() {
  bindEvents();

  savedApiKey = await getApiKey();
  updateApiKeyState();

  const selectedModel = await getSelectedModel();
  elements.modelSelect.value = isSupportedModel(selectedModel)
    ? selectedModel
    : "grok-imagine-image";

  await renderHistory();
}

function bindEvents() {
  elements.saveApiKeyButton.addEventListener("click", handleSaveApiKey);
  elements.modelSelect.addEventListener("change", () => {
    saveSelectedModel(elements.modelSelect.value);
  });
  elements.generateButton.addEventListener("click", handleGenerate);
  elements.promptInput.addEventListener("input", clearMessage);
  elements.apiKeyInput.addEventListener("input", clearMessage);
}

async function handleSaveApiKey() {
  const nextApiKey = elements.apiKeyInput.value.trim();

  if (!nextApiKey) {
    showMessage("Enter an xAI API key before saving.", "error");
    return;
  }

  await saveApiKey(nextApiKey);
  savedApiKey = nextApiKey;
  elements.apiKeyInput.value = "";
  updateApiKeyState();
  showMessage("API key saved locally.", "success");
}

async function handleGenerate() {
  if (isGenerating) return;

  const apiKey = elements.apiKeyInput.value.trim() || savedApiKey;
  const prompt = elements.promptInput.value.trim();
  const model = elements.modelSelect.value;

  if (!apiKey) {
    showMessage("API key is required. Save it first or enter it above.", "error");
    return;
  }

  if (!prompt) {
    showMessage("Prompt is required.", "error");
    return;
  }

  if (!isSupportedModel(model)) {
    showMessage("Choose a supported Grok Imagine model.", "error");
    return;
  }

  setGenerating(true);
  clearMessage();

  try {
    if (apiKey !== savedApiKey) {
      await saveApiKey(apiKey);
      savedApiKey = apiKey;
      elements.apiKeyInput.value = "";
      updateApiKeyState();
    }

    await saveSelectedModel(model);

    const { imageReference } = await generateImage({
      apiKey,
      model,
      prompt
    });

    const downloads = await saveGenerationDownloads({
      imageReference,
      model,
      prompt
    });

    showPreview(imageReference, downloads.imageFileName);
    await addPromptHistoryItem({ prompt, model });
    await renderHistory();
    showMessage(
      `Generated and saved ${downloads.imageFileName} with ${downloads.markdownFileName}.`,
      "success"
    );
  } catch (error) {
    showMessage(safeErrorMessage(error), "error");
  } finally {
    setGenerating(false);
  }
}

function updateApiKeyState() {
  if (savedApiKey) {
    elements.apiKeyState.textContent = "Saved";
    elements.apiKeyState.classList.add("saved");
  } else {
    elements.apiKeyState.textContent = "Not saved";
    elements.apiKeyState.classList.remove("saved");
  }
}

function setGenerating(nextValue) {
  isGenerating = nextValue;
  elements.generateButton.disabled = nextValue;
  elements.saveApiKeyButton.disabled = nextValue;
  elements.modelSelect.disabled = nextValue;
  elements.promptInput.disabled = nextValue;
  elements.apiKeyInput.disabled = nextValue;
  elements.runningIndicator.classList.toggle("hidden", !nextValue);
}

function showPreview(imageReference, imageFileName) {
  elements.imagePreview.src = imageReference;
  elements.imagePreview.classList.remove("hidden");
  elements.previewEmpty.classList.add("hidden");
  elements.latestFilename.textContent = imageFileName;
}

async function renderHistory() {
  const history = await loadPromptHistory();
  elements.historyList.textContent = "";

  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "No prompts yet.";
    elements.historyList.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const item of history) {
    fragment.append(createHistoryItem(item));
  }

  elements.historyList.append(fragment);
}

function createHistoryItem(item) {
  const wrapper = document.createElement("article");
  wrapper.className = "history-item";

  const meta = document.createElement("div");
  meta.className = "history-meta";
  const createdAt = item.createdAt
    ? formatReadableLocalTime(new Date(item.createdAt))
    : "Unknown time";
  meta.textContent = `${createdAt} / ${item.model || "unknown model"}`;

  const prompt = document.createElement("div");
  prompt.className = "history-prompt";
  prompt.title = item.prompt || "";
  prompt.textContent = truncateText(item.prompt || "", 220);

  const actions = document.createElement("div");
  actions.className = "history-actions";

  const reuseButton = document.createElement("button");
  reuseButton.type = "button";
  reuseButton.textContent = "Reuse";
  reuseButton.addEventListener("click", () => {
    elements.promptInput.value = item.prompt || "";
    if (isSupportedModel(item.model)) {
      elements.modelSelect.value = item.model;
      saveSelectedModel(item.model);
    }
    elements.promptInput.focus();
    clearMessage();
  });

  actions.append(reuseButton);
  wrapper.append(meta, prompt, actions);
  return wrapper;
}

function showMessage(message, type) {
  elements.messageArea.textContent = message;
  elements.messageArea.className = `message ${type}`;
}

function clearMessage() {
  elements.messageArea.textContent = "";
  elements.messageArea.className = "message hidden";
}
