'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],fa=n=>String(n).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]).replace('.', '٫')
const norm=s=>s.toLowerCase().replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[\s‌ـِٔ]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک')
const key='awesome.deduction.fa.v1',slot=n=>{let i=Math.floor((n-1)/7),j=(n-1)%7;return j<5?5*i+j:40+2*i+j-5}
const chapter=$('#chapters'),query=$('#query'),lesson=$('#lesson')
let state={done:{},notes:{}},day=1,route='',observer
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#status').textContent='مرورگر اجازهٔ ذخیره نداد. پیش از خروج، پشتیبان بگیر.'}}
function done(n){return !!state.done[slot(n)]}
function resume(){return schedule.find(d=>!done(d.day))?.day||1}
function progress(){
 let total=schedule.filter(d=>done(d.day)).length
 $('#completion').value=total;$('#score').textContent=fa(total)+' از ۵۶ روز'
 $('#resume').href='#d'+resume();$('#resume').textContent=total===56?'مرور':total?'ادامه':'شروع'
 $('#resume').title='روز '+fa(resume())
 $('#guideLink').removeAttribute('aria-current')
 $('#resume').removeAttribute('aria-current')
 $(route==='guide'?'#guideLink':'#resume').setAttribute('aria-current','page')
 all('[data-day]').forEach(x=>x.classList.toggle('done',done(+x.dataset.day)))
}
const dailyLink=d=>`<a data-day="${d.day}" ${d.day===day?'aria-current="page"':""} class="${d.day===day?'active':''}" href="#d${d.day}"><span>${fa(String(d.day).padStart(2,"0"))}</span>${d.title}</a>`
const dayName=n=>fa(n)+' · '+schedule[n-1].title
function drawer(on){document.body.classList.toggle('drawer',on);$('#shade').hidden=!on;$('#menu').setAttribute('aria-expanded',on)}
function navigation(){
 let q=norm(query.value)
 const links=[['guide','راهنمای مطالعه'],['weeks','مسیر هشت هفته'],['books','کتابخانه و جست‌وجوی صفحه'],['quiz','معماهای هفتگی'],['tools','ابزارهای تمرین'],['notes','دفتر من']]
 let html=q?'':'<h2>کتاب</h2>'+links.map(([id,label])=>`<a href="#${id}" ${route===id?'aria-current="page"':''}>${label}</a>`).join('')
 let results=0
 weeks.forEach((w,i)=>{
 let matches=schedule.slice(i*7,i*7+7).filter(d=>!q||norm([w.name,'روز '+d.day,...Object.values(d),...practice[d.day-1],...w.quiz].join(' ')).includes(q))
 if(!matches.length)return
 results+=matches.length
 html+=`<h2>هفتهٔ ${fa(i+1)} · ${w.name}</h2>${matches.map(dailyLink).join('')}`
 })
 chapter.innerHTML=html+(results?'':'<p>درسی پیدا نشد. یک واژهٔ کوتاه‌تر وارد کن.</p>')
 progress()
}
const field=(id,name,rows=3)=>`<label>${name}<textarea data-note="${id}" rows="${rows}" placeholder="اینجا بنویس…"></textarea></label>`
const external=(url,title)=>`<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`
const answer=(title,body)=>`<details class="answer"><summary>${title}</summary>${body}</details>`
const glossary=[
 ['مشاهده','آنچه مستقیم دیده، شنیده یا اندازه گرفته‌ای. مثلاً «رد آب تا ورودی ادامه دارد».'],
 ['استنتاج','نتیجه‌ای که با تکیه بر داده و فرض‌ها می‌سازی. مثلاً «احتمالاً کسی با کفش خیس وارد شده».'],
 ['بازیابی','بیرون کشیدن اطلاعات از حافظه، پیش از دوباره دیدن متن.'],
 ['مثال نقض','موردی که شرط ادعای کلی را دارد و نتیجه را ندارد. یک مورد کافی است.'],
 ['فرضیهٔ رقیب','توضیح دیگری که بتواند همان شواهد را توضیح دهد و پیش‌بینی متفاوتی داشته باشد.'],
 ['احتمال شرطی','سهم وقوع یک رویداد فقط در گروهی که شرط مورد نظر را دارند.'],
 ['سوگیری تأییدی','وقتی برای تأیید باور فعلی بیشتر می‌گردیم یا به شاهد مخالف وزن کمتری می‌دهیم.'],
 ['شاهد مستقل','اطلاعاتی که از همان گزارش یا منشأ قبلی رونویسی نشده است.'],
 ['خط زمانی','ترتیب رویدادها با زمان واقعی یا بازه‌های احتمالی و ذکر منشأ هر زمان.'],
 ['بازنگری','ثبت اینکه کدام شاهد تازه، چقدر و به چه دلیل اطمینانت را تغییر داده است.']]
