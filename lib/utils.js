export const MODELS = Object.freeze([
  "grok-imagine-image",
  "grok-imagine-image-pro"
]);

export function isSupportedModel(model) {
  return MODELS.includes(model);
}

export function formatLocalTimestamp(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  const second = String(date.getSeconds()).padStart(2, "0");

  return `${year}${month}${day}-${hour}${minute}${second}`;
}

export function formatReadableLocalTime(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium"
  }).format(date);
}

export function extensionFromImageReference(imageReference) {
  if (typeof imageReference !== "string") return "png";

  if (imageReference.startsWith("data:image/jpeg")) return "jpg";
  if (imageReference.startsWith("data:image/webp")) return "webp";
  if (imageReference.startsWith("data:image/png")) return "png";

  try {
    const url = new URL(imageReference);
    const match = url.pathname.match(/\.([a-z0-9]{2,5})$/i);
    return match ? match[1].toLowerCase().replace("jpeg", "jpg") : "png";
  } catch {
    return "png";
  }
}

export function buildPromptMarkdown({ generatedAt, model, imageFileName, prompt }) {
  return [
    "# Grok Imagine Generation",
    "",
    `- Generated at: ${generatedAt}`,
    `- Model: ${model}`,
    `- Image file: ${imageFileName}`,
    "",
    "## Prompt",
    "",
    prompt,
    ""
  ].join("\n");
}

export function truncateText(value, maxLength = 160) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1)}...`;
}

export function safeErrorMessage(error) {
  if (!error) return "Unknown error.";
  if (typeof error === "string") return error;
  if (error.message) return error.message;
  return "Unknown error.";
}
