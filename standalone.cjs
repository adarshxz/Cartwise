// Create an all-in-one HTML copy for an offline presentation.
const fs=require('node:fs');
const read=file=>fs.readFileSync('public/'+file,'utf8');
const data=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync('public/'+file).toString('base64');
const css=read('style.css').replace(/url\((assets\/.+?)\)/g,(_,file)=>'url('+data(file,file.endsWith('.woff2')?'font/woff2':'image/png')+')');
const html=read('index.html')
  .replaceAll('assets/logo.svg',data('assets/logo.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="(\w+\.js)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
  .replace('</body>',()=>'<!--\n'+['font','icon'].map(n=>read('assets/'+n+'-license.txt')).join('\n').replaceAll('--','- -')+'\n-->\n</body>');
fs.writeFileSync('Cartwise.html',html);
