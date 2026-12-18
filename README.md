# Pahal Is One! — Birthday Invitation

A mobile-friendly, animated, fairytale and butterfly themed first-birthday invitation. It uses plain HTML, CSS and JavaScript, so it can be hosted as a static site for free on Cloudflare Pages.

## Personalize the invitation

Open `script.js` in a text editor and fill in the `EVENT` values near the top:

- `date`: ISO date and time, including timezone. Set to `2027-01-10T18:00:00+05:30` for Pahal's party.
- `calendarDurationHours`: the Add to Calendar link uses a 3-hour event, from 6:00 to 9:00 PM; change this if you have a different end time.
- `time`: currently set to `6:00 PM onwards`
- `venue`: currently set to `Seasons 24 Banquets, Dhanori`
- `address`: currently set to the Pune venue address; this also creates a Google Maps search link
- `mapUrl`: optional direct directions link, if you have one
- `rsvpUrl`: optional WhatsApp link, phone link, or online RSVP form

The invitation opens when guests tap **Tap to unlock**. A soft, looping storybook melody starts after that tap and can be switched off with the music button. The birthday date is covered by a touch- and mouse-friendly scratch card; keyboard users can focus it and press Enter or Space to reveal the date. Revealing it plays a short chime.

The scratch card sits in the middle of the event details. The venue section includes an embedded Google Map and a **Get directions** link.

The opening screen uses an arched double door, floating butterflies, and a script headline. Tapping the door swings it open.

Two clearly labeled sample illustrations are included in `assets/`. Replace `assets/pahal-placeholder.jpg` and `assets/family-placeholder.jpg` with your own photos, keeping the same filenames. Change colors and layout in `styles.css`; change the invitation wording in `index.html`.

## Free hosting with Cloudflare Pages

1. Create a GitHub repository and add these files to its top level.
2. In Cloudflare, open **Workers & Pages** and create a Pages project connected to that repository.
3. Choose no framework. Set the build output directory to the repository root (the folder containing `index.html`); no build step is needed for this plain HTML site.
4. Deploy. Cloudflare will give you a `*.pages.dev` link. Later pushes to the connected repository publish edits automatically.

The Google Fonts link is optional; system fallback fonts are included. The page does not send RSVP data anywhere unless you add your own RSVP link. Background music is synthesized in the browser, so no audio file is required.
