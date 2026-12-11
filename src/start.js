
require("dotenv").config();

const loadSecrets = require("./config/loadSecrets");

async function start() {
  try {
    await loadSecrets();

    console.log("Database configuration loaded successfully.");

    require("./server");

  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
}

start();
