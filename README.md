# Cloud City 2027

A private event website for the PICT Pune student builder community. The opening skyline and illustrated destinations use local art. The interactive world adds procedural floating islands, a gate, a domed stage, a rotating arcade cube, a tree-lined terrace, a central tower, bridges and traffic. The illustrated skyline is separate from the meshes.

## Run locally

Use Node.js 24 and npm. Open the extracted directory in VS Code. Run these commands in its terminal.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For production checks use the following commands.

```sh
npm test
npm run build
node tests/size.mjs
npm run preview
```

Use a web server for the build. Opening the HTML directly from disk bypasses module loading. To test a phone on the same trusted Wi-Fi network, run `npm run dev -- --host 0.0.0.0` and open the Network URL on the phone.

## Navigation and rendering

Select Explore Cloud City to go straight to the map. Choose a district, then use Visit district or Back to map. Select a pass to see its current status. CLOUD-01 answers local questions and provides shortcuts. Hide it from the guide and restore it from the sliders button. Choose Memories to browse the six supplied SCD 2026 photos. Select the featured photo to enlarge it. Use the previous and next buttons, swipe horizontally, or press the left and right keys to browse. Escape closes the viewer.

- High and Balanced use one WebGL2 canvas. The Three.js module is deferred. Repeated buildings use instancing. Static platform pieces are merged by material. Camera waypoints follow the section order in both directions. Changing the order requires updating the camera path, background list and navigation together.
- Auto checks available device signals and sustained frame time. Balanced reduces render resolution, particle count, distant detail and frame frequency. High uses additional geometry and glow sprites. Lite avoids the WebGL renderer and uses the same semantic controls with illustrated destinations. Context loss falls back to Lite.
- Reduced motion starts in Lite. The sliders button allows manual selection. Use the browser's native page scrolling, anchors and keyboard. Dialogs support Escape. WebGL animation stops on hidden tabs.

## Update approved data

Open `src/config/event.ts`. The creative labels in `identity` are working copy from the brief. The approved brand fields are separate. The `pending()` helper returns literal null. `display()` renders Unconfirmed and preserves zero. Keep all embargoed or internal data outside this client project. Do not put credentials in the site.

For a confirmed value, replace the pending expression or add assignments after the arrays. These examples describe the shape of values to supply.

```ts
// event.date = approvedDateLabel
// event.start = approvedTimestampWithOffset
// event.venue.Name = approvedVenue
// event.booking.provider = 'konfhub'
// event.booking.url = verifiedEventURL
// Object.assign(passes[0], { price: approvedPrice, status: 'open', opens: startISO, closes: endISO })
// event.districtInfo[1].hours = auditoriumHours
// questions[0].answer = approvedEligibility
```

Use timestamps with a UTC offset. The event clock uses Asia/Kolkata. A date label alone cannot start the countdown. The timer and session calendar derive from approved timestamps. Fill the agenda in chronological order only when it can be published. The calendar uses UTC. Structured event metadata requires the official title, start, venue and address. Keep the working title in index.html and the social previews synchronized with approved branding.

The passes array uses Early Bird, Regular and Group Discount in that order. A sale needs a price, an explicit open state, a valid sale window when configured, and a destination. The externally hosted flow links to KonfHub. For on-site mode, set provider to onsite and supply an HTTPS endpoint accepting multipart email and pass fields. The endpoint must return JSON with a receipt for a successful request. It must enforce eligibility, payment, duplicate prevention and inventory itself. This static frontend provides no such backend. No booking, charge, form or email is sent in the pending configuration.

Use approved URLs for speaker submissions, partnership inquiries, the sponsor deck, map, social pages and legal documents. Put authorized images under public/art and use root-relative paths. Only put complete public records in the speaker, sponsor, gallery and schedule lists. Update the initial-null test when publishing new facts.

## Outstanding organizer decisions

- Approve event and chapter wording, tagline, logo, production domain, support and conduct contacts, social links and legal policies.
- Confirm the date, door time, program times, closing time, attendance and timezone assumptions.
- Confirm the registration provider, public destinations, each tier's price, timing, reference price, quota, group minimum, availability, inclusions and cancellation rules.
- Confirm district locations, operating hours, amenities, badge and ID procedures, meals, accessibility, swag, hardware needs, certificates and eligibility.
- Supply speaker profiles, tracks, submission link and deadline, final schedule and verified challenge details where applicable.
- Confirm public photo permissions. Supply sponsors, logos, tiers, benefits, deck and partnership inquiry destination.
- Confirm venue name, entrance pin, address, travel information, parking, Wi-Fi, cloakroom and check-in process.

## Deploy

Run the build with Node.js 24. Serve the contents of dist at the root of an HTTPS static host. Use npm ci for installation and npm run build for the build command. The host needs no server functions for the pending website. Cache hashed assets immutably and revalidate HTML. All navigation uses same-page anchors.

Once an official domain is approved, set SITE_ORIGIN in the host build environment to the full HTTPS origin. The post-build script generates the canonical link, absolute social image URLs, sitemap entry and robots reference. Without it, the sitemap has no entries. Rebuild and verify the production links. Before accepting registrations, check the live provider in its own test environment and complete the device checks in QA.md.

## Credits and distribution

The user supplied the desktop skyline, mobile skyline, gateway, mascot, PICT navbar reference and six SCD 2026 photos. The header displays the chip symbol from the reference. The archive contains optimized WebP images and thumbnails. The captions describe visible content without identifying people. The small guide is a WebP rendition and the social preview uses the supplied skyline. Four additional concept views were generated for this project. They illustrate the fictional districts. No generated images are used as past event photographs. Confirm artwork and brand permissions before a public launch.

The cloud symbol, geometry, motion, and CSS effects are project-specific. React, React DOM, Scheduler and Three.js use MIT licenses. Lucide icons use the included license. Orbitron, Manrope and Space Grotesk are locally served from Fontsource. See public/licenses for bundled notices. No third-party event photography, speaker likenesses or sponsor logos are bundled.
