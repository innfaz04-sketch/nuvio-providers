// VidStuck provider for Nuvio
// Source: https://vidstuck.cc
// TMDB ID based, movie + tv, Türkçe altyazı

var BASE = "https://vidstuck.cc";

var run = function(media) {
  var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);
  if (!tmdbId) return Promise.resolve([]);

  var type    = (media.type === "tv" || media.type === "series") ? "tv" : "movie";
  var season  = type === "tv" ? ((media.season && media.season.number) || media.seasonNumber || 1) : null;
  var episode = type === "tv" ? ((media.episode && media.episode.number) || media.episodeNumber || 1) : null;

  var params = "subtitle=turkish&branding=StreameX&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true&overlay=true";

  var url = type === "movie"
    ? BASE + "/embed/movie/" + tmdbId + "?" + params
    : BASE + "/embed/tv/" + tmdbId + "/" + season + "/" + episode + "?" + params;

  return Promise.resolve([{
    url:     url,
    quality: "auto",
    headers: { Referer: BASE + "/" },
    name:    "VidStuck",
    title:   "Türkçe Altyazı · Auto",
    behaviorHints: {
      notWebReady: false,
      bingeGroup: "local-plugin-vidstuck|" + type + " " + tmdbId
    }
  }]);
};

var plugin = { id: "vidstuck", name: "VidStuck", version: "1.0.2", scrape: run };
if (typeof module !== "undefined" && module.exports) module.exports = plugin;
else if (typeof self !== "undefined") self.__nuvioPlugin = plugin;
