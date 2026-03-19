# PathFinder

PathFinder is a React Native mobile app built with Expo SDK 54. It records live GPS routes, draws a polyline on the map, saves sessions locally, and replays saved routes in a detail screen.

## Stack

- Expo SDK 54
- Expo Router
- Expo Location
- react-native-maps
- Zustand
- AsyncStorage
- NativeWind
- MapTiler tile layer via `UrlTile`

## Setup

Create a `.env` file in the root:

```env
EXPO_PUBLIC_MAPTILER_KEY=your_maptiler_key_here
```

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npx expo start --clear
```

## Notes

- The app uses a custom MapTiler tile layer. If the map loads blank tiles, confirm `EXPO_PUBLIC_MAPTILER_KEY` is present and restart the bundler.
- Foreground location permission is required to track routes.
- Saved tracks are persisted locally through Zustand + AsyncStorage.

## AI Usage

AI tools were used to accelerate the implementation of route tracking architecture, Zustand persistence structure, and Expo Router navigation structure. All generated code was manually reviewed and adapted to the exact project requirements.

## Biggest Vibe-Coding Challenge

The biggest challenge was balancing a polished tracking UI with real device edge cases: denied permissions, no GPS fix, weak location updates, and safe local persistence.
