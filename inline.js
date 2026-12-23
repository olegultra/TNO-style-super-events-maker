// Store HOI-style markup in the existing project text, including clipboard text.
const glyphs=new Map()
function glyph(src){
 if(!glyphs.has(src)){
  const im=new Image()
  im.onload=refresh
  im.src=src
  glyphs.set(src,im)
 }
 return glyphs.get(src)
}
function* fragments(text,mod){
 const data=inlineData[mod],other=inlineData[mod==='T'?'R':'T']
 let color=null
 for(const m of text.matchAll(/§[^\n]|£(?:[TR]:)?[\w.-]+£?|\n|[^\S\n]+|[^\s§£]+|./gu)){
  const str=m[0]
  if(str[0]==='§'&&(str[1]==='!'||data.colors[str[1]]||other.colors[str[1]])){
   color=data.colors[str[1]]||other.colors[str[1]]||null
   continue
  }
  if(str[0]==='£'){
   const key=str.slice(1).replace(/£$/,'')
   const source=key[1]===':'?inlineData[key[0]]:data
   const id=key.split(':').pop()
   const url=source.icons[id]||source.icons[source.aliases[id]]
   if(typeof url==='string'){yield {im:glyph(url)};continue}
  }
  yield {str,color}
 }
}
function inlineLines(c,l,s,mod){
 const lines=[]
 let line,word=[],width=0,gap=0
 function newline(){
  line={width:0,runs:[]};lines.push(line);gap=0
 }
 function add(run){
  line.runs.push(run);line.width+=run.width
 }
 function flush(){
  if(!word.length)return
  if(line.width&&line.width+gap+width>l.w)newline()
  if(gap&&line.width)add({width:gap})
  for(const run of word){
   if(run.width<=l.w)add(run)
   else for(const str of run.str){
    const w=c.measureText(str).width
    if(line.width&&line.width+w>l.w)newline()
    add({str,width:w,color:run.color})
   }
  }
  word=[];gap=width=0
 }
 newline()
 for(const run of fragments(l.text,mod)){
  if(run.str==='\n'){flush();newline();continue}
  if(run.str&&/^\s/.test(run.str)){flush();gap+=c.measureText(run.str).width;continue}
  run.width=run.im?Math.min(l.w,s*1.12):c.measureText(run.str).width
  if(width+run.width>l.w)flush()
  word.push(run);width+=run.width
 }
 flush()
 return lines
}
function paintLine(c,l,line,y,s){
 let x=(l.w-line.width)*(l.align==='center'?.5:l.align==='right'?1:0)
 c.textAlign='left'
 for(const {str,color,im,width} of line.runs){
  if(im?.naturalWidth){
   const ratio=Math.min(width/im.width,s*Math.min(l.line,1.12)/im.height)
   const w=im.width*ratio,h=im.height*ratio
   c.drawImage(im,x+(width-w)/2,y-h/2,w,h)
  }else if(str){
   c.fillStyle=color||l.color
   if(l.shadow)c.strokeText(str,x,y)
   c.fillText(str,x,y)
  }
  x+=width
 }
}
function inlineControls(root,input){
 const mod=p.mod,colors=inlineData[mod].colors
 const tools=node('div',root,null,'inline-tools')
 const palette=node('div',tools,null,'ink')
 function replace(start,end,value,offset,length){
  input.focus()
  input.setRangeText(value,start,end)
  input.setSelectionRange(start+offset,start+offset+length)
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.dispatchEvent(new Event('change'))
 }
 function tint(key){
  let a=input.selectionStart,b=input.selectionEnd
  const val=input.value
  if(a===b&&!key)return notice('Выделите фразу для сброса цвета')
  const codes=/§[^\n]/g
  function active(end){
   let k='!'
   for(const [code] of val.slice(0,end).matchAll(codes))if(colors[code[1]]||code[1]==='!')k=code[1]
   return k
  }
  const text=val.slice(a,b).replace(codes,t=>colors[t[1]]||t[1]==='!'?'':t)
  if(a!==b&&val[a-2]==='§'&&colors[val[a-1]]&&val.slice(b,b+2)==='§!'){
   a-=2;b+=2
  }
  const before=active(a),restore=active(b),chosen=key||'!'
  const prefix=chosen===before?'':'§'+chosen
  const suffix=chosen===restore?'':'§'+restore
  replace(a,b,prefix+text+suffix,prefix.length,text.length)
 }
 for(const [key,color] of Object.entries(colors)){
  const swatch=button(palette,'',()=>tint(key))
  swatch.title='§'+key+' · '+color
  swatch.setAttribute('aria-label',swatch.title)
  swatch.style.backgroundColor=color
 }
 const actions=row(tools)
 button(actions,'Снять цвет',()=>tint(null))
 button(actions,'+ Иконка',()=>{
  const a=input.selectionStart,b=input.selectionEnd
  const body=dialog('Иконка в тексте')
  const source=node('select',body)
  source.add(new Option('The New Order','T'));source.add(new Option('Red Flood','R'));source.value=mod
  const search=node('input',body);search.type='search';search.placeholder='Поиск по имени или коду'
  const grid=node('div',body,null,'glyph-list')
  function show(){
   grid.replaceChildren()
   const {icons,aliases}=inlineData[source.value]
   const tags=new Map()
   for(const [alias,id] of Object.entries(aliases))tags.set(id,(tags.get(id)||'')+' '+alias)
   const q=search.value.trim().toLowerCase()
   for(const [id,url] of Object.entries(icons)){
    if(!(id+(tags.get(id)||'')).toLowerCase().includes(q))continue
    const btn=button(grid,'',()=>{
     const code='£'+source.value+':'+id+'£'
     $('modal').close()
     replace(a,b,code,code.length,0)
    })
    btn.title=id
    const img=node('img',btn);img.loading='lazy';img.alt=id;img.src=url
   }
   if(!grid.childElementCount)node('small',grid,'Нет совпадений')
  }
  search.oninput=source.onchange=show;show();search.focus()
 })
 node('small',tools,'Выделите фразу и выберите цвет. Для иконки поставьте курсор в текст.')
}
