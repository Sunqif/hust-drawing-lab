for(const [b,i] of [[1,3],[2,5],[3,6]]) {
 const step=sets[b].D[i].s[0]
 step.draw='<g class="construction">'+step.draw+'</g>'
}
const $=s=>document.querySelector(s),icons={play:'M6 4L20 12L6 20Z',pause:'M8 4V20M16 4V20',prev:'M18 5L8 12L18 19Z M5 5V19',next:'M6 5L16 12L6 19Z M19 5V19',doc:'M5 2H14L19 7V22H5Z M14 2V7H19 M9 12H15 M9 16H15',ans:'M4 3H20V21H4Z M8 11L11 14L16 8',reset:'M4 11A8 8 0 1 1 6 17 M4 5V11H10',plus:'M5 12H19 M12 5V19',minus:'M5 12H19',fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',close:'M5 5L19 19M19 5L5 19',ok:'M4 12L10 18L20 6',down:'M6 9L12 15L18 9'}
function I(n){return '<svg class="i" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'}
const lineKey='<div class="line-key" aria-label="线型图例">'+
 '<span><svg viewBox="0 0 32 8" aria-hidden="true"><path class="hidden" d="M0 4H32"/></svg>答案虚线（不可见轮廓）</span>'+
 '<span><svg viewBox="0 0 32 8" aria-hidden="true"><path class="guide" d="M1 4H31"/></svg>作图辅助线</span></div>'
const btn=(n,txt,fn,cls='link')=>'<button class="'+cls+'" onclick="'+fn+'" title="'+(txt||({prev:'上一步',next:'下一步',reset:'回到题面',plus:'放大',minus:'缩小',fit:'适应窗口',close:'关闭'})[n])+'">'+I(n)+txt+'</button>'
let id=3,k=2,timer=null,speed=1,trace=true,z=1,x=0,y=0,down=null,positions={},m=$('main'),dialog=$('dialog')
const fmt=n=>String(n).padStart(2,'0'),title=i=>'一二三四五六七八九'[i-1]
function choose(i,initial=false){
 stop();if(!initial)positions[book+'-'+id]=k;id=i;k=initial?0:positions[book+'-'+i]??0;
 history.replaceState(null,'','#'+book+'-'+i)
 document.title=sets[book].label+' · '+paper[i][1]+' | 工图研习室'
 const quiz=sets[book].quiz[i],note=D[i]?.note
 $('.under').innerHTML='<span>切换试卷</span>'+sets.map((b,j)=>'<button onclick="switchBook('+j+',1)" class="'+(j===book?'chosen':'')+'">'+b.label+'</button>').join('')+'<span class="sp"></span><span>'+sets[book].name+(book===7?'':'　·　100 分')+'</span>'
 down=null;z=1;x=y=0
 $('nav').innerHTML=paper.slice(1).map(([name],j)=>'<button onclick="choose('+(j+1)+')" class="'+(j+1===i?'on':'')+'"><b>'+fmt(j+1)+'</b>'+name+'</button>').join('')
 $('nav .on').scrollIntoView({block:'nearest',inline:'center'})
 $('.head').innerHTML='<h1>第'+title(i)+'题　'+paper[i][1]+'</h1><span class="tag">'+(book===7?'真题':paper[i][2]+' 分')+'</span><span class="sp"></span>'+btn('doc','查看原题','openPhoto(0)')+(book&&(book<4||book===7&&i===7)?(quiz?'':btn('ans','推导成图','finishDrawing()')):btn('ans','参考答案','openPhoto(1)'))
 if(book&&(book<4||book===7&&i===7||book===5&&i===2))$('.tag').insertAdjacentHTML('afterend','<span class="source">自主推导</span>')
 if(quiz){newQuiz(quiz);return}if(!book&&i===1){choices();return}
 m.innerHTML='<section class="board"><div class="bar"><span class="dot" style="--c:#182f32">题设</span><span class="dot" style="--c:#00766b">已画</span><span class="dot" style="--c:#d71920">当前步骤</span><span class="sp"></span><button id="toggle" class="switch" onclick="trace=!trace;render(false)">作图痕迹</button></div>'+lineKey+'<div class="stage"><svg class="drawing"></svg><div class="hint" onclick="this.textContent=String()"></div><div class="zoom">'+btn('minus','','zoom(.8)','')+btn('fit','','zoom(0)','')+btn('plus','','zoom(1.25)','')+'</div></div><footer><button class="primary" id="play" onclick="play()"></button>'+btn('prev','','go(k-1)','back')+'<div class="progress"></div>'+btn('next','','go(k+1)','forward')+'<span class="counter"></span><select aria-label="播放速度" onchange="speed=+this.value;if(timer)queue()">'+[.5,1,1.5,2].map(v=>'<option '+(speed==v?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></footer></section><aside><div class="bar">作图步骤<small class="touch">点红色圆点看依据</small><span class="sp"></span>'+btn('reset','重置','go(0)')+'</div><div class="steps"></div><div class="note">点红色圆点查看依据　·　方向键切换步骤</div></aside>'
 const svg=$('.drawing')
 svg.onpointerdown=e=>{if(z>1&&!e.target.closest('.pin')){down=[e.clientX,e.clientY,x,y];svg.setPointerCapture(e.pointerId)}}
 svg.onpointermove=e=>{if(!down)return;let t=svg.getScreenCTM().a;x=down[2]-(e.clientX-down[0])/t;y=down[3]-(e.clientY-down[1])/t;view()}
 svg.onpointerup=svg.onpointercancel=()=>down=null
 svg.onwheel=e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY>0?.8:1.25)}}
 render()
}
function view(){
 const svg=$('.drawing'),[a,b,w,h]=D[id].view.split(' ').map(Number),W=(w+32)/z,Y=(h+32)/z
 x=Math.min(w/2,Math.max(-w/2,x));y=Math.min(h/2,Math.max(-h/2,y))
 svg.setAttribute('viewBox',[w/2-W/2+x,h/2-Y/2+y,W,Y].join(' '));svg.style.touchAction=z>1?'none':'pan-y';svg.style.cursor=z>1?'grab':'default'
}
function zoom(f){z=f?Math.max(1,Math.min(6,z*f)):1;if(z===1)x=y=0;view()}
const defs='<defs><pattern id="hatch" width="11" height="11" patternUnits="userSpaceOnUse"><path style="stroke-width:1.05" d="M0 11L11 0"/></pattern><marker id="arr" markerWidth="10" markerHeight="5" refX="9" refY="2.5" orient="auto-start-reverse"><polygon fill="#294e4c" points="0,0 10,2.5 0,5"/></marker></defs>'
function render(animate=true){
 const {base,s}=D[id],svg=$('.drawing'),active=s[k-1]
 const locating=active&&(!active.draw||active.draw.includes('121.01 330')||active.draw.includes('construction')||k===1&&['1-3','2-5','3-6'].includes(book+'-'+id))
 svg.classList.toggle('clean',!trace&&!locating)
 $('#toggle').setAttribute('aria-pressed',trace)
 $('.hint').textContent=''
 $('#toggle').classList.toggle('on',trace)
 svg.innerHTML=defs+base+(trace||locating?s.slice(0,k).map((v,i)=>!trace&&i!==k-1?'':'<g class="guide '+(i===k-1?'':'past')+'">'+(v.guide?L(v.guide):'')+(i===k-1?(v.labels||''):'')+'</g>').join(''):'')+'<g class="old">'+s.slice(0,Math.max(k-1,0)).map(v=>v.draw).join('')+'</g><g class="new">'+(active?.draw||'')+'</g>'+((trace||locating)&&active?active.pts.map(([x,y],i)=>'<g class="pin" data-n="'+i+'">'+C(x,y,8,'halo')+C(x,y,3.2,'mark')+'</g>').join(''):'')
 let factor=scales[book+'-'+id]
 if(factor)svg.querySelectorAll('text').forEach(t=>{if(t.textContent.includes('≈'))t.textContent=t.textContent.replace(/≈(\d+)/g,(_,n)=>'≈'+Math.round(n*factor))})
 view()
 if(active&&animate){let lines=[...svg.querySelectorAll('.new path,.new circle')];if(!lines.length||locating)lines.push(...svg.querySelectorAll('.guide:not(.past) path'));lines.forEach((p,i)=>{let len=p.getTotalLength();if(!len)return;let mask=document.createElementNS(svg.namespaceURI,'mask');mask.id='m'+i;mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('width',+D[id].view.split(' ')[2]+48);mask.setAttribute('height',+D[id].view.split(' ')[3]+48);mask.setAttribute('x','-20');mask.setAttribute('y','-20');let c=p.cloneNode();c.setAttribute('style','stroke:white;stroke-width:9;fill:none;stroke-dasharray:'+len+' '+len+';marker:none');mask.appendChild(c);svg.firstChild.appendChild(mask);if(!p.matches('.hatch,.dim')&&!p.style.fill)p.setAttribute('mask','url(#m'+i+')');else p.animate([{opacity:0},{opacity:1}],{duration:950/speed,fill:'both'});c.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{delay:(240+i*900/lines.length)/speed,duration:Math.max(570,1250/lines.length)/speed,fill:'both'})})
 svg.querySelectorAll('.pin').forEach((e,i)=>e.animate([{opacity:0},{opacity:1}],{delay:i*38/speed,duration:200,fill:'both'}))}
 svg.querySelectorAll('.pin').forEach(el=>el.onclick=()=>{$('.hint').textContent='点 '+(+el.dataset.n+1)+'　'+(book?pointNote(active,+el.dataset.n):basis(id,k,+el.dataset.n,active));stop()})
 $('.progress').innerHTML=s.map((v,i)=>'<button aria-label="'+v.title+'" title="'+v.title+'" class="'+(i===k-1?'now':i<k?'done':'')+'" onclick="go('+(i+1)+')"></button>').join('')
 $('.counter').textContent=fmt(k)+' / '+fmt(s.length)
 $('.back').disabled=!k;$('.forward').disabled=k===s.length
 $('.steps').innerHTML=scalePanel()+(k?'':'<div class="start">'+(book?prompts[book][id-1]:'先读题设，点播放从第一步开始，或直接选择下面的步骤。')+'</div>')+(D[id].note?'<div class="context">'+D[id].note+'</div>':'')+s.map((v,i)=>'<button class="step '+(i===k-1?'current':i<k?'done':'')+'" onclick="go('+(i+1)+')"><span class="row"><span class="idx">'+(i<k-1?I('ok'):fmt(i+1))+'</span><strong>'+v.title+'</strong>'+(i===k-1?I('down'):'')+'</span>'+(i===k-1?'<p>'+v.why+'</p>':'')+'</button>').join('')
 const cur=$('.current'),panel=$('.steps')
 if(cur&&panel.scrollHeight>panel.clientHeight){panel.scrollTop+=cur.getBoundingClientRect().top-panel.getBoundingClientRect().top-46}else panel.scrollTop=0
 update()
}
function update(){if($('#play'))$('#play').innerHTML=timer?I('pause')+'暂停':k===D[id]?.s.length?I('reset')+'重播':I('play')+'播放'}
function stop(){clearTimeout(timer);timer=null;update()}
function go(n){stop();k=Math.max(0,Math.min(n,D[id].s.length));render()}
function queue(){clearTimeout(timer);if(k>=D[id].s.length)return stop();timer=setTimeout(()=>{k++;render();queue()},Math.max(4400,D[id].s[k-1].why.length*125)/speed);update()}
function play(){if(timer)return stop();if(k===D[id].s.length)k=0;k++;render();queue()}
document.onkeydown=e=>{if(dialog.open||!D[id]||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight')go(k+1);if(e.key==='ArrowLeft')go(k-1);if(e.code==='Space'){e.preventDefault();play()}}
function scan(n,area){if(n===85||n===86)return '<svg viewBox="'+area.join(' ')+'" xmlns="http://www.w3.org/2000/svg"><image href="'+n+'.jpg" width="1152" height="1536" transform="translate(0 1152) rotate(-90)"/></svg>';if(n===71||n===74)return '<svg viewBox="'+area.join(' ')+'" xmlns="http://www.w3.org/2000/svg"><image href="'+n+'.jpg" '+(n===71?'width="1536" height="1152" transform="translate(0 1536) rotate(-90)"':'width="1152" height="1536"')+'/></svg>';return '<svg viewBox="'+area.join(' ')+'" xmlns="http://www.w3.org/2000/svg"><image href="'+n+'.jpg" width="1536" height="1152"/></svg>'}
function openPhoto(a,full=false,page=book===7?Math.floor((id-1)/3):book===6?(id<=4?0:id===5?1:2):book===5?(id<=4?0:id<=7?1:2):book===4?(id<=2?0:id<=6?1:2):id>4?1:0){
 if(book===7&&id===7&&a&&!full){dialog.close();finishDrawing();return}if(book>=4){stop();if(!dialog.open)dialog.showModal()
 $('#tools').innerHTML='<b>'+(a?'答案':'原题')+' · '+(page+1)+'/3</b>'+(full?'<button onclick="openPhoto('+a+',true,'+((page+1)%3)+')">下一页</button>':'')+'<span class="sp"></span><button onclick="openPhoto('+(1-a)+','+full+','+page+')">'+(a?'看原题':book===7&&id===7&&!full?'推导成图':'看答案')+'</button><button onclick="openPhoto('+a+','+(!full)+')">'+(full?'本题':'整页')+'</button>'+btn('plus','','magnify()','')+btn('close','','dialog.close()','')
 $('#photo').innerHTML=scan(sets[book].page+page+3*a,full?(book===5&&page===2?[0,0,1152,1536]:[0,0,1536,1152]):paper[id][3+a]);if(book===7&&!full){if(a&&id===3)$('#photo').innerHTML+=scan(85,[35,15,433,616]);if(!a&&id===8)$('#photo').innerHTML=scan(83,[31,577,744,69])+$('#photo').innerHTML}$('#photo').scrollTop=$('#photo').scrollLeft=0;return}
 if(book){stop();if(!dialog.open)dialog.showModal()
 $('#tools').innerHTML='<b>真题 · '+(page+1)+'/2</b>'+(full?'<button onclick="openPhoto(0,true,'+(1-page)+')">另页</button>':'')+'<span class="sp"></span><button onclick="openPhoto(0,'+(!full)+')">'+(full?'本题':'整页')+'</button>'+btn('plus','','magnify()','')+btn('close','','dialog.close()','')
 $('#photo').innerHTML=scan(sets[book].page+page,full?[0,0,1536,1152]:paper[id][3]);$('#photo').scrollTop=$('#photo').scrollLeft=0;return}
 stop();if(!dialog.open)dialog.showModal()
 $('#tools').innerHTML='<b>'+(a?'参考答案':'试卷原题')+'</b>'+ (full?'<button onclick="openPhoto('+a+',true,'+(1-page)+')">第 '+(2-page)+' 页</button>':'')+'<span class="sp"></span><button onclick="openPhoto('+(1-a)+','+full+','+page+')">'+(a?'看原题':book===7&&id===7&&!full?'推导成图':'看答案')+'</button><button onclick="openPhoto('+a+','+(!full)+','+(full?Number(id>4):page)+')">'+(full?'本题':'整页')+'</button>'+btn('plus','','magnify()','')+btn('close','','dialog.close()','')
 $('#photo').innerHTML=scan(4+page+a*2,full?[0,0,1536,1152]:paper[id][3+a]);$('#photo').scrollTop=$('#photo').scrollLeft=0
}
function magnify(){for(let el of document.querySelectorAll('#photo > svg'))el.style.width=({100:150,150:225,225:300,300:100}[parseInt(el.style.width)||100])+'%'}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function choices(){
 m.innerHTML='<section class="board choices"><b>每小题 4 分　·　选项按试卷答案，解析为读图补充</b>'+[
 [[65,379,697,178],'单选　正确的主视图','B','先看阶梯孔。剖切平面经过孔轴，孔内留白，台肩只画在直径变化的两侧，不能用横线封住通孔。再看右侧加强肋，沿肋长方向剖切，肋不画剖面线。最后比较 A、B 的孔肩与肋根，B 的孔肩在壁内收住，肋根与圆柱外轮廓衔接。'],
 [[65,555,697,198],'多选　正确的断面图','C、E','A–A 切到上方开口键槽，顶部应缺一块，槽底有实线，剖面线方向与原局部剖一致，选 C。B–B 通过横孔轴线，按剖视图画出孔后的外轮廓，不能拆成两片。参考答案选 E。照片中 E 的剖面线不清，复习时别把它记成实体一律留白。'],
 [[42,753,715,341],'多选　错误的螺纹连接主视图','A、B、C、D','A 对照俯视图看螺母下的薄层，主视图多出的垫圈与俯视轮廓不对应。B 放大看螺母与垫圈，中间留了缝，紧固面应贴合。C 检查螺纹终止线和接合面的关系，普通螺钉要结合旋入深度留出有效螺纹。D 从俯视图能看到内六角凹孔，主视图头部却画成实心。答案页未逐项标错，C 的细线位置建议对照放大图。']
 ].map(([area,t,a,p])=>'<article><div onclick="openPhoto(0)">'+scan(4,area)+'</div><div><h3>'+t+'</h3><b>卷面答案　'+a+'</b><p>'+p+'</p></div></article>').join('')+'</section>'
}

const prompts=[[],[
'完成立体的左视图，标注 P、Q 的三面投影，并判断两平面和 AB、CD 的位置。',
'补画圆锥截切后的俯视图和左视图，包含虚线。先辨认从锥顶引出的细母线。',
'根据两视图作斜二等轴测图，按原纸 1∶1 量取。先选让圆孔保持真形的正面。',
'','用三个基本体还原组合体，绘制特征图形和 CSG 树，并选择各自的草图面、轴、方向和操作。',
'给定主、左视图，构思三个不同的平面立体，分别画出俯视图。',
'已知左视图和俯视图，作半剖主视图并完整标注尺寸。原卷要求按 1∶1 量取整。'],[
'过 A 作直线 AB 与 CD 相交于 E。已知 E 距 H 面 20 mm，求 AB 和 E 的两面投影。',
'已知主视图和俯视图，求左视图。先看俯视圆的两条弦各自对应哪一道切口。',
'已知左视图和俯视图，画主视图，包含虚线。外圆柱等径，内孔不等径。',
'图中孔为通孔。确定最少特征数，画出各特征图形，并用符号写出 CSG 树。',
'根据三视图绘制正等轴测图。尺寸按原卷 1∶1 量取并取整。',
'标注组合体尺寸，按原图 1∶1 量取整。先定底板，再分别处理安装孔、套筒与肋。','',
'由俯视图及 A 向视图绘制主视图，右侧半剖，再绘制全剖左视图。'],[
'对照立体图补第三视图，用字母标出 Q 和 AB 的投影，并判别位置。',
'读懂连杆的视图和重合断面，按原图 1∶1 量取整并标注尺寸。',
'按已知主、左视图补全截切圆锥与半球组合体的俯视图，检查虚实。','',
'用指定的两个拉伸特征构形，写出 CSG 树，补全三视图，包含虚线。',
'根据两视图用尺规作斜二轴测图，先找阶梯孔的大孔口朝向。',
'标出坐标面和贯通孔定位尺寸，画回转、拉伸、切除特征图形，写出 CSG 树并填空。',
'读懂主视图和俯视图，画出全剖左视图。先确认剖切面实际穿过哪些孔。']]
function pointNote(v,n){
 let [a,b,why]=v.pts[n];if(why)return why
 return v.why
}
function newQuiz(arr){
 m.innerHTML='<section class="board choices"><div class="context">'+(book===6?'按原页从左到右排列，分值按全卷 100 分倒推。':book>=4?'选项已对照本卷参考答案。':'原卷未附答案，以下为读图推断。')+'点图片可放大核对。</div>'+arr.map(([r,t,a,p])=>'<article><div onclick="openPhoto(0)">'+scan(sets[book].page+Number(id>4),r)+'</div><div><h3>'+t+'</h3><b>'+a+'</b><p>'+p+'</p></div></article>').join('')+'</section>'
}
function finishDrawing(){
 stop();let old=k;k=D[id].s.length;render(false)
 let svg=$('.drawing').cloneNode(true)
 svg.querySelectorAll('.pin,.guide,.construction').forEach(e=>e.remove())
 let [a,b,w,h]=D[id].view.split(' ').map(Number)
 svg.setAttribute('viewBox',[-15,-15,w+30,h+30].join(' '));svg.style='width:100%;height:auto;cursor:zoom-in';svg.onclick=magnify
 k=old;render(false)
 $('#tools').innerHTML='<b>推导成图</b><small>非官方</small><span class="sp"></span><button onclick="openPhoto(0)">看原题</button>'+btn('plus','','magnify()','')+btn('close','','dialog.close()','')
 $('#photo').replaceChildren(svg);$('#photo').insertAdjacentHTML('beforeend','<div class="context">'+(D[id].note||'按题图投影关系推导。实际线型与细部可与原题放大对照。')+'</div>')
 dialog.showModal();$('#photo').scrollTop=$('#photo').scrollLeft=0
}
function switchBook(n,i){
 if(dialog.open)dialog.close()
 stop();positions[book+'-'+id]=k;book=n;paper=sets[n].paper;D=sets[n].D;$('#books').value=n;choose(i,true)
 let saved=positions[n+'-'+i];if(D[i]&&saved)go(saved)
}
$('#books').innerHTML=sets.map((b,n)=>'<option value="'+n+'">'+b.label+'</option>').join('')
function route(){let [n,i]=location.hash.slice(1).split('-').map(Number);if(!Number.isInteger(n)||!Number.isInteger(i)||!sets[n]?.paper[i]){n=7;i=1}switchBook(n,i)}
const refs={'1-7':['底板两端最大长度',76],'2-6':['底板总长',37],'3-2':['两端孔中心距',80]},scales={}
function scalePanel(){
 const key=book+'-'+id,ref=refs[key];if(!ref)return ''
 const v=scales[key]
 return '<div class="cal"><strong>按原纸校准估值</strong><div>'+ref[0]+'（mm）</div><div class="row"><input aria-label="原纸基准长度" inputmode="decimal" type="number" required min="1" step="any" placeholder="实测长度" value="'+(v?+(v*ref[1]).toFixed(2):'')+'"><button type="button" onclick="calibrate()">校准</button><button onclick="calibrate(true)">还原</button></div><small>'+(v?'已按原估值的 '+v.toFixed(3)+' 倍换算。':'仅换算 ≈ 标记的数值。')+' 不能消除局部透视误差。</small></div>'
}
function calibrate(clear=false){
 const key=book+'-'+id,el=$('.cal input'),v=Number(el.value)
 if(clear)delete scales[key]
 else if(v>=1&&Number.isFinite(v)){scales[key]=v/refs[key][1]}
 else{el.focus();el.reportValidity();return}
 stop();render(false);$('.steps').scrollTop=0
}
prompts.push(['斜线通过六棱柱正中的棱时，左视图上对应哪个转折？','先读剖切位置。','先找圆弧的顶点和左右端点，再取中间点。','从俯视图的每个圆和槽端向上追踪。','正面按实形画，深度沿左上方向取一半。','先找两条孔轴线，区分定位尺寸与定形尺寸。','从俯视图分出两端的环和中间的两层连接板。','先看俯视图的对称轴，再决定哪一半画剖面。'])
prompts.push(['主视图的汇合点落在俯视图哪一条边上？','先区分支架厚度和圆台凸出量。','先看哪些材料需要合并，再看哪些孔要减去。','把下方圆形端视图的中心移到左视图的两轴交点。','先恢复整座四棱锥，再找两个截平面。','想一想，45° 斜截圆柱的截口投到侧面会是什么形状？','按从左到右的顺序判断。','先分清内螺纹的小径、大径和钻孔深度。','原图已经给出的四个尺寸不用再标。'])
prompts.push(['从轴测图找两条互相垂直、深度不同的槽。','先看轴向，再决定在哪个平面画草图。','观察端视图，先辨认轴的左段和右段各是什么截面。','先画底板上表面，再用共轭直径定位孔口。','从左到右逐组选。','以底面和主轴为基准，沿斜支管轴量真长。','两段剖切平面分别过槽中心和圆筒中心。','先分清竖孔、横孔和外凸台各自的轴线。'])
prompts.push(['左视图中哪条虚线给出了槽底的高度？','先按箭头确认观察方向。','先从左图的两条平行边入手。','先找俯视图最前和最后的两个顶点。','底板长、深、厚分别从哪幅图读取？','先用两孔轴线定位，再分清槽口的两档高度。','沿剖面分清哪些地方等高，哪些地方切去材料。','先找底板前边与外圆的两个交点。'])
onhashchange=route;route()
