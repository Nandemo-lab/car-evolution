import {readFileSync} from 'node:fs'
import {summarizeDailyA8Exposure} from '../src/affiliate-daily-reconciliation.js'
// Use an aggregate evidence JSON; does not connect to the live site.
const file=process.argv[2]
if(!file)throw Error('Usage: node scripts/affiliate-daily-exposure-summary.mjs evidence.json')
console.log(JSON.stringify(summarizeDailyA8Exposure(JSON.parse(readFileSync(file,'utf8'))),null,2))
