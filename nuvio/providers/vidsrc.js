/**
 * VidSrc Provider for Nuvio
 * Source  : https://vidsrc.sh
 * Types   : movie, tv
 * Formats : iframe embed
 *
 * VidSrc uses TMDB IDs directly, no API key required.
 * URL patterns:
 *   Movie : https://vidsrc.sh/embed/movie/{tmdbId}
 *   TV    : https://vidsrc.sh/embed/tv/{tmdbId}/{season}/{episode}
 */

(function () {
  "use strict";

  var BASE = "https://vidsrc.sh";

  function buildUrl(type, tmdbId, season, episode) {
    if (type === "movie") {
      return BASE + "/embed/movie/" + tmdbId;
    }
    return BASE + "/embed/tv/" + tmdbId + "/" + (season || 1) + "/" + (episode || 1);
  }

  function scrape(media) {
    var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);
    if (!tmdbId) return Promise.resolve([]);

    var type = media.type === "tv" || media.type === "series" ? "tv" : "movie";
    var season = type === "tv"
      ? ((media.season && media.season.number) || media.seasonNumber || (media.episode && media.episode.seasonNumber) || 1)
      : null;
    var episode = type === "tv"
      ? ((media.episode && media.episode.number) || media.episodeNumber || 1)
      : null;

    return Promise.resolve([
      {
        name: "VidSrc",
        title: "Çoklu Kaynak · Auto",
        url: buildUrl(type, tmdbId, season, episode),
        type: "iframe",
        headers: { Referer: BASE + "/" },
        behaviorHints: {
          notWebReady: false,
          bingeGroup: "local-plugin-vidsrc|" + type + " " + tmdbId,
        },
      },
    ]);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { id: "vidsrc", name: "VidSrc", version: "1.0.0", scrape: scrape };
  } else if (typeof self !== "undefined") {
    self.__nuvioPlugin = { id: "vidsrc", name: "VidSrc", version: "1.0.0", scrape: scrape };
  }
})();
