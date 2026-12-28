/**
 * VidStuck Provider for Nuvio
 * Supports: Movies, TV Shows
 * Source: https://vidstuck.cc
 * API: TMDB ID based embed player
 */

const BASE_URL = "https://vidstuck.cc";

/**
 * Build the embed URL for a given content.
 * @param {string} type   - "movie" or "tv"
 * @param {string} tmdbId - TMDB content ID
 * @param {number} season - Season number (TV only)
 * @param {number} episode - Episode number (TV only)
 * @returns {string} Full embed URL
 */
function buildEmbedUrl(type, tmdbId, season, episode) {
  const params = new URLSearchParams({
    subtitle: "turkish",
    branding: "StreameX",
    nextEpisode: "true",
    episodeSelector: "true",
    autoplayNextEpisode: "true",
    overlay: "true",
  });

  if (type === "movie") {
    return `${BASE_URL}/embed/movie/${tmdbId}?${params.toString()}`;
  }

  return `${BASE_URL}/embed/tv/${tmdbId}/${season}/${episode}?${params.toString()}`;
}

/**
 * Main scraper entry point called by Nuvio.
 * @param {object} media  - Media object from Nuvio
 * @param {object} ctx    - Nuvio context (fetch, etc.)
 * @returns {object|null} Stream result or null
 */
async function scrape(media, ctx) {
  try {
    const tmdbId = media.tmdbId || media.ids?.tmdb;

    if (!tmdbId) {
      console.warn("[VidStuck] No TMDB ID found for:", media.title);
      return null;
    }

    let embedUrl;

    if (media.type === "movie") {
      embedUrl = buildEmbedUrl("movie", tmdbId);
    } else if (media.type === "tv") {
      const season = media.season?.number ?? media.episode?.seasonNumber ?? 1;
      const episode = media.episode?.number ?? 1;
      embedUrl = buildEmbedUrl("tv", tmdbId, season, episode);
    } else {
      return null;
    }

    return {
      embeds: [
        {
          embedId: "vidstuck",
          url: embedUrl,
        },
      ],
    };
  } catch (err) {
    console.error("[VidStuck] Scrape error:", err);
    return null;
  }
}

/**
 * Embed handler — extracts the stream from the embed page.
 * VidStuck is an iframe-based player, so we return it as an iframe embed.
 * @param {object} ctx - Nuvio embed context
 * @returns {object} Stream sources
 */
async function extractEmbed(ctx) {
  try {
    const { url } = ctx;

    // VidStuck is a self-contained iframe player.
    // Return it as a direct embed source for Nuvio to render.
    return {
      stream: [
        {
          id: "vidstuck-primary",
          type: "iframe",
          url: url,
          flags: [],
          captions: [],
          headers: {
            Referer: BASE_URL,
            Origin: BASE_URL,
          },
        },
      ],
    };
  } catch (err) {
    console.error("[VidStuck] Extract error:", err);
    return null;
  }
}

export default {
  id: "vidstuck",
  name: "VidStuck",
  rank: 150,
  scrape,
  extractEmbed,
};
