const fs = require('fs');
const shell = require('child_process').execSync;

if (fs.existsSync('./node_modules')) {
  fs.readdirSync('./node_modules').forEach((module) => {
    if (module.startsWith("esoftplay-")) {
      const name = module.slice("esoftplay-".length)
      if (!fs.existsSync(`./node_modules/esoftplay/modules/${name}`) && name != 'dev') {
        if (fs.existsSync(`./node_modules/${module}/${name}`))
          shell(`cp -R ./node_modules/${module}/${name} ./node_modules/esoftplay/modules/`)
      }
      if (fs.existsSync(`./node_modules/${module}/mover.js`))
        shell(`node mover.js`, { cwd: `./node_modules/${module}`, stdio: 'inherit' })
      shell(`bun install`, { cwd: `./node_modules/${module}`, stdio: 'inherit' })
    }
  })
}