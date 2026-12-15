import { places, routes, families } from "./data.js";
import { layoutMapLabels } from "./map-layout.js";
import { renderMapArt, dayColor } from "./map-art.js";

const art = `
<symbol id="art-tree" viewBox="0 0 40 60"><path d="M20 36v21" stroke="#8e795b" stroke-width="4"/><path d="M20 3C5 14 1 35 8 40c5 5 20 5 25-1C40 31 32 10 20 3" fill="#8eae85"/><path d="M20 14v27" stroke="#6d9066" stroke-width="2"/></symbol>
<symbol id="art-pagoda" viewBox="0 0 100 100"><path d="M49 5v13" stroke="#5a6c60" stroke-width="2"/><path d="M43 16h13v15H43zM37 36h25v15H37zM31 58h37v15H31zM23 78h54v13H23z" fill="#c58c65" stroke="#855e47" stroke-width="1.5"/><g fill="#536b60" stroke="#3e5b50" stroke-linejoin="round"><path d="M49 15 27 30h45zM49 34 19 51h61zM49 55 11 74h77zM49 74 3 94h94z"/></g><g fill="#f4d2a4"><path d="M45 37h9v9h-9zM44 59h12v10H44zM43 80h15v10H43z"/></g></symbol>
<symbol id="art-temple" viewBox="0 0 100 100"><path d="M15 87h72M23 66v21m16-21v21m23-21v21m15-21v21" stroke="#8b694e" stroke-width="5"/><path d="M19 41h64v26H19z" fill="#c59c71"/><path d="M50 15C39 32 19 33 6 42c28 7 61 7 89-1-19-8-31-10-45-26" fill="#576b60" stroke="#40574d" stroke-width="2"/><path d="M16 65h72v7H16z" fill="#a77a53"/><path d="M27 45v18m13-18v18m18-18v18m14-18v18" stroke="#5e4f40" stroke-width="5"/><path d="M7 72h85v5H7z" fill="#82674d"/><path d="M79 79v14m8-14v14" stroke="#82674d" stroke-width="2"/></symbol>
<symbol id="art-torii" viewBox="0 0 100 100"><g fill="#d66c4a" stroke="#a85037" stroke-width="1.5"><path d="M21 20h9v68H19zM70 20h9l2 68H70z"/><path d="M12 33h76v7H12z"/><path d="M7 16Q50 27 93 16l-3 9Q50 35 10 25z"/></g><path d="M7 15Q50 25 93 15" fill="none" stroke="#45594e" stroke-width="5"/><path d="M45 29h10v18H45z" fill="#b4553c"/><path d="M18 83h13v9H18zM69 83h13v9H69z" fill="#4b6053"/><path d="M33 48h5v35h-5zM61 48h5v35h-5z" fill="#e49d79"/><path d="M28 45h44v5H28z" fill="#d78c65"/></symbol>
<symbol id="art-bamboo" viewBox="0 0 100 100"><path d="M26 90 31 13m16 77-3-85m22 85 7-73" stroke="#648a63" stroke-width="7"/><path d="M24 69h7m-5-22h7m-4-18h7m7 43h8m-9-24h8m-9-22h8m15 43h8m-5-22h8m-6-17h8" stroke="#c2cb8f" stroke-width="2"/><g fill="#8bab75"><path d="M29 40C11 35 10 22 11 18c15 1 20 12 18 22M46 32C59 18 67 18 76 19 67 33 55 35 46 32M68 56c15-15 22-13 29-12-8 13-18 17-29 12M29 64C12 60 8 50 6 43c15-1 22 8 23 21M44 67c12-15 21-17 28-16-5 15-14 20-28 16"/></g><path d="M38 92q14-23 27 0" fill="#ead8af"/></symbol>
<symbol id="art-castle" viewBox="0 0 100 100"><path d="M19 85h63l8 13H10z" fill="#b6ac90"/><path d="M22 64h57v22H22zM30 42h41v22H30zM38 22h25v20H38z" fill="#f9f3d9" stroke="#b9b49a"/><g fill="#6d9983" stroke="#426c58" stroke-width="1.5"><path d="M50 9 26 25h49zM50 30 16 47h69zM50 52 6 71h89z"/></g><path d="M44 75h13v11H44zM45 46h10v12H45zM46 25h8v9H46z" fill="#747c66"/><path d="M23 8 28 16m49-8-5 8" stroke="#c9a759" stroke-width="3"/><path d="M19 82h63" stroke="#c9a759" stroke-width="3"/></symbol>
<symbol id="art-station" viewBox="0 0 100 100"><path d="M12 41h77v45H12z" fill="#bbc7bc" stroke="#6f8b7c" stroke-width="2"/><path d="M5 38 52 21l43 17" fill="#7c998c"/><path d="M21 48h58v18H21z" fill="#edf0d9"/><path d="M29 48v18m13-18v18m14-18v18m14-18v18" stroke="#8fa497" stroke-width="2"/><path d="M32 75h36v11H32z" fill="#547364"/><path d="M53 5v25M46 11h14M46 17h14" stroke="#ac9a6e" stroke-width="3"/><path d="M7 89h86" stroke="#7c8c78" stroke-width="4"/></symbol>
<symbol id="art-sky" viewBox="0 0 100 100"><path d="M19 24h23v68H19zM60 24h23v68H60z" fill="#b9c7ba" stroke="#6a877b" stroke-width="2"/><path d="M17 15h68v20H17z" fill="#d4dac7" stroke="#6a877b" stroke-width="2"/><ellipse cx="51" cy="24" rx="14" ry="7" fill="#f6efd8" stroke="#6a877b" stroke-width="2"/><path d="m40 78 22-37m-19 0 20 37" stroke="#839987" stroke-width="3"/><path d="M25 43h10m-10 10h10m-10 10h10m-10 10h10m32-30h10m-10 10h10m-10 10h10m-10 10h10" stroke="#718d7d" stroke-width="2"/></symbol>
<symbol id="art-street" viewBox="0 0 100 100"><path d="M7 37h26v52H7zM38 20h27v69H38zM71 41h22v48H71z" fill="#d9b18c" stroke="#a17c5c" stroke-width="1.5"/><path d="M3 36h34v7H3zM35 19h32v8H35zM67 40h29v7H67z" fill="#5e7c6a"/><path d="M14 49h13v23H14zM44 34h15v31H44zM76 53h11v21H76z" fill="#f2d4a1"/><path d="M48 40h7m-7 7h7m-7 7h7M17 55h7m-7 7h7" stroke="#a85e47" stroke-width="2"/><path d="M4 88h93" stroke="#aaa68d" stroke-width="4"/><path d="M17 80h6v8m24-13h10v13m22-9h6v9" stroke="#7e6852" stroke-width="4"/><circle cx="83" cy="26" r="11" fill="#d7805a"/><path d="M74 27q9-13 18 0" fill="none" stroke="#8b533d" stroke-width="2"/></symbol>
<symbol id="art-tower" viewBox="0 0 100 100"><path d="m48 30-16 62m20-62 16 62M32 92h36M42 53h16M37 72h26m-24-5 22 15m-19-29 15 14" stroke="#7d8c7b" fill="none" stroke-width="3"/><path d="M34 14h33v22H34z" fill="#d5c9a9" stroke="#7a8c7c" stroke-width="2"/><path d="M31 21h39v7H31z" fill="#8fa69a"/><path d="M48 3v11m-8-4h17" stroke="#7d8c7b" stroke-width="2"/><path d="M12 72h15v20H12zM73 64h17v28H73z" fill="#d7aa84"/><path d="M8 70h23m38-7h24" stroke="#a97456" stroke-width="3"/></symbol>
<symbol id="art-airport" viewBox="0 0 100 100"><path d="M6 70h87v18H6z" fill="#d2d7c2" stroke="#8e9e8b" stroke-width="2"/><path d="M17 73h10v7H17zM34 73h10v7H34zM51 73h10v7H51z" fill="#8eac9e"/><path d="M77 45v25m-7-28h14v7H70z" stroke="#789584" stroke-width="3" fill="#ccd8c8"/><path d="m18 30 23 2 17-18 6 1-9 19 27 9-4 5-28-4-15 12-6-1 10-15-22-5z" fill="#eee8d0" stroke="#6e8d80" stroke-width="2"/></symbol>`;

