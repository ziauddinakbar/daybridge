const Time = (() => {
  const step = 900000
  const formats = new Map()
  function local(t, zone) {
    if (!formats.has(zone)) formats.set(zone, new Intl.DateTimeFormat('sv-SE', {
      timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', hourCycle:'h23'
    }))
    const [day, clock] = formats.get(zone).format(t).split(' ')
    const [hour, minute] = clock.split(':').map(Number)
    return {day, clock, hour, minutes:hour*60+minute}
  }
  function slots(day, zone) {
    const midnight = Date.parse(day+'T00:00Z')
    const result = []
    for (let i=-56; i<152; i++) {
      const t = midnight+i*step
      if (local(t, zone).day === day) result.push(t)
    }
    return result
  }
  function working(t, zone, duration) {
    for(let i=0; i<duration; i+=15) {
      const m = local(t+i*60000, zone).minutes
      if(m<540 || m>=1080) return false
    }
    return true
  }
  function best(times, zones, duration, selected) {
    let winner, score = Infinity
    for(const t of times) {
      let cost = Math.abs(selected-t)/step
      for(const zone of zones) {
        if(!working(t, zone, duration)) cost += 1e7
        const start = local(t, zone).minutes
        cost += 100*Math.max(0,540-start,start+duration-1080)
      }
      if(cost<score) { winner=t; score=cost }
    }
    return winner
  }
  function calendar(t, duration, now=Date.now()) {
    const stamp = v => new Date(v).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daybridge//Planner//EN',
      'BEGIN:VEVENT','UID:'+t+'-'+now+'@daybridge.local','DTSTAMP:'+stamp(now),
      'DTSTART:'+stamp(t),'DTEND:'+stamp(t+duration*60000),'SUMMARY:Team meeting',
      'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }
  return {local, slots, working, best, calendar, step}
})()
if(typeof module!=='undefined') module.exports=Time
