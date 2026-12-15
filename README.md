# Our Kansai Days · Kyoto & Osaka 2027

Saturday, April 24 to Saturday, May 1, 2027: 8 days and 7 nights. A Traditional Chinese travel website designed to be shared by everyone on the trip, for both phones and computers.

Website: https://yclamd.github.io/ko/

## Run locally

Requires Node.js 22 or later. The website itself has no runtime package dependencies.

```sh
npm run dev
```

Open http://localhost:5173. Phones on the same Wi-Fi network can open the site with the computer's local network IP address and port 5173, as long as the local firewall allows the connection. A `localhost` URL does not work on other devices.

```sh
npm run build
npm run preview
```

`dist/` can be deployed to GitHub Pages, Cloudflare Pages or any other static site host. Assets use relative paths, so the site also works under a GitHub Pages repository subpath.

## Features

- A clickable Japanese-style illustrated map of Kyoto and Osaka, drawn in SVG with streets, rivers, landmarks, seasonal details and all seven travelers from the two families, including the three children. Nara's landmarks are drawn for geographic reference only and are not part of the itinerary.
- Each trip day has its own color, shared by the destination pins, transport routes, transport cards and the day legend on the map.
- All 23 name labels are laid out together with spacing checks, and destination and family names are drawn above the transport routes, in both the phone overview and the zoomed-in view.
- All 15 destinations, stations and stays and all 8 transport routes have a matching real photo, listed with its source, author and license.
- Destination details: scheduled date, Japan time, suggested length of stay, booking status, official links and Google Maps.
- Transport route details: date, departure and arrival stations, departure time, reference travel time, boarding steps and a directions search.
- Switching between the 8 days of the itinerary, rainy-day alternatives and a downloadable `.ics` calendar.
- Share links keep the currently selected destination, transport route and date.
- The personal pre-trip checklist keeps its progress in `localStorage`. Each device keeps its own progress; there is no real-time sync between travelers.
- Keyboard navigation, dialogs, support for the reduced-motion preference and horizontal scrolling of the map on phones.

The site records the seven travelers from the two families, the times of the four flights, and the two stays: Kyoran Nanzan (4/24–4/27, 3 nights) and ESLEAD HOTEL Namba Daikokucho (4/27–5/1, 4 nights). On 4/24 both families take the HARUKA, and on 4/27 the Tokaido Shinkansen from Kyoto to Shin-Osaka. On 4/28 the families split up: the Dodo family goes to Universal Studios Japan and the Mushu & Mulan family goes to the Kaiyukan aquarium. Neither is treated as booked yet.

Flight times use each airport's local time; Japan is one hour ahead of Taiwan. The Dodo family's return flight time of 13:35–17:15 is kept exactly as provided and flagged for review, and the airline and flight number are not guessed. Any specific 2027 train times, fares and opening hours that have not been verified remain marked as to be confirmed. In Kyoran's official general guide, the office where guests verify their identity is at a different address from the Nanzan house, and the late check-in procedure still needs to be confirmed.

## Editing the trip content

| File             | Purpose                                                                               |
| ---------------- | ------------------------------------------------------------------------------------- |
| `src/data.js`    | Destinations, dates, transport, daily plans, rainy-day alternatives and the checklist |
| `src/map.js`     | Clickable map layers: hotspots, day pins, route lines and labels                      |
| `src/map-art.js` | Map artwork, day colors and the day legend                                            |
| `src/app.js`     | Map interaction, day switching, sharing, the checklist and downloads                  |
| `src/utils.js`   | Dates, navigation links and calendar generation                                       |
| `src/style.css`  | Visual design and responsive layout                                                   |
| `public/images/` | Local travel photos, with sources listed in the site footer                           |

The map is an illustration and is not to scale; use the navigation links for actual travel. The site tries to load Google Fonts and falls back to system fonts when they cannot be reached; photos are served with the site. The map artwork is hand-coded SVG in `src/map-art.js`, drawn on the same 900 × 700 grid as the clickable hotspots, transport routes and labels, so the artwork and the interactive layers always line up. Landmarks are placed at the destination coordinates in `src/data.js`, and the family portraits follow each family's `portrait` position.

## Testing

```sh
npm ci
npm test
npx playwright install chromium
npm run dev
# Run in another terminal
npm run test:e2e
```

You can also use an installed copy of Chrome:

```sh
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm run test:e2e
```

The tests cover trip dates and data references, the calendar format, and, on both desktop and mobile, selecting destinations, route details, switching days, sharing, saving the checklist, downloads and layout overflow.

## GitHub Pages

GitHub Pages is enabled and deploys with `.github/workflows/deploy.yml`. Push to `main`, or run the Deploy travel website workflow manually, to build and update the public website.

## Personal information

Keep booking confirmations, ID documents, vouchers and contact details in `private/`, which Git ignores. Do not put them in `public/`, `src/data.js` or the public website; visitors can read everything in the front end.
