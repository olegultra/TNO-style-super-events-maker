const effects=['Стабильность','Поддержка войны','Ежедневный прирост политической власти','Опыт армии','Производительность фабрик','Людские ресурсы']
function effectRow(i,mod){
 return {label:effects[i],src:(i===5?'T':mod)+'Effect'+i,value:['+5%','−10%','+0.15','+0.05','+10%','+1000'][i],tone:'auto'}
}
function drawEffects(c,b){
 const {w,h,rows,mod}=b
 const pitch=h/Math.max(1,rows.length),size=Math.min(15,pitch*.68)
 rows.forEach((v,i)=>{
  const y=pitch*i,side=Math.min(20,pitch*.88)
  const im=bitmap(v.src)
  if(im?.naturalWidth)c.drawImage(im,0,y+(pitch-side)/2,side,side)
  const number=parseFloat(v.value.replace('−','-').replace(',','.'))*(v.inverse?-1:1)
  const tone=v.tone==='auto'?number>0?'plus':number<0?'minus':'neutral':v.tone
  const color={plus:mod==='T'?'#85ea8e':'#87d575',minus:mod==='T'?'#e08282':'#fa7676',neutral:'#ffffff'}[tone]
  const draw=(text,x,width,align,color)=>{
   c.font=size+'px '+(mod==='T'?'Aldrich,AldrichRU':'Futura')+',sans-serif'
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y+pitch/2,width)
  }
  draw(v.label,side+7,Math.max(1,w*.78-side-9),'left',mod==='T'?'#b2c9c2':'#fefefe')
  draw(v.value,w,w*.21,'right',color)
 })
}
function updateLinks(doc){
 const country=doc.groups.find(a=>a.id==='country')
 const spirits=doc.groups.find(a=>a.id==='spirits')
 for(const a of doc.groups){
  if(a.bio&&a.linked)for(const b of a.items){
   if(!b.sourceName)continue
   const source=country?.items.find(i=>i.name===b.sourceName)
   if(source)b[b.type==='image'?'src':'text']=source[b.type==='image'?'src':'text']
  }
  if(a.minister&&a.linkIcon){
   const cabinet=doc.groups.find(b=>b.id==='cabinet')
   const source=cabinet?.items.find(i=>i.name==='Министр '+a.minister)
   const office=cabinet?.items.find(i=>i.office===a.minister)||cabinet?.items.filter(i=>i.type==='text'&&i.name!=='Правительство')[a.minister-1]
   const pic=a.items.find(i=>i.name==='Портрет министра')
   const label=a.items.find(i=>i.name==='Должность')
   if(source&&pic)pic.src=source.src
   if(office&&label)label.text=office.text
  }
  if(a.spirit&&a.linkIcon){
   const icon=a.items.find(i=>i.name==='Эмблема духа')
   const source=spirits?.items.find(i=>i.slot===a.spirit)
   if(icon&&source)icon.src=source.src
  }
 }
}
function numberBadge(c,n,x,y){
 c.save();c.fillStyle='#030708';c.fillRect(x,y,20,19)
 c.strokeStyle='#e2d79c';c.lineWidth=1;c.strokeRect(x+.5,y+.5,19,18)
 c.font='15px Bomb,BombRU,sans-serif';c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center'
 c.fillText(n,x+10,y+10,18);c.restore()
}
function panelSettings(root){
 descriptionSettings(root)
 if(g.bio)field(root,'Данные из панели государства',g,'linked','checkbox',0,1,()=>{updateLinks(p);props()})
 if(g.spirit||g.id==='spirits'){
  field(root,'Нумерация духов и описаний',p,'numbers','checkbox')
  if(g.spirit){
   const options=Object.fromEntries(p.groups.find(a=>a.id==='spirits').items.filter(i=>i.slot).map(i=>[i.slot,'Дух '+i.slot]))
   const selectSlot=field(root,'Связанный дух',g,'spirit',options,0,1,()=>{g.spirit=Number(g.spirit);updateLinks(p)})
   if(!selectSlot.value)selectSlot.add(new Option('Дух '+g.spirit,g.spirit,true,true))
   field(root,'Брать эмблему из панели духов',g,'linkIcon','checkbox',0,1,()=>{updateLinks(p);props()})
   if(!l)button(root,'Добавить описание',()=>{
    const source=g
    remember()
    const a=clone(source)
    a.id='copy'+Date.now()
    const used=new Set(p.groups.map(b=>b.spirit))
    a.spirit=Object.keys(options).map(Number).find(n=>!used.has(n))||source.spirit
    a.name='Описание духа №'+a.spirit
    a.linkIcon=true;a.y+=Math.ceil(bounds(source).h)+8
    p.groups.push(a);expand();panelSelection(a);fit();change()
   })
  }
 }
 const b=g.items.find(i=>i.type==='effects')
 if(!b||l&&l!==b)return
 if(!l){button(root,'Настроить эффекты',()=>{setMode('item');select(g,b)});return}

 function resize(delta){
  const n=delta*25
  b.h+=n
  for(const a of g.items){
   if(a.name==='Описание')a.y+=n
   if(['Контур','Подсказка'].includes(a.name))a.h+=n
  }
  expand();props();change()
 }
 for(const v of b.rows){
  const r=row(root)
  const icon=button(r,'',()=>pick(v));icon.title='Заменить значок'
  icon.style.flex='0 0 34px'
  const img=node('img',icon);img.width=20;img.height=20;img.src=art[v.src]||v.src
  button(r,'Параметр…',()=>chooseModifier(v))
  button(r,'×',()=>{remember();b.rows.splice(b.rows.indexOf(v),1);resize(-1)}).style.flex='0 0 26px'
  field(root,'Название',v,'label','text')
  const s=row(root);field(s,'Значение',v,'value','text')
  field(s,'Цвет',v,'tone',{auto:'По знаку',plus:'Зелёный',minus:'Красный',neutral:'Белый'})
  node('hr',root)
 }
 button(root,'Добавить эффект',()=>{remember();b.rows.push(effectRow(0,p.mod));resize(1)})
}
function alignDrag(d,object){
 const rects=[{x:0,y:0,w:p.w,h:p.h}]
 for(const a of p.groups){
  if(!a.visible||a===d.progress||!a.items.length)continue
  if(a!==g)rects.push(bounds(a))
  if(l&&a===g)for(const b of a.items)if(b!==l&&visibleLayer(a,b))rects.push(bounds(a,b))
 }
 const moving=bounds(g,l)
 for(const axis of ['x','y']){
  const size=axis==='x'?'w':'h'
  const anchors=r=>[r[axis],r[axis]+r[size]/2,r[axis]+r[size]]
  let best=5/z,offset=0
  for(const r of rects)for(const dest of anchors(r))for(const src of anchors(moving)){
   if(Math.abs(dest-src)<best){
    best=Math.abs(dest-src);offset=dest-src;d.lines[axis]=dest
   }
  }
  object[axis]+=offset/(l?g.scale:1)
 }
}
function drawGuides(c,d){
 if(!d?.lines)return
 c.save();c.strokeStyle='#ffc65c';c.setLineDash([6/z,3/z]);c.lineWidth=1.5/z
 for(const [axis,v] of Object.entries(d.lines)){
  c.beginPath()
  if(axis==='x'){c.moveTo(v,-oy/z);c.lineTo(v,(view.clientHeight-oy)/z)}
  else{c.moveTo(-ox/z,v);c.lineTo((view.clientWidth-ox)/z,v)}
  c.stroke()
 }
 c.restore()
}
