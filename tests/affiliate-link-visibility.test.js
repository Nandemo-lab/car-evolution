import { test } from 'node:test'
import assert from 'node:assert/strict'
import { observeAffiliateLink } from '../src/affiliate-link-visibility.js'

function fixture() {
  let time = 0, calls = 0, callback, visibility, pending = [], observer, observed, disconnected = false
  const timers = new Map()
  let id = 0
  const document = {
    visibilityState: 'visible', documentElement: { clientWidth: 300, clientHeight: 500 },
    addEventListener: (type, fn) => { assert.equal(type,'visibilitychange'); visibility = fn },
    removeEventListener: (type, fn) => { assert.equal(fn,visibility); visibility = null },
  }
  const anchor = {
    isConnected: true,
    rect: { left: 10, right: 210, top: 10, bottom: 30, width: 200, height: 20 },
    getBoundingClientRect() { return this.rect },
    checkVisibility() { return true },
    ownerDocument: document
  }
  class Observer {
    constructor(cb, options) { callback = cb; observer = this; assert.deepEqual(options,{threshold:[.5]}) }
    observe(a) { assert.equal(a,anchor); observed = true }
    unobserve(a) { assert.equal(a,anchor); observed = false }
    disconnect() { disconnected = true; observed = false }
    takeRecords() { const result = pending; pending = []; return result }
  }
  const stop = observeAffiliateLink(anchor, () => calls++, { document, Observer, now:()=>time,
    schedule:(fn,ms)=>{ timers.set(++id,{fn,due:time+ms}); return id },
    cancel:t=>timers.delete(t) })
  const emit = ratio => callback([{target:anchor,isIntersecting:ratio>0,intersectionRatio:ratio}])
  const adjustTime = ms => {
    const destination = time + ms
    while (true) {
      const next = [...timers.entries()].sort((a,b)=>a[1].due-b[1].due)[0]
      if (!next || next[1].due>destination) break
      timers.delete(next[0]); time=next[1].due; next[1].fn()
    }
    time=destination
  }
  return { anchor, document, stop, emit, adjustTime, queue:ratio=>pending.push({target:anchor,isIntersecting:ratio>0,intersectionRatio:ratio}),
    hidden:()=>{document.visibilityState='hidden';visibility?.()}, visible:()=>{document.visibilityState='visible';visibility?.()},
    calls:()=>calls, observed:()=>observed, disconnected:()=>disconnected }
}

test('only a half-visible foreground link lasting 1s emits once, never a click',()=>{
  const f=fixture()
  f.emit(.49);f.adjustTime(1500);assert.equal(f.calls(),0)
  f.emit(.5);f.adjustTime(999);assert.equal(f.calls(),0)
  f.adjustTime(1);assert.equal(f.calls(),1);assert.equal(f.disconnected(),true)
  f.emit(1);f.adjustTime(2000);assert.equal(f.calls(),1)
})
test('briefly leaving viewport or hiding resets continuous dwell',()=>{
  const f=fixture()
  f.emit(1);f.adjustTime(900);f.emit(.2);f.adjustTime(500);assert.equal(f.calls(),0)
  f.emit(1);f.adjustTime(900);f.hidden();f.adjustTime(1200);assert.equal(f.calls(),0)
  f.visible();assert.equal(f.observed(),true)
  f.emit(.6);f.adjustTime(1000);assert.equal(f.calls(),1)
})
test('queued loss, detached link, changed geometry, or hidden styling suppresses the event',()=>{
  for(const change of [f=>f.queue(.1),f=>{f.anchor.isConnected=false},f=>{f.anchor.rect={left:10,right:210,top:495,bottom:515,width:200,height:20}},f=>{f.anchor.checkVisibility=()=>false}]) {
    const f=fixture();f.emit(1);f.adjustTime(800);change(f);f.adjustTime(200);assert.equal(f.calls(),0);f.stop()
  }
})
test('disposed campaign and unavailable browser Observer fail closed',()=>{
  const f=fixture();f.emit(1);f.adjustTime(900);f.stop();f.adjustTime(1000)
  assert.equal(f.calls(),0);assert.equal(f.disconnected(),true)
  assert.doesNotThrow(()=>observeAffiliateLink({},()=>assert.fail('unexpected view'),{Observer:undefined})())
})
