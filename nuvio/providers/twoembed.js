/**
 * 2Embed Provider for Nuvio
 * Source  : https://www.2embed.cc
 * API     : https://api.2embed.cc (open JSON API, no key required)
 * Types   : movie, tv
 * Formats : iframe embed
 *
 * 2Embed has an open JSON API that returns IMDB/TMDB metadata and embed URLs.
 * We use it to verify content exists then return the embed URL.
 */

(function () {
  "use strict";

  var EMBED_BASE = "https://www.2embed.cc";
  var API_BASE = "https://api.2embed.cc";

  function buildEmbedUrl(type, tmdbId, season, episode) {
    if (type === "movie") {
      return EMBED_BASE + "/embed/" + tmdbId;
    }
    return EMBED_BASE + "/embedtv/" + tmdbId + "/" + (season || 1) + "/" + (episode || 1);
  }

  function scrape(media, ctx) {
    var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);
    if (!tmdbId) return Promise.resolve([]);

    var type = media.type === "tv" || media.type === "series" ? "tv" : "movie";
    var season = type === "tv"
      ? ((media.season && media.season.number) || media.seasonNumber || (media.episode && media.episode.seasonNumber) || 1)
      : null;
    var episode = type === "tv"
      ? ((media.episode && media.episode.number) || media.episodeNumber || 1)
      : null;

    // Use the JSON API to get IMDB ID for better compatibility
    var apiUrl = type === "movie"
      ? API_BASE + "/movie?tmdb_id=" + tmdbId
      : API_BASE + "/tv?tmdb_id=" + tmdbId;

    return ctx
      .fetch(apiUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: EMBED_BASE + "/",
        },
      })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        // Prefer IMDB ID embed for better compatibility
        var imdbId = data && data.imdb_id;
        var embedUrl;

        if (imdbId && type === "movie") {
          embedUrl = EMBED_BASE + "/embed/" + imdbId;
        } else if (imdbId && type === "tv") {
          embedUrl = EMBED_BASE + "/embedtv/" + imdbId + "/" + (season || 1) + "/" + (episode || 1);
        } else {
          embedUrl = buildEmbedUrl(type, tmdbId, season, episode);
        }

        return [
          {
            name: "2Embed",
            title: "Türkçe Altyazı · HD",
            url: embedUrl,
            type: "iframe",
            headers: { Referer: EMBED_BASE + "/" },
            behaviorHints: {
              notWebReady: false,
              bingeGroup: "local-plugin-twoembed|" + type + " " + tmdbId,
            },
          },
        ];
      })
      .catch(function () {
        // Fallback to direct TMDB embed if API fails
        return [
          {
            name: "2Embed",
            title: "Türkçe Altyazı · HD",
            url: buildEmbedUrl(type, tmdbId, season, episode),
            type: "iframe",
            headers: { Referer: EMBED_BASE + "/" },
            behaviorHints: {
              notWebReady: false,
              bingeGroup: "local-plugin-twoembed|" + type + " " + tmdbId,
            },
          },
        ];
      });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { id: "twoembed", name: "2Embed", version: "1.0.0", scrape: scrape };
  } else if (typeof self !== "undefined") {
    self.__nuvioPlugin = { id: "twoembed", name: "2Embed", version: "1.0.0", scrape: scrape };
  }
})();
