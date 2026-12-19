import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { selectQuickGuideContent, staticQuickGuide } from '../src/static-quick-guide.js'
import stepwgn from '../src/cars/stepwgn.js'
import insight from '../src/cars/insight.js'
import noah from '../src/cars/noah.js'
import voxy from '../src/cars/voxy.js'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const renderer = read('../src/car-page.js').match(/function renderQuickGuide\(config\) \{[\s\S]*?\n\}(?=\n\nfunction)/)[0]
function renderInteractive(config) {
  const classes = new Set()
  const section = { classList: {add: x => classes.add(x)}, setAttribute(){}, querySelectorAll(){return []} }
  let attached = false
  vm.runInNewContext(renderer+'\nrenderQuickGuide(config)', {
    config, selectQuickGuideContent, document: {
      createElement: () => section,
      getElementById: id => ({insertAdjacentElement: (where,node) => { assert.equal(id,'detail'); assert.equal(where,'afterend'); assert.equal(node,section); attached=true }}),
    },
  })
  return {html: section.innerHTML, classes, attached}
}
const hrefs = html => [...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1])
test('explicit expanded guides render all four purchase answers and six/four links on both actual HTML paths', () => {
  for(const [car,count] of [[stepwgn,6],[insight,4]]) {
    const stat = staticQuickGuide(car), dyn = renderInteractive(car)
    assert(dyn.attached)
    assert(dyn.classes.has('expanded-quick-guide'))
    assert.match(dyn.html, /4 POINTS/)
    assert.equal((dyn.html.match(/<article>/g)||[]).length,4)
    assert.equal((stat.match(/<li>/g)||[]).length,4)
    for(const point of car.quickGuide.items) {
      assert(stat.includes(point.title))
      assert(dyn.html.includes(point.title))
    }
    assert.equal(hrefs(stat).length,count)
    assert.deepEqual(hrefs(dyn.html),hrefs(stat))
    assert.deepEqual(hrefs(stat),car.quickGuide.links.map(x=>x.href))
  }
})
test('default guide keeps original three point and two link bounds; high entry quick-guide is not expanded', () => {
  for(const car of [noah,voxy]) {
    const dyn=renderInteractive(car), stat=staticQuickGuide(car)
    assert(!dyn.classes.has('expanded-quick-guide'))
    assert(dyn.classes.has('search-priority-guide'))
    assert.match(dyn.html,/3 POINTS/)
    assert.deepEqual(hrefs(dyn.html),hrefs(stat))
    assert.deepEqual(hrefs(stat),car.quickGuide.links.slice(0,2).map(x=>x.href))
  }
  const many={items:Array(8).fill({}),links:Array(12).fill({href:'/x.html'})}
  assert.equal(selectQuickGuideContent(many).items.length,3)
  assert.equal(selectQuickGuideContent(many).links.length,2)
  assert.equal(selectQuickGuideContent({...many,expanded:true}).items.length,4)
  assert.equal(selectQuickGuideContent({...many,expanded:true}).links.length,6)
})
test('expanded grid remains single column by default and two columns on wide viewports', () => {
  const css=read('../src/car-page.css')
  assert.match(css,/\.generation-quick-guide-points\s*\{[^}]*grid-template-columns: 1fr/)
  assert.match(css,/@media \(min-width: 700px\) \{[^]*?\.expanded-quick-guide \.generation-quick-guide-points\s*\{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/)
})
test('NOAH and VOXY link only to specific budget and temporary cash decisions without advertising attributes', () => {
  for(const [car,href] of [[noah,'/seven-seat-compact-vs-minivan-total-budget.html'],[voxy,'/second-car-household-first-year-overlapping-cost.html']]) {
    assert.equal(car.guides.filter(x=>x.href===href).length,1)
    assert.equal(car.guides[1].href,href)
    const link=car.guides[1]
    assert.deepEqual(Object.keys(link),['href','label','description'])
    assert.match(link.description,/比較/)
  }
})
