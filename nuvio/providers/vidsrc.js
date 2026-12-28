// VidSrc provider for Nuvio
// Source  : https://vidsrc.sh
// Types   : movie, tv
// TMDB + IMDB ID based, no key required

var UA   = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
var BASE = "https://vidsrc.sh";

function buildUrl(mediaType, id, isImdb, season, episode) {
  // vidsrc.sh supports both TMDB and IMDB
  if (mediaType === "movie") {
    return isImdb
      ? BASE + "/embed/movie?imdb=" + id
      : BASE + "/embed/movie/" + id;
  }
  return isImdb
    ? BASE + "/embed/tv?imdb=" + id + "&season=" + (season || 1) + "&episode=" + (episode || 1)
    : BASE + "/embed/tv/" + id + "/" + (season || 1) + "/" + (episode || 1);
}

function getStreams(id, mediaType, season, episode) {
  var isImdb = /^tt\d+$/.test(String(id));
  var tmdbId = "";

  if (!isImdb) {
    if (/^\d+$/.test(String(id))) {
      tmdbId = String(id);
    } else if (/^tmdb:/i.test(String(id))) {
      var parts = String(id).split(":");
      tmdbId = parts[parts.length - 1];
    }
  }

  var resolvedId = isImdb ? String(id) : tmdbId;
  if (!resolvedId) return Promise.resolve([]);

  var url = buildUrl(mediaType, resolvedId, isImdb, season, episode);

  return Promise.resolve([{
    name:    "VidSrc",
    title:   "Çoklu Kaynak · Auto",
    url:     url,
    quality: "auto",
    headers: {
      "User-Agent": UA,
      "Referer":    BASE + "/"
    },
    subtitles: []
  }]);
}

module.exports = { getStreams };
var __types = ["movie", "tv"];
var __scope = "tr";
var __preferImdb = true;
var __extSub = false;
