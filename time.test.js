const test = require('node:test')
const assert = require('node:assert/strict')
const {slots,local,working,best,calendar} = require('./time')
const ny='America/New_York', london='Europe/London'
const t=Date.parse('2026-01-12T14:00Z')
test('spring gap and autumn repeat',()=>{
  assert.equal(slots('2026-03-08',ny).length,92)
  const fall=slots('2026-11-01',ny)
  assert.equal(fall.length,100)
  assert.equal(fall.filter(x=>local(x,ny).clock==='01:30').length,2)
})
test('quarter hour offset crosses date line',()=>{
  assert.equal(local(t+5*3600000,'Asia/Kathmandu').clock,'00:45')
  assert.equal(local(t+5*3600000,'Asia/Kathmandu').day,'2026-01-13')
})
test('exact closing time allowed',()=>{
  assert.ok(working(t,london,240))
  assert.ok(!working(t,london,255))
})
test('nearest shared start and duration',()=>{
  const day=slots('2026-01-12',ny)
  assert.equal(best(day,[ny,london],60,t-3600000),t)
  assert.equal(best(day,[ny,london],120,t+4*3600000),t+2*3600000)
})
test('UTC event has CRLF and correct end',()=>{
  assert.match(calendar(t,45),/DTSTART:20260112T140000Z\r\nDTEND:20260112T144500Z/)
})
test('no shared hours favors the largest group',()=>{
  const cities=[ny,london,'Europe/Paris','Asia/Tokyo']
  const result=best(slots('2026-01-12',ny),cities,60,t)
  assert.equal(cities.filter(z=>working(result,z,60)).length,3)
})

const {onShift,snapshot,parse}=require('./time')
test('night shift spans midnight and excludes its end',()=>{
  assert.ok(onShift(0,[1320,360]))
  assert.ok(!onShift(360,[1320,360]))
  assert.ok(working(Date.parse('2027-01-12T23:45Z'),'UTC',120,[1320,360]))
})
test('custom shifts change the recommended start',()=>{
  const day=slots('2026-01-12',ny)
  assert.equal(best(day,[ny,london],60,t,{[ny]:[615,1080]}),t+75*60000)
})
test('a partial overlap wins a tie on fully covered cities',()=>{
  const day=slots('2026-01-12',ny)
  assert.equal(best(day,[ny,london],60,t,{[london]:[885,915]}),t+15*60000)
})
test('spring transition skips missing quarters during a meeting',()=>{
  const before=Date.parse('2026-03-08T06:45Z')
  assert.ok(working(before,ny,30,[60,195]))
  assert.ok(!working(before,ny,45,[60,195]))
})
test('links retain the second occurrence of a repeated clock time',()=>{
  const repeat=Date.parse('2026-11-01T06:30Z')
  const data=parse(snapshot([ny],{[ny]:[1200,240]},90,repeat),true)
  assert.equal(data.instant,repeat)
  assert.deepEqual(data.hours[ny],[1200,240])
  assert.equal(data.duration,90)
})
test('saved teams omit dates and restore default hours',()=>{
  const raw=snapshot([ny,london],{},45)
  assert.equal(parse(raw).instant,undefined)
  assert.deepEqual(parse(raw).hours[ny],[540,1080])
  assert.equal(parse(raw,true),undefined)
})
test('reject malformed links, duplicate cities and invalid windows',()=>{
  for(const raw of ['{',snapshot([ny,ny],{},60,t),snapshot(['bad/zone'],{},60,t),
    snapshot([ny],{},10,t),snapshot([ny],{},60,t+1),
    ...[[60,60],[1,90],[-15,120],[30,1500]].map(h=>snapshot([ny],{[ny]:h},60,t))])
    assert.equal(parse(raw,true),undefined)
})
