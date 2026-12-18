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
  function onShift(minutes, [start,end]=[540,1080]) {
    return start<end ? minutes>=start && minutes<end : minutes>=start || minutes<end
  }
  function working(t, zone, duration, hours) {
    for(let i=0; i<duration; i+=15) {
      if(!onShift(local(t+i*60000,zone).minutes,hours)) return false
    }
    return true
  }
  function best(times, zones, duration, selected, hours={}) {
    // Evaluate elapsed quarters, including those past the reference midnight.
    const length=duration/15
    const scores=times.map(t=>[0,0,Math.abs(selected-t)])
    for(const zone of zones) {
      const prefix=[0]
      for(let i=0;i<times.length+length-1;i++){
        const m=local(times[0]+i*step,zone).minutes
        prefix.push(prefix[i]+Number(!onShift(m,hours[zone])))
      }
      scores.forEach((score,i)=>{
        const missed=prefix[i+length]-prefix[i]
        if(missed) score[0]++
        score[1]+=missed
      })
    }
    function better([a,b,c],[x,y,z]){
      return (a-x || b-y || c-z)<0
    }
    return times[scores.reduce((winner,s,i)=>better(s,scores[winner])?i:winner,0)]
  }
  function snapshot(zones,hours,duration,instant){
    return JSON.stringify({v:1,duration,instant,cities:zones.map(z=>[z,...(hours[z]||[540,1080])])})
  }
  function parse(raw,meeting=false){
    try{
      if(!raw || raw.length>5000) return
      const {v,cities,duration,instant}=JSON.parse(raw)
      if(v!==1 || ![15,30,45,60,90,120].includes(duration) ||
        !Array.isArray(cities) || !cities.length || cities.length>24) return
      const zones=[], hours=Object.create(null)
      for(const entry of cities){
        if(!Array.isArray(entry) || entry.length!==3) return
        const [zone,a,b]=entry
        if(typeof zone!=='string'||zone.startsWith('-')||zone.startsWith('+') || !/^[A-Za-z0-9_+/-]{1,80}$/.test(zone) ||
           zone in Object.prototype || zones.includes(zone) || a===b ||
           ![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<1440&&n%15===0)) return
        local(0,zone) // Intl rejects unknown time zones.
        zones.push(zone)
        hours[zone]=[a,b]
      }
      if(meeting){
        if(!Number.isSafeInteger(instant) || instant%step) return
        const d=local(instant,zones[0]).day
        if(!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(d)) return
      }
      return {zones,hours,duration,instant:meeting?instant:undefined}
    }catch{ return undefined }
  }
  function calendar(t, duration, now=Date.now()) {
    const stamp = v => new Date(v).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daybridge//Planner//EN',
      'BEGIN:VEVENT','UID:'+t+'-'+now+'@daybridge.local','DTSTAMP:'+stamp(now),
      'DTSTART:'+stamp(t),'DTEND:'+stamp(t+duration*60000),'SUMMARY:Team meeting',
      'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }
  return {local, slots, working, best, calendar, step, onShift, snapshot, parse}
})()
if(typeof module!=='undefined') module.exports=Time
