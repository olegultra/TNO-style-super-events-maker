const $=id=>document.getElementById(id)
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const cache=new Map(),packs=new Map(),requests=new Map()
function loadPack(n,data){
 packs.set(n,data)
 if(packs.size>10)packs.delete(packs.keys().next().value)
 requests.get(n)?.resolve(data)
}
async function asset(row){
 const [,,,n,i]=row
 if(!packs.has(n)&&!requests.has(n)){
  const s=document.createElement('script')
  let resolve,reject,promise=new Promise((a,b)=>{resolve=a;reject=b})
  requests.set(n,{promise,resolve})
  s.src='packs/'+n+'.js'
  s.onerror=()=>{requests.delete(n);reject(Error('Пакет недоступен'))}
  s.onload=()=>{requests.delete(n);s.remove()}
  document.head.append(s)
 }
 const data=packs.get(n)||await requests.get(n).promise
 return 'data:image/'+(n>=9000?'png':'webp')+';base64,'+data[i]
}
function bitmap(key){
 if(!key)return
 if(cache.has(key))return cache.get(key)
 const url=art[key]||key
 if(typeof url!=='string'||!/^data:image\/(png|jpeg|webp|gif);base64,/.test(url))return
 if(cache.size>90){
  for(const key of cache.keys())if(!p.groups.some(g=>g.visible&&g.items.some(l=>l.src===key))){cache.delete(key);break}
 }
 const im=new Image()
 cache.set(key,im)
 im.onload=refresh
 im.onerror=()=>notice('Ошибка изображения')
 im.src=url
 return im
}
const faces={Bomb:'Bomb,BombRU',Aldrich:'Aldrich,AldrichRU',Futura:'Futura',Bold:'Bold',Type:'Type',Times:'Times'}
const fontsReady=Promise.all([...document.fonts].map(f=>f.load()))
function fontSpec(l,s=l.size){
 return (l.italic?'italic ':'')+s+'px '+faces[l.font]+',sans-serif'
}
function wrap(c,l,size=l.size,mod=p.mod){
 if(/[§£]/.test(l.text))return inlineLines(c,l,size,mod)
 const rows=[]
 for(const para of l.text.split('\n')){
  let line=''
  for(const word of para.split(' ')){
   if(line&&c.measureText(line+' '+word).width>l.w){rows.push(line);line=''}
   if(line)line+=' '
   for(const letter of word){
    if(line&&c.measureText(line+letter).width>l.w){rows.push(line);line=''}
    line+=letter
   }
  }
  rows.push(line)
 }
 return rows
}
const overflow=new WeakSet()
function drawLayer(c,l,guide,mod){
 c.save();c.translate(l.x,l.y)
 c.globalAlpha*=l.opacity??1
 const {w,h}=l
 if(l.type==='effects')drawEffects(c,l)
 else if(l.type==='text'){
  let s=l.size,lines
  do{
   c.font=fontSpec(l,s);lines=wrap(c,l,s,mod)
   if(!l.auto||lines.length*s*l.line<=h||s<=8)break
   s--
  }while(true)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  c.textAlign=l.align;c.fillStyle=l.color;c.textBaseline='middle'
  let x=l.align==='center'?w/2:l.align==='right'?w:0
  if(l.shadow){c.lineWidth=2;c.strokeStyle='#000'}
  lines.forEach((v,i)=>{
   let y=s*l.line*(i+.5)
   if(v.runs)return paintLine(c,l,v,y,s)
   if(l.shadow)c.strokeText(v,x,y)
   c.fillText(v,x,y)
  })
  overflow.delete(l)
  if(lines.length*s*l.line>h+.5){
   overflow.add(l)
   if(guide){c.fillStyle='#ff805c';c.fillRect(w-6,h-6,6,6)}
  }
 }else if(l.type==='box'){
  c.fillStyle=l.color
  if(l.dashed){for(let x=0;x<w;x+=9)c.fillRect(x,0,Math.min(6,w-x),h)}else c.fillRect(0,0,w,h)
  if(l.stroke){c.strokeStyle=l.stroke;c.strokeRect(.5,.5,w-1,h-1)}
 }else if(l.type==='pie'){
  let total=l.parts.reduce((s,v)=>s+v.value,0),a=-Math.PI/2
  c.scale(w/2,h/2)
  if(total)for(const part of l.parts){
   if(!part.value)continue
   c.beginPath();c.moveTo(1,1);let end=a+2*Math.PI*part.value/total
   c.arc(1,1,1,a,end);c.closePath();c.fillStyle=part.color;c.fill();a=end
  }
 }else if(l.type==='bar'){
  c.fillStyle='#131b1c';c.fillRect(0,0,w,h)
  const tex=bitmap(l.mod+'pol_goal_progress'),border=bitmap(l.mod+'pol_goal_progress_frame')
  const f=l.value/100
  if(tex?.naturalWidth&&f)c.drawImage(tex,0,6,237*f,6,1,1,(w-2)*f,h-2)
  if(border?.naturalWidth)c.drawImage(border,0,0,w,h)
 }else if(l.type==='image'){
  const im=bitmap(l.masthead&&l.src==='news_event'?'TBlankPaper':l.src)
  if(im?.naturalWidth){
   let W=w,H=h
   if(l.photo){
    W=w*.77;H=h*.88;c.translate(w/2,h/2);c.rotate((l.tilt??-4.6)*Math.PI/180);c.translate(-W/2,-H/2)
    c.fillStyle='#d3c7b1';c.fillRect(-2,-2,W+4,H+5)
   }
   c.beginPath();c.rect(0,0,W,H);c.clip()
   if(l.src==='RNative'){
    c.beginPath();c.rect(0,0,W,H);c.rect(40*W/621,48*H/509,543*W/621,288*H/509);c.clip('evenodd')
   }
   const r=(l.fit==='contain'?Math.min:Math.max)(W/im.width,H/im.height)
   const dw=(l.fit==='stretch'?W:im.width*r)*l.zoom,dh=(l.fit==='stretch'?H:im.height*r)*l.zoom
   const left=(W-dw)/2+l.dx,top=(H-dh)/2+l.dy
   c.drawImage(im,...(l.slice||[0,0,im.width,im.height]),left,top,dw,dh)
   if(l.masthead){
    c.translate(left,top);c.scale(dw/im.width,dh/im.height);drawMasthead(c,l,im)
   }
  }else if(!l.src&&guide){
   c.strokeStyle='#59c7c28c';c.setLineDash([3,3]);c.strokeRect(1,1,w-2,h-2)
   c.fillStyle='#93b9b8';c.font='20px sans-serif';c.textAlign='center';c.fillText('+',w/2,h/2+6)
  }
 }
 c.restore()
}
function visibleLayer(g,l){return !l.hidden&&(!g.onlyPaper||l.name==='Выпуск')}
function render(c,p,guide=false){
 updateLinks(p)
 if(!p.transparent){c.fillStyle=p.bg;c.fillRect(0,0,p.w,p.h)}
 if(!p.transparent&&p.background)drawLayer(c,imageLayer('Фон',p.background,0,0,p.w,p.h,{fit:p.backgroundFit||'cover'}),false)
 for(const g of p.groups){
  if(!g.visible)continue
  c.save();c.translate(g.x,g.y);c.scale(g.scale,g.scale)
  for(const l of g.items)if(visibleLayer(g,l))drawLayer(c,l,guide,p.mod)
  if(p.numbers){
   for(const b of g.items)if(b.slot&&(guide||b.src)&&visibleLayer(g,b))numberBadge(c,b.slot,b.x,b.y+b.h-19)
   if(g.spirit)numberBadge(c,g.spirit,4,4)
  }
  c.restore()
 }
}
function bounds(g,l){
 const items=l?[l]:g.items.filter(i=>visibleLayer(g,i))
 if(!items.length)return {x:g.x,y:g.y,w:1,h:1}
 const x=Math.min(...items.map(i=>i.x)),y=Math.min(...items.map(i=>i.y))
 return {x:g.x+x*g.scale,y:g.y+y*g.scale,w:(Math.max(...items.map(i=>i.x+i.w))-x)*g.scale,h:(Math.max(...items.map(i=>i.y+i.h))-y)*g.scale}
}
function download(blob,name){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob)
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function png(p,k,area,returnBlob=false){
 updateLinks(p)
 const imgs=new Set()
 if(!p.transparent&&p.background)imgs.add(bitmap(p.background))
 for(const g of p.groups)if(g.visible)for(const l of g.items)if(visibleLayer(g,l)){
  if(l.type==='image'&&l.src)imgs.add(bitmap(l.masthead&&l.src==='news_event'?'TBlankPaper':l.src))
  if(l.type==='text'&&l.text.includes('£'))for(const run of fragments(l.text,p.mod))if(run.im)imgs.add(run.im)
  if(l.masthead?.src)imgs.add(bitmap(l.masthead.src))
  if(l.type==='effects')for(const v of l.rows)imgs.add(bitmap(v.src))
  if(l.type==='bar')for(const s of ['pol_goal_progress','pol_goal_progress_frame'])imgs.add(bitmap(l.mod+s))
 }
 await Promise.all([fontsReady,...[...imgs].map(i=>i.decode())])
 const a=area||{x:0,y:0,w:p.w,h:p.h}
 const c=document.createElement('canvas')
 if(a.w*a.h*k*k>48000000||Math.max(a.w,a.h)*k>16384)throw Error('Слишком большой PNG. Уменьшите масштаб')
 c.width=Math.ceil(a.w*k);c.height=Math.ceil(a.h*k)
 const ctx=c.getContext('2d');ctx.scale(k,k);ctx.translate(-a.x,-a.y)
 render(ctx,p)
 const blob=await new Promise(r=>c.toBlob(r))
 if(!blob)throw Error('Не удалось создать PNG')
 if(returnBlob)return blob
 download(blob,(p.mod==='T'?'TNO':'Red-Flood')+'-'+c.width+'x'+c.height+'.png')
}
