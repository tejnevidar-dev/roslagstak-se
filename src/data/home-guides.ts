/**
 * Startsidans guideavsnitt (GuidesTeaser.tsx): texterna delas av komponenten (React) och av
 * scripts/prerender-content.ts (statisk HTML), så att besökaren och sökmotorn får samma ord (AC4). Ändra texten här, inte i komponenten.
 *
 * Förädling 2026-12-03: etiketten "Guider & råd" och "Mest läst" (inget mätvärde bakom) är borttagna.
 */
import type { BlogPost } from "@/data/blog-posts";

export const HOME_GUIDES = {
  heading: "Guider om tak",
  allLink: "Alla guider",
  leadReadMore: "Läs guiden",
};

/** Antalet guider som visas (de första i blog-posts.ts). */
export const HOME_GUIDES_COUNT = 6;

export const homeGuideReadTime = (post: Pick<BlogPost, "readTime">) => `${post.readTime} läsning`;
