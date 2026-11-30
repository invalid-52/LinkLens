import { useState } from "react";
import { PLATFORMS } from "../utils/platforms";

function ImgFallback() {
  return (
    <div className="cardImgFallback" aria-label="No preview image found">
      <div className="fallbackLensGraphic">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" strokeDasharray="3 3" />
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <circle cx="10" cy="10" r="1" />
          <path d="m17 14-2.5-2.5a1 1 0 0 0-1.4 0L7 17" />
        </svg>
      </div>
      <div className="fallbackText">
        <span className="fallbackTitle">No Social Image Detected</span>
        <span className="fallbackDesc">Platforms will display a title-only card or default icon</span>
      </div>
    </div>
  );
}

export default function PlatformPreviews({
  data,
  imgError,
  setImgError,
  activePlatform,
  setActivePlatform,
}) {
  const [copiedField, setCopiedField] = useState("");

  if (!data) return null;

  const currentPlatformObj = PLATFORMS.find((p) => p.id === activePlatform) || PLATFORMS[0];
  const hasImg = Boolean(data.image?.url && !imgError);
  const domain = data.domain || "example.com";
  const title = data.title || "No title specified";
  const desc = data.description || "No description specified in metadata tags.";
  const publisher = data.publisher || domain;

  // Character limit warnings
  const limits = currentPlatformObj.charLimits;
  const titleLen = title.length;
  const descLen = desc.length;

  let titleWarn = null;
  if (limits?.title) {
    if (titleLen > limits.title) {
      titleWarn = { text: `${titleLen}/${limits.title} chars (will truncate)`, over: true };
    } else if (titleLen > limits.title * 0.85) {
      titleWarn = { text: `${titleLen}/${limits.title} chars (near limit)`, over: false };
    }
  }

  let descWarn = null;
  if (limits?.description) {
    if (descLen > limits.description) {
      descWarn = { text: `${descLen}/${limits.description} chars (will truncate)`, over: true };
    } else if (descLen > limits.description * 0.85) {
      descWarn = { text: `${descLen}/${limits.description} chars (near limit)`, over: false };
    }
  }

  const renderImage = () => {
    if (hasImg) {
      return (
        <div className="cardImgWrapper">
          <img
            src={data.image.url}
            alt={title}
            className="simCardImg"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      );
    }
    return <ImgFallback />;
  };

  return (
    <div className="platformPreviewWorkspace">
      {/* Platform Switcher */}
      <div className="platformSwitcherHeader">
        <div className="platformTabsList" role="tablist" aria-label="Select preview platform">
          {PLATFORMS.map((platform) => {
            const isActive = activePlatform === platform.id;
            return (
              <button
                key={platform.id}
                role="tab"
                aria-selected={isActive}
                className={`platformTabBtn ${isActive ? "platformTabBtnActive" : ""}`}
                onClick={() => setActivePlatform(platform.id)}
              >
                <span className="platformTabIcon">{platform.icon}</span>
                <span className="platformTabLabel">{platform.shortName}</span>
                {isActive && <span className="platformActiveGlow" />}
              </button>
            );
          })}
        </div>

        <div className="platformMetaDetails">
          <span className="simulationBadge">
            <span className="simDot" />
            Preview simulation · {currentPlatformObj.badge}
          </span>
        </div>
      </div>

      {/* Character Limit Indicators */}
      {(titleWarn || descWarn) && (
        <div className="charLimitsNotice">
          {titleWarn && (
            <span className={`charLimitChip ${titleWarn.over ? "charLimitOver" : "charLimitNear"}`}>
              Title: {titleWarn.text}
            </span>
          )}
          {descWarn && (
            <span className={`charLimitChip ${descWarn.over ? "charLimitOver" : "charLimitNear"}`}>
              Description: {descWarn.text}
            </span>
          )}
        </div>
      )}

      {/* Platform Preview Canvas */}
      <div className="simulationCanvas">
        <div className={`platformCardWrapper platformCardWrapper_${activePlatform} animatePlatformFade`}>
          
          {/* 1. X / Twitter Large Summary Card */}
          {activePlatform === "twitter" && (
            <div className="xCard">
              {renderImage()}
              <div className="xCardContent">
                <div className="xDomainRow">
                  <span className="xDomainText">{domain}</span>
                </div>
                <h3 className="xTitle">{title}</h3>
                {desc && <p className="xDesc">{desc}</p>}
              </div>
            </div>
          )}

          {/* 2. Facebook Newsfeed Card */}
          {activePlatform === "facebook" && (
            <div className="fbCard">
              {renderImage()}
              <div className="fbCardContent">
                <span className="fbDomainText">{domain.toUpperCase()}</span>
                <h3 className="fbTitle">{title}</h3>
                {desc && <p className="fbDesc">{desc}</p>}
              </div>
            </div>
          )}

          {/* 3. LinkedIn Feed Snippet */}
          {activePlatform === "linkedin" && (
            <div className="liCard">
              {renderImage()}
              <div className="liCardContent">
                <h3 className="liTitle">{title}</h3>
                <span className="liDomainText">{domain}</span>
              </div>
            </div>
          )}

          {/* 4. WhatsApp Chat Preview */}
          {activePlatform === "whatsapp" && (
            <div className="waBubbleCard">
              <div className="waBubbleInner">
                {hasImg && (
                  <div className="waImgWrap">
                    <img
                      src={data.image.url}
                      alt={title}
                      className="waImg"
                      onError={() => setImgError(true)}
                    />
                  </div>
                )}
                <div className="waBody">
                  <h3 className="waTitle">{title}</h3>
                  {desc && <p className="waDesc">{desc}</p>}
                  <span className="waDomainText">{domain}</span>
                </div>
              </div>
            </div>
          )}

          {/* 5. Slack Message Attachment */}
          {activePlatform === "slack" && (
            <div className="slackAttachmentCard">
              <div className="slackSidebarAccent" />
              <div className="slackCardContent">
                <div className="slackPublisherHeader">
                  {data.favicon && (
                    <img src={data.favicon} alt="" className="slackFavicon" />
                  )}
                  <span className="slackPublisherName">{publisher}</span>
                </div>
                <h3 className="slackTitle">{title}</h3>
                {desc && <p className="slackDesc">{desc}</p>}
                {hasImg && (
                  <div className="slackImgWrap">
                    <img
                      src={data.image.url}
                      alt={title}
                      className="slackImg"
                      onError={() => setImgError(true)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. Discord Rich Embed */}
          {activePlatform === "discord" && (
            <div className="discordEmbedCard">
              <div className="discordAccentBar" />
              <div className="discordCardContent">
                <div className="discordProviderRow">
                  <span className="discordProviderName">{publisher}</span>
                </div>
                <a
                  href={data.url || data.inputUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="discordTitleLink"
                >
                  {title}
                </a>
                {desc && <p className="discordDesc">{desc}</p>}
                {hasImg && (
                  <div className="discordImgWrap">
                    <img
                      src={data.image.url}
                      alt={title}
                      className="discordImg"
                      onError={() => setImgError(true)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
