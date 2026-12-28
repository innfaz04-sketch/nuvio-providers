// 2Embed provider for Nuvio
// Source  : https://www.2embed.cc
// API     : https://api.2embed.cc (open JSON API, no key required)
// Types   : movie, tv

var UA         = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
var BASE_EMBED = "https://www.2embed.cc";
var BASE_API   = "https://api.2embed.cc";

function buildUrl(mediaType, embedId, season, episode) {
  if (mediaType === "movie") {
    return BASE_EMBED + "/embed/" + embedId;
  }
  return BASE_EMBED + "/embedtv/" + embedId + "/" + (season || 1) + "/" + (episode || 1);
}

function getStreams(id, mediaType, season, episode) {
  var tmdbId = "";
  var imdbId = "";

  if (/^tt\d+$/.test(String(id))) {
    imdbId = String(id);
  } else if (/^\d+$/.test(String(id))) {
    tmdbId = String(id);
  } else if (/^tmdb:/i.test(String(id))) {
    var parts = String(id).split(":");
    tmdbId = parts[parts.length - 1];
  }

  // If we have IMDB ID, use directly
  if (imdbId) {
    return Promise.resolve(buildStreams(mediaType, imdbId, season, episode));
  }

  // If we have TMDB ID, look up IMDB via 2embed API
  if (tmdbId) {
    var apiUrl = mediaType === "movie"
      ? BASE_API + "/movie?tmdb_id=" + tmdbId
      : BASE_API + "/tv?tmdb_id=" + tmdbId;

    return fetch(apiUrl, {
      headers: {
        "User-Agent": UA,
        "Referer": BASE_EMBED + "/"
      }
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      var resolvedId = (data && data.imdb_id) ? data.imdb_id : tmdbId;
      return buildStreams(mediaType, resolvedId, season, episode);
    })
    .catch(function() {
      return buildStreams(mediaType, tmdbId, season, episode);
    });
  }

  return Promise.resolve([]);
}

function buildStreams(mediaType, embedId, season, episode) {
  var url = buildUrl(mediaType, embedId, season, episode);
  return [{
    name:    "2Embed",
    title:   "Türkçe Altyazı · HD",
    url:     url,
    quality: "auto",
    headers: {
      "User-Agent": UA,
      "Referer":    BASE_EMBED + "/"
    },
    subtitles: []
  }];
}

module.exports = { getStreams };
var __types = ["movie", "tv"];
var __scope = "tr";
var __preferImdb = false;
var __extSub = false;
