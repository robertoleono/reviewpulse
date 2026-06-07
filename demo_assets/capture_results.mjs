// Render the "results" frame: load the live site, click the button, wait for the
// AI round-trip, screenshot. Uses Chrome via CDP through a tiny puppeteer-core-less
// approach: we drive headless Chrome with --remote-debugging and the DevTools proto.
// Simpler: use the local server (instant) + inject results, headless screenshot.
