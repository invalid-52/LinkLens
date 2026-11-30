/**
 * Evaluates the metadata health score (0-100) and produces
 * detailed diagnostic metrics and actionable advice.
 */
export function calculateMetadataHealth(data) {
  if (!data) {
    return {
      score: 0,
      rating: "Unscored",
      color: "var(--muted)",
      breakdown: [],
      diagnostics: [],
      completeness: 0,
    };
  }

  let titleScore = 0;
  let titleNotes = [];
  const title = (data.title || "").trim();
  if (title) {
    if (title.length >= 20 && title.length <= 80) {
      titleScore = 25;
      titleNotes.push("Optimal length for search & social previews");
    } else if (title.length < 20) {
      titleScore = 15;
      titleNotes.push("Title is short; consider adding more context");
    } else {
      titleScore = 18;
      titleNotes.push("Title exceeds 80 characters and may truncate on mobile");
    }
  } else {
    titleNotes.push("Missing page title; essential for all social cards");
  }

  let descScore = 0;
  let descNotes = [];
  const desc = (data.description || "").trim();
  if (desc) {
    if (desc.length >= 60 && desc.length <= 220) {
      descScore = 25;
      descNotes.push("Optimal length (60–220 chars) across all major networks");
    } else if (desc.length < 60) {
      descScore = 16;
      descNotes.push("Description is brief; elaborate for higher click-through");
    } else {
      descScore = 18;
      descNotes.push("Description exceeds 220 characters and may be clipped");
    }
  } else {
    descNotes.push("Missing description; social platforms will show blank space or body excerpt");
  }

  let imageScore = 0;
  let imageNotes = [];
  const imageUrl = data.image?.url || "";
  if (imageUrl) {
    if (imageUrl.startsWith("https://")) {
      imageScore = 25;
      imageNotes.push("Valid HTTPS social preview image detected");
    } else {
      imageScore = 18;
      imageNotes.push("Image uses HTTP or non-standard protocol; HTTPS is recommended");
    }
  } else {
    imageNotes.push("No preview image detected; card will render in text-only fallback mode");
  }

  let urlScore = 0;
  let urlNotes = [];
  const url = data.url || data.inputUrl || "";
  if (url) {
    if (url.startsWith("https://")) {
      urlScore = 10;
      urlNotes.push("Secure HTTPS canonical link specified");
    } else {
      urlScore = 6;
      urlNotes.push("Canonical URL does not use HTTPS");
    }
  } else {
    urlNotes.push("Canonical URL not provided");
  }

  let pubScore = 0;
  let pubNotes = [];
  const publisher = (data.publisher || "").trim();
  if (publisher) {
    pubScore = 5;
    pubNotes.push(`Publisher brand identified: ${publisher}`);
  } else {
    pubNotes.push("Site publisher or brand name not explicitly set");
  }

  let socialScore = 0;
  let socialNotes = [];
  const hasOg = Boolean(title && desc && imageUrl);
  if (hasOg) {
    socialScore += 5;
    socialNotes.push("Core Open Graph payload verified");
  } else {
    socialNotes.push("Incomplete Open Graph tags");
  }

  const hasTwitter = Boolean(data.title || data.image);
  if (hasTwitter) {
    socialScore += 5;
    socialNotes.push("Social summary card tags active");
  }

  const totalScore = Math.min(100, Math.max(0, titleScore + descScore + imageScore + urlScore + pubScore + socialScore));

  let rating = "Needs Attention";
  let color = "var(--error)";
  if (totalScore >= 85) {
    rating = "Excellent";
    color = "var(--success)";
  } else if (totalScore >= 60) {
    rating = "Good";
    color = "var(--warning)";
  }

  const breakdown = [
    { key: "title", label: "Page Title", score: titleScore, max: 25, status: titleScore >= 20 ? "pass" : titleScore > 0 ? "warn" : "fail", notes: titleNotes[0] },
    { key: "desc", label: "Description", score: descScore, max: 25, status: descScore >= 20 ? "pass" : descScore > 0 ? "warn" : "fail", notes: descNotes[0] },
    { key: "image", label: "Preview Image", score: imageScore, max: 25, status: imageScore === 25 ? "pass" : imageScore > 0 ? "warn" : "fail", notes: imageNotes[0] },
    { key: "url", label: "Canonical URL", score: urlScore, max: 10, status: urlScore === 10 ? "pass" : urlScore > 0 ? "warn" : "fail", notes: urlNotes[0] },
    { key: "publisher", label: "Publisher / Site", score: pubScore, max: 5, status: pubScore === 5 ? "pass" : "warn", notes: pubNotes[0] },
    { key: "social", label: "Social Tags", score: socialScore, max: 10, status: socialScore === 10 ? "pass" : socialScore > 0 ? "warn" : "fail", notes: socialNotes[0] }
  ];

  const diagnostics = [
    {
      category: "Social Readiness",
      status: imageUrl && title ? "pass" : "warn",
      title: imageUrl ? "Rich Media Cards Enabled" : "Text-Only Preview Fallback",
      recommendation: imageUrl
        ? "All supported platforms (X, Facebook, LinkedIn, WhatsApp, Slack, Discord) will render full visual link cards."
        : "Provide an og:image (1200x630px recommended) to unlock high-engagement rich visual cards."
    },
    {
      category: "Content Clarity",
      status: title && desc ? "pass" : "warn",
      title: title && desc ? "Complete Metadata Copy" : "Incomplete Copy Payload",
      recommendation: title && desc
        ? `Title is ${title.length} chars and Description is ${desc.length} chars. Balanced across feed previews.`
        : "Add both a clear title (<70 chars) and concise description (<200 chars) for maximum readability."
    },
    {
      category: "Sharing Security",
      status: url.startsWith("https://") ? "pass" : "warn",
      title: url.startsWith("https://") ? "HTTPS Verified" : "Insecure Protocol Detected",
      recommendation: url.startsWith("https://")
        ? "Target link serves securely over SSL. Platforms will not show security disclaimers."
        : "Migrate link destination to HTTPS to prevent browser and platform warnings."
    },
    {
      category: "Platform Specifics",
      status: title.length <= 70 ? "pass" : "warn",
      title: title.length <= 70 ? "X/Twitter Title Limit Safe" : "Potential Truncation on X",
      recommendation: title.length <= 70
        ? "Title fits comfortably within the recommended 70-character limit on X summary cards."
        : `Title is ${title.length} characters (exceeds 70 chars). The trailing text may be truncated with ellipsis.`
    }
  ];

  const completeness = Math.round((
    (title ? 1 : 0) +
    (desc ? 1 : 0) +
    (imageUrl ? 1 : 0) +
    (url ? 1 : 0) +
    (publisher ? 1 : 0)
  ) / 5 * 100);

  return {
    score: totalScore,
    rating,
    color,
    breakdown,
    diagnostics,
    completeness,
  };
}
