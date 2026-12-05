const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const series=require('../../content/curriculum/series.json');
const root=path.resolve(__dirname,'../../public');
const urls=series.order.map(id=>new URL('#advanced/books/'+id+'/talk',series.origin).href);
const matrix=spawnSync(process.env.LEP_PYTHON||'python',[path.join(__dirname,'pdf-tools.py'),'qr'],{input:JSON.stringify(urls),encoding:'utf8'});
if(matrix.error||matrix.status!==0)throw Error(matrix.error||matrix.stderr);
for(const [index,rows] of JSON.parse(matrix.stdout).entries()){
 const size=rows.length+8;
 const pixels=rows.flatMap((row,y)=>Array.from(row,(cell,x)=>cell==='1'?`M${x+4} ${y+4}h1v1h-1z`:''));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="white"/><path d="${pixels.join('')}"/></svg>\n`;
 fs.writeFileSync(path.join(root,`curriculum-qr-${series.order[index]}.svg`),svg);
}
