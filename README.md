# StreameX — Nuvio Providers

Turkish and international streaming providers for [Nuvio](https://nuvio.app), running fully on-device.

## Installation

Add the manifest URL to Nuvio:

```
https://raw.githubusercontent.com/YOUR_USERNAME/nuvio-providers/master/nuvio/manifest.json
```

> Replace `YOUR_USERNAME` with your GitHub username.

## Providers

| Name | Type | Language | Status |
|------|------|----------|--------|
| VidStuck | Movie, TV | TR / EN | ✅ Active |

## URL Structure

VidStuck uses TMDB IDs:

- **Movie:** `https://vidstuck.cc/embed/movie/{tmdb_id}`
- **TV:** `https://vidstuck.cc/embed/tv/{tmdb_id}/{season}/{episode}`

## Parameters

| Parameter | Value | Description |
|-----------|-------|-------------|
| `subtitle` | `turkish` | Default subtitle language |
| `branding` | `StreameX` | Loading screen branding |
| `nextEpisode` | `true` | Show next episode button |
| `episodeSelector` | `true` | Enable episode selector |
| `autoplayNextEpisode` | `true` | Auto-play next episode |
| `overlay` | `true` | Netflix-style pause overlay |

## Adding New Providers

1. Create `nuvio/providers/{provider_name}.js`
2. Add an entry to `nuvio/manifest.json`
3. Push to GitHub

## License

MIT
