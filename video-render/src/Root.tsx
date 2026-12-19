import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
} from "remotion";
import type { VideoSceneProps } from "../../src/domain/manifest-to-render-scenes.js";
import {
  getCompositionDurationFrames,
  millisecondsToDurationFrames,
  millisecondsToStartFrame,
} from "./timeline.js";

const FPS = 30;

type RenderInputProps = {
  scenes: VideoSceneProps[];
};

const baseTextStyle: React.CSSProperties = {
  color: "#142033",
  fontFamily: "Arial, sans-serif",
};

function PlaceValueTable({ element }: { element: Extract<VideoSceneProps["elements"][number], { kind: "place-value-table" }> }) {
  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${element.columns.length}, minmax(0, 1fr))`,
    width: "100%",
    border: "3px solid #1d3557",
    borderRadius: 18,
    overflow: "hidden",
    background: "#ffffff",
  };
  const cellStyle: React.CSSProperties = {
    minHeight: 130,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRight: "2px solid #9aa9bb",
    borderBottom: "2px solid #9aa9bb",
    fontSize: 54,
    fontWeight: 700,
  };
  return (
    <div data-testid="place-value-table" style={{ width: "88%", margin: "0 auto" }}>
      <div style={gridStyle}>
        {element.columns.map((column, index) => (
          <div key={`heading-${index}`} role="columnheader" style={{ ...cellStyle, minHeight: 110, fontSize: 30, background: "#e8f0fa" }}>
            {column}
          </div>
        ))}
        {element.rows.flatMap((row, rowIndex) => [
          ...row.values.map((value, columnIndex) => (
            <div
              key={`r${rowIndex}-c${columnIndex}`}
              role="cell"
              data-source-value={value}
              style={{ ...cellStyle, borderBottom: "none", fontSize: 82 }}
            >
              {value}
            </div>
          )),
        ])}
      </div>
      {element.rows.map((row, index) => (
        <div key={`label-${index}`} data-testid="source-number" style={{ marginTop: 18, fontSize: 38, textAlign: "center", fontWeight: 700 }}>
          {row.label}
        </div>
      ))}
    </div>
  );
}

function SceneElement({ element }: { element: VideoSceneProps["elements"][number] }) {
  switch (element.kind) {
    case "place-value-table":
      return <PlaceValueTable element={element} />;
    case "text-block":
      return <div data-testid="text-block" style={{ fontSize: element.fontSize ?? 48, textAlign: element.align ?? "center", whiteSpace: "pre-wrap" }}>{element.text}</div>;
    case "make-ten":
      return (
        <div data-testid="make-ten" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, width: "90%" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontSize: 58, fontWeight: 700 }}>
            <span>{element.firstAddend}</span><span>+</span><span>{element.secondAddend}</span><span>=</span><span>{element.sum}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 42 }}>
            <span>{element.firstAddend}</span><span>+</span>
            <span data-testid="make-ten-bridge" style={{ padding: "12px 22px", borderRadius: 14, background: "#d8f3dc", border: "3px solid #2d6a4f" }}>{element.bridge}</span>
            <span>+</span>
            <span data-testid="make-ten-remainder" style={{ padding: "12px 22px", borderRadius: 14, background: "#fff3bf", border: "3px solid #b08900" }}>{element.remainder}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 48, fontWeight: 700 }}>
            <span>{element.firstAddend} + {element.bridge}</span><span>=</span><span>{element.target}</span><span>;</span>
            <span>{element.target} + {element.remainder}</span><span>=</span><span>{element.sum}</span>
          </div>
        </div>
      );
    case "number-line":
      return (
        <div data-testid="number-line" style={{ width: "85%", margin: "0 auto", position: "relative", height: 180, borderBottom: "5px solid #1d3557" }}>
          {Array.from({ length: Math.floor((element.end - element.start) / element.step) + 1 }, (_, index) => element.start + index * element.step).map((value) => (
            <span key={value} style={{ position: "absolute", left: `${((value - element.start) / (element.end - element.start)) * 100}%`, bottom: -55, transform: "translateX(-50%)", fontSize: 28 }}>{String(value)}</span>
          ))}
          {(element.markers ?? []).map((marker, index) => <span key={index} style={{ position: "absolute", left: `${((marker.value - element.start) / (element.end - element.start)) * 100}%`, bottom: 12, transform: "translateX(-50%)", fontSize: 26, fontWeight: 700 }}>{marker.label ?? String(marker.value)}</span>)}
        </div>
      );
    case "array-grid":
      return (
        <div data-testid="array-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${element.columns}, 34px)`, gap: 8, justifyContent: "center" }}>
          {Array.from({ length: element.rows * element.columns }, (_, index) => <span key={index} style={{ width: 34, height: 34, borderRadius: 17, background: "#457b9d" }} />)}
          {element.label ? <span style={{ gridColumn: "1 / -1", textAlign: "center", fontSize: 28 }}>{element.label}</span> : null}
        </div>
      );
    case "bar-chart":
      return (
        <div data-testid="bar-chart" style={{ display: "flex", alignItems: "end", justifyContent: "center", gap: 30, height: 460 }}>
          {element.bars.map((bar, index) => <div key={index} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "end", height: "100%" }}>
            <span style={{ fontSize: 28 }}>{String(bar.value)}{element.unit ?? ""}</span>
            <div style={{ width: 90, height: Math.max(4, bar.value * 3), background: "#457b9d" }} />
            <span style={{ fontSize: 24 }}>{bar.label}</span>
          </div>)}
        </div>
      );
  }
}

function VideoScene({ scene }: { scene: VideoSceneProps }) {
  return (
    <AbsoluteFill style={{ backgroundColor: scene.background ?? "#f4f7fb", ...baseTextStyle, justifyContent: "center", alignItems: "center", padding: 72 }}>
      <h1 style={{ position: "absolute", top: 58, left: 80, right: 80, margin: 0, fontSize: 46, textAlign: "center" }}>{scene.sceneTitle}</h1>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
        {scene.elements.map((element) => <SceneElement key={element.id} element={element} />)}
      </div>
      {scene.narration ? <div data-testid="narration-cue" style={{ position: "absolute", bottom: 38, left: 80, right: 80, textAlign: "center", fontSize: 26 }}>{scene.narration}</div> : null}
    </AbsoluteFill>
  );
}

function VideoComposition({ scenes }: RenderInputProps) {
  return (
    <AbsoluteFill style={{ backgroundColor: "#f4f7fb" }}>
      {scenes.map((scene) => (
        <Sequence
          key={scene.cueId}
          name={scene.cueId}
          from={millisecondsToStartFrame(scene.startMs, FPS)}
          durationInFrames={millisecondsToDurationFrames(scene.durationMs, FPS)}
        >
          <VideoScene scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export function Root() {
  return (
    <Composition
      id="Edu3DVideo"
      component={VideoComposition}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{ scenes: [] }}
      calculateMetadata={({ props }) => ({
        durationInFrames: getCompositionDurationFrames(props.scenes, FPS),
      })}
    />
  );
}
