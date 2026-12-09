(function(){
// На А+ заявка уходит в /_order.php, как у хабов; на превью (GH) — только экран успеха
var LIVE=/arenda-attrakcionov\.ru$/.test(location.hostname);
function lead(f){
  var g=function(n){var el=f.querySelector('[name="'+n+'"]');return el?el.value.trim():''},ph=f.querySelector('[name="phone"]');
  if(ph.value.replace(/\D/g,'').length<11){ph.classList.add('bad');ph.focus();return false}
  if(!LIVE)return true;
  var h1=document.querySelector('h1'),subject='Лендинг «'+(h1?h1.textContent.replace(/\s+/g,' ').trim():document.title)+'»: заявка';
  var text=['Страница: '+location.pathname,g('text')].filter(Boolean).join('\n').replace(/₽/g,'руб.').replace(/["'<>«»]/g,'');
  var body={tip:'phone',name:g('name'),name2:'',subject:subject,phone:ph.value,text:text,fav:0};
  fetch('/_order.php',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},credentials:'same-origin',
    body:Object.keys(body).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(body[k])}).join('&')}).catch(function(){});
  if(window.ym)window.ym(24366505,'reachGoal','pit_lead',{lp:location.pathname,form:f.matches('[data-zp-form]')?'popup':'zayavka'});
  try{if(window.Comagic&&Comagic.addOfflineRequest)Comagic.addOfflineRequest({name:g('name'),email:'',phone:ph.value,message:subject+'. '+text.replace(/\n/g,' ')})}catch(er){}
  return true;
}
// Маска телефона — как на прежней странице обедов (pit.js)
function phoneFmt(v){
  var raw=v,d;
  if(raw.indexOf('+7')===0)d=raw.slice(2).replace(/\D/g,'');
  else{d=raw.replace(/\D/g,'');if(/^[78]/.test(d)&&d.length>1)d=d.slice(1);else if(d==='7'||d==='8')d=''}
  d=d.slice(0,10);
  if(!d)return '';
  var r='+7 ('+d.slice(0,3);
  if(d.length>3)r+=') '+d.slice(3,6);
  if(d.length>6)r+='-'+d.slice(6,8);
  if(d.length>8)r+='-'+d.slice(8,10);
  return r;
}
[].forEach.call(document.querySelectorAll('main input[type="tel"]'),function(PH){
PH.addEventListener('input',function(){PH.classList.remove('bad');PH.value=phoneFmt(PH.value)});
PH.addEventListener('keydown',function(e){
  if(e.key!=='Backspace')return;
  var v=PH.value,p=PH.selectionStart;
  if(p!==PH.selectionEnd||p<1||/\d/.test(v.charAt(p-1)))return;
  e.preventDefault();
  var i=p-1;while(i>=0&&!/\d/.test(v.charAt(i)))i--;
  if(i<2){PH.value='';return}
  var before=v.slice(0,i).replace(/\D/g,'').length;
  PH.value=phoneFmt(v.slice(0,i)+v.slice(i+1));
  var c=0,pos=PH.value.length;
  for(var j=0;j<PH.value.length;j++){if(/\d/.test(PH.value.charAt(j))){c++;if(c===before){pos=j+1;break}}}
  PH.setSelectionRange(pos,pos);
});
});
// Меню: свежий menu.json рядом, если не вышло — вшитый снимок
var EMB=JSON.parse(document.getElementById('menu-data').textContent);
fetch('menu.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(m){go(m&&m.days&&m.days.length?m:EMB)},function(){go(EMB)});
function go(M){
// Заказ на завтра — до 15:00, а не до deadline Коли (Маша т.21 №1764); напитки — все, кроме энергетиков, бренды только на постерах не рисуем (№1765, №1816)
M.deadline='15:00';
// завтраки — по категории Коли (Маша т.21 №1791, выгрузка с №1798)
M.always.forEach(function(x){if(x.category==='breakfast'){x.part='breakfast';x.partTitle='Завтрак'}});
// подпись над названием — по категории: partTitle у Коли грубый (у роллов «Пирожок, сэндвич», у пирожков «Десерт»), Маша т.21 №1824
var LBL={soup:'Первое',main:'Второе',salad:'Салат',sandwich:'Сэндвич или ролл',bake:'Выпечка',bliny:'Блины',side:'Гарнир',dessert:'Десерт',bread:'Хлеб',sauce:'Соус',cutlery:'Приборы',drink:'Напиток',breakfast:'Завтрак'};
M.always.concat.apply(M.always,M.days.map(function(d){return d.dishes})).forEach(function(x){if(LBL[x.category])x.partTitle=LBL[x.category]});
M.always=M.always.filter(function(x){return x.part!=='drink'||!/Sportinia Energy|Sportinia Guarana|WK UP|[Ээ]нергет/.test(x.name)});
// шашлыки Коли (bbq-*) и соус к ним — не показываем, пока Коля не скажет (Маша т.3 №865)
M.always=M.always.filter(function(x){return !/^bbq/.test(x.category||'')&&!/шашлык/i.test(x.name)});

// Цены комплексов за персону — из приложения Коли (ABA FOOD), 04.12
var SET_PRICE={'Лёгкий':270,'Базовый':340,'Стандарт Хит':370,'Комфорт':440,'Максимум':520};
var MIN_P=1; // минимума нет — привезём и одну порцию (Маша т.21 №1724)

// Цены поштучно — из приложения Коли (kolya-ceny-1612.tsv), 04.12 после его переделки меню
var PRICE={
'Биточек из говядины с гречкой и томатным соусом':270,
'Битые огурцы':130,
'Бифштекс из курицы с запечённым картофелем и соусом BBQ':295,
'Бифштекс куриный с картофельным пюре':265,
'Блинчики с жульеном':225,
'Блинчики с сыром и ветчиной':225,
'Блинчики с творогом':170,
'Блины со сметаной':100,
'Борщ со сметаной':180,
'Булочка ванильная':50,
'Булочка с корицей':50,
'Бурито':230,
'Бутерброд с ветчиной':67,
'Бутерброд с сыром':75,
'ВОК с курицей':280,
'Вода питьевая без газа':70,
'Вода питьевая с газом':70,
'Гречка отварная':65,
'Грибной крем-суп':210,
'Картофель запечённый и бефстроганов':290,
'Картофель по-деревенски с соусом барбекю':160,
'Каша овсяная с сухофруктами':140,
'Каша пшеничная с орехами, курагой и ананасом':210,
'Каша пшённая молочная':170,
'Каша рисовая «Малибу»':160,
'Каша рисовая с ванильной грушей':170,
'Кетчуп':30,
'Компот из сухофруктов':60,
'Креветки с соусом «Том ям» и рисом':390,
'Куриный суп с грибами':170,
'Курица с соусом «Том ям» и рисом':310,
'Лазанья с говядиной':310,
'Лимонад «Черноголовка» Байкал':90,
'Лимонад «Черноголовка» Дюшес':90,
'Лимонад «Черноголовка» Оригинальный':90,
'Лимонад «Черноголовка» Тархун':90,
'Лосось с овощами гриль, молодым картофелем и соусом «Тар-Тар»':375,
'Лосось с рисом, сливочным соусом и шпинатом':310,
'Майонез':30,
'Макароны отварные':65,
'Морс «Лесные ягоды»':75,
'Морс вишнёвый':75,
'Морс клюквенный':75,
'Морс облепиховый':80,
'Мёд':40,
'Овощи гриль':180,
'Овощи на пару':210,
'Овсяная каша с карамелизированным бананом':190,
'Овсяная каша с яблоком и корицей':180,
'Омлет с соусом песто и вялеными томатами':220,
'Паста Карбонара':280,
'Паста с креветками':290,
'Пенне Арабьята':260,
'Пирожок с вишней':85,
'Пирожок с капустой':85,
'Пирожок с картофелем':85,
'Пирожок с картофелем и грибами':85,
'Пирожок с курицей':85,
'Пирожок с мясом':85,
'Пирожок с рисом и яйцом':85,
'Пирожок с яблоком':85,
'Пирожок с яйцом и зелёным луком':85,
'Плюшка московская':50,
'Приборы одноразовые (вилка, ложка, нож, салфетка, зубочистка)':15,
'Пюре картофельное сливочное':65,
'Пюре с куриной котлетой и томатным соусом':255,
'Рассольник «Ленинградский» со сметаной':165,
'Рис отварной':65,
'Ролл Цезарь':220,
'Ролл с ветчиной и сыром':190,
'Ролл с креветкой':250,
'Ролл с курицей и соусом песто':190,
'Ролл с лососем':270,
'Ролл с тунцом':250,
'Рулет из омлета с ветчиной и сыром чеддер':210,
'Салат «Витаминный»':120,
'Салат Греческий':180,
'Салат Крабовый':180,
'Салат Столичный с курицей':190,
'Салат Цезарь с курицей':210,
'Салат из свежих овощей':130,
'Салат из свежих огурцов и томатов':140,
'Салат из свежих томатов с луком':140,
'Салат из свёклы с сыром и чесноком':130,
'Салат из свёклы, рукколы и феты':190,
'Сгущёнка':30,
'Сметана':30,
'Сок «Добрый» апельсин':80,
'Сок «Добрый» мультифрукт':80,
'Сок «Добрый» яблоко':80,
'Солянка сборная мясная':190,
'Соус барбекю':30,
'Соус кисло-сладкий':30,
'Соус сырный':30,
'Соус чесночный':30,
'Спагетти с креветками в сливочном соусе':345,
'Спагетти с курицей в соусе «Арабьята»':280,
'Спагетти со сливочно-грибным соусом и куриным филе':290,
'Стейк из курицы с овощами гриль':345,
'Стейк из лосося с пюре':360,
'Суп куриный с лапшой':150,
'Сырники классические':170,
'Сырники с ягодным соусом':210,
'Сэндвич Цезарь':210,
'Сэндвич с ветчиной и сыром':190,
'Сэндвич с курицей и беконом':190,
'Сэндвич с лососем':270,
'Сэндвич с риетом из лосося':225,
'Сэндвич с тунцом':240,
'Творожная запеканка с изюмом':190,
'Тыквенный суп':210,
'Уха по-фински':190,
'Фарфале с курицей и песто':290,
'Фетучини с лососем и шпинатом':320,
'Фритата с ветчиной, болгарским перцем и сыром':180,
'Харчо с говядиной':175,
'Хлеб белый, 1 кусок':4,
'Хлеб чёрный, 1 кусок':4,
'Цезарь с креветками':250,
'Цыпленок с гречкой и сливочно-грибным соусом':245,
'Шаверма с курицей':290,
'Щи из свежей капусты':160,
'Яблоко':60,
'Фрукты в стакане':100
};

// Панорама дня: файл + доли ширины кусков на ленте (лево, право)
// цены из выгрузки Коли (т.21 №1798) перекрывают запасные таблицы выше
M.always.concat.apply(M.always,M.days.map(function(d){return d.dishes})).forEach(function(x){if(x.price!=null)PRICE[x.name]=x.price});
M.days.forEach(function(d){d.sets.forEach(function(s){if(s.price!=null)SET_PRICE[s.name]=s.price})});

var PANO={};
// Постеры напитков «Каждый день»: название → файл в art/
var ART={
'Компот':'kompot',
'Морс клюквенный':'mors-klyukvennyy-300',
'Морс облепиховый':'mors-oblepihovyy-300',
'Морс черносмородиновый':'mors-chernosmorodinovyy-300',
'Сок апельсиновый свежевыжатый':'sok-apelsinovyy-svezhevyzhatyy-300',
'Сок в пакетике':'sok-v-paketike-200',
'Сок вишнёвый':'sok-vishnevyy-1l',
'Морс вишнёвый':'mors-vishnevyy',
'Морс «Лесные ягоды»':'mors-lesnye-yagody',
'Вода питьевая без газа':'voda-bez-gaza',
'Вода питьевая с газом':'voda-s-gazom',
'Лимонад «Черноголовка» Байкал':'limonad-baykal',
'Лимонад «Черноголовка» Дюшес':'limonad-dyushes',
'Лимонад «Черноголовка» Оригинальный':'limonad-originalnyy',
'Лимонад «Черноголовка» Тархун':'limonad-tarhun',
'Сок «Добрый» апельсин':'sok-apelsin',
'Сок «Добрый» мультифрукт':'sok-multifrukt',
'Сок «Добрый» яблоко':'sok-yabloko',
'Фрукты в стакане':'frukty-v-stakane',
'Фрукты':'frukty-v-stakane' // у Коли теперь просто «Фрукты» (Маша т.21 №1867)
};
function artOf(n){for(var k in ART)if(n.indexOf(k)===0)return ART[k]}

// Вертикальные карточки блюд дня (блюдо + паттерн из ингредиентов, Маша т.21 №1679): id блюда → blyuda/<id>.webp
var BL={'0504170c-48cf-4e93-b81f-308e42888b2d':1,'07b368ae-1f80-43cd-94d1-d26df3c4de91':1,'08ee9768-2252-491c-9411-fd15617cbe9c':1,'0ac271cd-a634-478c-a659-a107d3ff0b95':1,'0cf16d0d-bc31-45fd-9664-9248861f20e4':1,'0e8d63b4-2ee4-4f94-9749-c025fdfdf4ec':1,'1012f683-b36d-40a3-8d07-cbec334f3f70':1,'1106be59-2880-40c0-a39e-a5dea366ca3c':1,'14e01b8b-0d36-4e1a-aba3-cb26721e37ff':1,'1e6b67a8-9a7a-42e9-8e1d-5942064eebb8':1,'1ee3c21e-52bf-46c4-9ff0-a4d1dadf5701':1,'1f53d00d-570c-4e3d-a994-802086101af6':1,'24fbceaa-0cb5-4a49-a867-08386d11a3a6':1,'264aff79-f61e-4451-8c6f-725bc24874dc':1,'266da31b-9bb2-4fc0-9b51-89e29a0db639':1,'270b1da1-4b33-449b-899e-afac066c7363':1,'28a0cce4-7991-4226-bd43-656aa5411977':1,'28a7d682-216c-4189-aa54-0ee936d77748':1,'28f673ab-ec4a-4d2b-aa40-e1d288476ae6':1,'2a9f9b22-90a3-405e-a85e-c36476d77557':1,'2ba6dc10-40af-48f1-8a03-345cc49e89b2':1,'2fc915ab-abd0-4b23-a5cb-61578c7f5a94':1,'2ff7e12d-fd38-4428-92d6-7e76aa85952e':1,'30750522-8ea1-4a5d-80f7-fb586767af9d':1,'30cd5ed4-7127-4aa4-a00a-e7d29124bb11':1,'31b393d6-bb23-469c-b521-8fac57eb62ec':1,'35b07186-8100-4f07-a613-b294dbc8df2f':1,'35c6aa17-e679-451b-b1d7-00808ba7f52c':1,'3767c84f-7258-497d-b072-383cea0facbe':1,'399f3264-c7ee-4520-94b9-d8e9b0e8a2a8':1,'39edc44a-31be-44ec-a18c-9e841bb55714':1,'3c19f163-6ab7-4263-9305-94b81f458769':1,'3feeaab4-dbb1-41c3-a98c-669a059f596e':1,'4060d5e8-ef0f-489e-a220-b542e42e44c7':1,'424b2b9b-7a61-496e-b932-6f68b3abfd5c':1,'426f9300-aa95-4874-b8aa-b391796d7afe':1,'42f3417a-9062-46f6-b6c7-8bd0002399da':1,'458a42af-eaff-48df-aaf8-5898c9694218':1,'48216457-a06f-46c4-ad7b-e03150d6bd8a':1,'49397b1c-f0c8-404b-a014-9f57609725c9':1,'4975be83-5deb-40cc-beb1-142656eab677':1,'4d38363d-fa25-492d-a663-7a5c1b46fb5b':1,'4e522301-f618-456e-a47d-32f3379e4ba1':1,'52d8f66f-189a-4d35-9211-78f9a644c89f':1,'54a85704-b48a-43ba-86ff-244f89af3c54':1,'5934c6a0-8048-4641-b419-fdaaee14673b':1,'5bf5ef9c-5080-4779-b87a-aab46befc5fc':1,'5faa4b84-c8c1-4dbb-8ac8-2ad7c58f7a70':1,'6182de90-41f4-436d-b680-ecca42ba029b':1,'62444ab6-dea0-4a7a-8f18-bcb66e525d2f':1,'66ba65f7-4d8f-46e9-9452-62bc4d6437ce':1,'67c892d9-0db0-4a62-94f9-d421155d0d7d':1,'67f74957-da7b-40d4-8ab7-fb552c455125':1,'6c1b9c72-6961-4a4c-ad22-01e0aca3bf2e':1,'6c5ded04-726f-4515-b993-e8d7f8e317c4':1,'6cc40bd7-7ff9-42d2-8c4c-8dcc668a884b':1,'6ce9e763-b0d2-4d25-b0e2-aa073c7d1702':1,'70eec628-5004-4bc8-93f0-c4d02255f518':1,'71f6ac6b-1918-4c8b-808e-2fb98598273f':1,'7286d5a8-3258-4edf-a792-0e02905deb4f':1,'74e99cd5-440e-4998-9691-39b239f2980b':1,'77fe8059-3c74-4422-ba56-170451543442':1,'78a68beb-c89b-4561-bdb7-b6d59496808e':1,'792d4a22-25e7-4736-9224-a6715299cfde':1,'7adf9850-99de-4572-8326-acd6df41978f':1,'7e44c082-2627-48bd-860f-3ac62e217163':1,'814363d4-7ea5-4017-abf0-fae335a52e6e':1,'854767d7-0232-439d-9c7e-c8bb26835f66':1,'856cf157-772c-4ee1-b4ce-fe7b39f69190':1,'87b4cf3c-d973-4cd3-879f-d3d3e51c1d19':1,'8ab63d65-0686-4f93-b9df-68b331f3d11c':1,'8dca2223-393f-40fe-a49d-5ab91b5d6f08':1,'906c7fb0-34eb-4d88-a613-0d7a3bc09ad0':1,'92c58139-beb6-4baf-b350-6332ff4ebc60':1,'93504615-c0ae-458d-948b-48de2c10a4cc':1,'955b7c54-10bd-4be9-a20f-2c19ea00414d':1,'9591c64f-16ed-43ed-a939-51957078dddd':1,'97a7e727-48e6-40eb-aac2-05db27469832':1,'98320a1e-f53f-4e8c-a64a-38d46f033acb':1,'991502ef-3cc7-4d42-96b3-06e53b9afa2a':1,'99303222-26a4-475d-b2a2-59405e89d192':1,'9967e60d-dd45-4cab-a8da-f5c22e4cc409':1,'9e40dae8-7272-41e2-8e1e-8fb9c03b7e0f':1,'a0b34963-017b-4021-9a38-1d98eebd9a3d':1,'a214d86f-d2ef-4f7b-b5a5-216eed2eadf3':1,'a35ec28f-5c35-40fc-84f0-f002117bcc73':1,'a4e7eacd-11cc-4354-b20f-a206ce7827c8':1,'a80281f0-60a7-4497-8f4a-b9d7890d9da8':1,'a8502344-81c7-4121-b2f9-3eb1e3c6d20e':1,'ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':1,'ab92c41c-e415-47ab-970f-cac9c7aa24e7':1,'b0ddd405-7dab-4167-aca7-978c645fd045':1,'b4d33aa0-0d62-4b28-b8ac-b7a2f7220537':1,'b5f12c99-e638-45ce-b14b-0fdee05df0d4':1,'b71dcb61-fdd1-413b-9a5a-d1a775339c93':1,'b72409b0-7495-46a4-b64e-d91acbaa6059':1,'b75cf7b1-466b-4c2f-a29e-890f1ada8071':1,'b7f4dbf4-0333-45da-a901-ec1be1a4c771':1,'b827f5e9-b5c8-4875-a5d8-122107c73e88':1,'b8c48f57-8fa2-44b2-9c39-6ce6cc33ef05':1,'bb4bdb91-bdc1-4026-b416-ff637a66fe2c':1,'bdf86e6a-e89b-4131-ad26-1dfe46426200':1,'bec4c384-9d8f-4e6b-9492-2b24f6247b87':1,'bf34690e-1c7f-4364-97ab-b41c9dd02767':1,'c466d4e9-607f-4ee7-8968-d07030658320':1,'c63044bf-6e23-4a61-856a-af05df8bec5c':1,'c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':1,'c8fbae0e-3040-4af7-9bbf-c04fc0880966':1,'cee11d91-5d4f-4f5d-96e0-7c7be2da6112':1,'cef7e543-47bd-4895-827f-d94368c79da8':1,'d1d92662-b7f2-4fae-991e-61fb2991460f':1,'d44c6aff-3226-4f78-ac06-64b73cd4b5fe':1,'d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':1,'d5177c8a-5fea-41b7-9e0c-ef7d988243d1':1,'ddea07c2-89c2-4e83-a534-2edabeb92903':1,'dea57f6e-1a42-40ac-a44c-8fc7df503b0d':1,'e018d85a-cb1a-4fb8-86fa-bd782e898798':1,'e8cfd07c-a70c-4929-a988-0802f59c53b4':1,'e954edc6-887b-464f-bab8-9d7ec7ddb7ca':1,'ea176c13-432a-436c-9046-b506bfe9f2cb':1,'eca49490-335c-42dc-a876-46a537cbf50a':1,'ecdbda0d-45fa-40cc-85ac-eb7f238e318e':1,'ece2c816-02a5-4241-a313-b78464d0512a':1,'ee78f336-fbdf-48ad-b318-1b0e41296b53':1,'f07c8e2f-104f-44fb-b439-24a7f4848398':1,'f130b104-17cc-4b23-bf1a-552f047b0ff7':1,'f3121775-fe62-41de-a7a5-dfb256044a5a':1,'f379e290-6007-45ab-8963-8197d115d5fb':1,'fc5070c4-fe6d-4001-86a3-90953a3994fe':1,'fe077e5b-52cb-4e4d-9815-13a93eeb21b3':1};

var PART_T={breakfast:'Завтраки',soup:'Первое',main:'Второе',salad:'Салаты',bake:'Сэндвичи и выпечка',extra:'Десерты',drink:'Напитки'};
var ORDER=['breakfast','soup','main','salad','bake','extra','drink'];
// фильтры — категории Коли (поле category в выгрузке), в каждой весь его ассортимент (Маша т.21 №1817–1818)
var CAT_T={soup:'Первое',main:'Второе',salad:'Салаты',sandwich:'Сэндвичи и роллы',bake:'Выпечка и пирожки',bliny:'Блины',side:'Гарниры и овощные блюда',dessert:'Десерты и фрукты',bread:'Хлеб',sauce:'Соусы',cutlery:'Приборы',drink:'Напитки'};
var CATS=Object.keys(CAT_T);
var WD=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
var WS=['вс','пн','вт','ср','чт','пт','сб'];
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

var IC={
chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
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
var cartSets={},cartDish={},persons={},vars={},komp={};
var hl=q.get('hl')||null;

var $=function(s){return document.querySelector(s)};
var elDays=$('[data-days]'),elCats=$('[data-cats]'),elBody=$('[data-body]');
// посадочная может оставить в меню только часть вкладок: data-mn-only="sets,drink" (стройка — комплексы и напитки, Маша т.3 №794)
var ONLY=(($('[data-mn]')||{}).dataset||{}).mnOnly;ONLY=ONLY?ONLY.split(','):null;
function ok(c){return !ONLY||ONLY.indexOf(c)>=0}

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
      h+='<div class="day day--off"><small>'+(i===j?WS[a]:WS[a]+'–'+WS[b])+'</small><b>'+(i===j?d.date.slice(8,10):d.date.slice(8,10)+'–'+shown[j].date.slice(8,10))+'</b><small>выходной</small></div>';
      i=j+1;continue;
    }
    var w=D(d.date).getUTCDay();
    var top=d.date===tomorrow?'завтра':WS[w],mo=MON[+d.date.slice(5,7)-1].slice(0,3);
    if(!d.open)h+='<div class="day day--off"><small>'+top+'</small><b>'+d.date.slice(8,10)+'</b><small>закрыт</small></div>';
    else h+='<button type="button" class="day'+(d.date===cur?' on':'')+'" data-day="'+d.date+'" aria-label="'+esc(dayLabel(d))+'"><small>'+top+'</small><b>'+d.date.slice(8,10)+'</b><small>'+mo+'</small></button>';
    i++;
  }
  elDays.innerHTML=h;
  var on=elDays.querySelector('.day.on');if(on)elDays.scrollLeft=Math.max(0,on.offsetLeft-elDays.offsetLeft-elDays.clientWidth/2+on.offsetWidth/2);
  dnav();
}
// стрелки у полосы дней: на компьютере её нечем прокрутить (Маша т.21 №1712)
function dnav(){
  [[elDays,'dnav'],[elCats,'cnav']].forEach(function(z){
    var el=z[0],max=el.scrollWidth-el.clientWidth;
    document.querySelectorAll('[data-'+z[1]+']').forEach(function(b){b.hidden=b.dataset[z[1]]<0?el.scrollLeft<4:el.scrollLeft>max-4});
  });
}
elDays.addEventListener('scroll',dnav);
elCats.addEventListener('scroll',dnav);
window.addEventListener('resize',dnav);
function curDay(){return days.filter(function(d){return d.date===cur})[0]}
function head(){
  var d=curDay(),x=D(d.date),dl=D(d.dl);
  $('[data-mn-t]').textContent='Меню на '+WD[x.getUTCDay()]+', '+x.getUTCDate()+' '+MON[x.getUTCMonth()];
  $('[data-mn-dl]').innerHTML='Приём заказов — до <b>'+M.deadline+', '+WS[dl.getUTCDay()]+' '+ddmm(d.dl)+'</b>'+' · доставка бесплатно от&nbsp;4&nbsp;500&nbsp;₽';
}
function renderCats(){
  var d=curDay(),h='<button type="button" data-cat="all"'+(cat==='all'?' class="on"':'')+'>Всё меню</button>';
  h+='<button type="button" data-cat="sets"'+(cat==='sets'?' class="on"':'')+'>Комплексы дня<small>'+base(d).length+'</small></button>';
  if(ok('lunch')&&M.lunches&&M.lunches.length)h+='<button type="button" data-cat="lunch"'+(cat==='lunch'?' class="on"':'')+'>Ланч<small>'+M.lunches.length+'</small></button>';
  var nb=ok('breakfast')?bfast().length:0;if(nb)h+='<button type="button" data-cat="breakfast"'+(cat==='breakfast'?' class="on"':'')+'>Завтраки<small>'+nb+'</small></button>';
  CATS.forEach(function(c){
    var n=ok(c)?ofCat(c).length:0;
    if(n)h+='<button type="button" data-cat="'+c+'"'+(cat===c?' class="on"':'')+'>'+CAT_T[c]+'<small>'+n+'</small></button>';
  });
  if(ok('always')&&M.always.length)h+='<button type="button" data-cat="always"'+(cat==='always'?' class="on"':'')+'>Каждый день<small>'+M.always.length+'</small></button>';
  elCats.innerHTML=h;
  var on=elCats.querySelector('.on');if(on&&(on.offsetLeft<elCats.scrollLeft||on.offsetLeft+on.offsetWidth>elCats.scrollLeft+elCats.clientWidth))elCats.scrollLeft=Math.max(0,on.offsetLeft-elCats.clientWidth/2+on.offsetWidth/2);
  dnav();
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
// Фото сервировки комплекса (Маша т.21 №1689): состав (id блюд через +, по порядку) → komplekt/<файл>.webp
var KP={'08ee9768-2252-491c-9411-fd15617cbe9c+0ac271cd-a634-478c-a659-a107d3ff0b95+266da31b-9bb2-4fc0-9b51-89e29a0db639+2ff7e12d-fd38-4428-92d6-7e76aa85952e':'2026-12-06-maksimum-1','08ee9768-2252-491c-9411-fd15617cbe9c+1f53d00d-570c-4e3d-a994-802086101af6+2a9f9b22-90a3-405e-a85e-c36476d77557+31b393d6-bb23-469c-b521-8fac57eb62ec':'2026-12-14-maksimum-1','08ee9768-2252-491c-9411-fd15617cbe9c+266da31b-9bb2-4fc0-9b51-89e29a0db639':'2026-12-06-standart-hit-1','08ee9768-2252-491c-9411-fd15617cbe9c+266da31b-9bb2-4fc0-9b51-89e29a0db639+2ff7e12d-fd38-4428-92d6-7e76aa85952e':'2026-12-06-komfort-1','08ee9768-2252-491c-9411-fd15617cbe9c+266da31b-9bb2-4fc0-9b51-89e29a0db639+2ff7e12d-fd38-4428-92d6-7e76aa85952e+66ba65f7-4d8f-46e9-9452-62bc4d6437ce':'2026-12-06-maksimum-1','08ee9768-2252-491c-9411-fd15617cbe9c+2a9f9b22-90a3-405e-a85e-c36476d77557':'2026-12-14-standart-hit-1','08ee9768-2252-491c-9411-fd15617cbe9c+2a9f9b22-90a3-405e-a85e-c36476d77557+31b393d6-bb23-469c-b521-8fac57eb62ec':'2026-12-14-komfort-1','08ee9768-2252-491c-9411-fd15617cbe9c+2a9f9b22-90a3-405e-a85e-c36476d77557+31b393d6-bb23-469c-b521-8fac57eb62ec+9591c64f-16ed-43ed-a939-51957078dddd':'2026-12-14-maksimum-1','08ee9768-2252-491c-9411-fd15617cbe9c+35b07186-8100-4f07-a613-b294dbc8df2f+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-10-komfort-2','08ee9768-2252-491c-9411-fd15617cbe9c+35b07186-8100-4f07-a613-b294dbc8df2f+67c892d9-0db0-4a62-94f9-d421155d0d7d+9591c64f-16ed-43ed-a939-51957078dddd':'2026-12-10-maksimum-2','08ee9768-2252-491c-9411-fd15617cbe9c+35b07186-8100-4f07-a613-b294dbc8df2f+67c892d9-0db0-4a62-94f9-d421155d0d7d+fe077e5b-52cb-4e4d-9815-13a93eeb21b3':'2026-12-10-maksimum-2','08ee9768-2252-491c-9411-fd15617cbe9c+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-10-standart-hit-2','0ac271cd-a634-478c-a659-a107d3ff0b95+266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-12-maksimum-1','0ac271cd-a634-478c-a659-a107d3ff0b95+35b07186-8100-4f07-a613-b294dbc8df2f+856cf157-772c-4ee1-b4ce-fe7b39f69190+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-maksimum-1','0ac271cd-a634-478c-a659-a107d3ff0b95+399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-16-maksimum-2','0ac271cd-a634-478c-a659-a107d3ff0b95+399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-maksimum-2','0ac271cd-a634-478c-a659-a107d3ff0b95+399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+792d4a22-25e7-4736-9224-a6715299cfde+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-11-maksimum-2','0ac271cd-a634-478c-a659-a107d3ff0b95+4060d5e8-ef0f-489e-a220-b542e42e44c7+a35ec28f-5c35-40fc-84f0-f002117bcc73+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-11-maksimum-1','0ac271cd-a634-478c-a659-a107d3ff0b95+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-16-maksimum-1','0ac271cd-a634-478c-a659-a107d3ff0b95+c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-05-maksimum-2','1f53d00d-570c-4e3d-a994-802086101af6+2ff7e12d-fd38-4428-92d6-7e76aa85952e+39edc44a-31be-44ec-a18c-9e841bb55714+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-14-maksimum-2','1f53d00d-570c-4e3d-a994-802086101af6+31b393d6-bb23-469c-b521-8fac57eb62ec+39edc44a-31be-44ec-a18c-9e841bb55714+4d38363d-fa25-492d-a663-7a5c1b46fb5b':'2026-12-04-maksimum-1','1f53d00d-570c-4e3d-a994-802086101af6+31b393d6-bb23-469c-b521-8fac57eb62ec+c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-09-maksimum-2','1f53d00d-570c-4e3d-a994-802086101af6+4060d5e8-ef0f-489e-a220-b542e42e44c7+67c892d9-0db0-4a62-94f9-d421155d0d7d+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':'2026-12-04-maksimum-2','1f53d00d-570c-4e3d-a994-802086101af6+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-09-maksimum-1','264aff79-f61e-4451-8c6f-725bc24874dc+31b393d6-bb23-469c-b521-8fac57eb62ec+c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-09-maksimum-2','264aff79-f61e-4451-8c6f-725bc24874dc+399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-16-maksimum-2','264aff79-f61e-4451-8c6f-725bc24874dc+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-09-maksimum-1','264aff79-f61e-4451-8c6f-725bc24874dc+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-16-maksimum-1','266da31b-9bb2-4fc0-9b51-89e29a0db639':'2026-12-06-legkiy-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+2ff7e12d-fd38-4428-92d6-7e76aa85952e':'2026-12-06-bazovyy-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714':'2026-12-12-standart-hit-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+426f9300-aa95-4874-b8aa-b391796d7afe+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-12-maksimum-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-18-maksimum-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+74e99cd5-440e-4998-9691-39b239f2980b+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-18-maksimum-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-18-komfort-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+39edc44a-31be-44ec-a18c-9e841bb55714+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-12-komfort-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-18-bazovyy-1','266da31b-9bb2-4fc0-9b51-89e29a0db639+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-12-bazovyy-1','2a9f9b22-90a3-405e-a85e-c36476d77557':'2026-12-07-legkiy-1','2a9f9b22-90a3-405e-a85e-c36476d77557+31b393d6-bb23-469c-b521-8fac57eb62ec':'2026-12-14-bazovyy-1','2a9f9b22-90a3-405e-a85e-c36476d77557+426f9300-aa95-4874-b8aa-b391796d7afe+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-07-maksimum-1','2a9f9b22-90a3-405e-a85e-c36476d77557+9591c64f-16ed-43ed-a939-51957078dddd+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-07-maksimum-1','2a9f9b22-90a3-405e-a85e-c36476d77557+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-07-bazovyy-1','2a9f9b22-90a3-405e-a85e-c36476d77557+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-07-komfort-1','2a9f9b22-90a3-405e-a85e-c36476d77557+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-07-standart-hit-1','2ff7e12d-fd38-4428-92d6-7e76aa85952e+39edc44a-31be-44ec-a18c-9e841bb55714+9591c64f-16ed-43ed-a939-51957078dddd+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-10-maksimum-1','2ff7e12d-fd38-4428-92d6-7e76aa85952e+39edc44a-31be-44ec-a18c-9e841bb55714+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-10-komfort-1','2ff7e12d-fd38-4428-92d6-7e76aa85952e+39edc44a-31be-44ec-a18c-9e841bb55714+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a+fe077e5b-52cb-4e4d-9815-13a93eeb21b3':'2026-12-10-maksimum-1','2ff7e12d-fd38-4428-92d6-7e76aa85952e+4060d5e8-ef0f-489e-a220-b542e42e44c7+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-18-maksimum-2','2ff7e12d-fd38-4428-92d6-7e76aa85952e+4060d5e8-ef0f-489e-a220-b542e42e44c7+74e99cd5-440e-4998-9691-39b239f2980b+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-18-maksimum-2','2ff7e12d-fd38-4428-92d6-7e76aa85952e+4060d5e8-ef0f-489e-a220-b542e42e44c7+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-18-komfort-2','2ff7e12d-fd38-4428-92d6-7e76aa85952e+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-10-bazovyy-1','31b393d6-bb23-469c-b521-8fac57eb62ec+39edc44a-31be-44ec-a18c-9e841bb55714+4d38363d-fa25-492d-a663-7a5c1b46fb5b':'2026-12-04-komfort-1','31b393d6-bb23-469c-b521-8fac57eb62ec+39edc44a-31be-44ec-a18c-9e841bb55714+4d38363d-fa25-492d-a663-7a5c1b46fb5b+74e99cd5-440e-4998-9691-39b239f2980b':'2026-12-04-maksimum-1','31b393d6-bb23-469c-b521-8fac57eb62ec+4d38363d-fa25-492d-a663-7a5c1b46fb5b':'2026-12-04-bazovyy-1','31b393d6-bb23-469c-b521-8fac57eb62ec+c466d4e9-607f-4ee7-8968-d07030658320':'2026-12-09-bazovyy-2','31b393d6-bb23-469c-b521-8fac57eb62ec+c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-09-komfort-2','35b07186-8100-4f07-a613-b294dbc8df2f+4060d5e8-ef0f-489e-a220-b542e42e44c7+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-15-maksimum-2','35b07186-8100-4f07-a613-b294dbc8df2f+4060d5e8-ef0f-489e-a220-b542e42e44c7+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-15-komfort-2','35b07186-8100-4f07-a613-b294dbc8df2f+4060d5e8-ef0f-489e-a220-b542e42e44c7+792d4a22-25e7-4736-9224-a6715299cfde+9591c64f-16ed-43ed-a939-51957078dddd':'2026-12-15-maksimum-2','35b07186-8100-4f07-a613-b294dbc8df2f+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-10-bazovyy-2','35b07186-8100-4f07-a613-b294dbc8df2f+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-15-bazovyy-2','35b07186-8100-4f07-a613-b294dbc8df2f+856cf157-772c-4ee1-b4ce-fe7b39f69190+9591c64f-16ed-43ed-a939-51957078dddd+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-maksimum-1','35b07186-8100-4f07-a613-b294dbc8df2f+856cf157-772c-4ee1-b4ce-fe7b39f69190+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-komfort-1','35b07186-8100-4f07-a613-b294dbc8df2f+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-bazovyy-1','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+66ba65f7-4d8f-46e9-9452-62bc4d6437ce+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-maksimum-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-16-komfort-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+39edc44a-31be-44ec-a18c-9e841bb55714+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-komfort-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-16-bazovyy-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+74e99cd5-440e-4998-9691-39b239f2980b+792d4a22-25e7-4736-9224-a6715299cfde+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-11-maksimum-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-bazovyy-2','399f3264-c7ee-4520-94b9-d8e9b0e8a2a8+792d4a22-25e7-4736-9224-a6715299cfde+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-11-komfort-2','39edc44a-31be-44ec-a18c-9e841bb55714+4d38363d-fa25-492d-a663-7a5c1b46fb5b':'2026-12-04-standart-hit-1','39edc44a-31be-44ec-a18c-9e841bb55714+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-16-standart-hit-2','39edc44a-31be-44ec-a18c-9e841bb55714+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-08-maksimum-2','39edc44a-31be-44ec-a18c-9e841bb55714+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-standart-hit-2','39edc44a-31be-44ec-a18c-9e841bb55714+7e44c082-2627-48bd-860f-3ac62e217163':'2026-12-08-standart-hit-2','39edc44a-31be-44ec-a18c-9e841bb55714+7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-08-komfort-2','39edc44a-31be-44ec-a18c-9e841bb55714+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-10-standart-hit-1','4060d5e8-ef0f-489e-a220-b542e42e44c7+426f9300-aa95-4874-b8aa-b391796d7afe+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-07-maksimum-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-04-standart-hit-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+67c892d9-0db0-4a62-94f9-d421155d0d7d+74e99cd5-440e-4998-9691-39b239f2980b+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':'2026-12-04-maksimum-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+67c892d9-0db0-4a62-94f9-d421155d0d7d+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':'2026-12-04-komfort-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+74e99cd5-440e-4998-9691-39b239f2980b+a35ec28f-5c35-40fc-84f0-f002117bcc73+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-11-maksimum-1','4060d5e8-ef0f-489e-a220-b542e42e44c7+792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-15-standart-hit-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+9591c64f-16ed-43ed-a939-51957078dddd+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-07-maksimum-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-11-standart-hit-1','4060d5e8-ef0f-489e-a220-b542e42e44c7+a35ec28f-5c35-40fc-84f0-f002117bcc73+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-11-komfort-1','4060d5e8-ef0f-489e-a220-b542e42e44c7+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-07-standart-hit-2','4060d5e8-ef0f-489e-a220-b542e42e44c7+c6e525d2-99f7-4a0f-bcd3-a76244be7d7a+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-07-komfort-2','426f9300-aa95-4874-b8aa-b391796d7afe+4d38363d-fa25-492d-a663-7a5c1b46fb5b+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966':'2026-12-17-maksimum-2','426f9300-aa95-4874-b8aa-b391796d7afe+a35ec28f-5c35-40fc-84f0-f002117bcc73+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-17-maksimum-1','426f9300-aa95-4874-b8aa-b391796d7afe+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-12-maksimum-2','4d38363d-fa25-492d-a663-7a5c1b46fb5b':'2026-12-04-legkiy-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+66ba65f7-4d8f-46e9-9452-62bc4d6437ce+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966':'2026-12-13-maksimum-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966':'2026-12-13-maksimum-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112':'2026-12-08-maksimum-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+856cf157-772c-4ee1-b4ce-fe7b39f69190':'2026-12-13-standart-hit-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966':'2026-12-13-komfort-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966+fe077e5b-52cb-4e4d-9815-13a93eeb21b3':'2026-12-17-maksimum-2','4d38363d-fa25-492d-a663-7a5c1b46fb5b+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':'2026-12-08-bazovyy-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112':'2026-12-08-komfort-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+c8fbae0e-3040-4af7-9bbf-c04fc0880966':'2026-12-13-bazovyy-1','4d38363d-fa25-492d-a663-7a5c1b46fb5b+cee11d91-5d4f-4f5d-96e0-7c7be2da6112':'2026-12-08-standart-hit-1','66ba65f7-4d8f-46e9-9452-62bc4d6437ce+7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-13-maksimum-2','67c892d9-0db0-4a62-94f9-d421155d0d7d':'2026-12-04-legkiy-2','67c892d9-0db0-4a62-94f9-d421155d0d7d+ab2e5c10-5141-4383-aaa3-5f7d9ca4d734':'2026-12-04-bazovyy-2','6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-13-maksimum-2','6ce9e763-b0d2-4d25-b0e2-aa073c7d1702+c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-15-maksimum-1','792d4a22-25e7-4736-9224-a6715299cfde':'2026-12-06-legkiy-2','792d4a22-25e7-4736-9224-a6715299cfde+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-11-standart-hit-2','7e44c082-2627-48bd-860f-3ac62e217163':'2026-12-08-legkiy-2','7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a':'2026-12-08-bazovyy-2','7e44c082-2627-48bd-860f-3ac62e217163+991502ef-3cc7-4d42-96b3-06e53b9afa2a+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-13-komfort-2','7e44c082-2627-48bd-860f-3ac62e217163+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-13-standart-hit-2','856cf157-772c-4ee1-b4ce-fe7b39f69190+a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-standart-hit-1','856cf157-772c-4ee1-b4ce-fe7b39f69190+c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-09-komfort-1','856cf157-772c-4ee1-b4ce-fe7b39f69190+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-09-standart-hit-1','9591c64f-16ed-43ed-a939-51957078dddd+c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-15-maksimum-1','9591c64f-16ed-43ed-a939-51957078dddd+c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-05-maksimum-2','a35ec28f-5c35-40fc-84f0-f002117bcc73':'2026-12-05-legkiy-1','a35ec28f-5c35-40fc-84f0-f002117bcc73+e8cfd07c-a70c-4929-a988-0802f59c53b4':'2026-12-17-bazovyy-1','a35ec28f-5c35-40fc-84f0-f002117bcc73+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-17-komfort-1','a35ec28f-5c35-40fc-84f0-f002117bcc73+e8cfd07c-a70c-4929-a988-0802f59c53b4+ee78f336-fbdf-48ad-b318-1b0e41296b53+fe077e5b-52cb-4e4d-9815-13a93eeb21b3':'2026-12-17-maksimum-1','a35ec28f-5c35-40fc-84f0-f002117bcc73+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-17-standart-hit-1','a35ec28f-5c35-40fc-84f0-f002117bcc73+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-11-bazovyy-1','ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+cee11d91-5d4f-4f5d-96e0-7c7be2da6112+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-12-komfort-2','ab2e5c10-5141-4383-aaa3-5f7d9ca4d734+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-12-bazovyy-2','c466d4e9-607f-4ee7-8968-d07030658320':'2026-12-09-legkiy-2','c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-09-standart-hit-2','c466d4e9-607f-4ee7-8968-d07030658320+ee78f336-fbdf-48ad-b318-1b0e41296b53+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-15-komfort-1','c466d4e9-607f-4ee7-8968-d07030658320+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-15-bazovyy-1','c6e525d2-99f7-4a0f-bcd3-a76244be7d7a':'2026-12-07-legkiy-2','c6e525d2-99f7-4a0f-bcd3-a76244be7d7a+f130b104-17cc-4b23-bf1a-552f047b0ff7':'2026-12-07-bazovyy-2','c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-05-bazovyy-2','c8fbae0e-3040-4af7-9bbf-c04fc0880966+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-05-komfort-2','cee11d91-5d4f-4f5d-96e0-7c7be2da6112+d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-12-standart-hit-2','d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f':'2026-12-05-legkiy-2','d4cb3bab-db06-4f2c-b4b7-c77fbc112f3f+ee78f336-fbdf-48ad-b318-1b0e41296b53':'2026-12-05-standart-hit-2'};
function pic(x){return BL[x.id]?{photo:'blyuda/'+x.id+'.webp',name:x.name}:x}
var DOPY=[{k:'Компот',t:'Компот 200 мл'},{k:'Хлеб белый',t:'Хлеб, 1 кусок'},{k:'Приборы',t:'Приборы и салфетка'}];
function dopy(key){return DOPY.map(function(o){return {t:o.t,p:PRICE[Object.keys(PRICE).filter(function(k){return k.indexOf(o.k)===0})[0]],id:key+'|'+o.k}}).filter(function(o){return o.p})}
function setPr(name,key){return SET_PRICE[name]&&dopy(key).reduce(function(a,o){return a+(komp[o.id]?o.p:0)},SET_PRICE[name])}
function setCard(d,s){
  var key=d.date+'|'+s.name,v=vars[key]||1,two=s.parts.some(function(p){return d.dishes.some(function(x){return x.part===p&&x.line===2})});
  var items=s.parts.map(function(p){return pick(d,p,v)}).filter(Boolean);
  // сумма калорий — только если КБЖУ есть у всех блюд набора, иначе выходит заниженная (ревью ВЧ, т.21 №1875: у пирожков Коли КБЖУ нет)
  var kc=items.every(function(x){return kcal(x)!=null})?items.reduce(function(a,x){return a+kcal(x)},0):0;
  // компот к комплексу опцией, как у Коли (Маша т.21 №1770)
  // допы к комплексу: компот (Маша т.21 №1770), хлеб и приборы отдельно (Коля через Машу, т.3 №760)
  var op=dopy(key),kp0=op.length,pr=setPr(s.name,key),n=persons[key]||MIN_P,kp=KP[items.map(function(x){return x.id}).sort().join('+')];
  var inC=cartSets[key];
  var h='<article class="cx'+(hl===s.name?' hl':'')+'" data-set="'+esc(s.name)+'">';
  // «Вариант 1 / 2» поверх фото — Стас не заметил его под заголовком (видео 07.12)
  var vr=two?'<div class="cx__var">'+[1,2].map(function(i){return '<button type="button"'+(i===v?' class="on"':'')+' data-var="'+esc(key)+'" data-v="'+i+'">Вариант '+i+'</button>'}).join('')+'</div>':'';
  if(kp){h+='<div class="cx__ph">'+img({photo:'komplekt/'+kp+'.webp',name:s.name},'cx__photo')+vr+'</div>';vr=''}
  else if(!PANO[d.date])h+='<div class="cx__pics">'+items.map(function(x){return img(pic(x),'cx__pic')}).join('')+'</div>';
  h+='<div class="cx__body"><div class="cx__top"><h3>'+esc(s.name)+'</h3>'+'<span class="cx__kc">'+(kc?kc+' ккал':'&nbsp;')+'</span>'+'</div>';
  h+=vr;
  h+='<p class="cx__sub">'+esc(s.description)+'</p>';
  h+='<ul class="cx__list">'+items.map(function(x){return '<li><span>'+esc(x.name)+'</span><em>'+esc(x.weight)+'</em></li>'}).join('')+'</ul>';
  // нет цены у комплекса (Коля добавил новый) — «цена по запросу», без счётчика
  if(pr&&kp0)h+='<div class="cx__dopy"><span>Допы</span>'+op.map(function(o){return '<button type="button" class="cx__opt'+(komp[o.id]?' on':'')+'" data-komp="'+esc(o.id)+'" aria-pressed="'+!!komp[o.id]+'"><span class="cx__chk">'+IC.ok+'</span>'+o.t+'<em>+'+money(o.p)+'</em></button>'}).join('')+'</div>';
  if(pr)h+='<div class="cx__buy"><div class="cx__pr"><b>'+money(pr)+'</b><span>за персону</span></div><div class="cx__tot">'+n+' чел. · <b>'+money(pr*n)+'</b></div><div class="cx__row">'+stepper('s:'+key,n)+'<button type="button" class="btn btn--p'+(inC?' on':'')+'" data-tocart="s:'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button></div></div>';
  else h+='<div class="cx__buy"><div class="cx__pr cx__pr--q">цена по запросу</div><div class="cx__row"><button type="button" class="btn btn--p" data-zp-open>Запросить</button></div></div>';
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
  var a=artOf(x.name),h='<article class="ds'+(wide?' ds--w':'')+'" data-id="'+x.id+'">'+img(a?{photo:'art/'+a+'.webp',name:x.name}:BL[x.id]?{photo:'blyuda/'+x.id+'.webp',name:x.name}:x,'ds__img')+'<div class="ds__body">';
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
  var p=PRICE[x.name],key='d:'+x.id,inC=cartDish[x.id],a=artOf(x.name),ph=a?'art/'+a+'.webp':BL[x.id]?'blyuda/'+x.id+'.webp':x.photo;
  var h='<div class="mi" data-id="'+x.id+'">'+(ph?'<span class="mi__img"><img src="'+esc(ph)+'" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>':'');
  h+='<div class="mi__t"><b>'+esc(x.name)+'</b><small>'+esc(x.weight)+(p?' · '+money(p):'')+'</small></div>';
  if(p)h+='<button type="button" class="mi__b'+(inC?' on':'')+'" data-tocart="'+key+'" aria-label="В корзину">'+(inC?IC.ok:IC.plus)+'</button>';
  else h+='<button type="button" class="mi__q" data-zp-open>Запросить</button>';
  return h+'</div>';
}
function posterCard(x){
  var p=PRICE[x.name],key='d:'+x.id,inC=cartDish[x.id],a=artOf(x.name);
  var h='<article class="ds ds--w" data-id="'+x.id+'">'+img(a?{photo:'art/'+a+'.webp',name:x.name}:pic(x),'ds__img')+'<div class="ds__body">';
  h+='<span class="ds__part">'+esc(x.partTitle)+'</span><h4 class="ds__name">'+esc(x.name)+'</h4>';
  h+='<div class="ds__meta"><span>'+esc(x.weight)+'</span></div>';
  h+='<div class="ds__row">';
  if(p)h+='<b class="ds__pr">'+money(p)+'</b><button type="button" class="it__cart'+(inC?' on':'')+'" data-tocart="'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button>';
  else h+='<span class="ds__pr ds__pr--q">цена по запросу</span><button type="button" class="it__cart" data-zp-open>Запросить</button>';
  h+='</div></div></article>';
  return h;
}
function always(){
  var gs=CATS.filter(function(c){return c!=='drink'&&ofCat(c).length});
  if(gs.indexOf(alc)<0)alc=gs[0];
  var h='<div class="tabs alc">'+gs.map(function(p){return '<button type="button"'+(p===alc?' class="on"':'')+' data-alc="'+p+'">'+CAT_T[p]+'<small>'+ofCat(p).length+'</small></button>'}).join('')+'</div>';
  h+='<div class="mis">'+ofCat(alc).map(microRow).join('')+'</div>';
  // напитки — постерами, как были, отдельным блоком ниже (Маша т.21 №1694, №1696)
  var dr=M.always.filter(function(x){return x.part==='drink'});
  if(dr.length)h+='<h3 class="mn__h" data-anc="drink">Напитки</h3><div class="als">'+dr.map(posterCard).join('')+'</div>';
  return h;
}
// «Ланч» — наборы Коли с выбором (lunches в выгрузке, т.21 №1798): цена набора + доплаты за выбранное
var lsel={},DS={},ddOpen=null,LP={light:4,standard:3,hit:3}; // число — версия фото: сменили картинку — увеличить, иначе браузер покажет старую (Маша т.21 №1862)
M.always.forEach(function(x){DS[x.id]=x});
function lunchCard(l){
  var sel=lsel[l.key]||(lsel[l.key]=l.options.map(function(){return 0})),key='l:'+l.key,n=persons[l.key]||MIN_P,inC=cartDish[key];
  var items=l.options.map(function(o,i){return o.items[sel[i]]}),pr=l.price+items.reduce(function(a,it){return a+it.surcharge},0);
  // фото набора на пледе (Маша т.21 №1801–1806); нет фото — картинки выбранного
  var h='<article class="cx lu">'+(LP[l.key]?img({photo:'lanch/'+l.key+'.webp?v='+LP[l.key],name:l.name},'cx__photo'):'<div class="cx__pics">'+items.map(function(it){var x=DS[it.dishId],a=x&&artOf(x.name);return x?img(a?{photo:'art/'+a+'.webp',name:x.name}:pic(x),'cx__pic'):''}).join('')+'</div>');
  h+='<div class="cx__body"><div class="cx__top"><h3>'+esc(l.name)+'</h3></div><p class="cx__sub">'+esc(l.description)+'</p>';
  l.options.forEach(function(o,i){
    var it=o.items[sel[i]],x=DS[it.dishId],op=ddOpen===l.key+'|'+i;
    if(o.items.length===1){h+='<div class="lu__g"><span class="lu__t">'+esc(o.title)+'</span><div class="lu__one">'+esc(x?x.name:'')+'</div></div>';return}
    h+='<div class="lu__g"><span class="lu__t">'+esc(o.title)+'</span><div class="dd'+(op?' open':'')+'"><button type="button" class="dd__b" data-ludd="'+l.key+'|'+i+'" aria-expanded="'+op+'"><span>'+esc(x?x.name:'')+(it.surcharge?' <em>+'+it.surcharge+' ₽</em>':'')+'</span>'+IC.chev+'</button>';
    if(op)h+='<div class="dd__l" role="listbox">'+o.items.map(function(it2,j){var y=DS[it2.dishId];return y?'<button type="button" role="option" aria-selected="'+(j===sel[i])+'"'+(j===sel[i]?' class="on"':'')+' data-lu="'+l.key+'" data-lg="'+i+'" data-li="'+j+'"><span>'+esc(y.name)+'</span><em>'+(it2.surcharge?'+'+it2.surcharge+' ₽':'входит')+'</em></button>':''}).join('')+'</div>';
    h+='</div></div>';
  });

  h+='<div class="cx__buy"><div class="cx__pr"><b>'+money(pr)+'</b><span>за набор</span></div><div class="cx__tot">'+n+' шт. · <b>'+money(pr*n)+'</b></div><div class="cx__row">'+stepper(key,n)+'<button type="button" class="btn btn--p'+(inC?' on':'')+'" data-tocart="d:'+key+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button></div></div>';
  return h+'</div></article>';
}
function ofCat(c){return M.always.filter(function(x){return x.category===c&&x.part!=='breakfast'})}
function bfast(){return M.always.filter(function(x){return x.part==='breakfast'})}
function renderBody(){
  var d=curDay(),h='';
  if(cat==='all'||cat==='sets'){
    if(cat==='all')h+='<h3 class="mn__h" data-anc="sets">Комплексы дня</h3>';
    h+=pano(d)+'<div class="cxs" style="--n:'+base(d).length+'">'+base(d).map(function(s){return setCard(d,s)}).join('')+'</div>';
  }
  if((cat==='all'&&ok('lunch')||cat==='lunch')&&M.lunches&&M.lunches.length){
    if(cat==='all')h+='<h3 class="mn__h" id="menu-lunch" data-anc="lunch">Ланч</h3>';
    h+='<div class="cxs lus" style="--n:'+M.lunches.length+'">'+M.lunches.map(lunchCard).join('')+'</div>';
  }
  if(cat==='all'&&ok('breakfast')||cat==='breakfast'){
    if(cat==='all')h+='<h3 class="mn__h" data-anc="breakfast">Завтраки</h3>';
    h+='<div class="dss">'+bfast().map(function(x){return dishCard(x,true)}).join('')+'</div>';
  }
  if(cat==='all'&&ONLY){
    if(ok('drink'))h+='<h3 class="mn__h" data-anc="drink">Напитки</h3><div class="als">'+ofCat('drink').map(posterCard).join('')+'</div>';
  }else if(cat==='all'){
    h+='<h3 class="mn__h">Блюда дня поштучно</h3><div class="dss">'+ORDER.map(function(p){return d.dishes.filter(function(x){return x.part===p}).map(function(x){return dishCard(x,true)}).join('')}).join('')+'</div>';
  }else if(CAT_T[cat]){
    // сначала то, что кухня готовит в выбранный день, потом остальной ассортимент категории
    var dy={};d.dishes.forEach(function(x){dy[x.id]=1});
    var a=ofCat(cat),cl=cat==='drink'?'als':'dss',card=cat==='drink'?posterCard:function(x){return dishCard(x,true)};
    h+='<div class="'+cl+'">'+a.filter(function(x){return dy[x.id]}).concat(a.filter(function(x){return !dy[x.id]})).map(card).join('')+'</div>';
  }
  if(cat==='all'&&ok('always')||cat==='always'){
    if(cat==='all')h+='<h3 class="mn__h" data-anc="always">Каждый день</h3>';
    h+=always();
  }
  elBody.innerHTML=h;
  paint(hl);
}
function all(){renderDays();head();renderCats();renderBody()}
// строка меню под поиском — якорь, а не фильтр (Маша т.3 №848): меню остаётся целиком, прокрутка к разделу; #menu-soup → вкладка «Первое» в «Каждый день»
function jump(){
  var m=/^#menu-(\w+)$/.exec(location.hash);if(!m)return;
  var c=m[1],tab=CAT_T[c]&&c!=='drink';cat='all';if(tab)alc=c;ddOpen=null;renderCats();renderBody();
  document.querySelectorAll('.hdr26-sect__l[href^="#menu-"]').forEach(function(a){if(a.getAttribute('href')===location.hash)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  var el=elBody.querySelector('[data-anc="'+(tab?'always':c)+'"]')||document.querySelector('[data-mn]');
  if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-(document.querySelector('.hdr26')||{offsetHeight:0}).offsetHeight-12,behavior:'smooth'});
}
window.addEventListener('hashchange',jump);

document.addEventListener('click',function(e){
  var t;
  if(t=e.target.closest('[data-day]')){cur=t.dataset.day;cat='all';hl=null;all();return}
  if((t=e.target.closest('.cx[data-set]'))&&matchMedia('(hover:none)').matches&&!e.target.closest('button,input,.cx__photo')){hl=hl===t.dataset.set?null:t.dataset.set;paint(hl);return}
  if(t=e.target.closest('a[href^="#menu-"]')){e.preventDefault();history.replaceState(null,'',t.getAttribute('href'));jump();return}
  if(t=e.target.closest('[data-dnav]')){elDays.scrollBy({left:t.dataset.dnav*elDays.clientWidth*.7,behavior:'smooth'});return}
  if(t=e.target.closest('[data-cnav]')){elCats.scrollBy({left:t.dataset.cnav*elCats.clientWidth*.7,behavior:'smooth'});return}
  if(t=e.target.closest('[data-alc]')){alc=t.dataset.alc;renderBody();return}
  if(t=e.target.closest('[data-cat]')){cat=t.dataset.cat;renderCats();renderBody();return}
  if(t=e.target.closest('[data-ludd]')){ddOpen=ddOpen===t.dataset.ludd?null:t.dataset.ludd;renderBody();return}
  if(t=e.target.closest('[data-lu]')){lsel[t.dataset.lu][+t.dataset.lg]=+t.dataset.li;ddOpen=null;renderBody();return}
  if(ddOpen&&!e.target.closest('.dd')){ddOpen=null;renderBody()}
  if(t=e.target.closest('[data-komp]')){komp[t.dataset.komp]=!komp[t.dataset.komp];renderBody();return}
  if(t=e.target.closest('[data-var]')){vars[t.dataset.var]=+t.dataset.v;renderBody();return}
  if(t=e.target.closest('[data-st]')){
    var k=t.dataset.st.slice(2);
    persons[k]=Math.max(MIN_P,(persons[k]||MIN_P)+(+t.dataset.d));renderBody();return;
  }
  if(t=e.target.closest('[data-tocart]')){
    var v=t.dataset.tocart,id=v.slice(2);
    if(v[0]==='s')cartSets[id]=!cartSets[id];else cartDish[id]=!cartDish[id];
    renderBody();if(dpId)openDish(dpId);return;
  }
  if(e.target.closest('[data-dp-x]')){$('[data-dp]').close();return}
  // таблица вертела: фильтр подсвечивает свои строки, «+» кладёт в корзину (Маша т.3 №817)
  if(t=e.target.closest('[data-vtf]')){var v=t.closest('[data-vt]');v.dataset.f=t.dataset.vtf;v.querySelectorAll('[data-vtf]').forEach(function(b){b.classList.toggle('on',b===t)});return}
  if(t=e.target.closest('[data-shg]')){var v=t.closest('[data-sh]'),n=+t.dataset.shg;v.querySelectorAll('[data-shg]').forEach(function(b){b.classList.toggle('on',b===t)});v.querySelectorAll('[data-pp]').forEach(function(r){var p=(+v.dataset.fee+n*r.dataset.pp).toLocaleString('ru-RU')+' ₽',bt=r.querySelector('[data-vrc]');r.querySelector('.vt__p').textContent=p;bt.dataset.vrc=r.querySelector('b').textContent+', '+n+' гостей|'+p});updCart();return}
  if(t=e.target.closest('[data-vrc]')){var q=t.dataset.vrc.split('|');if(cartKt[q[0]])delete cartKt[q[0]];else cartKt[q[0]]={u:t.dataset.vru||'https://arenda-attrakcionov.ru/blyuda-na-vertele/',p:q[1],q:1};updCart();return}
  if(t=e.target.closest('[data-pkt]')){var q=t.dataset.pkt.split('|');pkTab[q[0]]=+q[1];pkRender();updCart();return}
  if(t=e.target.closest('[data-pkm]')){pkAll[t.dataset.pkm]=1;pkRender();updCart();return}
  if(t=e.target.closest('[data-pko]')){e.preventDefault();dpPk=true;dpOpen(t);return}
  if(t=e.target.closest('[data-dpn]')){dpGo(+t.dataset.dpn);return}
  if((t=e.target.closest('.ds__img,.mi__img,.cx__photo'))&&elBody.contains(t)){dpPk=false;dpOpen(t);return}
  // карточки «Почему с нами удобно» — попап с подробностями (Маша т.21 №1722)
  if((t=e.target.closest('[data-pl]'))&&!e.target.closest('a')){openPl(t);return}
  if(t=e.target.closest('[data-ktk]')){openKt(t.dataset.ktk,t.dataset.kti);return}
  if(t=e.target.closest('[data-ktc]')){var q=t.dataset.ktc.split('|'),a=KT[q[0]][+q[1]].a[+q[2]];if(cartKt[a[0]])delete cartKt[a[0]];else cartKt[a[0]]={u:a[1],p:a[3],q:1};if(t.closest('[data-pp]'))openKt(q[0],q[1]);if(t.closest('[data-dp]'))openPk(q[0],+q[1],+q[2]);updCart();return}
  if(e.target.closest('[data-cart-open]')||!LIVE&&e.target.closest('a[href$="/cart/"]')){e.preventDefault();openCart();return}
  if(t=e.target.closest('[data-cq]')){cq(t.dataset.cq,+t.dataset.d);return}
  if(e.target.closest('[data-cart-x]')){$('[data-cart]').close();return}
  if(e.target.closest('[data-cart-go]')){$('[data-cart]').close();openZp();var ta=$('[data-zp] textarea');if(ta)ta.value=cartText();return}
  if(e.target.closest('[data-pp-x]')){$('[data-pp]').close();return}
  if(e.target.closest('[data-zp-open]')){if($('[data-pp]').open)$('[data-pp]').close();if($('[data-dp]').open)$('[data-dp]').close();openZp();return}
  if(e.target.closest('[data-zp-x]')){$('[data-zp]').close();return}
  // SEO «Читать далее», форма внизу — как попап, пока примерка
  if(t=e.target.closest('[data-seo-more]')){var sb=t.closest('[data-seo]');sb.classList.toggle('open');t.querySelector('span').textContent=sb.classList.contains('open')?'Свернуть':'Читать далее';return}
  if(e.target.closest('[data-send]')){if(lead($('[data-form]'))){$('[data-form]').hidden=true;$('[data-ok]').hidden=false}return}
  if(e.target.closest('[data-zp-send]')){if(lead($('[data-zp-form]'))){$('[data-zp-form]').hidden=true;$('[data-zp-ok]').hidden=false}return}
});
elBody.addEventListener('mouseover',function(e){if(matchMedia('(hover:none)').matches)return;var t=e.target.closest('.cx[data-set]');paint(t?t.dataset.set:hl)});
elBody.addEventListener('mouseleave',function(){paint(hl)});
document.addEventListener('change',function(e){
  var t=e.target.closest('[data-sti]');if(!t)return;
  var k=t.dataset.sti.slice(2);persons[k]=Math.max(MIN_P,parseInt(t.value,10)||MIN_P);renderBody();
});
// Станции и фуршет карточками, попап со списком позиций хаба кейтеринга (Маша т.3 №760); данные — kt.js из kt_build.py
function ktCard(x,k,i){
  var ph=x.ic||(x.a[0]&&x.a[0][2])||'';
  return '<button type="button" class="kt__c'+(x.ic?' kt__c--3d':'')+'" data-ktk="'+k+'" data-kti="'+i+'"><span class="kt__img"><img src="'+esc(ph)+'" alt="" loading="lazy"></span><b>'+esc(x.t)+'</b><small>'+esc(x.ic?x.s:x.a.length+' '+plural(x.a.length,'позиция','позиции','позиций'))+'</small></button>';
}
function plural(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c}
// блюда полевой кухни прямо на странице, группами (посадочная «Обеды для рабочих», Маша т.3 №783)
// списки позиций с «+» и попапом: полевая кухня (data-pk) или станции у повара (data-pk="st" data-only="…" в нужном порядке, Маша т.3 №812); data-lim — сколько показать до «Показать ещё»
// data-tabs — плитки станций как фильтр-меню: под ними позиции только выбранной (Маша т.3 №814)
var pkAll={},pkTab={};
function pkRender(){if(!window.KT)return;document.querySelectorAll('[data-pk]').forEach(function(el){var k=el.dataset.pk||'pk',lim=+el.dataset.lim||0,tabs=el.hasAttribute('data-tabs');if(!KT[k])return;
  var ix=el.dataset.only?el.dataset.only.split(',').map(function(t){return KT[k].map(function(g){return g.t}).indexOf(t)}).filter(function(i){return i>=0}):KT[k].map(function(g,i){return i});
  if(tabs&&ix.indexOf(pkTab[k])<0)pkTab[k]=ix[0];
  el.innerHTML=(tabs?'<div class="kt pk__tabs">'+ix.map(function(i){var x=KT[k][i];return '<button type="button" class="kt__c kt__c--3d'+(pkTab[k]===i?' on':'')+'" data-pkt="'+k+'|'+i+'" aria-pressed="'+(pkTab[k]===i)+'"><span class="kt__img"><img src="'+esc(x.ic)+'" alt="" loading="lazy"></span><b>'+esc(x.t)+'</b><small>'+esc(x.s)+' · '+x.a.length+' '+plural(x.a.length,'позиция','позиции','позиций')+'</small></button>'}).join('')+'</div>':'')+(tabs?[pkTab[k]]:ix).map(function(i){var g=KT[k][i],full=!lim||pkAll[k+i]||g.a.length<=lim;var it=g.a.map(function(a,j){if(!full&&j>=lim)return '';var on=cartKt[a[0]];return '<div class="kt__it"><a href="'+esc(a[1])+'" target="_blank" rel="noopener" data-pko="'+k+'|'+i+'|'+j+'"><span class="kt__ph"><img src="'+esc(a[2])+'" alt="" loading="lazy"></span><b>'+esc(a[0])+'</b></a><div class="kt__row"><em>'+esc(a[3])+'</em><button type="button" class="mi__b'+(on?' on':'')+'" data-ktc="'+k+'|'+i+'|'+j+'" aria-label="В корзину">'+(on?IC.ok:IC.plus)+'</button></div></div>'}).join('');return (tabs?'':'<h3 class="mn__h">'+esc(g.t)+'</h3>')+'<div class="kt__g pk__g">'+it+'</div>'+(full?'':'<button type="button" class="btn pk__more" data-pkm="'+k+i+'">Показать ещё '+(g.a.length-lim)+'</button>')}).join('')})}
if(window.KT)['st','fu'].forEach(function(k){var el=$('[data-kt="'+k+'"]');if(el)el.innerHTML=KT[k].map(function(x,i){return ktCard(x,k,i)}).join('')});
function openKt(k,i){
  var x=KT[k][+i];
  $('[data-pp-body]').innerHTML='<div class="kt__hd">'+(x.ic?'<img class="kt__ic" src="'+esc(x.ic)+'" alt="">':'')+'<div><h2 class="zp__t" id="pp-t">'+esc(x.t)+'</h2><p class="kt__sub">'+esc(x.s)+'</p></div></div>'
    +'<div class="kt__g">'+x.a.map(function(a,j){var on=cartKt[a[0]];return '<div class="kt__it"><a href="'+esc(a[1])+'" target="_blank" rel="noopener"><span class="kt__ph"><img src="'+esc(a[2])+'" alt="" loading="lazy"></span><b>'+esc(a[0])+'</b></a><div class="kt__row"><em>'+esc(a[3])+'</em><button type="button" class="mi__b'+(on?' on':'')+'" data-ktc="'+k+'|'+i+'|'+j+'" aria-label="В корзину">'+(on?IC.ok:IC.plus)+'</button></div></div>'}).join('')+'</div>';
  $('[data-pp]').classList.add('pp--kt');$('[data-pp]').showModal();$('[data-pp] .zp__in').scrollTop=0;
}
function openPl(c){
  $('[data-pp]').classList.remove('pp--kt');
  var ln=c.querySelector('.pl__links');
  $('[data-pp-body]').innerHTML=c.querySelector('.pl__ic').outerHTML+'<h2 class="zp__t" id="pp-t">'+c.querySelector('h3').innerHTML+'</h2>'+c.querySelector('.pl__more').innerHTML+(ln?'<div class="pl__links">'+ln.innerHTML+'</div>':'');
  $('[data-pp]').showModal();
}
document.addEventListener('keydown',function(e){var t=e.target.closest&&e.target.closest('[data-pl]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPl(t)}});
// Попап по клику на картинку (Маша т.21 №1869): блюдо — крупное фото, состав, КБЖУ, цена, в корзину; комплекс/ланч — фото и состав набора. Стили — .qv сайта
var dpId=null,X='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function photoOf(x){var a=artOf(x.name);return a?'art/'+a+'.webp':BL[x.id]?'blyuda/'+x.id+'.webp':x.photo}
function openDish(id){
  var x=DS[id];if(!x)return;dpId=id;
  var p=PRICE[x.name],kc=kcal(x),k=x.kbju,inC=cartDish[id],v=!!(artOf(x.name)||BL[id]);
  var h='<div class="qv__media"><div class="qv__ph">'+(photoOf(x)?'<img src="'+esc(photoOf(x))+'" alt="'+esc(x.name)+'">':'')+'</div></div>';
  h+='<div class="qv__body"><button type="button" class="qv__x" data-dp-x aria-label="Закрыть">'+X+'</button><span class="qv__grp">'+esc(x.partTitle)+'</span><h3 id="dp-t">'+esc(x.name)+'</h3>';
  h+='<div class="qv__w">'+esc(x.weight)+(kc!=null?' · '+kc+' ккал':'')+'</div><div class="qv__d">'+(x.composition?'<p>'+esc(x.composition)+'</p>':'')+(kc!=null&&k.p!=null?'<p>Белки '+num(k.p)+' г · жиры '+num(k.f)+' г · углеводы '+num(k.c)+' г</p>':'')+'</div>';
  h+='<div class="qv__buy">'+(p?'<div class="qv__pr"><b>'+money(p)+'</b><span>за порцию</span></div><button type="button" class="btn btn--p'+(inC?' on':'')+'" data-tocart="d:'+id+'">'+(inC?IC.ok+'В корзине':IC.cart+'В корзину')+'</button>':'<button type="button" class="btn btn--p" data-zp-open>Запросить</button>')+'</div></div>';
  showDp(h,v);
}
function openSet(c){
  dpId=null;var im=c.querySelector('.cx__photo img'),li=c.querySelector('.cx__list'),sub=c.querySelector('.cx__sub');
  var h='<div class="qv__media"><div class="qv__ph"><img src="'+im.getAttribute('src')+'" alt=""></div></div>';
  h+='<div class="qv__body"><button type="button" class="qv__x" data-dp-x aria-label="Закрыть">'+X+'</button><span class="qv__grp">'+(c.classList.contains('lu')?'Ланч':'Комплекс дня')+'</span><h3 id="dp-t">'+c.querySelector('h3').innerHTML+'</h3>'+(sub?'<div class="qv__w">'+sub.innerHTML+'</div>':'')+(li?'<ul class="cx__list">'+li.innerHTML+'</ul>':'')+'</div>';
  showDp(h,false);
}
function showDp(h,v,sq){
  var d=$('[data-dp]');d.classList.toggle('dp--v',v);d.classList.toggle('dp--sq',!!sq);$('[data-dp-in]').innerHTML=h;
  // листалка между блюдами раздела (Маша т.21 №1871) — стрелки за пределами карточки (№1873), на телефоне свайп
  var n=dpList().length;d.querySelectorAll('[data-dpn]').forEach(function(b){b.hidden=n<2});
  if(!d.open)d.showModal();
}
// блюдо полевой кухни — тот же попап: фото, цена, в корзину; листалка по блюдам полевой кухни (Маша т.3 №805)
var dpPk=false;
function openPk(k,i,j){
  dpId=null;var a=KT[k][i].a[j],on=cartKt[a[0]],pk=k==='pk';
  var h='<div class="qv__media"><div class="qv__ph"><img src="'+esc(a[4]||a[2])+'" alt="'+esc(a[0])+'"></div></div>';
  h+='<div class="qv__body"><button type="button" class="qv__x" data-dp-x aria-label="Закрыть">'+X+'</button><span class="qv__grp">'+esc(KT[k][i].t)+'</span><h3 id="dp-t">'+esc(a[0])+'</h3>';
  h+='<div class="qv__d"><p>'+(!pk?esc(KT[k][i].s)+'.':i<2?'Варим на&nbsp;объекте в&nbsp;полевой кухне и&nbsp;раздаём горячим.':'Привозим к&nbsp;раздаче вместе с&nbsp;полевой кухней.')+'</p><p><a href="'+esc(a[1])+'" target="_blank" rel="noopener">Подробнее на&nbsp;сайте</a></p></div>';
  h+='<div class="qv__buy"><div class="qv__pr"><b>'+esc(a[3])+'</b><span>'+(pk?'за порцию':'за станцию')+'</span></div><button type="button" class="btn btn--p'+(on?' on':'')+'" data-ktc="'+k+'|'+i+'|'+j+'">'+(on?IC.ok+'В корзине':IC.cart+'В корзину')+'</button></div></div>';
  showDp(h,false,true);
}
var dpIdx=0;
function dpList(){if(dpPk)return [].slice.call(document.querySelectorAll('[data-pko]'));return [].slice.call(elBody.querySelectorAll('.ds[data-id] .ds__img,.mi[data-id] .mi__img,.cx .cx__photo'))}
function dpOpen(el){
  dpIdx=dpList().indexOf(el);
  if(el.dataset.pko){var q=el.dataset.pko.split('|');openPk(q[0],+q[1],+q[2])}else if(el.classList.contains('cx__photo'))openSet(el.closest('.cx'));else openDish(el.closest('[data-id]').dataset.id);
}
function dpGo(s){var a=dpList();if(a.length)dpOpen(a[(dpIdx+s+a.length)%a.length])}
document.addEventListener('keydown',function(e){if($('[data-dp]').open&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();dpGo(e.key==='ArrowLeft'?-1:1)}});
var dpX=null;
$('[data-dp]').addEventListener('touchstart',function(e){dpX=e.target.closest('.qv__ph')?e.touches[0].clientX:null},{passive:true});
$('[data-dp]').addEventListener('touchend',function(e){if(dpX==null)return;var dx=e.changedTouches[0].clientX-dpX;dpX=null;if(Math.abs(dx)>50)dpGo(dx<0?1:-1)});
$('[data-dp]').addEventListener('click',function(e){if(e.target===this)this.close()});
$('[data-dp]').addEventListener('close',function(){dpId=null;dpPk=false});
function openZp(){$('[data-zp-form]').hidden=false;$('[data-zp-ok]').hidden=true;$('[data-zp]').showModal()}
$('[data-zp]').addEventListener('click',function(e){if(e.target===this)this.close()});
$('[data-pp]').addEventListener('click',function(e){if(e.target===this)this.close()});

if(!cur){elBody.innerHTML='<p class="lead">Меню на ближайшие дни ещё не опубликовано.</p>';renderDays();return}
// ?day=2026-12-07 — открыть день; ?hl=Базовый — подсветить комплекс на панораме; ?demo=1 — один комплекс в корзине и доп для вида; ?cat=… — открыть категорию; ?popup=1 — открыть попап
if(q.get('demo')){var d0=curDay(),s0=base(d0);cartSets[d0.date+'|'+s0[1].name]=true;persons[d0.date+'|'+s0[1].name]=35;}
if(q.get('cat'))cat=q.get('cat');
if(q.get('day')&&shown.some(function(d){return d.date===q.get('day')&&d.open}))cur=q.get('day');
all();
jump();
if(q.get('popup'))openZp();

// Своя корзина на странице: обедов на сайте нет, класть их в корзину сайта некуда (Маша т.3 №763). Считает по текущему выбору; запоминается в браузере
var cartKt={},dq={};
function dishOf(id){if(DS[id])return DS[id];for(var i=0;i<days.length;i++){var x=days[i].dishes.filter(function(y){return y.id===id})[0];if(x)return x}}
function shortDay(date){var t=new Date(date+'T12:00:00');return t.getDate()+' '+MON[t.getMonth()]}
function cartLines(){
  var L=[];
  Object.keys(cartSets).forEach(function(k){if(!cartSets[k])return;var q=k.split('|'),pr=setPr(q[1],k);if(!pr)return;
    var ex=dopy(k).filter(function(o){return komp[o.id]}).map(function(o){return o.t});
    L.push({id:'s:'+k,t:'Комплекс «'+q[1]+'»',s:shortDay(q[0])+(vars[k]===2?', вариант 2':'')+(ex.length?' + '+ex.join(', ').toLowerCase():''),p:pr,n:persons[k]||MIN_P,u:'чел.'})});
  Object.keys(cartDish).forEach(function(k){if(!cartDish[k])return;
    if(k.indexOf('l:')===0){var l=(M.lunches||[]).filter(function(x){return 'l:'+x.key===k})[0];if(!l)return;var sel=lsel[l.key]||l.options.map(function(){return 0});
      var it=l.options.map(function(o,i){return o.items[sel[i]]});L.push({id:'d:'+k,t:'Ланч «'+l.name+'»',s:it.map(function(x){var y=DS[x.dishId];return y?y.name:''}).join(', '),p:l.price+it.reduce(function(a,x){return a+x.surcharge},0),n:persons[l.key]||MIN_P,u:'шт.'});return}
    var x=dishOf(k);if(!x||!PRICE[x.name])return;L.push({id:'d:'+k,t:x.name,s:x.weight||'',p:PRICE[x.name],n:dq[k]||1,u:'шт.'})});
  Object.keys(cartKt).forEach(function(n){var c=cartKt[n],v=parseInt(String(c.p).replace(/\D/g,''),10)||0;L.push({id:'k:'+n,t:n,s:'кейтеринг',p:v,n:c.q,u:'шт.',ot:/от/.test(c.p)})});
  return L;
}
function cq(id,d){
  var k=id.slice(2);
  if(id[0]==='s'){var n=(persons[k]||MIN_P)+d;if(n<MIN_P||d===0)delete cartSets[k];else persons[k]=n}
  else if(id[0]==='d'){if(k.indexOf('l:')===0){var lk=k.slice(2),m=(persons[lk]||MIN_P)+d;if(m<MIN_P||d===0)delete cartDish[k];else persons[lk]=m}else{var q=(dq[k]||1)+d;if(q<1||d===0){delete cartDish[k];delete dq[k]}else dq[k]=q}}
  else{var c=cartKt[k];if(c){c.q+=d;if(c.q<1||d===0)delete cartKt[k]}}
  renderBody();openCart(true);
}
function cartText(){return cartLines().map(function(x){return x.t+(x.s?' ('+x.s+')':'')+' — '+x.n+' '+x.u}).join('\n')}
function updCart(){
  document.querySelectorAll('[data-vrc]').forEach(function(b){var on=!!cartKt[b.dataset.vrc.split('|')[0]];b.classList.toggle('on',on);b.innerHTML=on?IC.ok:IC.plus});
  document.querySelectorAll('[data-pk] [data-ktc]').forEach(function(b){var q=b.dataset.ktc.split('|'),on=!!cartKt[KT[q[0]][+q[1]].a[+q[2]][0]];if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.innerHTML=on?IC.ok:IC.plus}});
  var L=cartLines(),n=L.length,sum=L.reduce(function(a,x){return a+x.p*x.n},0);
  if(!LIVE)document.querySelectorAll('a[href$="/cart/"]').forEach(function(a){var b=a.querySelector('.cart-n');if(!b){b=document.createElement('i');b.className='cart-n';a.appendChild(b)}b.textContent=n;b.hidden=!n});
  var f=$('[data-cart-fab]');if(f){f.hidden=!n;f.innerHTML=IC.cart+'<span>Корзина · '+n+'</span><b>'+(L.some(function(x){return x.ot})?'от ':'')+money(sum)+'</b>'}
  try{localStorage.setItem('obedy-cart',JSON.stringify({cartSets:cartSets,cartDish:cartDish,persons:persons,komp:komp,cartKt:cartKt,dq:dq,vars:vars,lsel:lsel}))}catch(e){}
}
function openCart(keep){
  var L=cartLines(),sum=L.reduce(function(a,x){return a+x.p*x.n},0),ot=L.some(function(x){return x.ot}),d=$('[data-cart]');
  $('[data-cart-body]').innerHTML=L.length?'<div class="ct__l">'+L.map(function(x){return '<div class="ct__r"><div class="ct__t"><b>'+esc(x.t)+'</b>'+(x.s?'<small>'+esc(x.s)+'</small>':'')+'</div><div class="step step--s"><button type="button" data-cq="'+esc(x.id)+'" data-d="-1" aria-label="Меньше">'+IC.minus+'</button><input value="'+x.n+'" readonly aria-label="Количество"><button type="button" data-cq="'+esc(x.id)+'" data-d="1" aria-label="Больше">'+IC.plus+'</button></div><b class="ct__s">'+(x.ot?'от ':'')+money(x.p*x.n)+'</b><button type="button" class="ct__x" data-cq="'+esc(x.id)+'" data-d="0" aria-label="Убрать"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'}).join('')+'</div><div class="ct__f"><div class="ct__sum"><span>Итого</span><b>'+(ot?'от ':'')+money(sum)+'</b></div><p class="ct__n">Доставка по Москве до МКАД бесплатно от 4 500 ₽. Заказ на завтра — до 15:00.</p><button type="button" class="btn btn--p" data-cart-go>Оформить заявку</button></div>':'<p class="ct__e">Корзина пуста. Добавьте комплексы или блюда из меню.</p>';
  if(!d.open&&!keep)d.showModal();
}
(function(){try{var c=JSON.parse(localStorage.getItem('obedy-cart')||'null');if(c){Object.assign(cartSets,c.cartSets);Object.assign(cartDish,c.cartDish);Object.assign(persons,c.persons);Object.assign(komp,c.komp);Object.assign(cartKt,c.cartKt);Object.assign(dq,c.dq);Object.assign(vars,c.vars);Object.assign(lsel,c.lsel)}}catch(e){}})();
var _rb=renderBody;renderBody=function(){_rb();pkRender();updCart()};
$('[data-cart]').addEventListener('click',function(e){if(e.target===this)this.close()});
renderBody();

}
})();
