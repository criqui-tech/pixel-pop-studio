// Single composition: applies every layer of the plan over the video in one render.
// Order: scene (video + camera + color + background) → glitch → grain → graphics → flash.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Ctx, Layer, Plan, Sfx, SfxPlan, finalStyle, useFonts } from "./lib/base";
import { CAMERA_EFFECTS, IMAGE_EFFECTS, Scene, facesOnScreen, sceneSounds } from "./effects/camera";
import { FilmBars, WithGlitch, SURFACE_EFFECTS, Flash, Grain, surfaceSounds } from "./effects/surface";
import { VideoCarousel, CollageHalftone, carouselSounds, collageSounds } from "./effects/motion2";
import { PricePop, priceSounds } from "./effects/PricePop";
import { Freeze, Label, Vhs, timeSounds } from "./effects/time";
import { NameTag, Stat, TitleHook, Callouts, SizesColors, nameTagSounds, statSounds, titleHookSounds, calloutsSounds, sizesSounds } from "./effects/universal";
import { Captions, captionFonts } from "./effects/captions";
import { TitleBehind, Quote, Keyword, Section, Countdown, Poll, textFonts, titleBehindSounds, quoteSounds, keywordSounds, sectionSounds, countdownSounds, pollSounds } from "./effects/texts";
import { AnimatedText, animatedFonts, animatedSounds } from "./effects/animated";
import { DataChart, LogoSting, UiMockup, TierList, GlassWidgets, chartSounds, logoSounds, mockupSounds, tierSounds, widgetsSounds } from "./effects/motion";
import { OBJECT_EFFECTS, TrackLabel, Magnify, Parallax3D, objectSounds } from "./effects/objects";
import { LowerThird, SocialBanner, ProgressBar, ChapterCard, EndScreen, LightLeak, FilmBurn, lowerThirdSounds, socialBannerSounds, chapterSounds, endScreenSounds, lightSounds } from "./effects/production";
import { BeforeAfter, Compare, CtaButton, ProductCard, Steps, Location, beforeAfterSounds, compareSounds, ctaSounds, cardSounds, stepsSounds, locationSounds } from "./effects/business";

// Graphic effects (drawn over the video; they don't move with the camera).
// To add a new one: create its component in effects/ and register it here.
type Graphic = { C: React.FC<{ layer: never; ctx: Ctx }>; sounds?: (c: never) => SfxPlan[] };
const g = (C: unknown, sounds?: unknown): Graphic => ({ C: C as Graphic["C"], sounds: sounds as Graphic["sounds"] });
const GRAPHICS: Record<string, Graphic> = {
  "price-pop": g(PricePop, priceSounds),
  "before-after": g(BeforeAfter, beforeAfterSounds),
  "cta-button": g(CtaButton, ctaSounds),
  steps: g(Steps, stepsSounds),
  compare: g(Compare, compareSounds),
  "product-card": g(ProductCard, cardSounds),
  location: g(Location, locationSounds),
  "title-hook": g(TitleHook, titleHookSounds),
  "name-tag": g(NameTag, nameTagSounds),
  stat: g(Stat, statSounds),
  callouts: g(Callouts, calloutsSounds),
  "sizes-colors": g(SizesColors, sizesSounds),
  captions: g(Captions),
  // typography (pixel-pop-type)
  "title-behind": g(TitleBehind, titleBehindSounds),
  quote: g(Quote, quoteSounds),
  keyword: g(Keyword, keywordSounds),
  section: g(Section, sectionSounds),
  countdown: g(Countdown, countdownSounds),
  poll: g(Poll, pollSounds),
  "animated-text": g(AnimatedText, animatedSounds),
  "data-chart": g(DataChart, chartSounds),
  "logo-sting": g(LogoSting, logoSounds),
  "tier-list": g(TierList, tierSounds),
  "ui-mockup": g(UiMockup, mockupSounds),
  "glass-widgets": g(GlassWidgets, widgetsSounds),
  "collage-halftone": g(CollageHalftone, collageSounds),
  "video-carousel": g(VideoCarousel, carouselSounds),
  magnify: g(Magnify, objectSounds),
  "track-label": g(TrackLabel, objectSounds),
  "parallax-3d": g(Parallax3D, objectSounds),
  // production graphics (long videos) and light transitions
  "lower-third": g(LowerThird, lowerThirdSounds),
  "social-banner": g(SocialBanner, socialBannerSounds),
  "progress-bar": g(ProgressBar),
  "chapter-card": g(ChapterCard, chapterSounds),
  "end-screen": g(EndScreen, endScreenSounds),
  "light-leak": g(LightLeak, lightSounds),
  "film-burn": g(FilmBurn, lightSounds),
  // internal layers created by timing.mjs (freeze, rewind, speed labels)
  _freeze: g(Freeze, timeSounds),
  _vhs: g(Vhs, timeSounds),
  _label: g(Label),
};
export const EFFECTS = [...CAMERA_EFFECTS, ...IMAGE_EFFECTS, ...SURFACE_EFFECTS, ...OBJECT_EFFECTS, ...Object.keys(GRAPHICS)];

