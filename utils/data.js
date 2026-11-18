const fs = require("fs")
const path = require("path")

const dataDir = path.join(__dirname, '..', 'data')
const dataPath = path.join(dataDir, 'data.json');

function GetData() {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

function SaveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 4), 'utf8');
}

module.exports = {
  GetData,
  SaveData
}