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
    case "number-line": {
      const ticks = Array.from({ length: Math.floor((element.end - element.start) / element.step) + 1 }, (_, index) => element.start + index * element.step);
      return (
        <div data-testid="number-line" style={{ width: "88%", margin: "0 auto", position: "relative", height: 280 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, height: 6, borderRadius: 3, background: "#1d3557" }} />
          {ticks.map((value) => (
            <div key={value} style={{ position: "absolute", left: `${((value - element.start) / (element.end - element.start)) * 100}%`, top: 132, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <span style={{ width: 5, height: 42, background: "#1d3557" }} />
              <span style={{ fontSize: 34, fontWeight: 600 }}>{String(value)}</span>
            </div>
          ))}
          {(element.markers ?? []).map((marker, index) => <div key={index} style={{ position: "absolute", left: `${((marker.value - element.start) / (element.end - element.start)) * 100}%`, top: 66, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 38, fontWeight: 800, color: "#b45309" }}>{marker.label ?? String(marker.value)}</span>
            <span style={{ width: 24, height: 24, borderRadius: 12, background: "#e09f3e", border: "4px solid #7c2d12" }} />
            <span style={{ width: 4, height: 38, background: "#b45309" }} />
          </div>)}
        </div>
      );
    }
    case "array-grid":
      return (
        <div data-testid="array-grid" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${element.columns}, 56px)`, gap: 16, justifyContent: "center" }}>
            {Array.from({ length: element.rows * element.columns }, (_, index) => <span key={index} style={{ width: 56, height: 56, borderRadius: 28, background: "#457b9d", boxShadow: "0 5px 0 #285b78" }} />)}
          </div>
          {element.label ? <div style={{ textAlign: "center", fontSize: 46, fontWeight: 700, color: "#1d3557" }}>{element.label}</div> : null}
        </div>
      );
    case "bar-chart": {
      const maxValue = Math.max(...element.bars.map((bar) => bar.value), 1);
      return (
        <div data-testid="bar-chart" style={{ display: "flex", alignItems: "end", justifyContent: "center", gap: 72, width: "88%", height: 520, borderBottom: "5px solid #1d3557", padding: "0 36px" }}>
          {element.bars.map((bar, index) => <div key={index} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "end", height: "100%", minWidth: 150 }}>
            <span style={{ fontSize: 38, fontWeight: 800, marginBottom: 14 }}>{String(bar.value)}{element.unit ?? ""}</span>
            <div style={{ width: 150, height: `${Math.max(8, (bar.value / maxValue) * 390)}px`, background: "linear-gradient(180deg, #5b9dbd, #285b78)", borderRadius: "12px 12px 0 0" }} />
            <span style={{ fontSize: 34, fontWeight: 700, marginTop: 18 }}>{bar.label}</span>
          </div>)}
        </div>
      );
    }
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
