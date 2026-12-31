"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { StoryRow } from "@/components/structure/page-parts";
import { imageProps } from "@/lib/image-props";

/**
 * Story panel that fills whatever height its column has left: it shows as many of the
 * given stories as fit completely and spreads them evenly, so the column ends level
 * with its neighbours. It never makes the page taller.
 */
export function FitStories({ title, stories }: { title: string; stories: StoryRow[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const box = ref.current;
    const list = box?.querySelector("ul");
    if (!box || !list) return;
    const fit = () => {
      const items = [...list.children] as HTMLElement[];
      items.forEach((item) => { item.style.display = ""; });
      const room = list.clientHeight;
      let used = 0;
      let full = false;
      items.forEach((item) => {
        used += item.offsetHeight;
        if (used > room) full = true;
        if (full) item.style.display = "none";
      });
      box.style.visibility = items.some((item) => item.style.display !== "none") ? "" : "hidden";
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts?.ready.then(fit).catch(() => undefined);
    return () => observer.disconnect();
  }, [stories]);

  if (!stories.length) return null;
  return (
    <section ref={ref} className="fit-stories" aria-label={title}>
      <div className="fit-stories-inner">
        <h3>{title}</h3>
        <ul lang="en">
          {stories.map((story) => (
            <li key={story.key}>
              <Link href={story.href ?? "/articles"}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {story.image ? <img {...imageProps(story.image, "66px")} alt="" loading="lazy" /> : null}
                <span>
                  <strong>{story.title}</strong>
                  {story.meta ? <small>{story.meta}</small> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
