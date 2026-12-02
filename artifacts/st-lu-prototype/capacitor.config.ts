import type { CapacitorConfig } from "@capacitor/cli";

// The phone app is the St Lu prototype itself, built as plain files (npm run build:app) and wrapped by
// Capacitor. Its web view is the app's own screen; Bokun's booking page opens in the in-app browser.
const config: CapacitorConfig = {
  appId: "org.taxiappdevelopment.stlu",
  appName: "St Lu Taxi & Tours",
  webDir: "capacitor-www",
};

export default config;
