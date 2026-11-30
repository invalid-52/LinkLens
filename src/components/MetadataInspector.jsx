import { useState } from "react";

export default function MetadataInspector({ data }) {
  const [filterQuery, setFilterQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  if (!data) return null;

  const hasImage = Boolean(data.image?.url);

  // Comprehensive metadata field registry
  const fields = [
    {
      group: "General & Document",
      key: "title",
      label: "Title (<title>)",
      value: data.title || "",
      source: "HTML Head / meta",
    },
    {
      group: "General & Document",
      key: "description",
      label: "Meta Description",
      value: data.description || "",
      source: "meta[name=description]",
    },
    {
      group: "General & Document",
      key: "canonical",
      label: "Canonical URL",
      value: data.url || data.inputUrl || "",
      isUrl: true,
      source: "link[rel=canonical]",
    },
    {
      group: "General & Document",
      key: "author",
      label: "Author / Creator",
      value: data.author || "",
      source: "meta[name=author]",
    },
    {
      group: "General & Document",
      key: "publisher",
      label: "Publisher / Site Name",
      value: data.publisher || "",
      source: "meta[name=publisher]",
    },
    {
      group: "General & Document",
      key: "lang",
      label: "Content Locale",
      value: data.lang || "en",
      source: "html[lang]",
    },

    // Open Graph Group
    {
      group: "Open Graph (og:*)",
      key: "og:title",
      label: "og:title",
      value: data.title || "",
      source: "meta[property=og:title]",
    },
    {
      group: "Open Graph (og:*)",
      key: "og:description",
      label: "og:description",
      value: data.description || "",
      source: "meta[property=og:description]",
    },
    {
      group: "Open Graph (og:*)",
      key: "og:image",
      label: "og:image",
      value: data.image?.url || "",
      isUrl: true,
      source: "meta[property=og:image]",
    },
    {
      group: "Open Graph (og:*)",
      key: "og:url",
      label: "og:url",
      value: data.url || data.inputUrl || "",
      isUrl: true,
      source: "meta[property=og:url]",
    },
    {
      group: "Open Graph (og:*)",
      key: "og:site_name",
      label: "og:site_name",
      value: data.publisher || "",
      source: "meta[property=og:site_name]",
    },
    {
      group: "Open Graph (og:*)",
      key: "og:type",
      label: "og:type",
      value: data.type || "website",
      source: "meta[property=og:type]",
    },

    // Twitter Card Group
    {
      group: "Twitter / X (twitter:*)",
      key: "twitter:card",
      label: "twitter:card",
      value: hasImage ? "summary_large_image" : "summary",
      source: "meta[name=twitter:card]",
    },
    {
      group: "Twitter / X (twitter:*)",
      key: "twitter:title",
      label: "twitter:title",
      value: data.title || "",
      source: "meta[name=twitter:title]",
    },
    {
      group: "Twitter / X (twitter:*)",
      key: "twitter:description",
      label: "twitter:description",
      value: data.description || "",
      source: "meta[name=twitter:description]",
    },
    {
      group: "Twitter / X (twitter:*)",
      key: "twitter:image",
      label: "twitter:image",
      value: data.image?.url || "",
      isUrl: true,
      source: "meta[name=twitter:image]",
    },
  ];

  async function handleCopy(key, val) {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2000);
    } catch {}
  }

  const filteredFields = fields.filter((f) => {
    if (!filterQuery) return true;
    const q = filterQuery.toLowerCase();
    return (
      f.label.toLowerCase().includes(q) ||
      f.key.toLowerCase().includes(q) ||
      f.value.toLowerCase().includes(q) ||
      f.group.toLowerCase().includes(q)
    );
  });

  return (
    <div className="inspectorWorkspace">
      <div className="inspectorControls">
        <div className="inspectorSearchWrapper">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="inspectorSearchInput"
            placeholder="Filter metadata tags (e.g. og:image, title, card)..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            aria-label="Filter metadata tags"
          />
          {filterQuery && (
            <button
              type="button"
              className="inspectorSearchClear"
              onClick={() => setFilterQuery("")}
              aria-label="Clear filter"
            >
              ×
            </button>
          )}
        </div>

        <div className="inspectorStats">
          <span>
            {filteredFields.filter((f) => Boolean(f.value)).length} found /{" "}
            {filteredFields.length} tags
          </span>
        </div>
      </div>

      <div className="inspectorTableWrap">
        <table className="inspectorTable">
          <thead>
            <tr>
              <th scope="col" style={{ width: "24%" }}>Property Tag</th>
              <th scope="col" style={{ width: "16%" }}>Status</th>
              <th scope="col" style={{ width: "48%" }}>Extracted Value</th>
              <th scope="col" style={{ width: "12%", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredFields.map((field) => {
              const isFound = Boolean(field.value);
              const isCopied = copiedKey === field.key;

              return (
                <tr key={field.key} className={isFound ? "rowFound" : "rowMissing"}>
                  <td className="cellKey">
                    <div className="tagKeyWrap">
                      <span className="tagKeyName">{field.label}</span>
                      <span className="tagSource">{field.source}</span>
                    </div>
                  </td>

                  <td className="cellStatus">
                    {isFound ? (
                      <span className="metaStatusBadge statusFound">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Found
                      </span>
                    ) : (
                      <span className="metaStatusBadge statusMissing">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        Missing
                      </span>
                    )}
                  </td>

                  <td className="cellValue">
                    {isFound ? (
                      field.isUrl ? (
                        <a
                          href={field.value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="metaValueLink"
                          title={field.value}
                        >
                          {field.value}
                        </a>
                      ) : (
                        <span className="metaValueText" title={field.value}>
                          {field.value}
                        </span>
                      )
                    ) : (
                      <span className="metaValueEmpty">— Not specified in source</span>
                    )}
                  </td>

                  <td className="cellActions">
                    {isFound && (
                      <button
                        type="button"
                        className="metaCopyBtn"
                        onClick={() => handleCopy(field.key, field.value)}
                        title={`Copy ${field.label}`}
                        aria-label={`Copy ${field.label}`}
                      >
                        {isCopied ? (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
