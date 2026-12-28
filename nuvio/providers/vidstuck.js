// VidStuck provider for Nuvio
// Source  : https://vidstuck.cc
// API     : TMDB ID based embed, no key required
// Types   : movie, tv

var UA   = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
var BASE = "https://vidstuck.cc";

function buildUrl(mediaType, tmdbId, season, episode) {
  var params = "subtitle=turkish&branding=StreameX&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true&overlay=true";
  if (mediaType === "movie") {
    return BASE + "/embed/movie/" + tmdbId + "?" + params;
  }
  return BASE + "/embed/tv/" + tmdbId + "/" + (season || 1) + "/" + (episode || 1) + "?" + params;
}

function getStreams(id, mediaType, season, episode) {
  // id is either "tt1234567" (IMDB) or "tmdb:movie:299534" or plain tmdb number
  var tmdbId = "";

  if (/^\d+$/.test(String(id))) {
    tmdbId = String(id);
  } else if (/^tmdb:/i.test(String(id))) {
    var parts = String(id).split(":");
    tmdbId = parts[parts.length - 1];
  }

  if (!tmdbId) {
    // Try to resolve IMDB id via cinemeta
    var kind = mediaType === "tv" ? "series" : "movie";
    return fetch("https://v3-cinemeta.strem.io/meta/" + kind + "/" + id + ".json", {
      headers: { "User-Agent": UA }
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      var meta = (data || {}).meta || {};
      var tmdb = (meta.links || []).filter(function(l) { return l.name === "tmdb"; })[0];
      if (tmdb && tmdb.url) {
        var m = /(\d+)/.exec(tmdb.url);
        if (m) tmdbId = m[1];
      }
      if (!tmdbId) return [];
      return buildStreams(tmdbId, mediaType, season, episode);
    })
    .catch(function() { return []; });
  }

  return Promise.resolve(buildStreams(tmdbId, mediaType, season, episode));
}

function buildStreams(tmdbId, mediaType, season, episode) {
  var url = buildUrl(mediaType, tmdbId, season, episode);
  return [{
    name:    "VidStuck",
    title:   "Türkçe Altyazı · Auto",
    url:     url,
    quality: "auto",
    headers: {
      "User-Agent": UA,
      "Referer":    BASE + "/"
    },
    subtitles: []
  }];
}

module.exports = { getStreams };
var __types = ["movie", "tv"];
var __scope = "tr";
var __preferImdb = false;
var __extSub = false;
