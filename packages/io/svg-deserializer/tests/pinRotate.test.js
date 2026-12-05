const test = require('ava')

const deserializer = require('../src/index.js')

const { measurements } = require('@jscad/modeling')

// The paper is the 40x20 SVG rect from script/pin.js. The deserializer scales
// SVG user units to CAG units via the default pxPmm conversion (factor
// 0.2822222) and reflects the SVG y axis, so the untransformed sheet has the
// bounding box recorded below. rotate(angle cx cy) must turn the sheet about
// the given pin, accepting both comma and whitespace separated arguments.
const AREA = 63.71949613827198

const sheet = (transform) => {
  const attr = transform ? ` transform="${transform}"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="40" height="20"${attr}/></svg>`
}

const read = (transform) => {
  const observed = deserializer.deserialize({ output: 'geometry', target: 'geom2', addMetaData: false }, sheet(transform))
  const shape = [].concat(observed).filter((g) => g)[0]
  return {
    area: measurements.measureArea(shape),
    bbox: measurements.measureBoundingBox(shape)
  }
}

test('rotate without a pin keeps the sheet on the table corner', (t) => {
  const plain = read('')
  t.is(plain.area, AREA)
  t.deepEqual(plain.bbox, [[0, -5.644443999999999, 0], [11.288887999999998, 0, 0]])

  const turned = read('rotate(90)')
  t.is(turned.area, AREA)
  t.deepEqual(turned.bbox, [[-5.644443999999999, -11.288887999999998, 0], [0, 0, 0]])
})

test('rotate(90,0,0) pins the sheet at the table corner, same as rotate(90)', (t) => {
  const origin = read('rotate(90,0,0)')
  t.is(origin.area, AREA)
  t.deepEqual(origin.bbox, [[-5.644443999999999, -11.288887999999998, 0], [0, 0, 0]])
})

test('rotate(90,10,0) about the side pin works with commas or spaces', (t) => {
  const expected = [[-2.8222219999999996, -8.466665999999998, 0], [2.8222219999999996, 2.8222219999999996, 0]]

  const comma = read('rotate(90,10,0)')
  t.is(comma.area, AREA)
  t.deepEqual(comma.bbox, expected)

  const spaces = read('rotate(90 10 0)')
  t.is(spaces.area, AREA)
  t.deepEqual(spaces.bbox, expected)

  // mixed separators and repeated whitespace are valid SVG syntax too
  t.deepEqual(read('rotate(90, 10, 0)').bbox, expected)
  t.deepEqual(read('rotate(90  10  0)').bbox, expected)
})

test('rotate(90,10,5) about the raised pin lands on its own frame', (t) => {
  const raised = read('rotate(90,10,5)')
  t.is(raised.area, AREA)
  t.deepEqual(raised.bbox, [[-1.411111, -9.877776999999998, 0], [4.233332999999999, 1.4111109999999998, 0]])
})

test('rotate(0,10,0) leaves the sheet in its original position as the control', (t) => {
  const zero = read('rotate(0,10,0)')
  t.is(zero.area, AREA)
  t.deepEqual(zero.bbox, [[0, -5.644443999999999, 0], [11.288887999999998, 0, 0]])
})
