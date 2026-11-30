export default function LoadingSkeleton() {
  return (
    <div className="skeletonContainer" aria-label="Loading preview simulation" role="status">
      <div className="skeletonHeaderBar">
        <div className="skeletonPill skeletonShimmer" style={{ width: "120px", height: "24px" }} />
        <div className="skeletonPill skeletonShimmer" style={{ width: "180px", height: "24px" }} />
      </div>

      <div className="skeletonCard">
        {/* Shimmer Image */}
        <div className="skeletonImage skeletonShimmer" />

        {/* Shimmer Text content */}
        <div className="skeletonBody">
          <div className="skeletonLine skeletonShimmer" style={{ width: "30%", height: "14px" }} />
          <div className="skeletonLine skeletonShimmer" style={{ width: "85%", height: "20px", marginTop: "6px" }} />
          <div className="skeletonLine skeletonShimmer" style={{ width: "95%", height: "14px", marginTop: "8px" }} />
          <div className="skeletonLine skeletonShimmer" style={{ width: "70%", height: "14px" }} />
        </div>
      </div>
    </div>
  );
}
