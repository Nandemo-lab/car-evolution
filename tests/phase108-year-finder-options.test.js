import test from 'node:test'
import assert from 'node:assert/strict'
import pajero from '../src/cars/pajero.js'
import legacy from '../src/cars/legacy.js'
import { findGenerationsByYear, yearFinderOptions } from '../src/vehicle-year-finder.js'

test('the year selector includes every published historical generation from the earliest listed year', () => {
  const cars = [pajero, legacy]
  const options = yearFinderOptions(cars, 2026)
  assert.equal(options[0], 2026)
  assert.equal(options.at(-1), 1982)
  assert.equal(options.length, 45)
  assert.ok(options.includes(1989))
  assert.ok(!options.includes(1981))
  assert.ok(findGenerationsByYear(legacy, 1989).length > 0)
  assert.ok(findGenerationsByYear(pajero, 1982).length > 0)
  assert.equal(yearFinderOptions([legacy], 2026).at(-1), 1989)
})
