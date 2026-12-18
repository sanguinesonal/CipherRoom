import http from 'node:http'
import fs from 'node:fs'
const files={'/labs.js':'labs.js','/':'index.html','/style.css':'style.css','/music.js':'music.js','/game.js':'game.js','/room.png':'room.png'}
http.createServer((req,res)=>{
 const file=Object.hasOwn(files,req.url)&&files[req.url]
 if(!file){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',{'html':'text/html','css':'text/css','js':'text/javascript','png':'image/png'}[file.split('.').pop()])
 fs.createReadStream(file).pipe(res)
}).listen(4194,'127.0.0.1')
