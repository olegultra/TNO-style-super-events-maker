const ideologies={
 T:'Коммунизм|Социализм|Прогрессивизм|Либерализм|Либерал-консерватизм|Консерватизм|Патернализм|Деспотизм|Ультранационализм|Фашизм|Национал-социализм',
 R:'Акселерационизм|Анархизм|Авангардный социализм|Народный социализм|Ревизионистский социализм|Прогрессивизм|Либерализм|Консерватизм|Правый авторитаризм|Деспотизм|Реакционизм'
}
const groups={country:'Государство',event:'Суперивент',progress:'Прогресс фокуса',spirits:'Национальные духи',cabinet:'Кабинет министров',economy:'Экономика',news:'Газета',bio:'Биография лидера',detail:'Описание духа',minister:'Описание министра',second:'Второй лидер',map:'Карта',free:'Свободные слои'}
const imageLayer=(name,src,x,y,w,h,extra={})=>({name,src,x,y,w,h,type:'image',fit:'cover',zoom:1,dx:0,dy:0,...extra})
const textLayer=(name,x,y,w,h,size,font='Bomb',align='left',color='#ffffff',text=name)=>({name,x,y,w,h,size,font,align,color,text,type:'text',line:1.12})
function focusOrigin(mod){return mod==='T'?{x:251,y:207}:{x:255,y:299}}
function template(mod,layout){
 const T=mod==='T', dark='#b2c9c2',white=T?'#ffffff':'#fefefe',font=T?'Bomb':'Futura',accent=T?'#59c7c2':'#c99833'
 const p={mod,layout,w:0,h:0,bg:'#000000',groups:[]}
 let g
 function group(id,x,y,visible=true){
  g={id,name:groups[id],x,y,scale:1,visible,items:[]};p.groups.push(g)
 }
 const put=l=>(g.items.push(l),l)
 const pic=(...args)=>put(imageLayer(...args))
 const frame=(name,src,x,y,w,h)=>pic(name,src,x,y,w,h,{decor:true,fit:'stretch'})
 const txt=(...args)=>put({...textLayer(...args),auto:true})
 const icon=(name,x,y,w,category,src='')=>pic(name,src,x,y,w,w,{fit:'contain',category})
 const box=(name,x,y,w,h,color,stroke)=>put({type:'box',name,x,y,w,h,color,stroke,decor:true})
 const keys=Object.keys(colors[mod]).filter(k=>!/_\d$/.test(k))
 if(T)keys.reverse()
 const pie=(x,y)=>{
  put({type:'pie',name:'Популярность партий',x:x+4,y:y+4,w:63,h:63,parts:keys.map((k,i)=>({name:ideologies[mod].split('|')[i],color:colors[mod][k],value:i===(T?1:3)?100:0}))})
  frame('Стекло диаграммы',mod+'pol_piechart_overlay',x,y,71,71)
 }
 group('country',0,0)
 if(T){
  pic('Флаг','flag_unknown',23,9,82,52,{category:'Флаги'})
  pic('Лидер','leader_unknown',5,73,117,156,{category:'Лидеры'})
  frame('Фон дипломатии','TClassic',0,0,519,234)
  icon('Знак идеологии',144,4,64,'Идеологии','Idea')
  icon('Эмблема',456,9,54,'Эмблемы')
  ;['Государство','Фракция','Имя лидера'].forEach((s,i)=>txt(s,212,11+i*17,242,17,14))
  pie(141,81)
  ;['Правящая партия','Идеология','Выборы'].forEach((s,i)=>txt(s,236,[89,111,135][i],270,20,15,'Aldrich','left',dark))
  icon('Знак фокуса',144,160,62,'Фокусы','Goal')
  txt('Национальный фокус',234,180,272,25,18,'Aldrich','center',dark)
 }else{
  // Legacy RF header begins seven pixels below the top of the composition.
  pic('Флаг','flag_unknown',35,56,82,50,{category:'Флаги'})
  pic('Лидер','leader_unknown',18,167,115,154,{category:'Лидеры'})
  frame('Дипломатия','RLayer3',0,7,544,327)
  icon('Знак идеологии',150,52,64,'Идеологии','RUnknownIdeology')
  ;['Государство','Фракция','Имя лидера'].forEach((s,i)=>txt(s,220,[49,80,97][i],260,17,13,font,'left',white))
  ;['Стабильность','Поддержка войны'].forEach((s,i)=>txt(s,495,66+i*34,34,15,12,font,'center',white,'50%'))
  pie(154,173)
  ;['Правящая партия','Идеология','Субидеология','Выборы'].forEach((s,i)=>txt(s,241,[171,188,205,223][i],275,17,13,font,'left',white))
  icon('Знак фокуса',153,249,74,'Фокусы','RUnknownFocus')
  txt('Национальный фокус',254,277,240,20,15,font,'center',white)
 }
 group('progress',0,0,false)
 put({type:'bar',name:'Выполнение',x:0,y:0,w:239,h:8,value:50,mod})
 group('event',0,0)
 if(T){
  pic('Иллюстрация','Antarctica',8,53,572,390,{category:'События'})
  frame('Окно события','superevent_new',0,0,588,504)
  txt('Заголовок',45,15,500,24,19,'Aldrich','center',dark,'Название события')
  txt('Цитата',120,309,455,120,19,font,'right',white,'Цитата\n— Автор')
  txt('Кнопка',194,459,200,26,19,font,'center',white,'Продолжить').shadow=true
 }else if(layout==='native'){
  frame('Игровая рамка','RNative',0,0,621,509)
  pic('Иллюстрация','superevent_unknown',40,48,543,288,{category:'События'})
  frame('Подтверждение','RButton',73,529,477,107)
  txt('Заголовок',165,348,290,20,15,'Bold','center',white,'Название события')
  txt('Цитата',85,390,450,78,14,font,'center',white,'Цитата\n— Автор')
  txt('Кнопка',160,580,300,20,15,'Bold','center',white,'Продолжить')
 }else{
  pic('Иллюстрация','superevent_unknown',17,24,443,228,{category:'События'})
  frame('Окно события','RLayer5',0,0,477,476)
  txt('Заголовок',147,263,182,22,14,'Bold','center',white,'Название события').italic=true
  txt('Цитата',50,324,374,60,14,font,'center',white,'Цитата\n— Автор')
  txt('Кнопка',94,442,286,22,14,'Bold','center',white,'Продолжить').italic=true
 }
 group('spirits',0,0,false)
 if(!T)box('Подложка',0,0,534,92,'#100d09',accent)
 frame('Панель духов',T?'Tspirits':'Rdiplo_nat_spirits_bg',0,0,T?520:534,T?111:92)
 if(!T)txt('Духи',4,13,140,18,14,font,'center')
 for(let i=0;i<8;i++)icon('Дух '+(i+1),14+i*62,T?32:24,58,'Духи').slot=i+1
 group('cabinet',0,0,false)
 box('Основа',0,0,520,122,T?'#101717':'#161009',accent)
 frame('Панель министров',mod+'CabHeader',3,1,518,T?24:35)
 frame('Эмблема правительства',mod+'CabSeal',12,T?4:5,T?24:38,T?18:26)
 txt('Правительство',T?43:58,T?4:8,320,T?19:22,T?16:18,font,'left',T?dark:white)
 ;['Премьер','Дипломатия','Экономика','Безопасность','Оборона','Разведка'].forEach((s,i)=>{
  const fallback=T?'TCabEmpty':i===5?'Rintel_minister':'Rpolitical_advisor'
  pic('Министр '+(i+1),fallback,12+i*84,T?28:37,72,T?70:62,{category:'Министры',photo:false,fit:'contain',fallback})
  txt(s,6+i*84,99,84,18,13,font,'center',white).office=i+1
 })
 group('economy',0,0,false)
 if(T)frame('Рамка экономики','Tdiplo_econ_bg',0,0,255,70)
 else box('Рамка экономики',0,0,255,70,'#180f08',accent)
 txt('Экономика',16,15,110,24,16,font)
 icon('Система',120,12,50,T?'Экономика':'Идеологии')
 pic('Сфера','',165,7,86,60,{category:T?'Сферы':'Идеологии',fit:'contain'})
 group('news',0,0,false)
 if(T){
  frame('Выпуск','news_event',0,0,528,595)
  pic('Фото','Antarctica',27,140,161,420,{category:'Новости'})
  frame('Маска','news_event_overlay',27,140,161,420)
  txt('Заголовок газеты',31,101,460,32,21,'Type','center','#15120d')
  txt('Текст новости',195,148,310,340,15,'Type','left','#15120d')
  frame('Вариант','event_option_entry',165,496,352,52)
  txt('Реакция',172,510,338,30,15,'Type','center','#15120d')
 }else{
  frame('Выпуск','RBackground',0,0,471,715)
  pic('Фото','Antarctica',51,81,356,137,{category:'Новости'})
  frame('Маска','RGFX_event_news_pic_overlay',51,81,358,139)
  txt('Заголовок газеты',38,233,388,28,17,'Type','center','#111111')
  txt('Текст новости',35,262,395,306,13,'Type','left','#111111')
  frame('Вариант','Revent_option_background',89,587,289,68)
  txt('Реакция',98,613,270,25,15,font,'center')
 }
 group('second',0,0,false)
 const portraitWidth=T?126:128,portraitHeight=T?166:164
 pic('Второй портрет','leader_unknown',T?5:7,T?5:4,T?117:115,T?156:154,{category:'Лидеры'})
 frame('Рамка портрета',T?'TClassic':'RLayer3',0,0,portraitWidth,portraitHeight).slice=T?[0,68,126,166]:[11,156,128,164]
 box('Подпись',0,portraitHeight,portraitWidth,41,T?'#0c1517':'#161009',accent)
 icon('Идеология лидера',4,portraitHeight+4,33,'Идеологии',T?'Idea':'RUnknownIdeology')
 txt('Второй лидер',40,portraitHeight+6,portraitWidth-44,32,13,font,'center',white,'Премьер-\nминистр')
 const gold=T?'#dcda50':'#eec57e',body=T?'#c3b091':white
 for(const id of ['bio','detail','minister']){
  group(id,0,0,false)
  const bio=id==='bio',minister=id==='minister',tall=bio&&!T&&layout==='expanded'
  const w=tall?370:520,h=tall?489:bio?184:254
  box('Подсказка',0,0,w,h,T?'#061215':'#110e0a',accent)
  if(T)frame('Контур','Ttno_politics_misc_rectangle',0,0,w,h)
  if(tall)frame('Окантовка','RInfo',0,0,w,h)
  if(bio){
   g.bio=true;g.linked=true
   txt('Название',16,11,w-32,24,20,font,'left',gold,'Имя лидера').sourceName='Имя лидера'
   txt('Должность',16,40,52,21,15,T?'Aldrich':font,'left',T?dark:white,'Лидер')
   pic('Малый флаг','flag_unknown',72,41,26,16,{category:'Флаги',sourceName:'Флаг'})
   txt('Страна',104,40,w-120,21,15,T?'Aldrich':font,'left',gold,'Государство').sourceName='Государство'
   box('Разделитель',16,66,136,2,T?dark:white).dashed=true
   txt('Описание',16,77,w-32,h-92,15,T?'Aldrich':font,'left',body,'')
  }else{
   if(minister){
    g.minister=1;g.linkIcon=true
    pic('Портрет министра','leader_unknown',14,7,64,66,{category:'Министры',fit:'contain'})
    txt('Название',89,13,w-106,26,20,font,'left',gold,'Имя министра')
    txt('Должность',89,43,w-106,21,15,T?'Aldrich':font,'left',T?dark:white,'Премьер')
   }else{
    g.spirit=1;g.linkIcon=true
    icon('Эмблема духа',26,10,60,'Духи')
    txt('Название',98,24,w-112,30,20,font,'left',gold,'Национальный дух')
   }
   box('Разделитель',16,78,136,2,T?dark:white).dashed=true
   put({name:'Эффекты',type:'effects',mod,x:16,y:87,w:w-32,h:76,rows:[effectRow(0,mod),effectRow(1,mod),effectRow(2,mod)]})
   txt('Описание',16,174,w-32,68,15,T?'Aldrich':font,'left',body,minister?'Введите описание министра':'Введите описание национального духа')
  }
 }
 group('map',0,0,false)
 pic('Карта','',23,26,483,277,{category:'Новости'})
 if(T)frame('Рамка карты','Ttno_politics_misc_rectangle',0,0,529,329)
 else frame('Рамка карты','RMap',0,0,529,329)
 group('free',0,0)
 arrange(p,layout,true)
 return p
}
function arrange(p,layout,initial=false){
 const T=p.mod==='T',wide=layout==='wide',paper=layout==='paper',full=layout==='full'
 p.layout=layout
 const split=T?540:560,top=T?250:338
 const coords={minister:full?[0,top+440]:[0,top+430],second:full?[1140,T?610:725]:[0,top],map:[0,top+440],country:[0,0],event:[split,T?82:0],news:[0,top],spirits:[0,top],cabinet:[0,top+116],economy:[split,0],bio:[0,top+246],detail:[0,top+432]}
 if(!T)coords.economy=[split,480]
 if(!T&&layout==='base')coords.event=[538,219]
 if(paper&&!T)Object.assign(coords,{country:[18,0],event:[243,333],news:[756,47],economy:[0,340]})
 if(wide)Object.assign(coords,{event:[0,0],country:[T?600:490,0],news:[T?600:490,top],spirits:[T?600:490,top],economy:[0,T?510:480]})
 if(full)Object.assign(coords,{news:[1140,0],event:[split,82],detail:[split,600],bio:[0,top+248],economy:[split,0]})
 const map=layout==='map',extra=layout==='expanded'
 if(map||extra){
  if(!T)Object.assign(coords,extra?{country:[38,0],event:[11,352],map:[480,493],news:[996,44],bio:[625,4]}:{country:[38,0],event:[535,351],map:[11,470],news:[1012,45]})
  else Object.assign(coords,{map:[0,top],news:[1140,0],bio:[540,600]})
 }
 for(const g of p.groups){
  if(!T&&(map||extra)){
   if(g.id==='country'||g.id==='progress')g.scale=1.05
   if(g.id==='event')g.scale=.985
  }
  if(coords[g.id])[g.x,g.y]=coords[g.id]
  if(g.id==='progress'){
   const c=p.groups[0];g.x=c.x+focusOrigin(p.mod).x*c.scale;g.y=c.y+focusOrigin(p.mod).y*c.scale
  }
  if(initial)g.visible=full&&g.id!=='map'||(map||extra)&&['news','map'].includes(g.id)||extra&&g.id==='bio'||['country','event','free'].includes(g.id)||paper&&g.id==='news'
 }
 ;[p.w,p.h]=layout==='native'?[1185,640]:map||extra?(T?[1680,860]:[1489,830]):full?[1680,top+704]:paper?(T?[1136,850]:[1249,821]):wide?(T?[1132,510]:[1040,480]):T?[1136,592]:[1024,698]
}
