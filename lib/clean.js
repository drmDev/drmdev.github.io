import fs from "node:fs";
// The running preview may be writing here at the same moment: try again instead of stopping.
fs.rmSync("_site", { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
