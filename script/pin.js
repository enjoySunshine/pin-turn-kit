const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils"),
  "saxes": path.join(root, "script/node_modules/saxes")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const deserialize = require("../packages/io/svg-deserializer").deserialize
const modeling = require("../packages/modeling")
const area = modeling.measurements.measureArea
const box = modeling.measurements.measureBoundingBox

const sheet = (transform) => {
  const attr = transform ? ` transform="${transform}"` : ""
  return `<svg xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="40" height="20"${attr}/></svg>`
}

const cases = [
  ["原板", sheet("")],
  ["转身", sheet("rotate(90)")],
  ["原点", sheet("rotate(90,0,0)")],
  ["横钉", sheet("rotate(90,10,0)")],
  ["空钉", sheet("rotate(90 10 0)")],
  ["斜钉", sheet("rotate(90,10,5)")],
  ["零角", sheet("rotate(0,10,0)")]
]

for (const [name, src] of cases) {
  const list = [].concat(deserialize({ output: "geometry", target: "geom2" }, src)).flat().filter((g) => g)
  for (const geometry of list) {
    console.log(name, area(geometry), JSON.stringify(box(geometry)))
  }
}
