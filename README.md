# Smart Hanger

An Expo mobile app built with React Native and TypeScript.

## Run locally

```sh
npm ci
npm start
```

Open the project on a compatible phone or simulator using the options printed by Expo.

## Demo data and Photon integration

The Outfits tab shows sample weather, a career fair, and outfits for several
dress codes. Outfit edits and the selection in Plan stay in memory for the
current session.

Choosing Find on hanger in Plan simulates lighting the assigned hanger.
Replace the `SmartHangerService` implementation in `src/smart-hanger.ts`
with a request to your own backend when the hardware is ready. The backend
can map a hanger ID to a Photon and forward the command through Particle
Cloud. Keep Particle credentials on the backend.
