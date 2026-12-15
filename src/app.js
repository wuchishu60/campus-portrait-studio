(function(){
'use strict';
const {roles,frames,makePrompt,makeBio}=window.Campus;
const {card,file,safeLink}=window.StudentPage;
const $=id=>document.getElementById(id);
const all=q=>Array.from(document.querySelectorAll(q));
const pad=n=>String(n).padStart(2,'0');
let current=3,cover=3,photo='',sample=false,photoRequest=0;
const portraits=[$('cover'),$('side1'),$('side2')];
const read=ids=>Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
function state(){return read(['name','major','story','goal','keywords','link']);}
function setMessage(id,value,error=false){
 const n=$(id);n.textContent=value;n.classList.toggle('error',error);
}
function save(name,blob){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function drawCover(i){
 cover=(i+roles.length)%roles.length;
 const group=[cover,(cover+4)%6,(cover+5)%6];
 portraits.forEach((el,j)=>{
 const k=group[j];el.dataset.choice=k;el.className='photo shot'+k;
 el.setAttribute('aria-label','套用'+roles[k].name+'的人像指令。'+roles[k].alt);
 });
 $('caption').replaceChildren();
 const b=document.createElement('b');b.textContent=pad(cover+1)+' / 06';$('caption').append(b,document.createTextNode(' '+roles[cover].name));
}
function adjust(){
 const issue=$('problem').value;
 const fixes={scene:roles[current].refine,identity:'請重新參考我附上的原照，只校正臉型、五官比例、髮型與年齡感。保留上一版的穿搭、背景、鏡位和動作。',light:'只調整人物臉部的補光，讓眼神和髮絲清楚，保留自然膚色。不要改動人物外貌、服裝與構圖。',ratio:'請只調整畫面取景，改成 '+$('shape').value+'，採用'+frames[$('shape').value]+'。請維持五官、表情和原本光線。'};
 $('fix').value=fixes[issue];setMessage('fixMsg','');
}
function refreshPrompt(){
 const p=read(['purpose','traits','shape','wear','outfit']);
 $('outfitLine').hidden=p.wear!=='custom';
 $('photoPrompt').value=makePrompt(current,{ratio:p.shape,trait:p.traits,purpose:p.purpose,wear:p.wear,look:p.outfit});
 setMessage('photoPromptMsg',p.wear==='custom'&&!p.outfit?'還沒指定穿搭，先使用情境預設服裝。':'');
 adjust();
}
function choose(i,reset=false){
 const r=roles[i],prev=roles[current];
 if(!r)return;
 if(reset||!$('purpose').value.trim()||$('purpose').value===prev.where)$('purpose').value=r.where;
 if(reset||!$('traits').value.trim()||$('traits').value===prev.trait)$('traits').value=r.trait;
 if(reset){$('outfit').value='';$('wear').value='scene';}
 current=i;
 $('scene').value=i;$('shape').value=r.ratio;$('sceneName').textContent=r.name;
 $('scenePic').className='photo shot'+i;$('scenePic').setAttribute('aria-label',r.alt);
 $('tip').textContent=r.tip;
 $('goal').placeholder='例如，'+r.goal;
 $('keywords').placeholder='例如，'+r.trait;
 $('ask').textContent=r.ask;$('sampleBio').textContent='自介示例　'+r.example;
 $('problem').value='scene';
 all('.look').forEach((button,k)=>button.setAttribute('aria-current',String(k===i)));
 setMessage('photoStatus','');
 drawCover(i);refreshPrompt();
 if(sample){setExample();}else renderPage();
}
function setExample(){
 const values={name:'小予',major:'行銷系三年級',story:roles[current].example,goal:roles[current].goal,keywords:roles[current].trait};
 Object.entries(values).forEach(([k,v])=>{$(k).value=v;});
 sample=true;renderPage();setMessage('bioMsg','這是教學範例。請改成自己的名字與實際經驗，再匯出個人頁。');
}
function renderPage(){
 const v=state();
 $('preview').innerHTML=card(v,photo,true);$('bio').value=makeBio(v);
 $('mode').textContent=sample?'教學範例':v.name&&v.story?'可以下載':'填入名字與經驗';
 const bad=Boolean(v.link&&!safeLink(v.link));
 $('link').setAttribute('aria-invalid',String(bad));setMessage('linkNote',bad?'請使用 https:// 開頭的有效作品網址，或留空。':'請貼上可公開瀏覽的 HTTPS 網址。',bad);
 $('tryBio').hidden=!sample&&Boolean(v.story||v.name||v.major||v.goal||v.keywords||photo);
 $('remove').hidden=!photo;
 setMessage('bioMsg','');
}
async function copy(id){
 const field=$(id);
 if(!field.value.trim()){setMessage(id+'Msg','請先填寫內容。',true);return;}
 let ok=false;
 try{await navigator.clipboard.writeText(field.value);ok=true;}catch{
 field.focus();field.select();try{ok=document.execCommand('copy');}catch{}
 }
 setMessage(id+'Msg',ok?'已複製到剪貼簿。':'已選取文字，請按 Ctrl+C、⌘C 或長按複製。',!ok);
}
function selectScene(i){choose(i);}
portraits.forEach(a=>a.addEventListener('click',()=>choose(Number(a.dataset.choice))));
$('prev').addEventListener('click',()=>drawCover(cover-1));
$('next').addEventListener('click',()=>drawCover(cover+1));
all('.look').forEach(b=>b.addEventListener('click',()=>selectScene(Number(b.dataset.role))));
$('scene').addEventListener('change',()=>choose(Number($('scene').value)));
$('problem').addEventListener('change',adjust);
$('reset').addEventListener('click',()=>choose(current,true));
for(const id of ['purpose','traits','outfit'])$(id).addEventListener('input',refreshPrompt);
for(const id of ['wear','shape'])$(id).addEventListener('change',refreshPrompt);
all('[data-copy]').forEach(b=>b.addEventListener('click',()=>copy(b.dataset.copy)));
for(const id of ['name','major','story','goal','keywords','link'])$(id).addEventListener('input',()=>{sample=false;renderPage();});
$('tryBio').addEventListener('click',setExample);
$('examplePhoto').addEventListener('click',async()=>{
 const index=current,btn=$('examplePhoto');btn.disabled=true;setMessage('photoStatus','正在準備練習照…');
 try{
 const img=new Image();img.src=getComputedStyle($('scenePic')).backgroundImage.replace(/^url\(["']?|["']?\)$/g,'');
 await img.decode();const w=Math.floor(img.naturalWidth/3),h=Math.floor(img.naturalHeight/2);const c=document.createElement('canvas');c.width=w-4;c.height=h-4;
 c.getContext('2d').drawImage(img,(index%3)*w+2,Math.floor(index/3)*h+2,w-4,h-4,0,0,w-4,h-4);
 const blob=await new Promise(done=>c.toBlob(done,'image/png'));if(!blob)throw Error();
 save('AI練習照_'+roles[index].label+'.png',blob);setMessage('photoStatus','已送出下載。此圖是 AI 虛構範例，請勿當作本人的真實經歷。');
 }catch{setMessage('photoStatus','無法下載圖片，請改用離線包中的六格圖例。',true);}finally{btn.disabled=false;}
});
$('portraitFile').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 const version=++photoRequest;
 photo='';renderPage();
 $('downloadPage').disabled=true;
 setMessage('fileNote','正在本機讀取照片…');
 try{
 if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('請選擇 JPG、PNG 或 WebP 照片。');
 if(f.size>16*1024*1024)throw Error('照片超過 16 MB，請換較小的圖片。');
 const url=URL.createObjectURL(f);
 try{const img=new Image();img.src=url;await img.decode();if(version!==photoRequest)return;
 const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
 canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 photo=canvas.toDataURL('image/png');if(!photo.startsWith('data:image/png;base64,'))throw Error('無法建立預覽，請換另一張照片。');
 setMessage('fileNote','已放入預覽。照片只在這部裝置處理。');}finally{URL.revokeObjectURL(url);}
 }catch(err){if(version===photoRequest){photo='';e.target.value='';setMessage('fileNote',err.name==='EncodingError'?'照片無法讀取，請改用其他圖片。':err.message,true);}}
 finally{if(version===photoRequest){$('downloadPage').disabled=false;renderPage();}}
});
$('remove').addEventListener('click',()=>{photoRequest++;photo='';$('portraitFile').value='';$('downloadPage').disabled=false;setMessage('fileNote','照片已移除。');renderPage();});
$('downloadPage').addEventListener('click',()=>{
 const v=state();
 if(!v.name||!v.story){const f=!v.name?'name':'story';$(f).focus();setMessage('bioMsg','請填入名字與一件真實經驗，再下載。',true);return;}
 if(v.link&&!safeLink(v.link)){$('link').focus();setMessage('bioMsg','請修正作品網址或留空。',true);return;}
 const demo=roles.some(r=>v.story===r.example);
 const prefix=demo?'教學範例_':'';
 const html=file(v,photo,$('palette').textContent,demo);
 save(prefix+'我的個人頁.html',new Blob([html],{type:'text/html;charset=utf-8'}));
 setMessage('bioMsg',demo?'已下載教學範例。交作業前，記得換成自己的經驗。':'已送出下載。雙擊檔案就能開啟你的個人頁。');
});
let previous;
window.addEventListener('beforeprint',()=>{const lib=document.querySelector('.all');previous=lib.open;lib.open=true;});
window.addEventListener('afterprint',()=>{document.querySelector('.all').open=previous;});
choose(3,true);all('.live').forEach(el=>el.hidden=false);
})();
