function modifierIcon(k,mod){
 const icons=[
 [/stability/,0],[/war_support/,1],[/political_power/,2],[/manpower|conscription/,5],
 [/consumer_goods/,'tt_consumer_goods'],[/fuel/,'fuel_texticon'],[/research|tech_/,'technology_texticon'],
 [/supply/,'supply_texticon'],[/air_|plane/,'air_experience_20x20'],[/navy|naval|ship|dockyard/,'navy_experience_20x20'],
 [/army|land_|division|infantry|combat|defence|attack/,3],[/military_factory/,'tt_mil_factory'],
 [/production|industry|factory|building|construction/,4]]
 const key=icons.find(([re])=>re.test(k))?.[1]??'pol_idea_texticon'
 return typeof key==='number'?(key===5?'T':mod)+'Effect'+key:key
}
function chooseModifier(v){
 const root=dialog('Эффекты · '+modifiers.length)
 const search=node('input',root)
 search.placeholder='Название или игровой код'
 search.type='search'
 const results=node('div',root,null,'modifier-list')
 function filter(){
  results.replaceChildren()
  const q=search.value.toLowerCase().trim().split(/\s+/)
  const list=modifiers.filter(([k,n])=>q.every(word=>(n.toLowerCase()+' '+k).includes(word)))
  let index=0
  function more(){
   for(const [key,label,unit,inverse] of list.slice(index,index+60)){
    const src=modifierIcon(key,p.mod)
    const b=button(results,'',()=>{
     remember()
     Object.assign(v,{label,src,inverse,key,tone:'auto',value:v.value.replace(/%$/,'')+unit})
     $('modal').close();props();change()
    })
    node('img',b).src=art[src]
    node('span',b,label);node('small',b,key)
   }
   index+=60
   if(list.length>index){const next=button(results,'Ещё…',()=>{next.remove();more()})}
   if(!list.length)node('p',results,'Совпадений нет. Название можно задать вручную.')
  }
  more();results.scrollTop=0
 }
 search.oninput=filter;filter();search.focus()
}
function isDescription(a){return !!(a?.bio||a?.minister||a?.spirit)}
function resizeDescription(a,width,height){
 const base=a.items.find(b=>b.name==='Подсказка')
 const text=a.items.find(b=>b.name==='Описание')
 if(!base||!text)return
 const w=Math.max(200,width),h=Math.max(text.y+32,height)
 const dx=w-base.w
 for(const b of a.items){
  if(['Подсказка','Контур','Окантовка'].includes(b.name)){b.w=w;b.h=h}
  else if(b.type==='effects'||b.type==='text'&&!(a.bio&&b.name==='Должность'))b.w=Math.max(20,b.w+dx)
 }
 text.h=h-text.y-12
}
function descriptionSettings(root){
 if(g.minister){
  const options=Object.fromEntries(Array.from({length:6},(_,i)=>[i+1,'Министр '+(i+1)]))
  field(root,'Связанный министр',g,'minister',options,0,1,()=>{g.minister=+g.minister;updateLinks(p)})
  field(root,'Портрет и должность из кабинета',g,'linkIcon','checkbox',0,1,()=>{updateLinks(p);props()})
  if(!l)button(root,'Добавить описание министра',()=>{
   remember();const a=clone(g)
   a.id='copy'+Date.now()
   a.minister=[1,2,3,4,5,6].find(n=>!p.groups.some(i=>i.minister===n))||g.minister
   a.name='Описание министра №'+a.minister;a.linkIcon=true
   a.y+=Math.ceil(bounds(g).h)+8;p.groups.push(a);updateLinks(p);expand();panelSelection(a);fit();change()
  })
 }
 if(!isDescription(g))return
 const base=g.items.find(b=>b.name==='Подсказка'),text=g.items.find(b=>b.name==='Описание')
 if(!base||!text)return
 if(!l||l===text){
  const size={w:base.w,h:base.h},r=row(root)
  const resize=()=>{resizeDescription(g,size.w,size.h);expand()}
  field(r,'Ширина поля',size,'w','number',200,4096,resize)
  field(r,'Высота поля',size,'h','number',text.y+32,4096,resize)
  button(root,'По высоте текста',()=>{
   const c=document.createElement('canvas').getContext('2d');c.font=fontSpec(text)
   remember();resizeDescription(g,base.w,text.y+Math.ceil(wrap(c,text).length*text.size*text.line)+14)
   expand();props();change()
  })
  if(!l)button(root,'Редактировать описание',()=>{setMode('item');select(g,text)})
 }
}
function mastheadSettings(root,sheet){
 node('h3',root,'Шапка газеты')
 const choices=node('select',root);choices.style.width='100%'
 choices.add(new Option('Исходная','default'))
 choices.add(new Option('Без шапки','blank'))
 const headers=entries.filter(a=>a[1]==='Шапки газет')
 headers.forEach((v,i)=>choices.add(new Option(v[2].replace(/^custom_header_/i,''),i)))
 if(sheet.masthead?.src&&!sheet.masthead.key)choices.add(new Option('Своя шапка','custom'))
 choices.value=!sheet.masthead?'default':!sheet.masthead.src?'blank':sheet.masthead.key?String(headers.findIndex(a=>a[2]===sheet.masthead.key)):'custom'
 const preview=node('img',root)
 preview.style.cssText='width:100%;height:50px;object-fit:contain;background:#d6d2c4;margin:4px 0'
 preview.hidden=!sheet.masthead?.src
 if(!preview.hidden)preview.src=sheet.masthead.src
 choices.onchange=async()=>{
  const value=choices.value
  if(value==='custom')return
  const h=headers[+value]
  choices.disabled=true
  try{
   const next=h?{key:h[2],src:await asset(h)}:value==='blank'?{src:''}:null
   if(!choices.isConnected)return
   remember();sheet.masthead=next;props();change()
  }catch{notice('Не удалось открыть шапку')}finally{choices.disabled=false}
 }
 button(root,'Загрузить свою шапку',()=>pick({headerFor:sheet}))
 node('hr',root)
}
function drawMasthead(c,sheet,im){
 const rf=sheet.src==='RBackground'
 if(rf){
  // Mirror the unprinted margins at the same height to retain the folded top edge.
  for(let i=0;i<6;i++){
   c.save()
   c.translate(104+i*40+(i%2?0:40),0)
   c.scale(i%2?1:-1,1)
   c.drawImage(im,i<3?64:344,11,40,44,0,11,40,44)
   c.restore()
  }
 }
 const head=bitmap(sheet.masthead.src)
 if(!head?.naturalWidth)return
 const w=rf?360:470,h=rf?44:56
 const k=Math.min(w/head.width,h/head.height)
 c.drawImage(head,(im.width-head.width*k)/2,(rf?11:25)+(h-head.height*k)/2,head.width*k,head.height*k)
}
