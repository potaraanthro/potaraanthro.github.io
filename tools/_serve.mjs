import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.svg':'image/svg+xml','.json':'application/json'};
export function serve(root,port=0){
  const srv=http.createServer((req,res)=>{
    let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
    const f=path.join(root,p);
    if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('nf')}
    const st=fs.statSync(f),rg=req.headers.range;
    const h={'content-type':types[path.extname(f)]||'application/octet-stream','accept-ranges':'bytes'};
    if(rg){const m=/bytes=(\d+)-(\d*)/.exec(rg),s=+m[1],e=m[2]?+m[2]:st.size-1;res.writeHead(206,{...h,'content-range':`bytes ${s}-${e}/${st.size}`,'content-length':e-s+1});fs.createReadStream(f,{start:s,end:e}).pipe(res)}
    else{res.writeHead(200,{...h,'content-length':st.size});fs.createReadStream(f).pipe(res)}
  });
  return new Promise(r=>srv.listen(port,'127.0.0.1',()=>r({srv,port:srv.address().port})));
}
