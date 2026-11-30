/**
 * API handler for metadata extraction using Microlink.
 */
export async function fetchMetadata(rawUrl, signal) {
  let u = (rawUrl || "").trim();
  if (!u) {
    throw new Error("EMPTY_URL");
  }

  if (!u.startsWith("http://") && !u.startsWith("https://")) {
    u = "https://" + u;
  }

  try {
    const parsed = new URL(u);
    if (!parsed.hostname.includes(".")) {
      throw new Error("INVALID_DOMAIN");
    }
  } catch {
    throw new Error("INVALID_URL");
  }

  // Set up 14s timeout if no external signal provided
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 14000);
  const combinedSignal = signal || controller.signal;

  try {
    const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(u)}`, {
      signal: combinedSignal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error("RATE_LIMITED");
      }
      throw new Error("FETCH_FAILED");
    }

    const json = await res.json();
    if (json.status === "success" || json.status === "partial") {
      const d = json.data || {};
      return {
        ...d,
        inputUrl: u,
        resolvedUrl: d.url || u,
        domain: extractDomain(d.url || u),
        favicon: d.logo?.url || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(extractDomain(d.url || u))}&sz=64`,
        status: json.status,
      };
    }

    throw new Error("METADATA_EMPTY");
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("TIMEOUT");
    }
    throw err;
  }
}

export function extractDomain(urlStr) {
  try {
    const u = new URL(urlStr.startsWith("http") ? urlStr : `https://${urlStr}`);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return urlStr || "";
  }
}

export function getFriendlyErrorMessage(errCode) {
  switch (errCode?.message || errCode) {
    case "EMPTY_URL":
      return "Please enter a valid web address to inspect.";
    case "INVALID_URL":
    case "INVALID_DOMAIN":
      return "The URL provided does not appear to be a valid web address. Check the formatting and try again.";
    case "TIMEOUT":
      return "The request timed out while inspecting the link. The host server might be slow or blocking automated bots.";
    case "RATE_LIMITED":
      return "Inspection request limit reached. Please wait a brief moment and try again.";
    case "METADATA_EMPTY":
      return "The destination page responded, but no Open Graph or Twitter metadata could be extracted.";
    default:
      return "Unable to inspect this URL. The website might be behind a firewall or disallows social crawlers.";
  }
}
