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
