const IMAGE_GENERATION_URL = "https://api.x.ai/v1/images/generations";

export async function generateImage({ apiKey, model, prompt }) {
  const response = await fetch(IMAGE_GENERATION_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      prompt
    })
  });

  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(extractApiErrorMessage(payload, response.status));
  }

  const imageReference = extractImageReference(payload);

  if (!imageReference) {
    throw new Error("The API response did not contain an image URL or base64 image.");
  }

  return {
    imageReference,
    payload
  };
}

async function readPayload(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

function extractApiErrorMessage(payload, status) {
  if (payload && typeof payload === "object") {
    const message =
      payload.error?.message ||
      payload.message ||
      payload.detail ||
      payload.error;

    if (typeof message === "string" && message.trim()) {
      return `xAI API error (${status}): ${message}`;
    }
  }

  if (typeof payload === "string" && payload.trim()) {
    return `xAI API error (${status}): ${payload.slice(0, 300)}`;
  }

  return `xAI API error (${status}).`;
}

function extractImageReference(payload) {
  if (!payload || typeof payload !== "object") return "";

  const first = Array.isArray(payload.data) ? payload.data[0] : null;
  const candidates = [
    first?.url,
    first?.image_url,
    first?.image?.url,
    payload.url,
    payload.image_url,
    payload.image?.url
  ];

  const url = candidates.find((candidate) => {
    return typeof candidate === "string" && candidate.trim();
  });

  if (url) return url;

  const base64 =
    first?.b64_json ||
    first?.base64 ||
    (typeof first?.image === "string" ? first.image : "") ||
    payload.b64_json ||
    payload.base64 ||
    (typeof payload.image === "string" ? payload.image : "") ||
    first?.image?.b64_json ||
    payload.image?.b64_json;

  if (typeof base64 === "string" && base64.trim()) {
    return base64.startsWith("data:image/")
      ? base64
      : `data:image/png;base64,${base64}`;
  }

  return "";
}
