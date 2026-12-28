// VidSrc provider for Nuvio
// Source: https://vidsrc.sh
// TMDB ID based, movie + tv, no key required

var BASE = "https://vidsrc.sh";

var run = function(media) {
  var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);
  if (!tmdbId) return Promise.resolve([]);

  var type    = (media.type === "tv" || media.type === "series") ? "tv" : "movie";
  var season  = type === "tv" ? ((media.season && media.season.number) || media.seasonNumber || 1) : null;
  var episode = type === "tv" ? ((media.episode && media.episode.number) || media.episodeNumber || 1) : null;

  var url = type === "movie"
    ? BASE + "/embed/movie/" + tmdbId
    : BASE + "/embed/tv/" + tmdbId + "/" + season + "/" + episode;

  return Promise.resolve([{
    url:     url,
    quality: "auto",
    headers: { Referer: BASE + "/" },
    name:    "VidSrc",
    title:   "Çoklu Kaynak · Auto",
    behaviorHints: {
      notWebReady: false,
      bingeGroup: "local-plugin-vidsrc|" + type + " " + tmdbId
    }
  }]);
};

var plugin = { id: "vidsrc", name: "VidSrc", version: "1.0.1", scrape: run };
if (typeof module !== "undefined" && module.exports) module.exports = plugin;
else if (typeof self !== "undefined") self.__nuvioPlugin = plugin;
