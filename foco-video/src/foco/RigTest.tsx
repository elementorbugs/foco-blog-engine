// 6s check of the FOCO rig: calm + breathing, awake + blink + wave, celebrating + bounce.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BODY } from "../Composition";
import { FocoRig } from "./FocoRig";

export const RIG_TEST_TOTAL = 180;
const Label: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 70, color: "#fff" }}>{t}</div>
);
// size 1000 -> body ~24% of the 1920 frame; feet/floor at y 1270
export const RigTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#1f2a44" }}>
    <Sequence durationInFrames={60}><Label t="CALM" /><FocoRig state="presence" size={1000} x={540} y={1270} motion={{ breathe: true, glow: true }} /></Sequence>
    <Sequence from={60} durationInFrames={60}><Label t="HI THERE" /><FocoRig state="alignment" size={1000} x={540} y={1270} motion={{ blink: true, wave: "right", breathe: true }} /></Sequence>
    <Sequence from={120} durationInFrames={60}><Label t="YOU DID IT" /><FocoRig state="completion" size={1000} x={540} y={1270} motion={{ bounce: true, cheer: true }} /></Sequence>
  </AbsoluteFill>
);
