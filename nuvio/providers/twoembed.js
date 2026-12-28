// 2Embed provider for Nuvio
// Source: https://www.2embed.cc
// Open JSON API — no key required
// TMDB ID based, movie + tv

var BASE_EMBED = "https://www.2embed.cc";
var BASE_API   = "https://api.2embed.cc";

function buildEmbedUrl(type, id, season, episode) {
  if (type === "movie") return BASE_EMBED + "/embed/" + id;
  return BASE_EMBED + "/embedtv/" + id + "/" + (season||1) + "/" + (episode||1);
}

var run = function(media, ctx) {
  var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);
  if (!tmdbId) return Promise.resolve([]);

  var type = (media.type === "tv" || media.type === "series") ? "tv" : "movie";
  var season  = type === "tv" ? ((media.season && media.season.number) || media.seasonNumber || 1) : null;
  var episode = type === "tv" ? ((media.episode && media.episode.number) || media.episodeNumber || 1) : null;

  var apiUrl = type === "movie"
    ? BASE_API + "/movie?tmdb_id=" + tmdbId
    : BASE_API + "/tv?tmdb_id=" + tmdbId;

  function makeStream(embedId) {
    var url = type === "movie"
      ? BASE_EMBED + "/embed/" + embedId
      : BASE_EMBED + "/embedtv/" + embedId + "/" + season + "/" + episode;
    return {
      url:     url,
      quality: "auto",
      headers: { Referer: BASE_EMBED + "/" },
      name:    "2Embed",
      title:   "Türkçe Altyazı · Auto",
      behaviorHints: {
        notWebReady: false,
        bingeGroup: "local-plugin-twoembed|" + type + " " + tmdbId
      }
    };
  }

  return fetch(apiUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "Referer": BASE_EMBED + "/"
    }
  })
  .then(function(r) { return r.json(); })
  .then(function(data) {
    var imdbId = data && data.imdb_id;
    return [ makeStream(imdbId || tmdbId) ];
  })
  .catch(function() {
    return [ makeStream(tmdbId) ];
  });
};

// Nuvio plugin export
var plugin = { id: "twoembed", name: "2Embed", version: "1.0.1", scrape: run };
if (typeof module !== "undefined" && module.exports) module.exports = plugin;
else if (typeof self !== "undefined") self.__nuvioPlugin = plugin;
