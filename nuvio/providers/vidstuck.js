/**
 * VidStuck Provider for Nuvio
 * Source  : https://vidstuck.cc
 * API     : TMDB ID based embed (no API key required)
 * Types   : movie, tv
 *
 * VidStuck is a fully client-side rendered embed player.
 * We return the embed URL as an iframe stream for Nuvio's WebView player.
 */

(function () {
  "use strict";

  var BASE = "https://vidstuck.cc";

  function buildUrl(type, tmdbId, season, episode) {
    var params =
      "subtitle=turkish&branding=StreameX&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true&overlay=true";

    if (type === "movie") {
      return BASE + "/embed/movie/" + tmdbId + "?" + params;
    }
    return (
      BASE +
      "/embed/tv/" +
      tmdbId +
      "/" +
      (season || 1) +
      "/" +
      (episode || 1) +
      "?" +
      params
    );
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

    var url = buildUrl(type, tmdbId, season, episode);

    return Promise.resolve([
      {
        name: "VidStuck",
        title: "Türkçe Altyazı · Auto",
        url: url,
        type: "iframe",
        headers: { Referer: BASE + "/" },
        behaviorHints: {
          notWebReady: false,
          bingeGroup: "local-plugin-vidstuck|" + type + " " + tmdbId,
        },
      },
    ]);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { id: "vidstuck", name: "VidStuck", version: "1.0.1", scrape: scrape };
  } else if (typeof self !== "undefined") {
    self.__nuvioPlugin = { id: "vidstuck", name: "VidStuck", version: "1.0.1", scrape: scrape };
  }
})();
