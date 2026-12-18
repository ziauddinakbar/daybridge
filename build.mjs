import {readFileSync,writeFileSync} from 'node:fs'
const read = file => readFileSync(new URL(file,import.meta.url),'utf8')
const art = 'data:image/svg+xml;base64,'+Buffer.from(read('sky.svg')).toString('base64')
const css = read('style.css').replace('sky.svg',art)
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="(time|app).js"><\/script>/g,(_,name)=>'<script>'+read(name+'.js')+'</script>')
writeFileSync(process.argv[2] || 'Daybridge.html',html)
