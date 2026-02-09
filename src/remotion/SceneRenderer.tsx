import type { ProcessedScene } from "@/lib/pipeline/types";
import { TitleScene } from "./scenes/TitleScene";
import { BulletScene } from "./scenes/BulletScene";
import { HighlightScene } from "./scenes/HighlightScene";
import { SummaryScene } from "./scenes/SummaryScene";
import { DefinitionScene } from "./scenes/DefinitionScene";
import { StepsScene } from "./scenes/StepsScene";
import { ComparisonScene } from "./scenes/ComparisonScene";
import { TimelineScene } from "./scenes/TimelineScene";
import { ExampleScene } from "./scenes/ExampleScene";
import { QuizScene } from "./scenes/QuizScene";

interface SceneRendererProps {
  scene: ProcessedScene;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({ scene }) => {
  const { type, data, durationInFrames } = scene;

  switch (type) {
    case "title":
      return (
        <TitleScene
          data={data as { title: string; subtitle: string }}
          durationInFrames={durationInFrames}
        />
      );
    case "bullets":
      return (
        <BulletScene
          data={
            data as {
              heading: string;
              items: Array<{ text: string; icon?: string }>;
            }
          }
          durationInFrames={durationInFrames}
        />
      );
    case "highlight":
      return (
        <HighlightScene
          data={data as { text: string; emphasis?: string }}
          durationInFrames={durationInFrames}
        />
      );
    case "definition":
      return (
        <DefinitionScene
          data={data as { term: string; definition: string; etymology?: string }}
          durationInFrames={durationInFrames}
        />
      );
    case "steps":
      return (
        <StepsScene
          data={data as { heading: string; steps: string[] }}
          durationInFrames={durationInFrames}
        />
      );
    case "comparison":
      return (
        <ComparisonScene
          data={
            data as {
              heading: string;
              left: { label: string; points: string[] };
              right: { label: string; points: string[] };
            }
          }
          durationInFrames={durationInFrames}
        />
      );
    case "timeline":
      return (
        <TimelineScene
          data={
            data as {
              heading: string;
              events: Array<{ label: string; detail: string }>;
            }
          }
          durationInFrames={durationInFrames}
        />
      );
    case "example":
      return (
        <ExampleScene
          data={
            data as {
              heading: string;
              scenario: string;
              explanation: string;
              takeaway?: string;
            }
          }
          durationInFrames={durationInFrames}
        />
      );
    case "quiz":
      return (
        <QuizScene
          data={
            data as {
              question: string;
              options: string[];
              answer: string;
              explanation: string;
            }
          }
          durationInFrames={durationInFrames}
        />
      );
    case "summary":
      return (
        <SummaryScene
          data={data as { heading: string; points: string[] }}
          durationInFrames={durationInFrames}
        />
      );
    // Fallback for unimplemented scene types
    default:
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            color: "rgba(255,255,255,0.5)",
            fontSize: 24,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          Scene type &quot;{type}&quot; coming soon
        </div>
      );
  }
};
