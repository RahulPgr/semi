async function connectDatabase() {
  console.log("Using local JSON persistence for QuickCourt data.");
  return { readyState: 1, name: "json-persistence" };
}

module.exports = { connectDatabase };
