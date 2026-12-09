const shell = require('child_process').execSync;
const packJson = require("./package.json")
const fs = require('fs');
const crypto = require('crypto')
const version = packJson.version
const baseVersion = version.split('-')[0]
const randomHash = crypto.randomBytes(4).toString('hex').substring(0, 7)
const nextVersion = baseVersion + '-beta' + randomHash
const newPackJson = { ...packJson, version: nextVersion }
fs.writeFileSync("./package.json", JSON.stringify(newPackJson, undefined, 2))
shell("npm pack", { stdio: ['inherit', 'inherit', 'inherit'] })
shell("cd /var/www/html/mobile-master && git checkout . && git pull --rebase")
shell("mv -f ./esoftplay-" + nextVersion + ".tgz /var/www/html/mobile-master/esoftplay.tgz")
console.log("\nbun add /var/www/html/mobile-master/esoftplay.tgz && bun install\n")
// shell("npm publish --tag beta", { stdio: ['inherit', 'inherit', 'inherit'] })
// console.log("\nbun add esoftplay@" + nextVersion + " && bun install\n")