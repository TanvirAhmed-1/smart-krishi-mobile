# Smart Krishi AI â€” Mobile App

Cross-platform **Expo React Native** mobile application for **Smart Krishi AI**, delivering agricultural insights, crop disease lookup, weather updates, market info, and voice-assisted UX.

## Ecosystem Repositories

- **Mobile App:** [smart-krishi-mobile](https://github.com/TanvirAhmed-1/smart-krishi-mobile) *(this repo)*
- **Web Frontend:** [smart-krishi-frontend](https://github.com/TanvirAhmed-1/smart-krishi-frontend)
- **Backend API:** [smart-krishi-backend](https://github.com/TanvirAhmed-1/smart-krishi-backend)

## Features & Screens

- **File-Based Navigation (`app/`):** Tabs layout, Crop details (`app/crop`), Diseases (`diseases.tsx`), Market (`market.tsx`), Weather (`weather.tsx`), Data Sources (`data-sources.tsx`), Notifications (`notifications.tsx`), Auth (`auth.tsx`), and Profile (`profile.tsx`)
- **Native Capabilities:** Image capture/picker (`expo-image-picker`), location awareness (`expo-location`), text-to-speech (`expo-speech`), and persistent local storage (`@react-native-async-storage/async-storage`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)

## Tech Stack

- **Framework:** Expo, React Native, Expo Router, TypeScript
- **State & Storage:** Redux Toolkit, AsyncStorage
- **UI & Native APIs:** `@expo/vector-icons`, `expo-image`, `expo-linear-gradient`, `expo-location`, `expo-speech`

## Getting Started

```bash
git clone https://github.com/TanvirAhmed-1/smart-krishi-mobile.git
cd smart-krishi-mobile
npm install
npm start
```

Available scripts: `npm start`, `npm run android`, `npm run ios`, `npm run web`, `npm run typecheck`.