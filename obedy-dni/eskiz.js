(function(){
// Меню: свежий menu.json рядом, если не вышло — вшитый снимок
var EMB=JSON.parse(document.getElementById('menu-data').textContent);
fetch('menu.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(m){go(m&&m.days&&m.days.length?m:EMB)},function(){go(EMB)});
function go(M){

// ВРЕМЕННО: цены комплексов за персону — заглушки до цифр кухни
var SET_PRICE={'Базовый':650,'Стандарт':700,'Комфорт':790,'Максимум':890};
var MIN_P=20;

// Цены поштучно — из каталога «для персонала» (CAT в pit.js), см. sootvetstviya.md
var PRICE={
'Рассольник «Ленинградский» со сметаной':185,
'Щи из свежей капусты':185,
'Борщ со сметаной':165,
'Уха по-фински':185,
'Солянка сборная мясная':185,
'Харчо с говядиной':205,
'Куриный суп с грибами':185,
'Суп куриный с лапшой':165,
'Грибной крем-суп':195,
'Биточек из говядины с гречкой и томатным соусом':255,
'Лосось с рисом, сливочным соусом и шпинатом':335,
'Пюре с куриной котлетой и томатным соусом':265,
'Паста с креветками':305,
'Бифштекс куриный с картофельным пюре':265,
'Спагетти со сливочно-грибным соусом и куриным филе':225,
'Стейк из курицы с овощами гриль':355,
'Салат из свежих огурцов и томатов':155,
'Салат «Витаминный»':155,
'Салат из свежих овощей':155,
'Салат из свёклы с сыром и чесноком':155,
'Битые огурцы':155,
'Салат из свежих томатов с луком':155,
'Сэндвич с ветчиной и сыром':185,
'Компот':75
};

// Панорама дня: файл + доли ширины кусков на ленте (лево, право)
var PANO={};
// Постеры напитков «Каждый день»: название → файл в art/
var ART={
'Sportinia Energy G3':'sportinia-energy-g3',
'Sportinia Guarana Zero':'sportinia-guarana-zero',
'WK UP Zero Гранат-яблоко':'wk-up-zero-granat-yabloko',
'Sportinia L-Carnitine Ананас':'sportinia-l-carnitine-ananas',
'WK UP Zero Гуава-персик':'wk-up-zero-guava-persik',
'WK UP Zero Клубничный мохито':'wk-up-zero-klubnichnyy-mohito',
'WK UP Zero Шампань':'wk-up-zero-shampan',
'Фрукты в стакане':'frukty-v-stakane'
};

// Вертикальные карточки блюд дня (блюдо + паттерн из ингредиентов, Маша т.21 №1679): id блюда → blyuda/<id>.webp
var BL={'08ee9768-2252-491c-9411-fd15617cbe9c':1,'1106be59-2880-40c0-a39e-a5dea366ca3c':1,'2a9f9b22-90a3-405e-a85e-c36476d77557':1,'35b07186-8100-4f07-a613-b294dbc8df2f':1,'4060d5e8-ef0f-489e-a220-b542e42e44c7':1,'68ed2683-b472-46d7-9b02-93e40a6caced':1,'7e44c082-2627-48bd-860f-3ac62e217163':1,'bdf86e6a-e89b-4131-ad26-1dfe46426200':1,'c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':1,'e8cfd07c-a70c-4929-a988-0802f59c53b4':1,'ee78f336-fbdf-48ad-b318-1b0e41296b53':1,'f130b104-17cc-4b23-bf1a-552f047b0ff7':1};

var PART_T={soup:'Первое',main:'Второе',salad:'Салаты',bake:'Сэндвичи и выпечка',extra:'Десерты',drink:'Напитки'};
var ORDER=['soup','main','salad','bake','extra','drink'];
var WD=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
var WS=['вс','пн','вт','ср','чт','пт','сб'];
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

var IC={
cart:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
ok:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
plus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
minus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
dish:'<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v3.5L8 9v11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9l-2-2.5V3M8 13h8"/></svg>'
};

function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
function D(s){return new Date(s+'T00:00:00Z')}
function ddmm(s){return s.slice(8,10)+'.'+s.slice(5,7)}
function money(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'}
function num(x){return String(x).replace('.',',')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function kcal(x){return x.kbju&&x.kbju.kcal!=null?x.kbju.kcal:null}

// Сейчас по Москве (UTC+3); ?now=2026-12-03T10:00 — для проверки
var q=new URLSearchParams(location.search);
var nowMsk=q.get('now')?q.get('now').replace('T',' '):(function(){var d=new Date(Date.now()+3*3600e3);return ymd(d)+' '+pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())})();
var today=nowMsk.slice(0,10);

// Приём на день D закрывается в deadline предыдущего рабочего дня
var days=M.days.slice().sort(function(a,b){return a.date<b.date?-1:1});
days.forEach(function(d,i){
  var p=null;for(var j=i-1;j>=0;j--)if(days[j].workday){p=days[j].date;break}
  if(!p){var x=D(d.date);x.setUTCDate(x.getUTCDate()-1);p=ymd(x)}
  d.dl=p;d.open=d.workday&&d.dishes.length>0&&nowMsk<p+' '+M.deadline;
});
var tomorrow=(function(){var x=D(today);x.setUTCDate(x.getUTCDate()+1);return ymd(x)})();
var shown=days.filter(function(d){return d.date>today}).slice(0,14);
var cur=(shown.filter(function(d){return d.open})[0]||{}).date;
var cat='all',alc=null;
var cartSets={},cartDish={},persons={},vars={};
var hl=q.get('hl')||null;

var $=function(s){return document.querySelector(s)};
var elDays=$('[data-days]'),elCats=$('[data-cats]'),elBody=$('[data-body]');

function dayLabel(d){
  var w=D(d.date).getUTCDay(),s=WS[w].charAt(0).toUpperCase()+WS[w].slice(1)+' '+ddmm(d.date);
  return d.date===tomorrow?'Завтра, '+WS[w]+' '+ddmm(d.date):s;
}
function renderDays(){
  var h='',i=0;
  while(i<shown.length){
    var d=shown[i];
    if(!d.workday){
      var j=i;while(j+1<shown.length&&!shown[j+1].workday)j++;
      var a=D(shown[i].date).getUTCDay(),b=D(shown[j].date).getUTCDay();
      var lab=i===j?WS[a]+' '+ddmm(d.date):WS[a]+'–'+WS[b];
      h+='<div class="day day--off"><b>'+lab.charAt(0).toUpperCase()+lab.slice(1)+'</b><small>выходной</small></div>';
      i=j+1;continue;
    }
    var w=D(d.date).getUTCDay();
    if(!d.open)h+='<div class="day day--off"><b>'+dayLabel(d)+'</b><small>приём закрыт</small></div>';
    else h+='<button type="button" class="day'+(d.date===cur?' on':'')+'" data-day="'+d.date+'"><b>'+dayLabel(d)+'</b><small>'+WD[w]+'</small></button>';
    i++;
  }
  elDays.innerHTML=h;
}
function curDay(){return days.filter(function(d){return d.date===cur})[0]}
function head(){
  var d=curDay(),x=D(d.date),dl=D(d.dl);
  $('[data-mn-t]').textContent='Меню на '+WD[x.getUTCDay()]+', '+x.getUTCDate()+' '+MON[x.getUTCMonth()];
  $('[data-mn-dl]').innerHTML='Приём заказов — до <b>'+M.deadline+', '+WS[dl.getUTCDay()]+' '+ddmm(d.dl)+'</b>';
}
function renderCats(){
  var d=curDay(),h='<button type="button" data-cat="all"'+(cat==='all'?' class="on"':'')+'>Всё меню</button>';
  h+='<button type="button" data-cat="sets"'+(cat==='sets'?' class="on"':'')+'>Комплексы дня<small>'+base(d).length+'</small></button>';
  ORDER.forEach(function(p){
    var n=d.dishes.filter(function(x){return x.part===p}).length;
    if(n)h+='<button type="button" data-cat="'+p+'"'+(cat===p?' class="on"':'')+'>'+PART_T[p]+'<small>'+n+'</small></button>';
  });
  if(M.always.length)h+='<button type="button" data-cat="always"'+(cat==='always'?' class="on"':'')+'>Каждый день<small>'+M.always.length+'</small></button>';
  elCats.innerHTML=h;
}
function img(x,cls){
  return '<span class="'+cls+'"><img src="'+esc(x.photo)+'" alt="'+esc(x.name)+'" loading="lazy" onerror="this.parentNode.classList.add(\'noph\');this.remove()">'+IC.dish+'</span>';
}
function stepper(key,val){
  return '<div class="step step--s"><button type="button" data-st="'+key+'" data-d="-1" aria-label="Меньше">'+IC.minus+'</button><input value="'+val+'" inputmode="numeric" data-sti="'+key+'" aria-label="Количество"><button type="button" data-st="'+key+'" data-d="1" aria-label="Больше">'+IC.plus+'</button></div>';
}
// Комплексы: 4 карточки, в каждой «Вариант 1 / 2» — блюда линии 1 или 2 у Коли (Маша т.21 №1686); где второй линии нет — первая
function base(d){return d.sets.filter(function(s){return s.name.indexOf(' · вариант')<0})}
function pick(d,p,v){var a=d.dishes.filter(function(x){return x.part===p});return a.filter(function(x){return (x.line||1)===v})[0]||a[0]}
// Фото сервировки комплекса (Маша т.21 №1689): дата-комплекс-вариант → komplekt/<…>.webp
var KP={'2026-12-07-bazovyy-1':1,'2026-12-07-bazovyy-2':1,'2026-12-07-komfort-1':1,'2026-12-07-komfort-2':1,'2026-12-07-maksimum-1':1,'2026-12-07-maksimum-2':1,'2026-12-07-standart-1':1,'2026-12-07-standart-2':1};
var SLUG={'Базовый':'bazovyy','Стандарт':'standart','Комфорт':'komfort','Максимум':'maksimum'};
function pic(x){return BL[x.id]?{photo:'blyuda/'+x.id+'.webp',name:x.name}:x}
function setCard(d,s){
  var key=d.date+'|'+s.name,v=vars[key]||1,two=s.parts.some(function(p){return d.dishes.some(function(x){return x.part===p&&x.line===2})});
  var items=s.parts.map(function(p){return pick(d,p,v)}).filter(Boolean);
  var kc=items.reduce(function(a,x){return a+(kcal(x)||0)},0);
  var pr=SET_PRICE[s.name],n=persons[key]||MIN_P,kp=d.date+'-'+SLUG[s.name]+'-'+v;
  var inC=cartSets[key];
  var h='<article class="cx'+(hl===s.name?' hl':'')+'" data-set="'+esc(s.name)+'">';
  if(KP[kp])h+=img({photo:'komplekt/'+kp+'.webp',name:s.name},'cx__photo');
  else if(!PANO[d.date])h+='<div class="cx__pics">'+items.map(function(x){return img(pic(x),'cx__pic')}).join('')+'</div>';
  h+='<div class="cx__body"><div class="cx__top"><h3>'+esc(s.name)+'</h3>'+(kc?'<span class="cx__kc">'+kc+' ккал</span>':'')+'</div>';
  if(two)h+='<div class="cx__var">'+[1,2].map(function(i){return '<button type="button"'+(i===v?' class="on"':'')+' data-var="'+esc(key)+'" data-v="'+i+'">Вариант '+i+'</button>'}).join('')+'</div>';
  h+='<p class="cx__sub">'+esc(s.description)+'</p>';
  h+='<ul class="cx__list">'+items.map(function(x){return '<li><span>'+esc(x.name)+'</span><em>'+esc(x.weight)+'</em></li>'}).join('')+'</ul>';
  h+='<div class="cx__buy"><div class="cx__pr"><b>'+money(pr)+'</b><span>за персону</span></div>';
  h+='<div class="cx__tot">'+n+' чел. · <b>'+money(pr*n)+'</b></div>';
  h+='<div class="cx__row">'+stepper('s:'+key,n)+'<button type="button" class="btn btn--p'+(inC?' on':'')+'" data-tocart="s:'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button></div></div>';
  h+='</div></article>';
  return h;
}
function pano(d){
  var P=PANO[d.date];if(!P)return '';
  var h='<div class="pano" data-pano><div class="pano__in"><img src="'+P.src+'" srcset="'+P.src1+' 1200w, '+P.src+' 2400w" sizes="(max-width:600px) 720px, 1300px" alt="Блюда дня" width="2400" height="600"><div class="pano__v">';
  ORDER.forEach(function(p){
    var r=P.parts[p];if(!r)return;
    h+='<i data-pp="'+p+'" style="left:'+(r[0]?r[0]*100+'%':'-40px')+';right:'+(r[1]<1?(1-r[1])*100+'%':'-40px')+'"></i>';
  });
  return h+'</div></div></div>';
}
function paint(name){
  var el=document.querySelector('[data-pano]');if(!el)return;
  var s=name&&curDay().sets.filter(function(x){return x.name===name})[0];
  el.querySelectorAll('[data-pp]').forEach(function(v){v.classList.toggle('on',!!s&&s.parts.indexOf(v.dataset.pp)<0)});
  document.querySelectorAll('.cx[data-set]').forEach(function(c){c.classList.toggle('hl',!!s&&c.dataset.set===name)});
}
function dishCard(x,wide){
  var p=PRICE[x.name],k=x.kbju,kc=kcal(x),key='d:'+x.id,inC=cartDish[x.id];
  var h='<article class="ds'+(wide?' ds--w':'')+'">'+img(BL[x.id]?{photo:'blyuda/'+x.id+'.webp',name:x.name}:x,'ds__img')+'<div class="ds__body">';
  h+='<span class="ds__part">'+esc(x.partTitle)+'</span><h4 class="ds__name">'+esc(x.name)+'</h4>';
  h+='<div class="ds__meta"><span>'+esc(x.weight)+'</span>'+(kc!=null?'<span>'+kc+' ккал</span>':'')+'</div>';
  if(x.composition)h+='<p class="ds__comp">'+esc(x.composition)+'</p>';
  if(kc!=null&&k.p!=null)h+='<p class="ds__bju">Б '+num(k.p)+' · Ж '+num(k.f)+' · У '+num(k.c)+'</p>';
  h+='<div class="ds__row">';
  if(p)h+='<b class="ds__pr">'+money(p)+'</b><button type="button" class="it__cart'+(inC?' on':'')+'" data-tocart="'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button>';
  else h+='<span class="ds__pr ds__pr--q">цена по запросу</span><button type="button" class="it__cart" data-zp-open>Запросить</button>';
  h+='</div></div></article>';
  return h;
}
// «Каждый день» — у Коли теперь весь ассортимент (72): микро-строки по группам, открыта одна (Маша т.21 №1692)
function microRow(x){
  var p=PRICE[x.name],key='d:'+x.id,inC=cartDish[x.id],a=ART[x.name],ph=a?'art/'+a+'.webp':BL[x.id]?'blyuda/'+x.id+'.webp':x.photo;
  var h='<div class="mi">'+(ph?'<span class="mi__img"><img src="'+esc(ph)+'" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>':'');
  h+='<div class="mi__t"><b>'+esc(x.name)+'</b><small>'+esc(x.weight)+(p?' · '+money(p):'')+'</small></div>';
  if(p)h+='<button type="button" class="mi__b'+(inC?' on':'')+'" data-tocart="'+key+'" aria-label="В корзину">'+(inC?IC.ok:IC.plus)+'</button>';
  else h+='<button type="button" class="mi__q" data-zp-open>Запросить</button>';
  return h+'</div>';
}
function posterCard(x){
  var p=PRICE[x.name],key='d:'+x.id,inC=cartDish[x.id],a=ART[x.name];
  var h='<article class="ds ds--w">'+img(a?{photo:'art/'+a+'.webp',name:x.name}:x,'ds__img')+'<div class="ds__body">';
  h+='<span class="ds__part">'+esc(x.partTitle)+'</span><h4 class="ds__name">'+esc(x.name)+'</h4>';
  h+='<div class="ds__meta"><span>'+esc(x.weight)+'</span></div>';
  h+='<div class="ds__row">';
  if(p)h+='<b class="ds__pr">'+money(p)+'</b><button type="button" class="it__cart'+(inC?' on':'')+'" data-tocart="'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button>';
  else h+='<span class="ds__pr ds__pr--q">цена по запросу</span><button type="button" class="it__cart" data-zp-open>Запросить</button>';
  h+='</div></div></article>';
  return h;
}
function always(){
  var gs=ORDER.filter(function(p){return p!=='drink'&&M.always.some(function(x){return x.part===p})});
  if(gs.indexOf(alc)<0)alc=gs[0];
  var h='<div class="tabs alc">'+gs.map(function(p){return '<button type="button"'+(p===alc?' class="on"':'')+' data-alc="'+p+'">'+PART_T[p]+'<small>'+M.always.filter(function(x){return x.part===p}).length+'</small></button>'}).join('')+'</div>';
  h+='<div class="mis">'+M.always.filter(function(x){return x.part===alc}).map(microRow).join('')+'</div>';
  // напитки — постерами, как были, отдельным блоком ниже (Маша т.21 №1694, №1696)
  var dr=M.always.filter(function(x){return x.part==='drink'});
  if(dr.length)h+='<h3 class="mn__h">Напитки</h3><div class="als">'+dr.map(posterCard).join('')+'</div>';
  return h;
}
function renderBody(){
  var d=curDay(),h='';
  if(cat==='all'||cat==='sets'){
    if(cat==='all')h+='<h3 class="mn__h">Комплексы дня</h3>';
    h+=pano(d)+'<div class="cxs">'+base(d).map(function(s){return setCard(d,s)}).join('')+'</div>';
  }
  if(cat==='all'){
    h+='<h3 class="mn__h">Блюда дня поштучно</h3><div class="dss">'+ORDER.map(function(p){return d.dishes.filter(function(x){return x.part===p}).map(function(x){return dishCard(x,true)}).join('')}).join('')+'</div>';
  }else if(PART_T[cat]){
    h+='<div class="dss">'+d.dishes.filter(function(x){return x.part===cat}).map(function(x){return dishCard(x,true)}).join('')+'</div>';
  }
  if(cat==='all'||cat==='always'){
    if(cat==='all')h+='<h3 class="mn__h">Каждый день</h3>';
    h+=always();
  }
  elBody.innerHTML=h;
  paint(hl);
}
function all(){renderDays();head();renderCats();renderBody()}

document.addEventListener('click',function(e){
  var t;
  if(t=e.target.closest('[data-day]')){cur=t.dataset.day;cat='all';hl=null;all();return}
  if((t=e.target.closest('.cx[data-set]'))&&matchMedia('(hover:none)').matches&&!e.target.closest('button,input')){hl=hl===t.dataset.set?null:t.dataset.set;paint(hl);return}
  if(t=e.target.closest('[data-alc]')){alc=t.dataset.alc;renderBody();return}
  if(t=e.target.closest('[data-cat]')){cat=t.dataset.cat;renderCats();renderBody();return}
  if(t=e.target.closest('[data-var]')){vars[t.dataset.var]=+t.dataset.v;renderBody();return}
  if(t=e.target.closest('[data-st]')){
    var k=t.dataset.st.slice(2);
    persons[k]=Math.max(MIN_P,(persons[k]||MIN_P)+(+t.dataset.d));renderBody();return;
  }
  if(t=e.target.closest('[data-tocart]')){
    var v=t.dataset.tocart,id=v.slice(2);
    if(v[0]==='s')cartSets[id]=!cartSets[id];else cartDish[id]=!cartDish[id];
    renderBody();return;
  }
  if(e.target.closest('[data-zp-open]')){openZp();return}
  if(e.target.closest('[data-zp-x]')){$('[data-zp]').close();return}
  if(e.target.closest('[data-zp-send]')){$('[data-zp-form]').hidden=true;$('[data-zp-ok]').hidden=false;return}
});
elBody.addEventListener('mouseover',function(e){if(matchMedia('(hover:none)').matches)return;var t=e.target.closest('.cx[data-set]');paint(t?t.dataset.set:hl)});
elBody.addEventListener('mouseleave',function(){paint(hl)});
document.addEventListener('change',function(e){
  var t=e.target.closest('[data-sti]');if(!t)return;
  var k=t.dataset.sti.slice(2);persons[k]=Math.max(MIN_P,parseInt(t.value,10)||MIN_P);renderBody();
});
function openZp(){$('[data-zp-form]').hidden=false;$('[data-zp-ok]').hidden=true;$('[data-zp]').showModal()}
$('[data-zp]').addEventListener('click',function(e){if(e.target===this)this.close()});

if(!cur){elBody.innerHTML='<p class="lead">Меню на ближайшие дни ещё не опубликовано.</p>';renderDays();return}
// ?day=2026-12-07 — открыть день; ?hl=Базовый — подсветить комплекс на панораме; ?demo=1 — один комплекс в корзине и доп для вида; ?cat=… — открыть категорию; ?popup=1 — открыть попап
if(q.get('demo')){var d0=curDay(),s0=base(d0);cartSets[d0.date+'|'+s0[1].name]=true;persons[d0.date+'|'+s0[1].name]=35;}
if(q.get('cat'))cat=q.get('cat');
if(q.get('day')&&shown.some(function(d){return d.date===q.get('day')&&d.open}))cur=q.get('day');
all();
if(q.get('popup'))openZp();
}
})();
