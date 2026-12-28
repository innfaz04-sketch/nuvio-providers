/**
 * VidStuck Provider for Nuvio
 *
 * Source  : https://vidstuck.cc
 * API     : TMDB ID based embed player (no API key required)
 * Types   : movie, tv
 * Formats : m3u8, mp4
 *
 * URL patterns:
 *   Movie : https://vidstuck.cc/embed/movie/{tmdbId}
 *   TV    : https://vidstuck.cc/embed/tv/{tmdbId}/{season}/{episode}
 */

(function () {
  "use strict";

  var BASE = "https://vidstuck.cc";

  var DEFAULT_PARAMS = {
    subtitle: "turkish",
    branding: "StreameX",
    nextEpisode: "true",
    episodeSelector: "true",
    autoplayNextEpisode: "true",
    overlay: "true",
  };

  function buildParams(extra) {
    var params = Object.assign({}, DEFAULT_PARAMS, extra || {});
    return Object.keys(params)
      .map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
      })
      .join("&");
  }

  function buildUrl(type, tmdbId, season, episode) {
    var path =
      type === "movie"
        ? "/embed/movie/" + tmdbId
        : "/embed/tv/" + tmdbId + "/" + (season || 1) + "/" + (episode || 1);

    return BASE + path + "?" + buildParams();
  }

  /**
   * Extract the real stream URL from the VidStuck embed page.
   * VidStuck loads the stream dynamically, so we fetch the page,
   * look for the HLS/MP4 source in the page scripts, and return it.
   *
   * @param {object} ctx  Nuvio scraper context
   * @param {string} url  The embed URL
   */
  function extractStream(ctx, url) {
    return ctx
      .fetch(url, {
        headers: {
          Referer: BASE + "/",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      })
      .then(function (res) {
        return res.text();
      })
      .then(function (html) {
        // Look for m3u8 or mp4 URLs in the page source
        var m3u8Match = html.match(/["'](https?:\/\/[^"']+\.m3u8[^"']*)['"]/);
        var mp4Match = html.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)['"]/);

        if (m3u8Match) {
          return [
            {
              url: m3u8Match[1],
              quality: "auto",
              type: "m3u8",
              headers: {
                Referer: BASE + "/",
                Origin: BASE,
              },
            },
          ];
        }

        if (mp4Match) {
          return [
            {
              url: mp4Match[1],
              quality: "auto",
              type: "mp4",
              headers: {
                Referer: BASE + "/",
                Origin: BASE,
              },
            },
          ];
        }

        // Fallback: return the embed URL itself for Nuvio's WebView player
        return [
          {
            url: url,
            quality: "auto",
            type: "iframe",
            headers: {
              Referer: BASE + "/",
            },
          },
        ];
      })
      .catch(function () {
        return [];
      });
  }

  /**
   * Main scraper function called by Nuvio for each media item.
   *
   * @param {object} media  Media object: { type, tmdbId, title, season, episode }
   * @param {object} ctx    Nuvio context: { fetch, ... }
   * @returns {Promise<Array>} Array of stream objects
   */
  function scrape(media, ctx) {
    try {
      var tmdbId = media.tmdbId || (media.ids && media.ids.tmdb);

      if (!tmdbId) {
        return Promise.resolve([]);
      }

      var type = media.type === "tv" || media.type === "series" ? "tv" : "movie";
      var season = null;
      var episode = null;

      if (type === "tv") {
        season =
          (media.season && media.season.number) ||
          media.seasonNumber ||
          (media.episode && media.episode.seasonNumber) ||
          1;
        episode =
          (media.episode && media.episode.number) ||
          media.episodeNumber ||
          1;
      }

      var embedUrl = buildUrl(type, tmdbId, season, episode);

      return extractStream(ctx, embedUrl).then(function (streams) {
        return streams.map(function (stream) {
          var label =
            type === "tv"
              ? "VidStuck · S" +
                String(season).padStart(2, "0") +
                "E" +
                String(episode).padStart(2, "0")
              : "VidStuck";

          return {
            name: label,
            title: "Türkçe Altyazı · " + (stream.quality || "Auto"),
            url: stream.url,
            type: stream.type || "m3u8",
            headers: stream.headers || {},
            behaviorHints: {
              notWebReady: false,
              bingeGroup:
                "local-plugin-vidstuck|" +
                type +
                " " +
                tmdbId +
                (type === "tv" ? " " + stream.quality : ""),
            },
          };
        });
      });
    } catch (err) {
      return Promise.resolve([]);
    }
  }

  // Nuvio plugin export format
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      id: "vidstuck",
      name: "VidStuck",
      version: "1.0.0",
      scrape: scrape,
    };
  } else if (typeof self !== "undefined") {
    self.__nuvioPlugin = {
      id: "vidstuck",
      name: "VidStuck",
      version: "1.0.0",
      scrape: scrape,
    };
  }
})();
