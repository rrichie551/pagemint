// Prints a Chromium path for environments where `npx playwright install` can't download browsers.
import chromium from "@sparticuz/chromium";
console.log(await chromium.executablePath());
