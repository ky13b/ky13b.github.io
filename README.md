# Kyle Boswell | Tech Lab

Open-source experiments. VANTAGE v6 explores five venues through Three.js, with a canvas fallback. Choose a fictional listing for simulated checkout or use View from my seat to inspect any seat.

**Unofficial educational demo.** Models and seat maps are approximate. No affiliation with venues, brands or airlines. All events and fares are fictional. No real bookings, payments, analytics or personal data collection by this app. The hosting provider may log requests.

## Run locally

No build or package installation required. The docs directory is both editable source and static output.

    python3 -m http.server 8000 --bind 127.0.0.1 --directory docs

Open http://127.0.0.1:8000/ and launch VANTAGE. Use HTTP for ES modules. Test subpaths by serving the repository root instead and opening /docs/.

## Deploy

Choose GitHub Actions under Settings → Pages. Push to main or run Deploy Tech Lab manually. Only docs is uploaded. Relative links support both /vantage/ and /REPO/vantage/.

## Add a project

Create docs/slug/index.html with local assets. Copy the article in docs/index.html, update its link to ./slug/, thumbnail, title, description and index count. Test both URL layouts.

## Licensing

The root MIT license covers original code only. Keep it with copies. Three.js r170 and RoundedBoxGeometry.js are by the three.js authors (MIT, see docs/vantage/LICENSE, https://github.com/mrdoob/three.js/tree/r170). The illustrations are original demo artwork. No rights to third-party names or marks are granted.