const soundsOf = (c: Layer): SfxPlan[] => {
  if (CAMERA_EFFECTS.includes(c.effect) || IMAGE_EFFECTS.includes(c.effect)) return sceneSounds(c);
  if (SURFACE_EFFECTS.includes(c.effect)) return surfaceSounds(c);
  if (OBJECT_EFFECTS.includes(c.effect)) return objectSounds(c);
  return GRAPHICS[c.effect]?.sounds?.(c as never) ?? [];
};

export const Edit: React.FC<Plan> = (plan) => {
  const { width: W, height: H } = useVideoConfig();
  const S = finalStyle(plan.style);
  const ctx: Ctx = { style: plan.style, faces: facesOnScreen(plan, W, H), video: plan.video, width: plan.width, height: plan.height };
  // every font the plan needs is loaded before the first frame (brand fonts, caption styles, text effects, layer "font")
  useFonts([S.font, S.titleFont, S.captionFont, ...plan.layers.flatMap((c) =>
    c.effect === "captions" ? captionFonts(c, ctx) : c.effect === "animated-text" ? animatedFonts(c, ctx) : [...textFonts(c, ctx), ...(typeof c.font === "string" ? [c.font] : [])])]);
  const sx = plan.layers.find((c) => c.effect === "sfx");
  const level = sx ? ({ subtle: 0.6, medium: 1, strong: 1.4 } as Record<string, number>)[String(sx.level ?? "medium")] ?? 1 : 1;
  const extra: SfxPlan[] = sx ? [
    ...((Array.isArray(sx.sounds) ? sx.sounds : []) as { type?: string; at?: number; vol?: number; src?: string }[])
      .filter((x) => typeof x.at === "number").map((x) => ({ file: `${String(x.type ?? "whoosh").replace(/\.wav$/, "")}.wav`, at: x.at as number, vol: x.vol ?? 0.5, src: x.src })),
    ...(sx.on_cuts !== false ? plan.layers.filter((c) => c.effect === "_alternate").flatMap((c) => ((c.cuts ?? []) as number[]).map((at) => ({ file: "swoosh_down.wav", at: at - 0.04, vol: 0.18 }))) : []),
  ] : [];
  const sounds = plan.sound === false ? [] : [...plan.layers.flatMap(soundsOf), ...extra].map((x) => ({ ...x, vol: Math.min(1, (x.vol ?? 0.5) * level) }));
  return (
    <AbsoluteFill style={{ background: plan._alpha ? "transparent" : "#000" }}>
      <WithGlitch plan={plan}>
        <Scene plan={plan} />
        <Grain plan={plan} />
        {plan.layers.map((c, i) => {
          const G = GRAPHICS[c.effect];
          return G ? <G.C key={i} layer={c as never} ctx={ctx} /> : null;
        })}
      </WithGlitch>
      <FilmBars plan={plan} />
      <Flash plan={plan} />
      {sounds.map((s, i) => <Sfx key={i} {...s} />)}
    </AbsoluteFill>
  );
};
