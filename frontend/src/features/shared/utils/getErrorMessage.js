const DEFAULT_FALLBACK = "Something went wrong.";
const NETWORK_MESSAGE = "Cannot reach the server. Check your connection.";
const SESSION_EXPIRED_MESSAGE = "Session expired. Please log in again.";

const isHtmlResponse = (text) =>
  /^\s*</.test(text) &&
  /<(?:!doctype|html|head|body|title|h1|p|div|pre)\b/i.test(text);

const stripStackTrace = (text) => {
  const lines = text.split(/\r?\n/);
  const stackIdx = lines.findIndex((line) => /^\s*at\s+\S+/.test(line));
  const kept = stackIdx === -1 ? lines : lines.slice(0, stackIdx);
  return kept.join("\n").trim();
};

const sanitizeText = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "[object Object]" || isHtmlResponse(trimmed)) {
    return "";
  }
  const cleaned = stripStackTrace(trimmed);
  if (!cleaned || cleaned === "[object Object]") {
    return "";
  }
  return cleaned;
};

const extractMessagesFromArray = (items) => {
  if (!Array.isArray(items)) return "";
  const collected = [];
  for (const item of items) {
    if (typeof item === "string") {
      const text = sanitizeText(item);
      if (text) collected.push(text);
    } else if (item && typeof item === "object") {
      const text = sanitizeText(item.msg ?? item.message);
      if (text) collected.push(text);
    }
  }
  return collected.join("\n");
};

export function getErrorMessage(error, fallback = DEFAULT_FALLBACK) {
  const safeFallback = sanitizeText(fallback) || DEFAULT_FALLBACK;

  if (!error) return safeFallback;

  if (typeof error === "string") {
    return sanitizeText(error) || safeFallback;
  }

  const response = error.response;
  if (response) {
    const data = response.data;

    if (data && typeof data === "object") {
      const arrayMessages = extractMessagesFromArray(data.errors);
      if (arrayMessages) return arrayMessages;

      if (Array.isArray(data.message)) {
        const joined = extractMessagesFromArray(data.message);
        if (joined) return joined;
      }

      const serverMsg = sanitizeText(data.message);
      if (serverMsg) return serverMsg;
    } else if (typeof data === "string") {
      const rawText = sanitizeText(data);
      if (rawText) return rawText;
    }

    if (response.status === 401) {
      return SESSION_EXPIRED_MESSAGE;
    }

    // Never leak axios's raw "Request failed with status code XXX"
    return safeFallback;
  }

  if (
    error.code === "ECONNABORTED" ||
    error.code === "ERR_NETWORK" ||
    (error.request && !error.response)
  ) {
    return NETWORK_MESSAGE;
  }

  const plainMsg = sanitizeText(error.message);
  if (plainMsg) {
    if (plainMsg === "Network Error") return NETWORK_MESSAGE;
    if (/^Request failed with status code \d+$/i.test(plainMsg)) {
      return safeFallback;
    }
    return plainMsg;
  }

  return safeFallback;
}
