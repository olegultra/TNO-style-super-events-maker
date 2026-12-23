'use strict'
let p=template('T','base'),g=p.groups[0],l=null,mode='item',z=1,ox=0,oy=0,drag=null,ghost=false
let undo=[],redo=[],timer,token=0,dirty=false,raf,editing=null
const view=$('view'),ctx=view.getContext('2d'),workspace=$('workspace')
const notice=t=>$('status').textContent=t
// Image strings are immutable. Share them between history snapshots.
function clone(a){
 if(!a)return a
 const b={...a}
 for(const key of ['groups','items','parts','rows'])if(a[key])b[key]=a[key].map(clone)
 return b
}
const db=new Promise((resolve,reject)=>{
 const req=indexedDB.open('super-event-studio',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('projects')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
async function storeProject(){
 const n=++token
 try{
  const tx=(await db).transaction('projects','readwrite')
  tx.objectStore('projects').put(p,'last')
  tx.oncomplete=()=>{if(n===token){dirty=false;notice('Автосохранено')}}
  tx.onabort=()=>notice('Сохраните проект в файл')
 }catch{notice('Сохраните проект в файл')}
}
function change(){
 updateLinks(p);token++;dirty=true;notice('Изменено');clearTimeout(timer);timer=setTimeout(storeProject,650)
 refresh();$('undo').disabled=!undo.length;$('redo').disabled=!redo.length
}
function remember(){
 undo.push(clone(p));if(undo.length>45)undo.shift()
 redo=[]
}
function historyStep(back){
 let stack=back?undo:redo
 if(!stack.length)return
 ;(back?redo:undo).push(p)
 const prior=g?.id,i=g?.items.indexOf(l),old=p
 p=stack.pop();g=p.groups.find(a=>a.id===prior)||null;l=g?.items[i]||null
 if(old.w!==p.w||old.h!==p.h)fit()
 sync();change()
}
function refresh(){
 if(!raf)raf=requestAnimationFrame(paint)
}
function paint(){
 raf=0
 const d=devicePixelRatio||1,W=view.clientWidth,H=view.clientHeight
 if(view.width!==Math.round(W*d)||view.height!==Math.round(H*d)){
  view.width=Math.round(W*d);view.height=Math.round(H*d)
 }
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H)
 ctx.translate(ox,oy);ctx.scale(z,z)
 ctx.strokeStyle='#4b7373';ctx.lineWidth=1/z;ctx.strokeRect(-1/z,-1/z,p.w+2/z,p.h+2/z)
 ctx.save();ctx.beginPath();ctx.rect(0,0,p.w,p.h);ctx.clip()
 render(ctx,p,true);ctx.restore()
 function outline(a,b,color,handle){
  const r=bounds(a,b)
  ctx.strokeStyle=color;ctx.strokeRect(r.x,r.y,r.w,r.h)
  if(handle){ctx.fillStyle=color;ctx.fillRect(r.x+r.w-4/z,r.y+r.h-4/z,8/z,8/z)}
 }
 if(ghost)for(const a of p.groups)if(a.visible)for(const b of a.items)if(!b.decor&&!b.hidden)outline(a,b,'#f3d87c',false)
 if(g?.visible&&!l?.hidden)outline(g,l,'#6afafa',true)
 drawGuides(ctx,drag)
 $('dimensions').textContent=p.w+' × '+p.h
 $('zoom').textContent=Math.round(z*100)+'%'
 $('info').textContent=overflow.has(l)?'Текст выходит за рамку':l?.name||g?.name||'Двойной щелчок для правки'
}
function fit(){
 z=clamp(Math.min((view.clientWidth-38)/p.w,(view.clientHeight-38)/p.h),.025,3)
 ox=(view.clientWidth-p.w*z)/2;oy=(view.clientHeight-p.h*z)/2;refresh()
}
function zoom(v,x=view.clientWidth/2,y=view.clientHeight/2){
 const n=clamp(v,.025,8);ox=x-(x-ox)*n/z;oy=y-(y-oy)*n/z;z=n;refresh()
}
function expand(){
 for(const a of p.groups)if(a.visible){
  const r=bounds(a);p.w=Math.ceil(Math.max(p.w,r.x+r.w));p.h=Math.ceil(Math.max(p.h,r.y+r.h))
 }
}
function panelSelection(a){
 setMode('group')
 select(a)
}
function select(a,b=null){if(l!==b||a!==g)$('props').scrollTop=0;g=a;l=b;sync()}
function sync(){
 $('layout').querySelector('[value=native]').hidden=p.mod==='T'
 $('mod').value=p.mod;$('layout').value=p.layout
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 drawList();props();refresh()
}
function node(tag,parent,text,cls){
 const a=document.createElement(tag);if(cls)a.className=cls
 if(text!=null)a.textContent=text
 parent.append(a);return a
}
const row=a=>node('div',a,null,'row')
function button(parent,text,fn,cls){const b=node('button',parent,text,cls);b.onclick=fn;return b}
function toggle(a){
 remember();a.visible=!a.visible
 if(a.visible){
  if(a.id!=='progress'&&a.id!=='free'){
   const r=bounds(a)
   if(p.groups.some(b=>{
    if(!b.visible||b===a||b.id==='free'||b.id==='progress')return false
    const s=bounds(b)
    return Math.min(r.x+r.w,s.x+s.w)-Math.max(r.x,s.x)>8&&Math.min(r.y+r.h,s.y+s.h)-Math.max(r.y,s.y)>8
   }))a.y=p.h+8
  }
  expand();fit()
 }
 panelSelection(a);change()
}
function drawList(){
 const root=$('layers');root.replaceChildren()
 for(const a of p.groups){
  const r=row(root)
  button(r,a.visible?'◉':'○',()=>toggle(a),'eye').title='Видимость'
  button(r,(a===g?'▾ ':'▸ ')+a.name,()=>a===g&&!l&&mode==='group'?select(null):panelSelection(a),a===g?'selected':a.visible?'':'off')
  if(a===g)for(const b of [...a.items].reverse()){
   const rr=row(root);rr.classList.add('child')
   button(rr,b.hidden?'○':'·',()=>{remember();b.hidden=!b.hidden;sync();change()},'eye')
   button(rr,({text:'Т ',image:'▧ ',pie:'◕ ',box:'▭ ',bar:'▰ ',effects:'± '})[b.type]+b.name,()=>{setMode('item');select(a,b)},b===l?'selected':b.hidden?'off':'')
  }
 }
}
// The progress bar is a separate optional panel until moved independently.
function linkedProgress(a){
 if(a?.id!=='country')return null
 const bar=p.groups.find(i=>i.id==='progress'),o=focusOrigin(p.mod)
 if(bar&&Math.abs(bar.x-a.x-o.x*a.scale)<2&&Math.abs(bar.y-a.y-o.y*a.scale)<2)return bar
 return null
}
function followCountry(a,bar){
 if(!bar)return
 const o=focusOrigin(p.mod)
 bar.x=a.x+o.x*a.scale;bar.y=a.y+o.y*a.scale;bar.scale=a.scale
}
function field(parent,title,obj,key,type='number',min=-8192,max=8192,cb=null){
 const label=node('label',parent,title),options=typeof type==='object'
 const e=node(options?'select':type==='area'?'textarea':'input',label)
 if(options)for(const [v,t] of Object.entries(type))e.add(new Option(t,v))
 else if(type==='area')e.rows=4
 else e.type=type
 if(type==='number'||type==='range'){e.min=min;e.max=max;e.step='any'}
 if(type==='checkbox')e.checked=!!obj[key]
 else e.value=obj[key]??''
 let started=false
 e.oninput=()=>{
  const linked=linkedProgress(obj)
  if(!started){remember();started=true}
  if(g?.minister&&obj.name==='Должность'&&key==='text')g.linkIcon=false
  if(obj.sourceName&&key==='text')g.linked=false
  if(type==='number'||type==='range'){
   if(!Number.isFinite(e.valueAsNumber))return
   obj[key]=clamp(e.valueAsNumber,min,max)
  }else obj[key]=type==='checkbox'?e.checked:e.value
  followCountry(obj,linked);cb?.();change()
 }
 e.onchange=()=>{started=false;if(type==='number')e.value=obj[key]}
 return e
}
function reorder(delta){
 const array=l?g.items:p.groups,idx=array.indexOf(l||g)
 if(idx+delta<0||idx+delta>=array.length)return
 remember();array.splice(idx,1);array.splice(idx+delta,0,l||g);sync();change()
}
function duplicate(){
 if(!g)return
 remember();const a=clone(l||g);a.x+=15;a.y+=15
 if(l){
  if(a.slot)a.slot=1+Math.max(...g.items.map(i=>i.slot||0))
  g.items.push(a);l=a
 }
 else{a.id='copy'+Date.now();p.groups.push(a);g=a}
 sync();change()
}
function remove(){
 if(!g)return
 remember()
 if(l){g.items.splice(g.items.indexOf(l),1);l=null}
 else if(groups[g.id])g.visible=false
 else{p.groups.splice(p.groups.indexOf(g),1);g=null}
 sync();change()
}
function props(){
 const root=$('props');root.replaceChildren()
 const obj=l||g
 if(!obj){
  node('h3',root,'Холст')
  const r=row(root);field(r,'Ширина',p,'w','number',32,16384);field(r,'Высота',p,'h','number',32,16384)
  field(root,'Цвет фона',p,'bg','color')
  button(root,p.background?'Заменить фон':'Загрузить фон',()=>pick('background'))
  if(p.background){
   field(root,'Размещение фона',p,'backgroundFit',{cover:'Заполнить',contain:'Вместить',stretch:'Растянуть'})
   button(root,'Убрать изображение фона',()=>{remember();delete p.background;props();change()})
  }
  field(root,'Прозрачный фон',p,'transparent','checkbox')
  button(root,'По границам панелей',()=>{remember();const rects=p.groups.filter(a=>a.visible&&a.items.length).map(a=>bounds(a))
   if(!rects.length)return
   const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y))
   for(const a of p.groups){a.x-=x;a.y-=y}
   p.w=p.h=1;expand();fit();sync();change()})
  button(root,'Новый проект',()=>{remember();p=template(p.mod,p.layout);select(null);fit();change()})
  node('p',root,'Сохраните проект в файл, чтобы перенести его на другое устройство.')
  return
 }
 node('h3',root,obj.name)
 panelSettings(root)
 if(!g.visible)button(root,'Показать панель',()=>toggle(g))
 if((g.id==='news'||g.items.some(i=>i.name==='Выпуск'))&&(!l||l.name==='Выпуск')){
  const sheet=g.items.find(b=>b.name==='Выпуск'&&b.type==='image')
  if(sheet){
   mastheadSettings(root,sheet)
   button(root,'Загрузить текстуру газеты',()=>pick(sheet))
   button(root,'Стандартная текстура',()=>{
    remember();delete sheet.masthead;Object.assign(sheet,{src:p.mod==='T'?'news_event':'RBackground',zoom:1,dx:0,dy:0,fit:'stretch',hidden:false})
    g.onlyPaper=false;sync();change()
   })
   field(root,'Только текстура без содержимого',g,'onlyPaper','checkbox')
  }
 }
 if(l?.type==='text'){
  const content=field(root,'Содержание',l,'text','area')
  if(isDescription(g))inlineControls(root,content)
  const r=row(root)
  field(r,'Шрифт',l,'font',{Bomb:'Bombardier',Aldrich:'Aldrich',Futura:'Futura',Bold:'Futura Bold',Type:'Typewriter',Times:'Times'})
  field(r,'Кегль',l,'size','number',5,300)
  field(r,'Цвет',l,'color','color')
  const q=row(root);field(q,'Выравнивание',l,'align',{left:'Слева',center:'Центр',right:'Справа'})
  field(q,'Интервал',l,'line','number',.5,4)
  field(root,'Уменьшать до рамки',l,'auto','checkbox')
  const s=row(root);field(s,'Тень',l,'shadow','checkbox');field(s,'Курсив',l,'italic','checkbox')
 }
 if(l?.type==='image'){
  button(root,'Выбрать из ресурсов',()=>showLibrary(l.category))
  button(root,'Заменить из файла',()=>pick(l))
  field(root,'Вписывание',l,'fit',{cover:'Заполнить',contain:'Вместить',stretch:'Растянуть'})
  field(root,'Приближение',l,'zoom','range',.1,6)
  const r=row(root);field(r,'Сдвиг X',l,'dx');field(r,'Сдвиг Y',l,'dy')
  if(l.category==='Министры'){
   field(root,'Оформить как фотографию',l,'photo','checkbox')
   field(root,'Наклон фото, °',l,'tilt','number',-45,45).value=l.tilt??-4.6
  }
  button(root,'Сбросить кадр',()=>{remember();Object.assign(l,{zoom:1,dx:0,dy:0});sync();change()})
  node('small',root,'В режиме «Кадр» перетаскивайте фото и вращайте колесо.')
 }
 if(l?.type==='pie')chartProps(root)
 if(l?.type==='bar'){
  field(root,'Прогресс, %',l,'value','number',0,100)
  field(root,'',l,'value','range',0,100,()=>{root.querySelector('input').value=Math.round(l.value)})
 }
 if(l?.type==='box')field(root,'Заливка',l,'color','color')
 node('hr',root)
 const r=row(root);field(r,'X',obj,'x');field(r,'Y',obj,'y')
 if(l){
  const s=row(root);field(s,'Ширина',l,'w','number',1,16384);field(s,'Высота',l,'h','number',1,16384)
  field(root,'Непрозрачность',l,'opacity','range',0,1).value=l.opacity??1
  button(root,'Выбрать всю панель',()=>panelSelection(g))
 }else{
  field(root,'Масштаб панели',g,'scale','number',.05,10)
  node('small',root,isDescription(g)?'Угол меняет ширину и высоту. С Shift масштабируется вся карточка.':'Перетащите за нижний правый угол для изменения размера.')
 }
 const a=row(root);button(a,'↑ Выше',()=>reorder(1));button(a,'↓ Ниже',()=>reorder(-1))
 const b=row(root);button(b,'Копия',duplicate);button(b,!l&&groups[g.id]?'Скрыть':'Удалить',remove)
 button(root,'Вернуть к шаблону',()=>restore(true))
}
function chartProps(root){
 const msg=node('p',root)
 function count(){
  const n=Math.round(l.parts.reduce((s,v)=>s+v.value,0)*1000)/1000
  msg.textContent='Сумма '+n+'% · остаток '+Math.round((100-n)*1000)/1000+'%'
  msg.style.color=n===100?'#59c7c2':'#ffb367'
 }
 count()
 for(const part of l.parts){
  const r=node('div',root,null,'party')
  field(r,'',part,'color','color');node('span',r,part.name);field(r,'',part,'value','number',0,100,count)
 }
 button(root,'Нормализовать до 100%',()=>{
  const sum=l.parts.reduce((s,v)=>s+v.value,0);if(!sum)return notice('Введите хотя бы одну долю')
  remember();let acc=0,last=0
  for(const a of l.parts){acc+=a.value;const n=Math.round(acc/sum*10000);a.value=(n-last)/100;last=n}
  props();change()
 })
 button(root,'Обнулить',()=>{remember();l.parts.forEach(v=>v.value=0);props();change()})
}
function restore(single=false,mod=p.mod,layout=p.layout){
 remember()
 if(layout==='native'&&mod==='T')layout='base'
 const fresh=template(mod,layout)
 Object.assign(fresh,{numbers:p.numbers,background:p.background,backgroundFit:p.backgroundFit,bg:p.bg,transparent:p.transparent})
 for(const a of fresh.groups){
  const old=p.groups.find(b=>b.id===a.id)
  if(!old)continue
  for(const key of ['linked','spirit','minister','linkIcon'])if(key in old)a[key]=old[key]
  if(a.bio&&!old.bio)a.linked=false
  if(a.spirit&&!old.spirit)a.linkIcon=false
  if(a.spirit||a.minister){
   const rows=old.items.find(b=>b.type==='effects')?.rows
   if(rows){
    const shift=(rows.length-3)*25
    for(const b of a.items){
     if(b.type==='effects'){b.rows=rows;b.h+=shift}
     if(['Контур','Подсказка'].includes(b.name))b.h+=shift
     if(b.name==='Описание')b.y+=shift
    }
   }
  }
  if(a.id==='news')a.onlyPaper=old.onlyPaper
  if(a.id==='free')a.items=old.items
  else for(const b of a.items){
   const prev=old.items.find(i=>i.name===b.name&&i.type===b.type)
   if(!prev)continue
   if(b.type==='text')b.text=a.bio&&prev.text==='Введите биографию лидера'?'':prev.text
   if(b.name==='Выпуск'&&prev.masthead)b.masthead=prev.masthead
   if(b.type==='effects'&&mod!==p.mod)for(const v of b.rows){
    if(/^[TR]Effect[0-5]$/.test(v.src)&&art[mod+v.src.slice(1)])v.src=mod+v.src.slice(1)
   }
   if(b.fallback&&prev.src==='leader_unknown')continue
   if(b.type==='image'&&(!b.decor||a.id==='news'&&b.name==='Выпуск'&&!art[prev.src])&&prev.src&&prev.src!==prev.fallback&&(!art[prev.src]||mod===p.mod)){b.src=prev.src;b.photo=b.fallback&&!prev.fallback&&prev.src.startsWith('data:image/webp;')?false:prev.photo;if(b.photo===false)b.fit='contain'}
   if(b.type==='effects'&&(!Array.isArray(b.rows)||b.rows.some(r=>typeof r.value!=='string'||typeof r.label!=='string'||(!Object.hasOwn(art,r.src)&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(r.src)))))throw Error('Неверные эффекты')
   if(b.type==='pie'&&mod===p.mod)b.parts=prev.parts
   if(b.type==='bar')b.value=prev.value
  }
  if(single&&a.id===g.id){
   if(l){
    const orig=a.items.find(b=>b.name===l.name)
    if(orig){g.items[g.items.indexOf(l)]=orig;l=orig}
    else notice('Свободный слой')
   }else Object.assign(g,a,{visible:true})
  }
 }
 if(!single){
  fresh.groups.push(...p.groups.filter(a=>!groups[a.id]))
  p=fresh;g=null;l=null;$('source').value=mod;categories()
 }
 expand();fit();sync();change()
}
function setMode(m){
 mode=m
 for(const x of ['item','group','crop','pan'])$(x+'Mode').classList.toggle('active',x===m)
 view.style.cursor=m==='pan'?'grab':m==='crop'?'move':'crosshair'
}
for(const x of ['item','group','crop','pan'])$(x+'Mode').onclick=()=>{
 setMode(x)
 if(x==='group'&&g)select(g)
}
$('mod').onchange=e=>restore(false,e.target.value)
$('layout').onchange=e=>restore(false,p.mod,e.target.value)
$('reset').onclick=()=>restore()
$('undo').onclick=()=>historyStep(true)
$('redo').onclick=()=>historyStep(false)
$('project').onclick=()=>select(null)
$('fit').onclick=fit;$('minus').onclick=()=>zoom(z/1.2);$('plus').onclick=()=>zoom(z*1.2)
for(const side of ['left','right'])$(side+'Toggle').onclick=()=>{
 $(side==='left'?'right':'left').classList.remove('show');$(side).classList.toggle('show')
}
function point(e){
 const r=view.getBoundingClientRect();return [(e.clientX-r.left-ox)/z,(e.clientY-r.top-oy)/z]
}
function hit(x,y){
 let alt
 for(const a of [...p.groups].reverse())if(a.visible){
  for(const b of [...a.items].reverse())if(visibleLayer(a,b)){
   const r=bounds(a,b)
   if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h){
    if(!b.decor)return [a,b]
    alt??=[a,b]
   }
  }
 }
 return alt||[null,null]
}
$('snap').onclick=()=>$('snap').classList.toggle('active')
view.onpointerdown=e=>{
 if(e.button===2)return
 const [x,y]=point(e)
 const r=g&&bounds(g,l)
 const handle=r&&g.visible&&Math.abs(x-r.x-r.w)<8/z&&Math.abs(y-r.y-r.h)<8/z
 let action=mode==='pan'||e.button===1?'pan':handle?'resize':'move'
 if(action==='move'){
  const insideSelected=mode==='group'&&g?.visible&&!l&&g.id!=='free'&&r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h
  const [a,b]=insideSelected?[g,null]:g?.visible&&l&&!l.hidden&&r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h&&l.decor&&e.altKey?[g,l]:hit(x,y)
  if(!a){select(null);return}
  const panel=mode==='group'||e.shiftKey||(mode==='item'&&b.decor&&a.id!=='free'&&b!==l&&!e.altKey)
  select(a,panel?null:b)
  if(mode==='crop'&&l?.type==='image')action='crop'
 }
 view.setPointerCapture(e.pointerId)
 drag={progress:linkedProgress(l||g),action,x:e.clientX,y:e.clientY,start:clone(l||g),ox,oy,r}
}
view.onpointermove=e=>{
 if(!drag)return
 const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
 if(d.action==='pan'){ox=d.ox+dx;oy=d.oy+dy;refresh();return}
 if(!d.moved&&Math.hypot(dx,dy)<3)return
 if(!d.moved){remember();d.moved=true}
 const a=l||g,s=d.start,k=z*(l?g.scale:1)
 if(d.action==='crop'){l.dx=s.dx+dx/k;l.dy=s.dy+dy/k}
 else if(d.action==='resize'){
  if(l){l.w=Math.max(2,Math.round(s.w+dx/k));l.h=e.shiftKey?s.h*l.w/s.w:Math.max(2,Math.round(s.h+dy/k))}
  else if(isDescription(g)&&!e.shiftKey){
   const base=s.items.find(b=>b.name==='Подсказка')
   if(base)resizeDescription(g,Math.round(base.w+dx/k),Math.round(base.h+dy/k))
  }
  else g.scale=clamp(s.scale*(1+dx/(d.r.w*z)),.05,10)
 }else{a.x=Math.round(s.x+dx/k);a.y=Math.round(s.y+dy/k)}
 d.lines={}
 if(d.action==='move'&&$('snap').classList.contains('active')&&!e.ctrlKey&&!e.metaKey)alignDrag(d,a)
 followCountry(a,d.progress)
 refresh()
}
view.onpointerup=view.onpointercancel=view.onlostpointercapture=()=>{
 if(drag?.moved){if(drag.action==='resize'&&isDescription(g))expand();props();change()}
 drag=null
}
view.onwheel=e=>{
 e.preventDefault()
 if(mode==='crop'&&l?.type==='image'){
  remember();l.zoom=clamp(l.zoom*Math.exp(-e.deltaY*.0015),.1,6);props();change()
 }else zoom(z*Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)
}
const inline=$('inline')
function finish(cancel=false){
 if(!editing)return
 if(!cancel&&editing.text!==inline.value){remember();if(editing.sourceName)g.linked=false;if(g.minister&&editing.name==='Должность')g.linkIcon=false;editing.text=inline.value;change()}
 editing=null;inline.hidden=true;props()
}
view.ondblclick=e=>{
 if(mode==='pan')return
 const [a,b]=hit(...point(e));if(!b)return
 setMode('item');select(a,b)
 if(b.type==='image')return pick(b)
 if(b.type!=='text')return
 editing=b;const r=bounds(a,b);inline.hidden=false;inline.value=b.text
 Object.assign(inline.style,{top:oy+r.y*z+'px',left:ox+r.x*z+'px',width:Math.max(125,r.w*z)+'px',height:Math.max(46,r.h*z+8)+'px',font:fontSpec(b,Math.max(14,b.size*z*g.scale)),textAlign:b.align,lineHeight:b.line,color:'#f0ffff'})
 inline.focus();inline.select()
}
inline.onblur=()=>finish()
inline.onkeydown=e=>{if(e.key==='Escape'||e.key==='Enter'&&e.ctrlKey)finish(e.key==='Escape')}
function add(b){
 remember();g=p.groups.find(a=>a.id==='free')
 g.visible=true;b.x=Math.round(((view.clientWidth/2-ox)/z-g.x)/g.scale-b.w/2);b.y=Math.round(((view.clientHeight/2-oy)/z-g.y)/g.scale-b.h/2)
 g.items.push(b);p.groups.splice(p.groups.indexOf(g),1);p.groups.push(g)
 select(g,b);change();setMode('item')
}
$('addText').onclick=()=>add(textLayer('Текст',0,0,290,70,26,p.mod==='T'?'Bomb':'Futura'))
$('addBox').onclick=()=>add({name:'Прямоугольник',type:'box',w:180,h:80,color:'#194445'})
let target
function pick(b){target=b;$('imageFile').click()}
$('addImage').onclick=()=>pick(null)
function applyImage(src,b,name,category,cropped=false){
 const im=bitmap(src)
 if(!im)return notice('Неизвестный формат')
 im.decode().then(()=>{
  if(b&&p.groups.some(a=>a.items.some(v=>v.type==='effects'&&v.rows.includes(b)))){
   remember();b.src=src;props();change();return
  }
  if(b?.headerFor){
   remember();b.headerFor.masthead={src};props();change();return
  }
  if(b==='background'){
   remember();p.background=src;p.backgroundFit??='cover';p.transparent=false;select(null);change();return
  }
  if(!cropped&&category==='События'&&b?.category==='События'&&im.width===621&&im.height>=490){
   const cut=document.createElement('canvas');cut.width=537;cut.height=282
   cut.getContext('2d').drawImage(im,42,50,537,282,0,0,537,282)
   return applyImage(cut.toDataURL(),b,name,category,true)
  }
  if(b&&b.type==='image'&&p.groups.some(a=>a.items.includes(b))){
   remember()
   const owner=p.groups.find(a=>a.items.includes(b))
   if(b.sourceName)owner.linked=false
   if(b.name==='Эмблема духа'||b.name==='Портрет министра')owner.linkIcon=false
   if(b.slice)delete b.slice
   if(b.category==='Министры'&&category==='Министры'){b.photo=false;b.fit='contain'}
   Object.assign(b,{src,dx:0,dy:0,zoom:1})
   if(b.name==='Выпуск'){
    delete b.masthead
    b.hidden=false
    const news=p.groups.find(a=>a.items.includes(b))
    if(!news.visible){news.visible=true;expand();fit()}
   }
   if(b.category==='Министры'&&!category){b.photo=true;b.fit='cover'}
   if(b.category==='Министры'&&category==='Министры'){b.photo=false;b.fit='contain'}
   sync();change()
  }else{
   const k=Math.min(1,500/im.width,400/im.height)
   add(imageLayer(name,src,0,0,Math.round(im.width*k),Math.round(im.height*k),{fit:'contain',category}))
  }
 }).catch(()=>notice('Ошибка чтения файла'))
}
function upload(file,b){
 if(!file||!/^image\/(png|jpeg|webp|gif)$/.test(file.type))return notice('Нужен PNG, JPG, GIF или WebP')
 const reader=new FileReader()
 reader.onload=()=>applyImage(reader.result,b,file.name)
 reader.onerror=()=>notice('Ошибка чтения файла');reader.readAsDataURL(file)
}
$('imageFile').onchange=e=>{upload(e.target.files[0],target);e.target.value=''}
workspace.ondragover=e=>e.preventDefault()
workspace.ondrop=e=>{e.preventDefault();const [,b]=hit(...point(e));upload(e.dataTransfer.files[0],b?.decor&&b.name!=='Выпуск'?null:b)}
document.addEventListener('paste',e=>{if(e.clipboardData.files.length){e.preventDefault();upload(e.clipboardData.files[0],l)}})
let page=0,searchTimer
const entries=[...(typeof catalog==='undefined'?[]:catalog),...extra]
function categories(category){
 const c=$('category');c.replaceChildren()
 const list=new Set(entries.filter(r=>r[0]===$('source').value).map(r=>r[1]))
 for(const v of list)c.add(new Option(v,v))
 if(list.has(category))c.value=category
 page=0;if(!$('library').hidden)gallery()
}
function showLibrary(category){
 $('layers').hidden=true;$('library').hidden=false
 $('layersTab').classList.remove('active');$('assetsTab').classList.add('active')
 $('source').value=p.mod;$('query').value='';categories(category)
 $('left').classList.add('show');$('right').classList.remove('show')
}
$('assetsTab').onclick=()=>showLibrary(l?.category)
$('layersTab').onclick=()=>{
 $('layers').hidden=false;$('library').hidden=true
 $('assetsTab').classList.remove('active');$('layersTab').classList.add('active')
}
function gallery(){
 const list=entries.filter(a=>a[0]===$('source').value&&a[1]===$('category').value&&a[2].toLowerCase().includes($('query').value.toLowerCase()))
 const root=$('gallery');root.replaceChildren()
 $('prev').disabled=!page;$('next').disabled=(page+1)*21>=list.length
 $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(list.length/21))+' · '+list.length
 for(const r of list.slice(page*21,page*21+21)){
  const b=button(root,'',()=>{if(im.src)applyImage(im.src,$('replace').checked?l:null,r[2],r[1])})
  b.title=r[2];const im=node('img',b);im.alt=''
  b.append(r[2].split('/').pop())
  asset(r).then(url=>im.src=url).catch(()=>notice('Не найден пакет '+r[3]))
 }
}
$('source').onchange=()=>categories($('category').value)
$('category').onchange=()=>{page=0;gallery()}
$('query').oninput=()=>{clearTimeout(searchTimer);page=0;searchTimer=setTimeout(gallery,180)}
$('prev').onclick=()=>{page--;gallery()}
$('next').onclick=()=>{page++;gallery()}
$('save').onclick=()=>download(new Blob([JSON.stringify(p)],{type:'application/json'}),'SuperEvent-'+p.mod+'.se')
$('open').onclick=()=>$('projectFile').click()
function validateProject(a){
 if(a.background&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(a.background))throw Error('Неверный фон')
 if(!['T','R'].includes(a.mod)||!Array.isArray(a.groups)||!Number.isFinite(a.w)||!Number.isFinite(a.h)||a.w<=0||a.h<=0)throw Error()
 if(!a.groups.some(g=>g.id==='second')){
  const spirits=a.groups.find(g=>g.id==='spirits')
  let slot=0
  for(const item of spirits?.items||[])if(item.category==='Духи')item.slot=++slot
  const second=template(a.mod,'base').groups.find(g=>g.id==='second')
  a.groups.push(second)
 }
 if(!a.groups.some(g=>g.id==='minister')){
  const fresh=template(a.mod,a.layout)
  const minister=fresh.groups.find(g=>g.id==='minister')
  minister.visible=false;a.groups.push(minister)
  for(const old of a.groups){
   const divider=old.items.find(i=>i.name==='Разделитель')
   if(divider)Object.assign(divider,{dashed:true,w:136,h:2})
   if(!old.bio||old.items.some(i=>i.name==='Должность'))continue
   const ref=fresh.groups.find(g=>g.id==='bio')
   for(const b of ref.items){
    const prev=old.items.find(v=>v.name===b.name)
    if(!prev){old.items.push(clone(b));continue}
    if(b.sourceName)Object.assign(prev,{x:b.x,y:b.y,w:b.w,h:b.h,color:b.color,size:b.size})
    if(prev.text==='Введите биографию лидера')prev.text=''
   }
  }
 }
 for(const id of Object.keys(groups))if(!a.groups.some(g=>g.id===id))throw Error()
 for(const g of a.groups){
  if(![g.x,g.y,g.scale].every(Number.isFinite)||g.scale<=0||!Array.isArray(g.items))throw Error()
  for(const b of g.items){
   if(b.masthead?.src&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(b.masthead.src))throw Error('Неверная шапка')
   if(b.type==='image'&&b.src&&(!Object.hasOwn(art,b.src)&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(b.src)))throw Error('Неизвестный ресурс')
   if(![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<=0||b.h<=0||!['image','text','pie','box','bar','effects'].includes(b.type))throw Error()
   if(b.type==='text'&&(typeof b.text!=='string'||!Number.isFinite(b.size)||!Number.isFinite(b.line)))throw Error()
   if(b.type==='effects'&&(!Array.isArray(b.rows)||b.rows.some(r=>typeof r.value!=='string'||typeof r.label!=='string'||(!Object.hasOwn(art,r.src)&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(r.src)))))throw Error('Неверные эффекты')
   if(b.type==='pie'&&(!Array.isArray(b.parts)||b.parts.some(v=>!Number.isFinite(v.value)||v.value<0||v.value>100)))throw Error()
  }
 }
}
function readProject(a){
 validateProject(a)
 remember();p=a;select(null);fit()
}
$('projectFile').onchange=async e=>{
 try{readProject(JSON.parse(await e.target.files[0].text()));change()}catch{notice('Некорректный файл проекта')}
 e.target.value=''
}
function dialog(title){
 const root=$('dialogBody');root.replaceChildren();node('h3',root,title);$('modal').showModal();return root
}
$('export').onclick=()=>{
 const root=dialog('Экспорт PNG')
 const dist=p.groups.filter(a=>a.visible).flatMap(a=>a.items).filter(b=>!b.hidden&&b.type==='pie')
 const invalid=dist.some(b=>Math.abs(b.parts.reduce((s,v)=>s+v.value,0)-100)>.00001)
 if(invalid)node('p',root,'Сумма долей отличается от 100%. Для PNG доли будут показаны пропорционально.')
 const scope=node('select',root);scope.add(new Option('Весь холст','all'))
 if(g?.visible)scope.add(new Option('Панель · '+g.name,'panel'))
 if(l&&!l.hidden&&g.visible)scope.add(new Option('Слой · '+l.name,'layer'))
 const tr=node('input',root);tr.type='checkbox';tr.checked=!!p.transparent
 root.append(' Прозрачный фон')
 const r=row(root)
 for(const k of [1,2,3,4])button(r,k+'×',async()=>{
  updateLinks(p)
  const proj={...p,transparent:tr.checked}
  let area
  if(scope.value!=='all'){
   delete proj.background
   if(scope.value==='layer')proj.numbers=false
   area=bounds(g,scope.value==='layer'?l:null)
   proj.groups=[scope.value==='layer'?{...g,onlyPaper:false,items:[l]}:g]
  }
  $('modal').close()
  try{await png(proj,k,area);notice('PNG создан')}catch(e){notice(e.message)}
 })
}
$('help').onclick=()=>{
 const root=dialog('Управление')
 for(const s of ['Двойной щелчок — изменить текст или фото. Перетащите угол рамки для масштаба. Shift при изменении размера сохраняет пропорции.','Колесо меняет масштаб вида. В режиме «Кадр» оно приближает фото. Средняя кнопка перемещает вид.','Пробел показывает редактируемые области. Shift при перетаскивании перемещает панель. Стрелки сдвигают выделение.','Ctrl+Z / Ctrl+Y — история. Ctrl+D — копия. Ctrl+S — файл проекта. Ctrl+V — вставка фото.','Смена макета возвращает стандартные панели к шаблону. Сохраняются совместимые тексты, изображения и свободные слои. Действие можно отменить.'])node('p',root,s)
}
document.onkeydown=e=>{
 if($('modal').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
 const ctrl=e.ctrlKey||e.metaKey
 if(ctrl&&['KeyZ','KeyY','KeyS','KeyD'].includes(e.code)){
  e.preventDefault()
  if(e.code==='KeyS')$('save').click()
  else if(e.code==='KeyD')duplicate()
  else historyStep(e.code==='KeyZ'&&!e.shiftKey)
 }else if(e.code==='Space'){e.preventDefault();ghost=true;refresh()}
 else if(e.key==='Delete')remove()
 else if(e.key==='Escape')select(null)
 else if(g&&e.key.startsWith('Arrow')){
  e.preventDefault();remember();const a=l||g,linked=linkedProgress(a),d=e.shiftKey?10:1
  a.x+=d*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));a.y+=d*((e.key==='ArrowDown')-(e.key==='ArrowUp'));followCountry(a,linked);props();change()
 }
}
document.onkeyup=e=>{if(e.code==='Space'){ghost=false;refresh()}}
window.onblur=()=>{ghost=false;refresh()}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
document.onvisibilitychange=()=>{if(document.hidden&&dirty)storeProject()}
new ResizeObserver(fit).observe(workspace)
fontsReady.then(refresh).catch(()=>notice('Проверьте шрифты'))
sync();fit()
function welcome(){
 if(dirty||$('modal').open)return
 try{if(localStorage.getItem('welcomeSeen'))return}catch{}
 const root=dialog('Добро пожаловать в редактор суперивентов')
 const modal=$('modal')
 modal.classList.add('welcome')
 modal.addEventListener('close',()=>{
  modal.classList.remove('welcome')
  try{localStorage.setItem('welcomeSeen','1')}catch{}
 },{once:true})
 const choices=row(root)
 function picker(label,id){
  const el=$(id).cloneNode(true)
  el.id='start-'+id
  node('label',choices,label).append(el)
  return el
 }
 const mod=picker('Оформление','mod'),layout=picker('Шаблон','layout')
 const preview=node('canvas',root)
 preview.width=980;preview.height=308
 function update(){
  const rf=mod.value==='R'
  if(!rf&&layout.value==='native')layout.value='base'
  layout.querySelector('[value=native]').hidden=!rf
  const scene=template(mod.value,layout.value)
  const c=preview.getContext('2d')
  const k=Math.min(preview.width/scene.w,preview.height/scene.h)
  const draw=()=>{
   c.resetTransform();c.clearRect(0,0,preview.width,preview.height)
   c.translate((preview.width-scene.w*k)/2,(preview.height-scene.h*k)/2)
   c.scale(k,k);render(c,scene)
  }
  draw()
  const images=scene.groups.filter(a=>a.visible).flatMap(a=>a.items).filter(b=>b.src)
  Promise.allSettled([fontsReady,...images.map(b=>bitmap(b.src).decode())]).then(()=>{
   if(modal.open&&mod.value===scene.mod&&layout.value===scene.layout)draw()
  })
 }
 mod.onchange=layout.onchange=update
 update()
 node('p',root,'Шаблон можно сменить в любой момент в верхней панели редактора.')
 const table=node('table',root)
 for(const [key,value] of [
  ['Панель','Выберите её название слева и перетащите за любой элемент.'],
  ['Слой','Дважды нажмите на текст или фото, чтобы заменить его.'],
  ['Ресурсы','Выберите картинку на холсте и откройте библиотеку слева.'],
  ['Перемещение','Перетащите холст. Колесо мыши меняет масштаб.'],
  ['Сохранение','Ctrl+S сохраняет проект для правок. «Экспорт PNG» создаёт картинку.']
 ]){
  const r=node('tr',table);node('th',r,key);node('td',r,value)
 }
 const actions=row(root)
 button(actions,'Открыть проект',()=>{modal.close();$('projectFile').click()})
 button(actions,'Начать работу',()=>{
  p=template(mod.value,layout.value);$('source').value=p.mod
  select(null);fit();change();modal.close()
 },'active').id='startEditing'
}
db.then(d=>{
 const q=d.transaction('projects').objectStore('projects').get('last')
 q.onsuccess=()=>{
  if(!q.result)return welcome()
  if(!dirty){readProject(q.result);undo=[];sync();notice('Проект восстановлен')}
 }
 q.onerror=welcome
}).catch(()=>{notice('Автосохранение недоступно');welcome()})
