import { defineConfig, devices } from "@playwright/test";

// Every screen size we promise to support. Chromium emulates each one (viewport, touch, pixel ratio, mobile UA).
// Set PW_ALL_BROWSERS=1 on a machine with `npx playwright install` to also run the WebKit (Safari) and Firefox engines.
const PORT = Number(process.env.E2E_PORT ?? 3210);
const chromiumPath = process.env.CHROMIUM_PATH;
const launchOptions = chromiumPath
  ? { executablePath: chromiumPath, args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] }
  : {};

const screens = [
  { name: "galaxy-fold-280", use: { ...devices["Galaxy S9+"], viewport: { width: 280, height: 653 } } },
  { name: "iphone-se-375", use: { ...devices["iPhone SE"], defaultBrowserType: "chromium" as const } },
  { name: "pixel-7-412", use: { ...devices["Pixel 7"] } },
  { name: "iphone-15-pro-max-430", use: { ...devices["iPhone 15 Pro Max"], defaultBrowserType: "chromium" as const } },
  { name: "ipad-mini-768", use: { ...devices["iPad Mini"], defaultBrowserType: "chromium" as const } },
  { name: "ipad-pro-landscape-1366", use: { ...devices["iPad Pro 11 landscape"], defaultBrowserType: "chromium" as const } },
  { name: "laptop-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 720 } } },
  { name: "desktop-1920", use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } } },
];

// On a Mac (CI's macOS job), run every Apple screen size in real WebKit, the engine behind Safari on iPhone, iPad and Mac.
const appleWebkit = process.env.PW_APPLE_WEBKIT
  ? [
      { name: "safari-iphone-se", use: { ...devices["iPhone SE"] } },
      { name: "safari-iphone-15", use: { ...devices["iPhone 15"] } },
      { name: "safari-iphone-15-pro-max", use: { ...devices["iPhone 15 Pro Max"] } },
      { name: "safari-ipad-mini", use: { ...devices["iPad Mini"] } },
      { name: "safari-ipad-pro-landscape", use: { ...devices["iPad Pro 11 landscape"] } },
      { name: "safari-mac-1440", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
    ]
  : [];

const extraEngines = process.env.PW_ALL_BROWSERS
  ? [
      { name: "webkit-iphone", use: { ...devices["iPhone 13"] } },
      { name: "webkit-desktop", use: { ...devices["Desktop Safari"] } },
      { name: "firefox-desktop", use: { ...devices["Desktop Firefox"] } },
    ]
  : [];

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "retain-on-failure", screenshot: "only-on-failure", launchOptions },
  projects: process.env.PW_APPLE_WEBKIT ? appleWebkit : [...screens, ...extraEngines],
  webServer: {
    command: `PORT=${PORT} sh scripts/start-test-server.sh`,
    url: `http://127.0.0.1:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
