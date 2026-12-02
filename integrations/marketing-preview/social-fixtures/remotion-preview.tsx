import React from "react";
import {AbsoluteFill, Composition, interpolate, registerRoot, useCurrentFrame} from "remotion";

type DraftProps = {headline: string; takeaway: string};

const TgsMarketingPreview: React.FC<DraftProps> = ({headline, takeaway}) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [0, 18], [28, 0], {extrapolateRight: "clamp"});
  const opacity = interpolate(frame, [0, 16], [0, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill style={{backgroundColor: "#0d211e", color: "#e9f5ee",
    fontFamily: "sans-serif", justifyContent: "center", padding: 84}}>
    <div style={{fontSize: 32, color: "#76d6a4", letterSpacing: 6, marginBottom: 38}}>
      TECHGEEKSTUDIO · DRAFT
    </div>
    <div style={{transform: "translateY(" + lift + "px)", opacity,
      overflowWrap: "anywhere", fontWeight: 700, fontSize: 92, lineHeight: 1.08}}>
      {headline}
    </div>
    <div style={{opacity, overflowWrap: "anywhere", marginTop: 42, fontSize: 44, lineHeight: 1.25}}>
      {takeaway}
    </div>
    <div style={{position: "absolute", bottom: 76, fontSize: 30, color: "#b8d3c7"}}>
      Illustrative preview · Not approved for publishing
    </div>
  </AbsoluteFill>;
};

registerRoot(() => <Composition id="TgsMarketingPreview" component={TgsMarketingPreview}
  fps={30} durationInFrames={120} width={1080} height={1920}
  defaultProps={{headline: "Check the first gap", takeaway: "A review-only sample."}} />);
