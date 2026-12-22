"use strict";

// Test-only preload. Replaces the network boundary with a recorder so a test
// can prove that no request was attempted, without touching the real network.
// Each attempted URL is appended to the file named by FETCH_RECORD_PATH.
const fs = require("node:fs");

globalThis.fetch = async (input) => {
  const url = typeof input === "string" ? input : String(input && input.url ? input.url : input);
  if (process.env.FETCH_RECORD_PATH) {
    fs.appendFileSync(process.env.FETCH_RECORD_PATH, `${url}\n`, "utf8");
  }
  throw new Error("network access is disabled in this test");
};
