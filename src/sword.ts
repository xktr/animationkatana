import * as T from 'three'

type Brush=CanvasRenderingContext2D
function paint(w:number,h:number,draw:(c:Brush)=>void){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')!;draw(c)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
function grain(c:Brush,amount:number){
 const {width:w,height:h}=c.canvas,d=c.getImageData(0,0,w,h)
 for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*amount;for(let j=0;j<3;j++)d.data[i+j]+=n}
 c.putImageData(d,0,0)
}
function gradient(c:Brush,colors:string[]){const g=c.createLinearGradient(0,0,0,c.canvas.height);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));c.fillStyle=g;c.fillRect(0,0,c.canvas.width,c.canvas.height)}
function lacquer(){return paint(4096,384,c=>{
 gradient(c,['#030303','#141211','#252525','#434244','#101012','#090808','#050405','#121010','#393333','#070607'])
 const gold=c.createLinearGradient(0,0,0,384);['#6b411e','#f6dc9b','#a47037','#fbd586','#825525'].forEach((s,i)=>gold.addColorStop(i/4,s));c.strokeStyle=gold;c.fillStyle=gold
 for(const start of [0,2960]){
 c.save();c.translate(start,0)
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){
 const x=i*106+j%2*53,y=400-j*38
 if(y<160+90*Math.cos(x/230)+x*.14)continue
 c.lineWidth=2.6;for(let r=10;r<=52;r+=10){c.beginPath();c.arc(x,y,r,Math.PI,2*Math.PI);c.stroke()}
 }c.restore()}
 function flower(x:number,y:number,r:number){c.save();c.translate(x,y);c.rotate(x);for(let i=0;i<5;i++){c.rotate(1.257);c.beginPath();c.ellipse(0,r*.62,r*.31,r*.44,0,0,7);c.fill()}c.fillStyle='#332015';c.beginPath();c.arc(0,0,r*.23,0,7);c.fill();c.restore()}
 for(const x of [100,2450]){c.lineWidth=5;c.beginPath();c.moveTo(x,339);c.bezierCurveTo(x+380,361,x+531,28,x+1090,112);c.stroke();for(let j=0;j<13;j++){const k=220+62*j,y=310-201*Math.sin((k-220)/780*1.57),a=Math.sin(j*7.7)*75;c.lineWidth=3;c.beginPath();c.moveTo(x+k,y);c.quadraticCurveTo(x+k+38,y+a,x+k+130,y+a);c.stroke();flower(x+k+130,y+a,16+j%4*6);flower(x+k+85,y+a*.87,13)}}
 grain(c,11)
})}
function wrap(){return paint(2200,384,c=>{
 gradient(c,['#222','#bcae94','#f2e6cf','#c5b497','#111']);for(let i=0;i<13000;i++){c.fillStyle='rgba(25,17,10,.38)';c.beginPath();c.arc(Math.random()*2200,Math.random()*384,Math.random()*5,0,7);c.fill()}
 for(let i=-1;i<13;i++)for(let side=0;side<2;side++){
 c.save();c.translate(i*200,0);if(side){c.translate(0,384);c.scale(1,-1)}
 for(let r=-52;r<=52;r++){
 const value=10+24*(.5+.5*Math.cos(r*.1))+Math.random()*13+10*Math.sin(r*1.8)
 c.strokeStyle=`rgb(${value},${value},${value+2})`;c.lineWidth=2.2;c.beginPath();c.moveTo(r-10,-4);c.bezierCurveTo(r,74,100+r,110,100+r*.92,194);c.bezierCurveTo(100+r,254,202+r,315,206+r,390);c.stroke()
 }c.restore()}
 grain(c,24)
})}
function steel(){return paint(2048,256,c=>{gradient(c,['#fff','#a2a2a2','#434346','#949596','#eee','#fff']);c.fillStyle='#eff5f5';c.beginPath();c.moveTo(0,256);for(let i=0;i<=2048;i++)c.lineTo(i,186+8*Math.sin(i/14)+7*Math.sin(i/29));c.lineTo(2048,256);c.fill();c.fillStyle='#fafafa';c.fillRect(0,80,2048,5);grain(c,14)})}
export function makeSword(canvas:HTMLCanvasElement){
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){
  canvas.classList.add('flat');return {render:()=>{},dispose:()=>{}}
 }
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,100);cam.position.z=30
 const root=new T.Group(),saya=new T.Group(),blade=new T.Group();scene.add(root);root.add(saya,blade)
 const gold=paint(256,384,c=>{gradient(c,['#452707','#ad772e','#ffe397','#a27037','#6a421e','#eab968','#452408']);grain(c,48)})
 const black=paint(128,384,c=>{gradient(c,['#030303','#323033','#110f0d','#040405','#252225','#060405']);grain(c,18)})
 const curve=(x:number)=>-.011*Math.min(0,x-2)**2
 function part(parent:T.Group,x:number,end:number,r:number,depth:number,map:T.Texture,bend=false,taper=0,tip=false){
 const pts:number[]=[],uv:number[]=[],indices:number[]=[],N=bend?100:2,M=40
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
 const u=i/N,v=j/M,a=Math.PI*v,X=x+u*(end-x),f=(1-taper*(1-u))*(tip?Math.min(1,Math.sqrt(u*12)):1)
 pts.push(X,(bend?curve(X):0)+r*(Math.cos(a)*f+(tip?1-f:0)),depth*Math.sin(a)*f);uv.push(u,1-v)
 const n=i*(M+1)+j;if(i*j)indices.push(n,n-1,n-M-1,n-1,n-M-2,n-M-1)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}));parent.add(mesh)
 for(const [X,scale] of [[x,tip?0:1-taper],[end,1]]){const cap=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:map===gold?0xb68441:0x181512,side:T.DoubleSide}));cap.scale.set(depth*scale,r*scale,1);cap.rotation.y=Math.PI/2;cap.position.set(X,bend?curve(X):0,0);parent.add(cap)}
 }
 part(saya,-6,1.48,.246,.17,lacquer(),true,.24)
 for(const [x,w,r] of [[-6.05,.17,.191],[-5.83,.028,.195],[-5.76,.013,.195],[1.25,.023,.25],[1.32,.14,.253]])part(saya,x,x+w,r,.182,gold,true)
 part(blade,-4.46,2.81,.17,.034,steel(),true,.16,true)
 part(blade,2.58,2.89,.184,.08,gold);part(blade,2.84,2.92,.23,.14,black)
 for(const [x,w,r] of [[2.89,.04,.29],[2.93,.02,.54],[2.95,.087,.555],[3.037,.02,.54],[3.06,.045,.285]])part(blade,x,x+w,r,r*.86,w===.087?black:gold)
 part(blade,3.1,3.3,.233,.154,black);part(blade,3.29,5.91,.216,.152,wrap());part(blade,5.9,6.07,.224,.16,black)
 for(const x of [3.12,3.24,5.9,6.035])part(blade,x,x+.032,.235,.163,gold)
 const cordMat=new T.MeshStandardMaterial({color:0x231e1d,roughness:.7})
 function cord(points:number[][],r:number){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));saya.add(new T.Mesh(new T.TubeGeometry(path,40,r,8,false),cordMat))}
 for(let i=0;i<14;i++){const x=.17+i*.055;cord([[x,-.27,0],[x+.03,-.19,.16],[x+.06,-.02,.194],[x,.18,.15],[x,.21,0]],.037)}
 for(let i=0;i<2;i++){
 cord([[.34,.05,.23],[.68,.12,.24],[1.08,-.09,.23],[.7,-.17,.22],[.37,.06,.25],[-.14,.08,.24],[-.24,-.12,.24],[.12,-.16,.23],[.48,.05,.26]],.047)
 const x=-.55+i*.44,y=-1.06-i*.21;cord([[.49,0,.26],[.36,-.35,.24],[x+.32,y+.24,.17],[x,y,.14]],.038)
 for(let j=0;j<22;j++)cord([[x,y,.14],[x-.12,y-.09,.14],[x-.34+Math.random()*.12,y-.19+Math.random()*.14,.14]],.009)
 const bead=new T.Mesh(new T.SphereGeometry(.063),new T.MeshStandardMaterial({color:0xbe883c}));bead.position.set(x,y,.15);saya.add(bead)
 }
 scene.add(new T.AmbientLight(0xffffff,1.1));const light=new T.DirectionalLight(0xfff5df,3);light.position.set(-3,8,3);scene.add(light)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 let width=0,height=0
 function render(progress:number,x:number,y:number,cut:number){
 const w=innerWidth,h=innerHeight
 if(width!==w||height!==h){width=w;height=h;renderer.setSize(w,h,false);const s=Math.min(w/(w<h?12.1:14),h/7.7);cam.right=w/2/s;cam.left=-cam.right;cam.top=h/2/s;cam.bottom=-cam.top;cam.updateProjectionMatrix()}
 root.rotation.order='ZXY';root.rotation.set(.07+y*.14,-.235+x*.075,(w<h?.48:.18)+x*.012+cut*.44)
 root.position.y=cam.top*.033+.15;root.position.x=x*.055
 blade.position.x=progress*1.48-cut*5;blade.position.y=cut*5
 saya.rotation.z=.172*progress
 saya.position.x=-progress*6.3;saya.position.y=curve(1.48-progress*7.78)-.25*progress-cut*7
 renderer.render(scene,cam)
 }
 return {render,dispose(){scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});renderer.dispose()}}
}
