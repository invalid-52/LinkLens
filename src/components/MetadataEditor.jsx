export default function MetadataEditor({
  editedData,
  setEditedData,
  originalData,
  onResetOriginal,
}) {
  if (!editedData || !originalData) return null;

  return (
    <div className="editorWorkspace">
      <div className="editorIntro">
        <div className="editorIntroText">
          <h3 className="editorHeading">Live Metadata Sandbox</h3>
          <p className="editorSubtext">
            Simulate how your link preview will look with custom copy or a different preview image.
            Switch back to the <strong>Preview</strong> tab to inspect changes across all platforms in real-time.
          </p>
        </div>

        <button
          type="button"
          className="editorResetBtn"
          onClick={onResetOriginal}
          title="Reset back to originally extracted metadata"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span>Reset to original</span>
        </button>
      </div>

      <div className="editorForm">
        <div className="editorField">
          <div className="editorFieldHeader">
            <label htmlFor="edit-title" className="editorLabel">
              Page Title (og:title)
            </label>
            <span className={`editorCharCount ${editedData.title.length > 70 ? "countOver" : ""}`}>
              {editedData.title.length} / 70 recommended
            </span>
          </div>
          <input
            id="edit-title"
            type="text"
            className="editorInput"
            value={editedData.title}
            onChange={(e) => setEditedData((d) => ({ ...d, title: e.target.value }))}
            placeholder="Enter custom title..."
          />
        </div>

        <div className="editorField">
          <div className="editorFieldHeader">
            <label htmlFor="edit-description" className="editorLabel">
              Page Description (og:description)
            </label>
            <span className={`editorCharCount ${editedData.description.length > 200 ? "countOver" : ""}`}>
              {editedData.description.length} / 200 recommended
            </span>
          </div>
          <textarea
            id="edit-description"
            className="editorInput editorTextarea"
            value={editedData.description}
            onChange={(e) => setEditedData((d) => ({ ...d, description: e.target.value }))}
            rows={3}
            placeholder="Enter custom description..."
          />
        </div>

        <div className="editorField">
          <div className="editorFieldHeader">
            <label htmlFor="edit-image" className="editorLabel">
              Preview Image URL (og:image)
            </label>
            <span className="editorHint">Optimal size: 1200 × 630px</span>
          </div>
          <input
            id="edit-image"
            type="url"
            className="editorInput"
            value={editedData.image}
            onChange={(e) => setEditedData((d) => ({ ...d, image: e.target.value }))}
            placeholder="https://example.com/social-preview.png"
          />
        </div>
      </div>
    </div>
  );
}
