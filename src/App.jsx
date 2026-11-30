import { useState, useEffect, useRef } from "react";
import AnimatedBackground from "./components/AnimatedBackground";
import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import LensScanner from "./components/LensScanner";
import UrlIdentityBar from "./components/UrlIdentityBar";
import HealthGauge from "./components/HealthGauge";
import PlatformPreviews from "./components/PlatformPreviews";
import MetadataInspector from "./components/MetadataInspector";
import LinkDiagnostics from "./components/LinkDiagnostics";
import MetadataEditor from "./components/MetadataEditor";
import CompareWorkspace from "./components/CompareWorkspace";
import BulkWorkspace from "./components/BulkWorkspace";
import HistoryDrawer from "./components/HistoryDrawer";
import LoadingSkeleton from "./components/LoadingSkeleton";
import ErrorState from "./components/ErrorState";
import Footer from "./components/Footer";

import { fetchMetadata, getFriendlyErrorMessage } from "./utils/api";
import { calculateMetadataHealth } from "./utils/score";
import { STORAGE_KEYS, MAX_HISTORY } from "./utils/constants";

export default function App() {
  // Navigation & Mode
  const [mode, setMode] = useState("single");
  const [activeTab, setActiveTab] = useState("preview"); // 'preview' | 'inspector' | 'diagnostics' | 'editor'

  // Theme
  const [lightMode, setLightMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === "light";
    } catch {
      return false;
    }
  });

  // History
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
    } catch {
      return [];
    }
  });
  const [showHistory, setShowHistory] = useState(false);

  // Single URL Inspector State
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [editedData, setEditedData] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [activePlatform, setActivePlatform] = useState("twitter");
  const [scannerActive, setScannerActive] = useState(false);

  // Compare Mode State
  const [urlB, setUrlB] = useState("");
  const [loadingB, setLoadingB] = useState(false);
  const [errorB, setErrorB] = useState("");
  const [dataB, setDataB] = useState(null);
  const [imgErrorB, setImgErrorB] = useState(false);

  // Bulk Mode State
  const [bulkInput, setBulkInput] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResults, setBulkResults] = useState([]);

  const inputRef = useRef(null);

  // Sync theme with body class and storage
  useEffect(() => {
    document.body.classList.toggle("light", lightMode);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, lightMode ? "light" : "dark");
    } catch {}
  }, [lightMode]);

  // Read ?url= parameter on mount and auto-analyze if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryUrl = params.get("url");
    if (queryUrl) {
      setUrl(queryUrl);
      executeSingleAnalysis(queryUrl);
    }
  }, []);

  // Keyboard shortcut listener: Cmd/Ctrl+K and Escape
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
      if (e.key === "Escape") {
        setShowHistory(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function addToHistory(entry) {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.url !== entry.url);
      const next = [entry, ...filtered].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function handleClearHistory() {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch {}
  }

  function handleRemoveHistoryItem(urlToRemove) {
    setHistory((prev) => {
      const next = prev.filter((item) => item.url !== urlToRemove);
      try {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  // Execute Single URL Analysis
  async function executeSingleAnalysis(targetUrl) {
    const linkToAnalyze = (targetUrl || url || "").trim();
    if (!linkToAnalyze) {
      setError("Please enter a URL to inspect");
      return;
    }

    setLoading(true);
    setScannerActive(true);
    setError("");
    setImgError(false);

    try {
      const result = await fetchMetadata(linkToAnalyze);
      setData(result);
      setEditedData({
        title: result.title || "",
        description: result.description || "",
        image: result.image?.url || "",
      });

      const score = calculateMetadataHealth(result).score;
      addToHistory({
        url: result.resolvedUrl,
        domain: result.domain,
        title: result.title,
        score,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });

      // Update URL query state without page reload
      const newParams = new URLSearchParams();
      newParams.set("url", result.resolvedUrl);
      window.history.replaceState({}, "", "?" + newParams.toString());
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setTimeout(() => {
        setScannerActive(false);
        setLoading(false);
      }, 400);
    }
  }

  // Execute Compare URL B Analysis
  async function executeAnalysisB() {
    if (!urlB.trim()) {
      setErrorB("Please enter a valid second URL");
      return;
    }
    setLoadingB(true);
    setErrorB("");
    setImgErrorB(false);

    try {
      const result = await fetchMetadata(urlB);
      setDataB(result);
    } catch (err) {
      setErrorB(getFriendlyErrorMessage(err));
    } finally {
      setLoadingB(false);
    }
  }

  // Execute Bulk Analysis
  async function executeBulkAnalysis() {
    const lines = bulkInput
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (!lines.length) return;

    setBulkLoading(true);
    setBulkResults([]);
    const accumulated = [];

    for (const line of lines) {
      try {
        const result = await fetchMetadata(line);
        accumulated.push({ url: line, data: result, error: null });
      } catch (err) {
        accumulated.push({ url: line, data: null, error: getFriendlyErrorMessage(err) });
      }
      setBulkResults([...accumulated]);
    }

    setBulkLoading(false);
  }

  function handleReset() {
    setUrl("");
    setData(null);
    setEditedData(null);
    setError("");
    setImgError(false);
    setActiveTab("preview");
    window.history.replaceState({}, "", window.location.pathname);
    inputRef.current?.focus();
  }

  function handleInspectFromBulkOrHistory(chosenUrl, existingData) {
    setUrl(chosenUrl);
    setMode("single");
    setActiveTab("preview");
    if (existingData) {
      setData(existingData);
      setEditedData({
        title: existingData.title || "",
        description: existingData.description || "",
        image: existingData.image?.url || "",
      });
      const newParams = new URLSearchParams();
      newParams.set("url", chosenUrl);
      window.history.replaceState({}, "", "?" + newParams.toString());
    } else {
      executeSingleAnalysis(chosenUrl);
    }
  }

  // Render display data merged with simulated edits (if any)
  const displayData = data && editedData ? {
    ...data,
    title: editedData.title,
    description: editedData.description,
    image: editedData.image ? { url: editedData.image } : data.image,
  } : data;

  return (
    <div className="appRoot">
      {/* 3-Layer Background System */}
      <AnimatedBackground />

      {/* Top Floating Navigation */}
      <Navigation
        mode={mode}
        setMode={setMode}
        lightMode={lightMode}
        setLightMode={setLightMode}
        historyCount={history.length}
        onOpenHistory={() => setShowHistory(true)}
        onReset={handleReset}
      />

      {/* Slide-Over History Drawer */}
      <HistoryDrawer
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onSelectHistory={(hUrl) => handleInspectFromBulkOrHistory(hUrl)}
        onClearHistory={handleClearHistory}
        onRemoveItem={handleRemoveHistoryItem}
      />

      <main className="appMain">
        {/* ── MODE 1: SINGLE URL INSPECTOR ── */}
        {mode === "single" && (
          <div className="singleModeContainer">
            <HeroSection
              url={url}
              setUrl={(val) => {
                setUrl(val);
                if (error) setError("");
              }}
              onAnalyze={() => executeSingleAnalysis()}
              loading={loading}
              error={error}
              inputRef={inputRef}
              hasResults={Boolean(data)}
            />

            {/* Signature Optical Lens Scanner instrument */}
            {scannerActive && <LensScanner active={scannerActive} label="Inspecting link metadata..." />}

            {/* Error Card with retry actions */}
            {!loading && error && (
              <ErrorState
                message={error}
                onRetry={() => executeSingleAnalysis()}
                onEdit={() => inputRef.current?.focus()}
              />
            )}

            {/* Main Studio Suite */}
            {data && !loading && (
              <div className="studioSuite">
                {/* 1. Full-Width URL Identity Ribbon */}
                <UrlIdentityBar data={displayData} onNewScan={handleReset} />

                {/* 2. Studio Tabs Navigation */}
                <div className="studioTabsBar">
                  <div className="studioTabsList" role="tablist" aria-label="Inspector Views">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "preview"}
                      className={`studioTabBtn ${activeTab === "preview" ? "studioTabBtnActive" : ""}`}
                      onClick={() => setActiveTab("preview")}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span>Live Previews</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "inspector"}
                      className={`studioTabBtn ${activeTab === "inspector" ? "studioTabBtnActive" : ""}`}
                      onClick={() => setActiveTab("inspector")}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="16 18 22 12 16 6" />
                        <polyline points="8 6 2 12 8 18" />
                      </svg>
                      <span>Tag Inspector</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "diagnostics"}
                      className={`studioTabBtn ${activeTab === "diagnostics" ? "studioTabBtnActive" : ""}`}
                      onClick={() => setActiveTab("diagnostics")}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                      </svg>
                      <span>Diagnostics & Checklist</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "editor"}
                      className={`studioTabBtn ${activeTab === "editor" ? "studioTabBtnActive" : ""}`}
                      onClick={() => setActiveTab("editor")}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      <span>Live Sandbox Editor</span>
                    </button>
                  </div>
                </div>

                {/* 3. Tab Views */}
                {activeTab === "preview" && (
                  <div className="workspaceGrid">
                    <div className="workspaceColLeft">
                      <HealthGauge data={displayData} />
                    </div>
                    <div className="workspaceColRight">
                      <PlatformPreviews
                        data={displayData}
                        imgError={imgError}
                        setImgError={setImgError}
                        activePlatform={activePlatform}
                        setActivePlatform={setActivePlatform}
                      />
                    </div>
                  </div>
                )}

                {activeTab === "inspector" && (
                  <MetadataInspector data={displayData} />
                )}

                {activeTab === "diagnostics" && (
                  <LinkDiagnostics data={displayData} />
                )}

                {activeTab === "editor" && (
                  <div className="workspaceGrid">
                    <div className="workspaceColLeft">
                      <MetadataEditor
                        editedData={editedData}
                        setEditedData={setEditedData}
                        originalData={data}
                        onResetOriginal={() => {
                          setEditedData({
                            title: data.title || "",
                            description: data.description || "",
                            image: data.image?.url || "",
                          });
                          setImgError(false);
                        }}
                      />
                    </div>
                    <div className="workspaceColRight">
                      <PlatformPreviews
                        data={displayData}
                        imgError={imgError}
                        setImgError={setImgError}
                        activePlatform={activePlatform}
                        setActivePlatform={setActivePlatform}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── MODE 2: COMPARE MODE ── */}
        {mode === "compare" && (
          <CompareWorkspace
            urlA={url}
            setUrlA={setUrl}
            dataA={data}
            loadingA={loading}
            errorA={error}
            onFetchA={() => executeSingleAnalysis()}
            imgErrorA={imgError}
            setImgErrorA={setImgError}

            urlB={urlB}
            setUrlB={setUrlB}
            dataB={dataB}
            loadingB={loadingB}
            errorB={errorB}
            onFetchB={executeAnalysisB}
            imgErrorB={imgErrorB}
            setImgErrorB={setImgErrorB}
          />
        )}

        {/* ── MODE 3: BULK MODE ── */}
        {mode === "bulk" && (
          <BulkWorkspace
            bulkInput={bulkInput}
            setBulkInput={setBulkInput}
            bulkLoading={bulkLoading}
            bulkResults={bulkResults}
            onRunBulk={executeBulkAnalysis}
            onInspectSingle={handleInspectFromBulkOrHistory}
          />
        )}
      </main>

      {/* Minimal Signature Footer */}
      <Footer onSelectMode={(m) => setMode(m)} />
    </div>
  );
}
