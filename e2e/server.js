const http=require('http'),fs=require('fs'),path=require('path');
const root=require('path').resolve(__dirname,'..'); const cfg=JSON.parse(fs.readFileSync(root+'/vercel.json'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.txt':'text/plain','.json':'application/json'};
http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]); if(u==='/')u='/index.html';
 const f=path.join(root,u); if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end();}
 for(const h of cfg.headers){ if(new RegExp('^'+h.source.replace(/\(\.\*\)/g,'.*')+'$').test(u)) h.headers.forEach(x=>res.setHeader(x.key,x.value)); }
 const st=fs.statSync(f); const ct=types[path.extname(f)]||'application/octet-stream'; res.setHeader('Content-Type',ct);
 const r=req.headers.range; if(r){const [a,b]=r.replace('bytes=','').split('-');const s=+a,e=b?+b:st.size-1;res.writeHead(206,{'Content-Range':`bytes ${s}-${e}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':e-s+1});return fs.createReadStream(f,{start:s,end:e}).pipe(res);}
 if(/\.(html|js|css|json|svg)$/.test(f)&&/br/.test(req.headers['accept-encoding']||'')){ const z=require('zlib').brotliCompressSync(fs.readFileSync(f)); res.setHeader('Content-Encoding','br'); res.setHeader('Content-Length',z.length); res.writeHead(200); return res.end(z); }  /* como a Vercel: texto comprimido */
 res.setHeader('Content-Length',st.size); res.writeHead(200); fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT||8768);