const extraArt = `
<symbol id="art-home" viewBox="0 0 100 100"><path d="M17 42h66v48H17z" fill="#edddbd" stroke="#8c8065" stroke-width="2"/><path d="M7 44 50 15l43 29" fill="#728574" stroke="#4c6956" stroke-width="3"/><path d="M43 61h16v29H43zM24 54h13v17H24zM66 54h10v17H66z" fill="#9aab91"/><path d="M11 91h78" stroke="#ad9e7b" stroke-width="4"/></symbol>
<symbol id="art-park" viewBox="0 0 100 100"><circle cx="49" cy="47" r="28" fill="#b8d8cb" stroke="#6b978b" stroke-width="2"/><ellipse cx="49" cy="47" rx="13" ry="28" fill="none" stroke="#6b978b" stroke-width="2"/><path d="M21 46h56M27 31h44M27 62h44" stroke="#6b978b" stroke-width="2"/><path d="M48 75v13M29 90h40" stroke="#8f9778" stroke-width="4"/><path d="M5 78q14-41 28 0T75 78q8-30 20-10" fill="none" stroke="#ca9171" stroke-width="3"/></symbol>
<symbol id="art-aquarium" viewBox="0 0 100 100"><path d="M12 42h77v47H12z" fill="#99b7ad" stroke="#65867b" stroke-width="2"/><path d="M8 40 51 20l42 20" fill="#b5cdc1"/><path d="M24 65q12-22 31-10l13-6 3 12-9 4q-14 12-38 0z" fill="#648e8d"/><path d="M44 60 37 51l12 6" fill="#648e8d"/><circle cx="29" cy="61" r="1.5" fill="#d2e5d8"/><path d="M18 80q13-9 26 0t25 0t17 0" stroke="#d6e7dc" fill="none" stroke-width="3"/></symbol>`;

