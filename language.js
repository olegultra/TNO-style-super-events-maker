// Translate interface labels only. Project text, user filenames and asset names stay unchanged.
const words=new Map(`СУПЕРИВЕНТ|SUPER EVENT
РЕДАКТОР|EDITOR
Стандарт|Standard
Событие слева|Event on left
С газетой|With newspaper
Все панели|All panels
С картой|With map
Расширенный|Expanded
Игровое окно RF|In-game RF
Восстановить макет|Reset layout
Мои шаблоны|My templates
Открыть|Open
Сохранить|Save
Экспорт PNG|Export PNG
Слои|Layers
Ресурсы|Assets
Заменять выбранное|Replace selection
+ Текст|+ Text
+ Фото|+ Image
Слой|Layer
Панель|Panel
Кадр|Crop
Привязка|Snap
Описание министра|Minister details
Добавить описание министра|Add minister details
Связанный министр|Linked minister
Портрет и должность из кабинета|Use portrait and role from cabinet
Ширина поля|Box width
Высота поля|Box height
По высоте текста|Fit to text
Редактировать описание|Edit description
Шапка газеты|Newspaper masthead
Исходная|Original
Без шапки|No masthead
Своя шапка|Custom masthead
Загрузить свою шапку|Upload masthead
Параметр…|Modifier…
Второй лидер|Second leader
Эффекты|Effects
Настроить эффекты|Edit effects
Добавить эффект|Add effect
Добавить описание|Add description
Нумерация духов и описаний|Number spirits and descriptions
Перемещение|Pan
Вписать|Fit
Параметры|Properties
Настройки холста|Canvas settings
Государство|Country
Суперивент|Super event
Прогресс фокуса|Focus progress
Национальные духи|National spirits
Кабинет министров|Cabinet
Экономика|Economy
Газета|Newspaper
Биография лидера|Leader biography
Описание духа|Spirit description
Карта|Map
Свободные слои|Custom layers
Лидер|Leader
Флаг|Flag
Рамка портрета|Portrait frame
Фон дипломатии|Diplomacy background
Знак идеологии|Ideology icon
Эмблема|Emblem
Фракция|Faction
Имя лидера|Leader name
Стекло диаграммы|Pie overlay
Популярность партий|Party popularity
Правящая партия|Ruling party
Идеология|Ideology
Субидеология|Subideology
Выборы|Elections
Знак фокуса|Focus icon
Национальный фокус|National focus
Иллюстрация|Illustration
Окно события|Event frame
Затемнение|Shade
Заголовок|Title
Цитата|Quote
Кнопка|Button
Выполнение|Completion
Масштаб панели|Panel scale
Показать панель|Show panel
Перетащите за нижний правый угол для изменения размера.|Drag the lower right corner to resize.
↑ Выше|↑ Forward
↓ Ниже|↓ Backward
Копия|Duplicate
Скрыть|Hide
Удалить|Delete
Вернуть к шаблону|Reset to template
Содержание|Content
Шрифт|Font
Кегль|Size
Цвет|Color
Выравнивание|Alignment
Слева|Left
Центр|Center
Справа|Right
Интервал|Spacing
Уменьшать до рамки|Shrink to fit
Тень|Shadow
Курсив|Italic
Ширина|Width
Высота|Height
Непрозрачность|Opacity
Выбрать всю панель|Select panel
Выбрать из ресурсов|Browse assets
Заменить из файла|Replace from file
Вписывание|Image fit
Заполнить|Cover
Вместить|Contain
Растянуть|Stretch
Приближение|Zoom
Сдвиг X|Offset X
Сдвиг Y|Offset Y
Оформить как фотографию|Photo frame
Наклон фото, °|Photo tilt, °
Сбросить кадр|Reset crop
В режиме «Кадр» перетаскивайте фото и вращайте колесо.|In Crop mode drag to position, scroll to zoom.
Прогресс, %|Progress, %
Заливка|Fill
Нормализовать до 100%|Normalize to 100%
Обнулить|Clear
Холст|Canvas
Загрузить текстуру газеты|Upload newspaper texture
Стандартная текстура|Default texture
Только текстура без содержимого|Texture only
Загрузить фон|Upload background
Размещение фона|Background fit
Заменить фон|Change background
Убрать изображение фона|Remove background image
Цвет фона|Background
Прозрачный фон|Transparent background
По границам панелей|Fit to panels
Новый проект|New project
Сохраните проект в файл, чтобы перенести его на другое устройство.|Save the project file to transfer it to another device.
События|Events
Идеологии|Ideologies
Флаги|Flags
Лидеры|Leaders
Министры|Ministers
Фокусы|Focuses
Духи|Spirits
Новости|News
Интерфейс|Interface
Шаблон RF|RF template
Сферы|Spheres
Плитки|Tiles
Шапки газет|Mastheads
Эмблемы|Emblems
Весь холст|Full canvas
Запомнить текущий макет|Save current layout
Шаблоны сохраняются в этом браузере вместе с изображениями. Для переноса используйте файл .se.|Templates include images and stay in this browser. Use .se files for transfers.
Пакетный экспорт|Batch export
Выберите несколько проектов .se для сохранения их изображений в одном ZIP.|Select multiple .se files to export as a single ZIP.
Собрать ZIP|Create ZIP
Проект восстановлен|Project restored
Изменено|Modified
Автосохранено|Autosaved
PNG создан|PNG created
Текст выходит за рамку|Text overflow
Двойной щелчок для правки|Double-click to edit
Управление|Controls
Двойной щелчок — изменить текст или фото. Перетащите угол рамки для масштаба. Shift при изменении размера сохраняет пропорции.|Double-click to edit text or replace images. Drag the corner to resize. Hold Shift to maintain aspect ratio.
Колесо меняет масштаб вида. В режиме «Кадр» оно приближает фото. Средняя кнопка перемещает вид.|Scroll to zoom the canvas or crop. Middle-drag to pan.
Пробел показывает редактируемые области. Shift при перетаскивании перемещает панель. Стрелки сдвигают выделение.|Hold Space to highlight fields. Shift-drag to move a panel. Nudge with arrow keys.
Ctrl+Z / Ctrl+Y — история. Ctrl+D — копия. Ctrl+S — файл проекта. Ctrl+V — вставка фото.|Ctrl+Z / Ctrl+Y history. Ctrl+D duplicate. Ctrl+S save project. Ctrl+V paste image.
Смена макета возвращает стандартные панели к шаблону. Сохраняются совместимые тексты, изображения и свободные слои. Действие можно отменить.|Changing the layout resets standard panels. Compatible text, images and custom layers are kept. You can undo this action.`.split('\n').map(s=>s.split('|')))
let english=false
const original=new WeakMap()
function translate(root){
 if(root.nodeType===3){
  if(root.parentElement?.closest('textarea,script,#gallery'))return
  const src=original.get(root)||root.data
  const result=english?src.replace(/^([\s▾▸▧◕▭▰]*(?:Т )?)(.*?)(\s*)$/u,(_,pre,s,post)=>{
   const key=(pre+s).trim()
   if(words.has(key))return (pre+s).replace(key,words.get(key))+post
   return pre.replace('Т ','T ')+(words.get(s)||s)+post
  }):src
  if(result!==root.data){original.set(root,src);root.data=result}
 }else for(const c of root.childNodes)translate(c)
}
$('lang').onclick=()=>{
 english=!english
 $('lang').textContent=english?'RU':'EN'
 $('query').placeholder=english?'Search filenames':'Поиск по имени файла'
 translate(document.body)
}
new MutationObserver(list=>{
 if(english)for(const m of list)for(const n of m.addedNodes)translate(n)
}).observe(document.body,{subtree:true,childList:true})
