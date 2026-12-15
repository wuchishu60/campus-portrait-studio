'use strict';
const fs=require('node:fs'),path=require('node:path'),css=require('./preview.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8'),write=(p,x)=>fs.writeFileSync(path.join(__dirname,p),x);
const {roles,makePrompt,escapeText:esc}=require('./src/scenes.js');
const {profileCss}=require('./src/profile.js');
const guide=['校園寫真室　大學生人設練習','從情境、個人特質和做過的事開始。先選讀者，再選人像和要分享的經驗。範例人物皆為 AI 虛構，範例文案請換成自己的經歷。',
'操作方式','在 ChatGPT 附上本人照片或選好的 AI 練習照。一次貼上一組完整指令。需要修改時，先指出一個問題，再寫下想保留的部分。後續在網頁「我的個人頁」填入你的名字、實際經驗和作品，下載 HTML。人物圖例是方形展示，實際生成可另選比例。',
...roles.map((r,i)=>[String(i+1)+'　'+r.name,'使用場合　'+r.where,'想傳達的特質　'+r.trait,r.tip,'人像提示詞',makePrompt(i),'第二輪調整',r.refine,'自介提問　'+r.ask,'教學示例　'+r.example].join('\n\n')),
'課堂學習單　同一個人，兩種讀者','假設一張照片給實習主管看，另一張給逛校園市集的顧客看。從同一張原照開始，看看怎麼用服裝、光線與動作區分用途。','我的讀者 A＿＿＿＿　想凸顯的特質＿＿＿＿\n照片裡有什麼線索＿＿＿＿\n可以支持這項特質的真實經驗＿＿＿＿\n一句自介＿＿＿＿','我的讀者 B＿＿＿＿　我改變的地方＿＿＿＿\n保留的特徵＿＿＿＿\n一句自介＿＿＿＿\n同學的意見＿＿＿＿\n下一次只修改＿＿＿＿',
'繳交前確認','□ 圖片使用已獲同意，沒有把模擬場景寫成真實經歷。\n□ 兩種人設都能對應具體讀者與用途。\n□ 自介、身分與作品連結皆已核對。\n□ 已在另一個瀏覽器開啟下載的個人頁，檢查照片和可公開內容。'].join('\n\n').replaceAll('\n','\r\n');
const choices=roles.map((r,i)=>'<a href="#prompt" class="look" data-role="'+i+'" aria-current="'+(i===3)+'"><span class="photo shot'+i+'" aria-hidden="true"></span><span class="role"><i>'+String(i+1).padStart(2,'0')+'</i>'+r.label+'</span></a>').join('\n');
const options=roles.map((r,i)=>'<option value="'+i+'">'+r.name+'</option>').join('');
const list=roles.map((r,i)=>'<article><h3>'+r.name+'</h3><p>'+esc(makePrompt(i))+'</p><p>第二輪修改　'+esc(r.refine)+'</p><p>自介示例　'+esc(r.example)+'</p></article>').join('\n');
const items={BASE_THEME:read('tokens.css'),STYLES_HERE:css+'\n'+read('src/main.css')+'\n'+profileCss,GUIDE_FILE:'data:text/plain;charset=utf-8;base64,'+Buffer.from('\ufeff'+guide).toString('base64'),ROLE_PICKER:choices,ROLE_OPTIONS:options,ALL_SCENES:list,SCENE_SCRIPT:read('src/scenes.js'),PROFILE_SCRIPT:read('src/profile.js'),APP_SCRIPT:read('src/app.js')};
let html=read('src/hero.html')+'\n'+read('src/main.html');
for(const [k,v] of Object.entries(items)){if(!html.includes(k))throw Error(k);html=html.replaceAll(k,()=>v);}
write('index.html',html);write('dist/index.html',html);write('dist/六種校園人設_指令與學習單.txt','\ufeff'+guide);
fs.copyFileSync('src/campus.png','dist/校園人像圖例.png');
console.log('Offline HTML length',Buffer.byteLength(html),'bytes,',roles.length,'personas.');
