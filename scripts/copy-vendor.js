const fs = require("fs");
const path = require("path");

const version = require("typescript/package.json").version;
const source = require.resolve("typescript/lib/typescript.js");
const targetDir = path.join(__dirname, "..", "public", "vendor");

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, path.join(targetDir, "typescript.js"));

console.log(`copied typescript@${version} to public/vendor/typescript.js`);