function renderLabel(label) {
  const action =
    label.kind === "place"
      ? `data-map-place="${label.target}"`
      : label.kind === "route"
        ? `data-map-route="${label.target}"`
        : label.target
          ? `data-map-family="${label.target}"`
          : "";
  const scale = label.scale || 1;
  const width = label.width / scale;
  const height = label.height / scale;
  return `<g class="map-label label-${label.kind}${label.kind === "place" ? " map-place-label" : ""}" data-label-id="${label.id}" transform="translate(${label.x} ${label.y})${scale === 1 ? "" : ` scale(${scale})`}" ${action} aria-hidden="true">
    <rect class="map-label-box" x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="${label.kind === "city" ? 8 : 9}"/>
    <text class="map-label-text${label.kind === "place" ? " place-name" : ""}" text-anchor="middle" dominant-baseline="central">${label.text}</text>
  </g>`;
}

function renderPlace(place) {
  const [pinX, pinY] = place.pin || [35, -34];
  const [hitX, hitY, hitWidth, hitHeight] = place.hit || [-52, -48, 104, 100];
  return `<g class="map-place" style="--day-color: ${dayColor(place.day)}" data-map-place="${place.id}" data-map-region="${place.region}" role="button" tabindex="0" aria-label="景點：${place.name}，第${place.day}天" transform="translate(${place.x} ${place.y})"><rect x="${hitX}" y="${hitY}" width="${hitWidth}" height="${hitHeight}" rx="12" class="painted-place-hit"/><circle class="place-halo" cx="0" cy="-5" r="48"/><g class="day-pin" aria-hidden="true"><circle cx="${pinX}" cy="${pinY}" r="12" fill="${dayColor(place.day)}" stroke="#fffae9" stroke-width="3"/><text x="${pinX}" y="${pinY + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="white">${place.day}</text></g></g>`;
}

export function renderMap() {
  const labels = layoutMapLabels(places, families);
  return `<svg class="illustration painted-map" viewBox="0 0 900 700" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="京都大阪日式插畫地圖，含兩家共七位旅伴、景點與交通">
  <defs>${art}${extraArt}</defs>
  ${renderMapArt()}
  <g class="map-routes-layer">${routes.map((route) => `<g class="map-route" style="--day-color: ${dayColor(route.day)}" data-map-route="${route.id}" role="button" tabindex="0" aria-label="交通：${route.from}到${route.to}，${route.duration}"><path d="${route.path}" class="route-hit"/><path d="${route.path}" class="route-paper"/><path d="${route.path}" class="route-visible"/></g>`).join("")}</g>
  <g class="map-markers-layer">${places.map((place) => renderPlace(place)).join("")}</g>
  <g class="map-families-layer">${families.map((family) => `<g class="map-family" data-map-family="${family.id}" role="button" tabindex="0" aria-label="旅伴：${family.name}，${family.members.length}人，${family.children.map((child) => `${child.name}是${child.ageLabel}${child.gender}`).join("，")}，查看旅伴資訊" transform="translate(${family.portrait.x} ${family.portrait.y})"><rect class="family-portrait-hit" x="${-family.portrait.width / 2}" y="${-family.portrait.height / 2}" width="${family.portrait.width}" height="${family.portrait.height}" rx="13"/></g>`).join("")}</g>
  <g class="map-labels-layer">${labels.map(renderLabel).join("")}</g>
  </svg>`;
}
