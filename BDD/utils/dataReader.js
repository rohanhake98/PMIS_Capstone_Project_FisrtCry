const fs = require('fs');
const path = require('path');

/**
 * Read and parse a JSON file relative to the project root.
 * @param {string} relativePath
 * @returns {any}
 */
function readJsonFile(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

/**
 * Read a CSV file relative to the project root and return trimmed non-empty lines.
 * @param {string} relativePath
 * @returns {{ headers: string[], rows: string[][] }}
 */
function readCsvRows(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const lines = fs
    .readFileSync(fullPath, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headerLine, ...dataLines] = lines;
  return {
    headers: headerLine.split(',').map((cell) => cell.trim()),
    rows: dataLines.map((line) => line.split(',').map((cell) => cell.trim())),
  };
}

module.exports = {
  readJsonFile,
  readCsvRows,
};
