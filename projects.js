// Store independently editable projects as reusable local templates.
async function records(method,...args){
 const base=await db
 return new Promise((resolve,reject)=>{
  const tx=base.transaction('projects',method.startsWith('get')?'readonly':'readwrite')
  const q=tx.objectStore('projects')[method](...args)
  tx.oncomplete=()=>resolve(q.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function libraryError(e){notice(e.message||'Ошибка хранилища')}
$('projects').onclick=async()=>{
 const root=dialog('Мои шаблоны')
 const name=node('input',root);name.placeholder='Название композиции';name.maxLength=80
 const list=node('div',root)
 async function populate(){
  list.replaceChildren()
  const keys=(await records('getAllKeys')).filter(k=>k.startsWith('user/'))
  for(const key of keys){
   const r=row(list)
   button(r,key.slice(5),async()=>{
    try{readProject(await records('get',key));change();$('modal').close()}catch(e){libraryError(e)}
   }).title='Открыть копию'
   const del=button(r,'×',async()=>{
    if(!confirm('Удалить сохранённый шаблон «'+key.slice(5)+'»?'))return
    await records('delete',key);populate()
   })
   del.style.flex='0 0 34px'
  }
 }
 const save=button(root,'Запомнить текущий макет',async()=>{
  if(!name.value.trim())return name.focus()
  const k='user/'+name.value.trim()
  try{
   if(await records('getKey',k)&&!confirm('Заменить существующий шаблон?'))return
   await records('put',p,k);name.value='';await populate();notice('Шаблон сохранён')
  }catch(e){libraryError(e)}
 })
 root.insertBefore(save,list)
 node('p',root,'Шаблоны сохраняются в этом браузере вместе с изображениями. Для переноса используйте файл .se.')
 node('hr',root)
 node('h3',root,'Пакетный экспорт')
 node('p',root,'Выберите несколько проектов .se для сохранения их изображений в одном ZIP.')
 const files=node('input',root);files.type='file';files.accept='.se,.json';files.multiple=true
 const log=node('p',root)
 const run=button(root,'Собрать ZIP',async()=>{
  if(!files.files.length)return files.click()
  run.disabled=true
  try{
   const queue=[]
   for(const f of files.files){
    log.textContent='Обработка '+f.name
    const a=JSON.parse(await f.text())
    validateProject(a)
    const blob=await png(a,1,null,true)
    queue.push([String(queue.length+1).padStart(3,'0')+'-'+f.name.replace(/\.[^.]+$/,'')+'.png',new Uint8Array(await blob.arrayBuffer())])
   }
   download(zip(queue),'SuperEvents.zip')
   log.textContent='Готово · '+queue.length+' PNG'
  }catch(e){log.textContent='Проверьте файл проекта. '+e.message}
  finally{run.disabled=false}
 })
 try{await populate()}catch{save.disabled=true;list.textContent='Локальное хранилище недоступно'}
}
// ZIP store, UTF-8 filenames. PNG data is already compressed.
function zip(files){
 const table=Uint32Array.from({length:256},(_,i)=>{
  for(let n=0;n<8;n++)i=(i>>>1)^((i&1)?0xedb88320:0)
  return i
 })
 const local=[],central=[]
 let offset=0,size=0
 const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 for(const [name,data] of files){
  let crc=-1
  for(const b of data)crc=table[(crc^b)&255]^(crc>>>8)
  const path=new TextEncoder().encode(name)
  const common=[20,0,0,8,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(path.length),0,0]
  const head=new Uint8Array([80,75,3,4,...common,...path])
  const dir=new Uint8Array([80,75,1,2,20,0,...common,...Array(10).fill(0),...u32(offset),...path])
  local.push(head,data);central.push(dir)
  offset+=head.length+data.length;size+=dir.length
  if(offset+size>=4294967295||files.length>=65535)throw Error('Разделите файлы на несколько архивов')
 }
 return new Blob([...local,...central,new Uint8Array([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(size),...u32(offset),0,0])],{type:'application/zip'})
}
