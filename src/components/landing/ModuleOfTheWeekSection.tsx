import { ArrowRight, ArrowUpRight, CirclePlay, Play } from "lucide-react";
import { getPostUrl } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { EventLogSyncDemo } from "./EventLogSyncDemo";
import { MODULES, MOTW_URL, moduleTitle } from "./moduleOfTheWeek";
import { VideoButton } from "./VideoButton";

export function ModuleOfTheWeekSection() {
  const [latest, ...earlier] = MODULES.slice(0, 4);
  if (!latest) return null;
  const title = moduleTitle(latest);
  const eventLog = latest.slug === "module-of-the-week/event-log";

  return (
    <section className="ef-modules" id="module-of-the-week" aria-labelledby="module-title">
      <div className="ef-module-feature">
        <div>
          <h2 className="ef-label" id="module-title">Module of the Week</h2>
          <h3>{title}</h3>
          <p>{eventLog
            ? "Record changes offline and sync them across devices when they reconnect."
            : latest.excerpt}</p>
          <div className="ef-module-actions">
            <a href={getPostUrl(latest)}>Read the guide <ArrowUpRight size={16} aria-hidden="true" /></a>
            {latest.video && (
              <VideoButton className="ef-module-watch" label={`Watch ${latest.video.duration} — ${title}`} videoId={latest.video.youtubeId} title={title}>
                <CirclePlay size={17} aria-hidden="true" /> Watch {latest.video.duration}
              </VideoButton>
            )}
          </div>
        </div>
        {eventLog ? <EventLogSyncDemo /> : latest.video ? (
          <VideoButton className="ef-module-preview" label={`Play ${title}`} videoId={latest.video.youtubeId} title={title}>
            <img src={`https://i.ytimg.com/vi/${latest.video.youtubeId}/hqdefault.jpg`}
              alt="" width="480" height="360" loading="lazy" />
            <Play size={42} fill="currentColor" aria-hidden="true" />
          </VideoButton>
        ) : (
          <code>{latest.packageName || title}</code>
        )}
      </div>
      <nav className="ef-module-archive" aria-label="Previous modules">
        <ul>
          {earlier.map(post => {
            const name = moduleTitle(post);
            const [topic, part] = name.split(/, (?=Part \d+$)/);
            return (
              <li key={post.slug}>
                {post.video && (
                  <VideoButton className="ef-module-cover" label={`Play ${name}`} videoId={post.video.youtubeId} title={name}>
                    <img src={`https://i.ytimg.com/vi/${post.video.youtubeId}/mqdefault.jpg`}
                      alt="" width="320" height="180" loading="lazy" />
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                  </VideoButton>
                )}
                <div>
                  <a href={getPostUrl(post)} aria-label={`Read the guide for ${name}`}>
                    {topic} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                  <span>{[part, post.video?.duration].filter(Boolean).join(" · ")}</span>
                </div>
              </li>
            );
          })}
        </ul>
        <a href={getAssetPath(MOTW_URL)}>All modules <ArrowRight size={16} aria-hidden="true" /></a>
      </nav>
    </section>
  );
}
