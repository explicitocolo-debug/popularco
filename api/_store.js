const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join('/tmp', 'panel-store.json');

function readStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    }
  } catch (_) {}
  return { sessions: {}, blacklist: [] };
}

function writeStore(data) {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data), 'utf8');
  } catch (_) {}
}

module.exports = { readStore, writeStore };
