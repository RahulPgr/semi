const { readStore } = require("../models");

async function connectDatabase() {
  readStore();
  console.log("Using local JSON persistence for QuickCourt data.");
  return { readyState: 1, name: "json-persistence" };
}

module.exports = { connectDatabase };
