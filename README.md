# Smart Hanger

An Expo mobile app built with React Native and TypeScript.

## Run locally

```sh
npm ci
npm start
```

Open the project on a compatible phone or simulator using the options printed by Expo. Event and outfit recommendations use demo data. Confirmed outfits and worn history are stored on the device.

## Connect the Photon display

**Wear this** opens outfit review and sends the existing flash command if a hanger is assigned. **Confirm outfit** saves the selection to Plan. Tap a garment photo to open its own details and use **Light up hanger** for that garment. Garment controls show a demo result if the backend URL is absent or the hanger ID has no configured command.

1. In Particle Console, check that the Photon is online. Test the firmware's display cloud function with a sample argument and note the return value on success. The firmware must implement the actual flash and restore the screen afterward. The backend sends a single command.
2. Copy `backend/.env.example` to `backend/.env.local`. Set `PARTICLE_ACCESS_TOKEN` and `PARTICLE_DEVICE_ID`. Set `PARTICLE_FLASH_FUNCTION`, `PARTICLE_FLASH_SUCCESS_CODE`, and `PARTICLE_HANGER_ARGUMENTS` to match the firmware. The example maps Hanger 1 to a color name. Garment hanger IDs are listed in `src/wardrobe.ts`. Add a backend mapping for each connected hanger using the argument the firmware expects. Keep the token in this ignored backend file.
3. Run `npm run backend` from the repository root with Node.js 24. It listens at `http://127.0.0.1:8787` by default. For a physical phone on the same trusted Wi-Fi network, set `HOST=0.0.0.0` in `backend/.env.local` and use your computer's Wi-Fi IP in the app URL. This development endpoint has no user authentication. Add authentication before deploying it to a public host.
4. Put `EXPO_PUBLIC_BACKEND_URL=http://<your-computer-wifi-ip>:8787` in the project-root `.env.local` and restart Expo. For a localhost-capable simulator you can use `http://127.0.0.1:8787`. The backend URL is public app config. The Particle access token belongs only in the backend.

To test the backend from your computer before connecting Expo:

```sh
curl -i http://127.0.0.1:8787/api/hangers/flash \
  -H 'Content-Type: application/json' \
  --data '{"hangerId":"Hanger 1"}'
```

A successful response is `{"ok":true}`. To verify the request flow without hardware, run `node --test backend/server.test.mjs`.

## Live weather

Outfits and Closet share current conditions from [Open-Meteo](https://open-meteo.com/). The app defaults to Ann Arbor, Michigan. To use another location, add all three settings below to the project-root `.env.local` and restart Expo.

```dotenv
EXPO_PUBLIC_WEATHER_LOCATION=Ann Arbor, MI
EXPO_PUBLIC_WEATHER_LATITUDE=42.2808
EXPO_PUBLIC_WEATHER_LONGITUDE=-83.743
```