const terms=i=>[0,2,3,4,5,6,8,9][i]
function quiz(i){
 let [name,question,opts]=weeks[i].quiz
 return `<section class="box" data-quiz="${i}"><h3>${name}</h3><p>${question}</p>${opts.split('|').map((x,j)=>`<button class="choice" data-choice="${j}">${x}</button>`).join('')}<div role="status"></div></section>`
}
const sourceBooks=['Reading.pdf',...extras.map(e=>e[5])]
const allTitles=['گزیدهٔ دوره',...extras.map(e=>e[1])]
const pageRange=d=>d.range.match(/[۰-۹]+/g).map(x=>Number(norm(x)))
function source(d){
 const [a,b]=pageRange(d),local=d.url.startsWith('Reading.pdf')
 const english=local?answer('متن انگلیسی همین صفحه‌ها',`<div class="english" lang="en" dir="ltr">${pages.slice(a-1,b).map((page,j)=>`<small>Page ${a+j}</small>${page}`).join('')}</div>`):''
 return `<div class="reading"><bdi>${d.book}</bdi><br>${external(d.url,d.range)}${d.url.startsWith('http')?' · نیاز به اینترنت':''}</div>${english}`
}
const memory=()=>'<div class="box"><h3>تمرین حافظهٔ مکانی</h3><p>برای تمرین بدون وسیله، ۱۰ واژه را یک دقیقه نگاه کن. چیدمان را پنهان کن و هر واژه را در خانهٔ قبلی‌اش بنویس. قبل از شروع دوباره، نمره را در دفتر ثبت کن.</p><button id="startGrid">چیدمان تازه</button><div id="board"></div></div>'
const scene=()=>'<section class="box"><h3>مشاهدهٔ یک‌دقیقه‌ای</h3><p>اگر عکس نداری، این میز را یک دقیقه نگاه کن. بعد از پنهان شدن تصویر، ده جزئیات را با درجهٔ اطمینان در دفتر روز بنویس. برای بررسی، تصویر را دوباره ببین.</p><button id="observe">نمایش میز تازه</button> <button id="compare" hidden>بازبینی تصویر</button><div id="desk" hidden></div></section>'
let countdown
function observe(){
 clearInterval(countdown)
 const desk=$('#desk'),compare=$('#compare'),pick=n=>Math.floor(Math.random()*n)
 const colors=['#177e89','#e76748','#4564ab','#d29825','#83496b'],color=()=>colors[pick(5)]
 const objects=[
 `<rect x="-45" y="-55" width="90" height="110" rx="5" fill="${color()}"/><path d="M-32 -55V55" stroke="#fff9" stroke-width="3"/><rect x="-18" y="-35" width="48" height="20" fill="#ffffec"/>`,
 `<circle r="49" fill="#fff"/><path d="M32 -8q40 8 0 16" stroke="${color()}" stroke-width="9" fill="none"/><circle r="33" fill="#603925" stroke="#ddd" stroke-width="4"/>`,
 `<g transform="rotate(${pick(4)*45})"><rect x="-8" y="-40" width="16" height="90" fill="${color()}"/><path d="M-8 -40L0 -60 8 -40" fill="#97704e"/><rect x="-8" y="40" width="16" height="12" fill="#ee9990"/></g>`,
 `<circle r="45" fill="white" stroke="${color()}" stroke-width="6"/><path d="M0 -36V0h24" stroke="#243449" stroke-width="5" fill="none" transform="rotate(${pick(4)*90})"/>`,
 `<rect x="-40" y="-38" width="80" height="76" fill="#ffef93"/><circle cy="-31" r="6" fill="${color()}"/>`+'<path d="M-26 -12h50 M-26 0h42 M-26 12h48" stroke="#433f42" stroke-width="3"/>',
 Array.from({length:pick(3)+2},(_,i)=>`<circle cx="${i%2*42-21}" cy="${Math.floor(i/2)*42-21}" r="18" fill="#ffd675" stroke="#b37e31" stroke-width="3"/>`).join('')]
 desk.innerHTML=`<svg role="img" aria-label="میز تمرین مشاهده" viewBox="0 0 450 300" style="width:100%;background:#efdfca;margin-top:12px">${Array.from({length:6},(_,i)=>`<g transform="translate(${75+i%3*150} ${75+Math.floor(i/3)*150})">${objects.splice(pick(objects.length),1)[0]}</g>`).join('')}</svg>`
 desk.hidden=compare.hidden=false
 const end=Date.now()+60000
 function toggle(){clearInterval(countdown);desk.hidden=!desk.hidden;compare.textContent=desk.hidden?'بازبینی تصویر':'پنهان کردن'}
 compare.onclick=toggle
 function tick(){let t=Math.ceil((end-Date.now())/1000);if(t<=0)toggle();else compare.textContent='پنهان کردن · '+fa(t)+' ثانیه'}
 countdown=setInterval(tick,250);tick()
}
function renderDay(n){
 let i=Math.floor((n-1)/7),j=(n-1)%7,w=weeks[i],d=schedule[n-1],x=practice[n-1],term=glossary[terms(i)]
 const showTool=i===4?calculator('score'):i===6?calculator('time'):i===0||i===7?calculator('accuracy'):''
 const hint=d.case?`<section class="box"><h3>پروندهٔ هفته</h3><p>${d.case}</p>${field('case'+i,'پیش از باز کردن پاسخ، نتیجه‌ات را ثبت کن.',2)}${w.hints}</section>`:''
 return `<div class="crumb"><a href="#weeks">مسیر یادگیری</a>　/　هفتهٔ ${fa(i+1)} · ${w.name}　/　روز ${fa(n)} از ۵۶</div>
 <h1>${d.title}</h1>
 <p class="lead">${w.intro}</p>
 <h2>درس امروز</h2><p>${d.summary}</p><ul>${d.tips.map(x=>'<li>'+x+'</li>').join('')}</ul>
 ${answer('واژهٔ امروز · '+term[0],term[1])}
 <h2>مثال و خودآزمایی</h2><div class="sample"><b>موقعیت تمرینی</b><p>${x[0]}</p><strong>${x[1]}</strong></div>
 ${answer('پاسخ و دلیل',x[2])}
 <h2>تمرین روز ${fa(n)}</h2><p>${d.action}</p>${hint}${i===0||i===7?scene():""}${i===1?memory():""}
 ${showTool?answer('ابزار محاسبه برای این تمرین',showTool):''}
 ${j===6?quiz(i):''}
 <h2>دفتر تمرین</h2>${field('day'+n,'پاسخ، شواهد و درجهٔ اطمینان',4)}
 ${answer('بازنگری و ثبت خطا',field('review'+n,'کدام شاهد نتیجه‌ات را عوض کرد؟',2))}
 ${j===6?`<p><b>معیار این هفته</b> · ${w.goal}</p>${field(i,'جمع‌بندی هفته')}`:''}
 <label class="finish"><input type="checkbox" data-complete="${n}" ${done(n)?'checked':''}> تمرین روز ${fa(n)} را انجام دادم</label>
 <h2>مطالعهٔ بیشتر</h2>${source(d)}
 <div class="row"><a href="${w.path}/print.html" target="_blank">نسخهٔ چاپی هفته</a> · <a href="${w.path}/notes.txt" download>دفتر خالی</a> · <a href="#quiz">معماها</a></div>`
}
function calculator(kind){
 const data={
 time:['اصلاح ساعت','اگر ساعت جلوست، اختلاف را مثبت وارد کن. برای ساعت عقب، عدد منفی بنویس.',[['ساعت',10,0,23],['دقیقه',12,0,59],['اختلاف به دقیقه',5,-1440,1440]]],
 score:['نمرهٔ بریر','احتمال وقوع را از صفر تا صد وارد کن. اگر رخ داد ۱ و در غیر این صورت ۰ را وارد کن. نمرهٔ کمتر بهتر است.',[['احتمال ٪',80,0,100],['نتیجه',0,0,1]]],
 accuracy:['دقت مشاهده','هر ویژگی قابل بررسی را یک مورد بشمار. مواردی که اشتباه به یاد آوردی هم در تعداد کل هستند.',[['تعداد کل',10,1,10000],['تعداد درست',8,0,10000]]],
 bayes:['به‌روزرسانی با شاهد','درصدهای هر دو گروه را وارد کن. مثال اولیه همان مسئلهٔ دو کاسهٔ شیرینی است.',[['احتمال اولیه ٪',50,0,100],['شاهد در گروه اول ٪',75,0,100],['شاهد در گروه دوم ٪',50,0,100]]]}
 const [name,desc,fields]=data[kind]
 return `<section class="box" data-calc="${kind}"><h3>${name}</h3><p>${desc}</p><div class="fields">${fields.map(([l,v,a,b])=>`<label>${l}<input dir="ltr" type="number" value="${v}" min="${a}" max="${b}" required></label>`).join('')}</div><output></output></section>`
}
function updateCalc(box){
 let inputs=[...box.querySelectorAll('input')], [a,b,c]=inputs.map(i=>i.valueAsNumber),k=box.dataset.calc
 let value='مقادیر را بررسی کن.'
 if(inputs.every(i=>i.validity.valid)){
 if(k==='accuracy'&&b<=a)value='دقت · '+fa(Math.round(b/a*1000)/10)+'٪'
 if(k==='score')value='خطای مربعی · '+fa(+((a/100-b)**2).toFixed(4))
 if(k==='time'){let m=a*60+b-c;let h=(m+1440)%1440;value='زمان واقعی · '+fa(String(Math.floor(h/60)).padStart(2,'0')+':'+String(h%60).padStart(2,'0'))+(m<0?' روز قبل':m>=1440?' روز بعد':'')}
 if(k==='bayes'){let sum=a*b+(100-a)*c;value=sum?'احتمال گروه اول پس از دیدن شاهد · '+fa(Math.round(1000*a*b/sum)/10)+'٪':'این شاهد در مدل فعلی ناممکن است.'}
 }
 box.querySelector('output').textContent=value
}
function books(){
 const items=[...new Map(weeks.map(w=>[w.book,w])).values()]
 return `<h1>کتابخانه</h1><p>برای خواندن درس، مثال و تمرین نیازی به باز کردن کتاب نیست. برای مطالعهٔ عمیق‌تر روی عنوان کتاب بزن. شماره‌ها مربوط به نمایشگر PDF هستند.</p>
 <section class="box"><h2>از روی صفحه، درس را پیدا کن</h2><div class="fields"><label>فایل<select id="findbook">${allTitles.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select></label><label>صفحه<input id="findpage" type="number" min="1" value="1"></label></div><output id="found"></output></section>
 <h2>متن‌های کلاسیک</h2>${external('Reading.pdf','گزیدهٔ ۱۳۸ صفحه‌ای دوره')}
 ${items.map(w=>`<section class="box"><h3 dir="ltr">${w.book}</h3><div dir="ltr">${w.author}</div><div class="row">${external(w.pdf,'خواندن متن کامل')} · ${external(w.source,'منبع اصلی')}</div>${weeks.map((v,i)=>v.book===w.book?`<p><a href="#d${i*7+1}">هفتهٔ ${fa(i+1)}</a> · ${v.guide} ${external(v.pdf+'#reading','فصل منتخب')}</p>`:'').join('')}</section>`).join('')}
 <h2>سه منبع تکمیلی</h2>${extras.map(([n,t,u,desc,url,f,count])=>`<section class="box"><small>${n} · ${fa(count)} صفحه · ${f.startsWith('http')?'آنلاین':'همراه دوره'}</small><h3 dir="ltr">${t}</h3><div dir="ltr">${u}</div><p>${desc}</p>${external(f,'کتاب کامل')} · ${external(url,'منبع')}<div>${weeks.map((w,i)=>w.extra?.[0]===t?`<p>${external(w.extra[3],w.extra[2])} · ${w.extra[4]}</p>`:'').join('')}</div></section>`).join('')}`
}
function findPage(){
 const source=sourceBooks[+$('#findbook').value],n=$('#findpage').valueAsNumber
 const matches=schedule.filter(d=>{const [a,b]=pageRange(d);return d.url.split('#')[0]===source&&a<=n&&n<=b})
 $('#found').innerHTML=Number.isInteger(n)&&n>=1?matches.map(d=>dailyLink(d)).join('')||'این صفحه در برنامهٔ روزانه نیست.':'شمارهٔ صفحه را وارد کن.'
}
function directory(){
 return `<h1>نقشهٔ هشت هفته</h1><p>بهتر است هر روز ۱۵ تا ۲۵ دقیقه برای مطالعه و ۱۰ تا ۱۵ دقیقه برای تمرین بگذاری. متن درس و مثال برای شروع کافی‌اند. برای پیدا کردن مطالب از جست‌وجو یا میان‌بر / استفاده کن.</p>${weeks.map((w,i)=>`<h2>هفتهٔ ${fa(i+1)} · ${w.name}</h2><p>${w.intro}</p><div class="box">${schedule.slice(i*7,i*7+7).map(d=>'<p>'+dailyLink(d)+'</p>').join('')}</div><b>معیار پیشرفت</b> · ${w.goal}`).join('')}`
}
function notes(){
 return `<h1>دفتر من</h1><p>برای هر روز، نتیجهٔ اولیه و تغییر نظرت را کنار هم مرور کن. یادداشت‌ها در همین مرورگر ذخیره می‌شوند.</p>${weeks.map((w,i)=>`<h2>هفتهٔ ${fa(i+1)} · ${w.name}</h2>${field(i,'جمع‌بندی هفته',2)}${schedule.slice(i*7,i*7+7).map(d=>answer('روز '+dayName(d.day)+(state.notes['day'+d.day]?' · یادداشت دارد':''),`<a href="#d${d.day}">بازگشت به درس</a>${field('day'+d.day,'پاسخ')+field('review'+d.day,'بازنگری',2)+(d.case?field('case'+i,'پروندهٔ هفته',2):'')}`)).join('')}`).join('')}`
}
const tools=()=>'<h1>ابزارهای تمرین</h1><h2>محاسبه</h2>'+['accuracy','time','score','bayes'].map(calculator).join('') +scene()+'<h2>حافظه</h2>'+memory()+'<h2>واژه‌نامه</h2>'+glossary.map(([t,d])=>answer(t,d)).join('')
const quizzes=()=>'<h1>هشت معما</h1><p>هر گزینه را که انتخاب کنی، توضیح پاسخ را همان‌جا می‌بینی.</p>'+weeks.map((w,i)=>'<h2>هفتهٔ '+fa(i+1)+' · '+w.name+'</h2>'+quiz(i)+'<a href="#d'+(i*7+5)+'">پروندهٔ مفصل همین هفته</a>').join('')
function outline(){
 observer?.disconnect()
 const hs=all('#lesson h2')
 $('#outline').innerHTML='<h2>در این صفحه</h2>'+hs.map((h,i)=>`<a href="#section${i}" data-jump="${i}">${h.textContent}</a>`).join('')
 observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)all('[data-jump]').forEach((a,i)=>a.classList.toggle('current',hs[i]===entry.target))},{rootMargin:'-10% 0px -66% 0px'})
 hs.forEach((h,i)=>{h.id='section'+i;observer.observe(h)})
}
function readingProgress(){
 const height=document.documentElement.scrollHeight-innerHeight
 $('#progress').style.width=(height>0?Math.min(100,100*scrollY/height):0)+'%'
}
window.addEventListener('scroll',readingProgress,{passive:true})
function guide(){
 return `<h1>هنر استنتاج</h1>
 <p><a href="#books">کتابخانهٔ دوره</a> · <a href="#weeks">برنامهٔ ۵۶ روزه</a> · <a href="#tools">ابزارهای تمرین</a> · <a href="#notes">دفتر من</a></p>
 <p>کنار فنجان روی میز یک حلقهٔ قهوه‌ای مانده و درِ خودکار باز است. از کجا می‌فهمی صاحب میز با عجله رفته؟ کدام بخش این روایت را واقعاً دیده‌ای و کدام بخش را خودت به آن اضافه کرده‌ای؟</p>
 <p>در <strong>هشت هفته</strong> یاد می‌گیری جزئیات را ثبت کنی، برای یک اتفاق چند توضیح بسازی و با رسیدن شواهد تازه در نتیجه‌گیری‌ات تجدیدنظر کنی. هر روز یک خلاصهٔ فارسی، دو نکته و یک مثال با پاسخ تشریحی دارد.</p>
 <p><strong>از اینجا شروع کن.</strong> در <a href="#d1">روز اول</a> روی «نمایش میز تازه» بزن. یک دقیقه به وسایل نگاه کن. وقتی تصویر پنهان شد، ده جزئیات را از حافظه بنویس. پیش از بازبینی تصویر، کنار هر مورد بنویس چند درصد به آن اطمینان داری.</p>
 <h2>هر روز چطور تمرین کنی؟</h2>
 <ul><li><strong>۱۵ تا ۲۵ دقیقه مطالعه.</strong> خلاصه و نکته‌ها را بخوان. قبل از باز کردن پاسخ مثال، توضیح خودت را بنویس.</li>
 <li><strong>۱۰ تا ۱۵ دقیقه تمرین.</strong> در دفتر همان روز، مشاهده و حدس را جدا ثبت کن. بنویس چه شاهدی می‌تواند نظرت را عوض کند.</li>
 <li><strong>مرور هفتگی.</strong> روز پنجم پرونده را حل کن و روز هفتم به <a href="#quiz">معمای هفته</a> پاسخ بده. یک خطای پرتکرار را برای هفتهٔ بعد انتخاب کن.</li></ul>
 <h2>مسیر هفته‌ها</h2><ol>${weeks.map((w,i)=>`<li><a href="#d${7*i+1}">${w.name}</a> — ${w.goal}</li>`).join('')}</ol>
 <h2>چطور از کتاب‌ها استفاده کنی؟</h2><p>در پایان هر درس، «مطالعهٔ بیشتر» کتاب انگلیسی و شمارهٔ صفحه‌ها را نشان می‌دهد. متن گزیدهٔ ۱۳۸ صفحه‌ای را می‌توانی همان‌جا باز کنی. برای پیدا کردن درس از روی شمارهٔ صفحه به <a href="#books">کتابخانه</a> برو.</p>
 <h2>ادامه و ذخیرهٔ پیشرفت</h2><p>پایان هر تمرین تیک همان روز را بزن. <a href="#d${resume()}">روز ${fa(resume())}</a> را از بالای صفحه هم می‌توانی باز کنی. یادداشت‌ها در همین مرورگر می‌مانند. قبل از عوض کردن دستگاه از پایین صفحه پشتیبان بگیر.</p>`
}
function render(){
 clearInterval(countdown)
 drawer(false);query.value=''
 route=location.hash.slice(1)||'guide'
 if(/^w[1-8]$/.test(route))route='d'+(7*(Number(route[1])-1)+1)
 const views={guide,books,quiz:quizzes,notes,weeks:directory,tools}
 const other=Object.hasOwn(views,route)
 day=other?0:/^d([1-9]|[1-4]\d|5[0-6])$/.test(route)?Number(route.slice(1)):resume()
 const wi=Math.floor((day-1)/7)
 lesson.innerHTML=other?views[route]():renderDay(day)
 $('#context').innerHTML=day?'<b>معیار این هفته</b><p>'+weeks[wi].goal+'</p><small>پنج روز اصلی و دو روز تکمیلی</small>':'<a href="#d'+resume()+'">ادامهٔ مطالعه</a>'
 $('#pager').innerHTML=day?(day>1?'<a href="#d'+(day-1)+'">قبلی · '+dayName(day-1)+'</a>':'<a href="#weeks">نقشهٔ دوره</a>')+(day<56?'<a href="#d'+(day+1)+'">بعدی · '+dayName(day+1)+'</a>':'<a href="#notes">مرور دفتر</a>'):'<a href="#d'+resume()+'">بازگشت به درس</a>'
 document.title=$('#lesson h1').textContent+' | هنر استنتاج'
 all('[data-note]').forEach(el=>el.value=state.notes[el.dataset.note]||'')
 all('[data-calc]').forEach(updateCalc)
 if($('#found'))findPage()
 navigation();outline();window.scrollTo(0,0)
 const current=$('#chapters a.active')
 $('#library').scrollTop=current?Math.max(0,current.offsetTop-320):0
 readingProgress()
}
function resize(amount){
 state.font=Math.max(15,Math.min(24,(Number(state.font)||16)+amount))
 document.documentElement.style.setProperty('--size',state.font+'px')
 if(amount)save()
}
function memoryStart(){
 let cards=['ساعت','کلید','دفتر','قیچی','چتر','سیب','لیوان','عینک','قاشق','مداد','سکه','شمع','کلاه','برگ','صندلی','پاکت']
 for(let i=cards.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 let target=$('#board'),positions=cards.slice(0,10)
 const grid='<div class="grid">'+positions.map(x=>'<span>'+x+'</span>').join('')+'</div>'
 target.innerHTML=grid+'<button id="hideGrid">پنهان کردن و شروع پاسخ</button>'
 $('#hideGrid').onclick=()=>{
 target.innerHTML='<div class="grid">'+positions.map((_,i)=>'<input aria-label="جای '+fa(i+1)+'" autocomplete="off">').join('')+'</div><button id="reveal">مقایسه با چیدمان اصلی</button>'
 $('#reveal').onclick=()=>{
 let entered=[...target.querySelectorAll('input')].map(e=>norm(e.value)),correct=positions.map(norm)
 let names=new Set(entered.filter(x=>correct.includes(x))).size,places=entered.filter((x,i)=>x===correct[i]).length
 $('#reveal').disabled=true;target.insertAdjacentHTML('beforeend','<output>نام درست · '+fa(names)+' از ۱۰　 جای درست · '+fa(places)+' از ۱۰</output>'+grid)
 }}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),b=e.target.closest('button')
 if(a?.dataset.jump!==undefined){e.preventDefault();$('#section'+a.dataset.jump).scrollIntoView();return}
 if(a?.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){e.preventDefault();render();return}
 if(!b)return
 if(b.id==='observe')observe()
 if(b.id==='startGrid')memoryStart()
 if(b.id==='menu')drawer(true)
 if(b.id==='shade'||b.id==='closeMenu')drawer(false)
 if(b.id==='print')window.print()
 if(b.id==='larger')resize(1)
 if(b.id==='smaller')resize(-1)
 if(b.hasAttribute('data-choice')){
 const area=b.closest('[data-quiz]'),q=weeks[+area.dataset.quiz].quiz,ok=+b.dataset.choice===q[3]
 area.querySelectorAll('button').forEach(x=>x.className='choice')
 b.classList.add(ok?'right':'wrong');area.querySelector('[role=status]').textContent=(ok?'درست است. ':'دوباره بررسی کن. ')+q[4]
 }
})
query.oninput=navigation
document.onkeydown=e=>{
 if(e.key==='Escape')drawer(false)
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,textarea,select')){
 e.preventDefault();if(matchMedia('(max-width:810px)').matches)drawer(true);$('#library').scrollTop=0;query.focus()}
}
lesson.oninput=e=>{
 const el=e.target
 if(el.hasAttribute('data-note')){state.notes[el.dataset.note]=el.value;save()}
 if(el.hasAttribute('data-complete')){state.done[slot(+el.dataset.complete)]=el.checked;save();progress()}
 if(el.closest('[data-calc]'))updateCalc(el.closest('[data-calc]'))
 if(['findbook','findpage'].includes(el.id))findPage()
}
$('#backup').onclick=()=>{
 const a=document.createElement('a');a.download='دفتر-استنتاج.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#restore').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 try{
 const x=JSON.parse(await e.target.files[0].text())
 if(![x.done,x.notes].every(o=>o&&o.constructor===Object)||Object.values(x.notes).some(n=>typeof n!=='string')||Object.values(x.done).some(n=>typeof n!=='boolean'))throw Error()
 if(confirm('یادداشت‌ها و پیشرفت فعلی با محتوای فایل جایگزین شوند؟')){state=x;save();resize(0);render()}
 }catch{$('#status').textContent='فایل پشتیبان قابل خواندن نیست.'}
 e.target.value=''
}
window.onhashchange=render
resize(0);render()

