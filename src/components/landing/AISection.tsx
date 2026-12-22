import { Play } from "lucide-react";
import { VideoButton } from "./VideoButton";
import { getAssetPath } from "../../utils/assetPath";

const talkTitle = "Why Effect v4 is built for AI-assisted coding";

export function AISection() {
  return (
    <section className="ef-ai" aria-labelledby="ai-title">
      <div className="ef-ai-copy">
        <div className="ef-label">Effect &amp; AI</div>
        <h2 id="ai-title">Build agents. Build with agents.</h2>
        <ul className="ef-ai-benefits">
          <li>
            <h3>Predictable structure</h3>
            <p>Coding agents can follow one pattern across services.</p>
          </li>
          <li>
            <h3>Typed feedback loop</h3>
            <p>TypeScript shows agents which dependencies are missing.</p>
          </li>
          <li>
            <h3>Built-in reliability</h3>
            <p>Set timeouts for tool calls and retry transient failures.</p>
          </li>
          <li>
            <h3>Rich toolbox</h3>
            <p>Validate model outputs and resume interrupted workflows.</p>
          </li>
        </ul>
      </div>
      <VideoButton videoId="TXHQDOFW6Uc" title={`${talkTitle} by Ben Davis`} className="ef-ai-video">
        <span className="ef-ai-thumbnail">
          <img
            src={getAssetPath("/assets/images/ben-davis-talk.jpg")}
            width="1280" height="720" loading="lazy" decoding="async" alt=""
          />
          <Play size={44} fill="currentColor" aria-hidden="true" />
        </span>
        <span>{talkTitle}</span>
        <small>Ben Davis</small>
      </VideoButton>
    </section>
  );
}
