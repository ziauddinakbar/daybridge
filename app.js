const $ = id => document.getElementById(id)
const city = zone => zone.split('/').pop().replaceAll('_',' ')
const storageKey='daybridge.team.v1'
function savedTeam(){
  try{return Time.parse(localStorage.getItem(storageKey))}catch{return undefined}
}
function sharedMeeting(){
  try{return Time.parse(decodeURIComponent(location.hash.slice(1)),true)}catch{return undefined}
}
const shared=sharedMeeting()
const initial=shared || savedTeam()
const hours=initial?.hours || Object.create(null)
if(initial) $('duration').value=initial.duration
const zones = initial?.zones || ['America/New_York','Europe/London','Europe/Paris']
const available = [...Intl.supportedValuesOf('timeZone'),'UTC'].sort((a,b)=>city(a).localeCompare(city(b)))
const date = $('date')
const duration = () => Number($('duration').value)
let times, selected, day
const shortDate = d => new Date(d+'T12:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
function offset(t,z) {
  return new Intl.DateTimeFormat('en',{timeZone:z,timeZoneName:'longOffset'}).formatToParts(t)
    .find(p=>p.type==='timeZoneName').value.replace('GMT','UTC').replace(':00','')
}
function changeDay(d, instant) {
  if(!d || d<date.min || d>date.max) { date.value=day; return }
  const next=Time.slots(d,zones[0])
  if(!next.length) {date.value=day;return}
  const clock=selected ? Time.local(selected,zones[0]).clock : '10:00'
  times=next
  day=date.value=d
  selected=times.includes(instant)?instant:times.find(t=>Time.local(t,zones[0]).clock===clock)??times[0]
  draw()
}
function draw(){
  $('rows').replaceChildren()
  $('axis').replaceChildren()
  const coords=times.map(t=>Time.local(t,zones[0]))
  coords.forEach(({hour,minutes},i)=>{
    if(minutes%180) return
    const label=document.createElement('span')
    label.style.left=(100*i/times.length)+'%'
    label.textContent=String(hour).padStart(2,'0')
    $('axis').append(label)
  })
  zones.forEach((z,index)=>{
    const row=document.createElement('div')
    row.className='grid'
    row.innerHTML='<div><b class="city"></b><small></small></div><div class="track" tabindex="0" role="slider"></div><div><b class="time"></b><small></small></div>'
    row.querySelector('.city').textContent=city(z)
    const edit=document.createElement('button')
    edit.className='hours'
    edit.textContent=(hours[z]||[540,1080]).map(clockText).join('–')+' ✎'
    edit.ariaLabel='Edit working hours for '+city(z)+' '+edit.textContent
    edit.onclick=()=>editHours(z)
    row.firstChild.append(edit)
    if(zones.length>1){
      const remove=document.createElement('button')
      remove.textContent='×'
      remove.className='remove'
      remove.ariaLabel='Remove '+city(z)
      remove.onclick=()=>{
        zones.splice(index,1)
        changeDay(Time.local(selected,zones[0]).day,selected)
      }
      row.append(remove)
    }
    const track=row.querySelector('.track')
    track.ariaLabel='Meeting start in '+city(z)
    track.setAttribute('aria-valuemin',0)
    track.setAttribute('aria-valuemax',times.length-1)
    times.forEach((t,i)=>{
      const cell=document.createElement('i')
      const {hour,clock,minutes}=Time.local(t,z)
      cell.title=clock
      cell.className=(Time.onShift(minutes,hours[z])?'work':hour<6||hour>=22?'night':'off')+(coords[i].minutes%60?'':' hour')
      track.append(cell)
    })
    const mark=document.createElement('div')
    mark.className='marker'
    track.append(mark)
    function choose(i){
      selected=times[Math.max(0,Math.min(i,times.length-1))]
      update()
    }
    function move(e){
      const rect=track.getBoundingClientRect()
      choose(Math.floor((e.clientX-rect.left)/rect.width*times.length))
    }
    track.onpointerdown=e=>{track.setPointerCapture(e.pointerId); move(e)}
    track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId)) move(e)}
    track.onkeydown=e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-200,End:200}[e.key]
      if(delta){e.preventDefault();choose(times.indexOf(selected)+delta)}
    }
    $('rows').append(row)
  })
  $('note').textContent='Timeline in '+city(zones[0])+' time · Select the hours below a city to edit its daily shift.'
  update()
}
function interval(z){
  const a=Time.local(selected,z), b=Time.local(selected+duration()*60000,z)
  return shortDate(a.day)+' · '+a.clock+'–'+(a.day===b.day?'':shortDate(b.day)+' ')+b.clock
}
function update(){
  let count=0
  const idx=times.indexOf(selected)
  zones.forEach((z,i)=>{
    const row=$('rows').children[i]
    const {clock,day:d}=Time.local(selected,z)
    const mark=row.querySelector('.marker')
    mark.style.left=100*idx/times.length+'%'
    mark.style.width=100*Math.min(duration()/15,times.length-idx)/times.length+'%'
    const track=row.querySelector('.track')
    track.setAttribute('aria-valuenow',idx)
    track.setAttribute('aria-valuetext',interval(z)+' '+offset(selected,z))
    row.querySelector('small').textContent=offset(selected,z)
    row.querySelector('.time').textContent=clock
    row.querySelectorAll('small')[1].textContent=shortDate(d)
    if(Time.working(selected,z,duration(),hours[z])) count++
  })
  $('status').textContent=count===zones.length?'Within working hours for everyone':count+' of '+zones.length+' cities within working hours'
  $('summary').textContent=interval(zones[0])+' · '+city(zones[0])
}
date.onchange=()=>changeDay(date.value)
for(const [id,n] of [['prev',-1],['next',1]]) $(id).onclick=()=>changeDay(new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10))
$('duration').onchange=update
$('best').onclick=()=>{
  selected=Time.best(times,zones,duration(),selected,hours)
  update()
  $('status').textContent='Best fit · '+$('status').textContent
}
function openDialog(title){
  $('title').textContent=title
  $('content').replaceChildren()
  $('modal').showModal()
}
$('help').onclick=()=>{
  openDialog('How it works')
  $('content').textContent='Choose a date in the first city and a duration. Tap or drag any row, or use arrow keys for 15-minute steps. The purple outline shows the meeting up to midnight. Find best time favors the most cities within their shifts, then the fewest total minutes outside them and the nearest start. All days use the same hours. Copy times to share or open the calendar file to create an event. My team saves your cities, shifts and duration in this browser. Share link includes those settings and the exact meeting time. Anyone with the link can see them.'
}
$('add').onclick=()=>{
  if(zones.length>=24){notice('Remove a city before adding another. The limit is 24.');return}
  openDialog('Add a city')
  $('content').innerHTML='<input type="search" aria-label="Search time zones" placeholder="Search time zone cities"><div id="list"></div>'
  const input=$('content').firstChild
  input.oninput=()=>{
    $('list').replaceChildren()
    for(const zone of available){
      if(zones.includes(zone)||!zone.replaceAll('_',' ').toLowerCase().includes(input.value.trim().toLowerCase())) continue
      const button=document.createElement('button')
      button.textContent=city(zone)+' · '+zone.split('/')[0]
      button.onclick=()=>{zones.push(zone);$('modal').close();draw()}
      $('list').append(button)
    }
    if(!$('list').children.length) $('list').textContent='Try a nearby city in the same time zone.'
  }
  input.oninput()
  input.focus()
}
$('copy').onclick=async()=>{
  const value=zones.map(z=>city(z)+' · '+interval(z)+' ('+offset(selected,z)+')').join('\n')
  await copyText(value,'copy','Copy meeting times')
}
async function copyText(value,id,title){
  const button=$(id)
  const label=id==='copy'?'Copy times':'Share link'
  try{
    await navigator.clipboard.writeText(value)
    button.textContent='Copied!'
    setTimeout(()=>button.textContent=label,1800)
  }catch{
    openDialog(title)
    const area=document.createElement('textarea')
    area.rows=zones.length*2
    area.style.width='100%'
    area.value=value
    $('content').append(area)
    area.select()
  }
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([Time.calendar(selected,duration())],{type:'text/calendar'}))
  a.download='daybridge-'+day+'.ics'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function notice(message){
  $('notice').hidden=false
  $('notice').textContent=message
}
function clockText(m){
  return [Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':')
}
function editHours(zone){
  openDialog(city(zone)+' hours')
  $('content').innerHTML=`
    <p>Set local hours for every day. An earlier end time means the shift continues overnight.</p>
    <div class="shift"><label>Start<select id="start"></select></label>
    <label>End<select id="end"></select></label></div>
    <p role="status" id="hint"></p>
    <button class="primary" id="apply">Apply hours</button>`
  const range=hours[zone]||[540,1080]
  function hint(){
    const diff=Number($('end').value)-Number($('start').value)
    $('apply').disabled=diff===0
    $('hint').textContent=diff===0?'Choose different start and end times.':
      diff<0?'Ends the next day.':'Ends the same day.'
  }
  for(const [i,id] of ['start','end'].entries()){
    for(let m=0;m<1440;m+=15) $(id).add(new Option(clockText(m),m))
    $(id).value=range[i]
    $(id).onchange=hint
  }
  hint()
  $('apply').onclick=()=>{
    hours[zone]=[Number($('start').value),Number($('end').value)]
    $('modal').close()
    draw()
    notice('Hours updated. Choose My team to save this setup for next time.')
  }
}
$('team').onclick=()=>{
  openDialog('My team')
  $('content').innerHTML=`
    <p>Save the current cities, working hours and duration in this browser. Your next visit will start on today’s date.</p>
    <p id="saved"></p><button id="remember" class="primary">Save team</button>
    <button id="forget">Forget team</button>`
  const team=savedTeam()
  $('saved').textContent=team?'Saved here · '+team.zones.map(city).join(', '):'No saved team yet.'
  $('remember').textContent=team?'Replace saved team':'Save team'
  $('forget').hidden=!team
  function persist(save){
    try{
      if(save) localStorage.setItem(storageKey,Time.snapshot(zones,hours,duration()))
      else localStorage.removeItem(storageKey)
      notice(save?'Team saved in this browser.':'Saved team removed. Your current meeting is unchanged.')
    }catch{notice('This browser blocks storage. You can still use Share link.')}
    $('modal').close()
  }
  $('remember').onclick=()=>persist(true)
  $('forget').onclick=()=>persist(false)
}
$('share').onclick=()=>{
  const url='https://ziauddinakbar.github.io/daybridge/#'+encodeURIComponent(Time.snapshot(zones,hours,duration(),selected))
  copyText(url,'share','Copy meeting link')
}
if(shared) notice('Shared meeting · Your saved team is unchanged.')
else if(location.hash) notice('Invalid meeting link. Showing your usual planner.')
window.addEventListener('hashchange',()=>location.reload())
changeDay(Time.local(shared?.instant??Date.now(),zones[0]).day,shared?.instant)
