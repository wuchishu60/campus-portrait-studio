'use strict';
const assert=require('node:assert/strict');
const {readFileSync:read,writeFileSync:write}=require('node:fs');
const {roles,frames,makeBio,makePrompt}=require('./src/scenes.js');
const {profileCss,safeLink,file,card}=require('./src/profile.js');
const html=read('index.html','utf8'),palette=read('tokens.css','utf8');
assert.ok(html===read('dist/index.html','utf8'));
assert.equal(roles.length,6);
assert.equal(Object.keys(frames).length,4);
const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]);
assert.ok(new Set(ids).size===ids.length);
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
for(const m of read('src/app.js','utf8').matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
assert.ok(html.includes('data:image/png;base64,'+read('src/campus.png').toString('base64')));
assert.ok(html.includes('data:text/plain;charset=utf-8;base64,'+read('dist/六種校園人設_指令與學習單.txt').toString('base64')));
assert.ok(html.includes('<style id="palette">'+palette+'</style>'));
assert.ok(!html.includes('@import'));
assert.equal((html.match(/class="look" data-role/g)||[]).length,6);
roles.forEach((r,i)=>{
 const guide=read('dist/六種校園人設_指令與學習單.txt','utf8').replaceAll('\r','');
 assert.ok(guide.includes(makePrompt(i))&&guide.includes(r.example)&&guide.includes(r.refine));
 for(const ratio of Object.keys(frames)){
  const p=makePrompt(i,{ratio,wear:'custom',look:'靛藍上衣',purpose:'班級年刊',trait:'自信'});
  for(const fragment of [r.picture,ratio,'靛藍上衣','班級年刊','自信'])assert.ok(p.includes(fragment));
 }
 assert.ok(makePrompt(i,{wear:'keep'}).includes('保留原照服裝'));
});
assert.equal(makeBio({}),'');
assert.equal(makeBio({name:'怡安',story:'做過導覽。'}),'我是怡安。做過導覽。');
assert.equal(safeLink('https://example.org/work'),'https://example.org/work');
for(const l of ['http://example.org','https://user:pass@example.org','javascript:alert(1)','nourl'])assert.equal(safeLink(l),'');
const r=roles[4],example={name:'小予',major:'行銷系三年級',story:r.example,goal:r.goal,keywords:r.trait,link:''};
for(const bad of [{story:''},{name:''},{link:'not a valid link'}])assert.throws(()=>file({...example,...bad},'',palette));
const out=file({...example,name:'<script>ABC</script>',story:'<img onerror="abc">',link:'https://example.org/'},'data:image/webp;base64,AAAA',palette);
assert.ok(!out.includes('<script>')&&!out.includes('<img onerror')&&!out.includes('undefined')&&out.includes('&lt;script&gt;')&&out.includes('data:image/webp'));
assert.ok(!card(example,'malformed').includes('<img'));
const sheet='data:image/png;base64,'+read('src/campus.png').toString('base64');
const exported=file(example,'',palette,true);
assert.ok(exported.includes('<span aria-hidden="true" class="initial">小</span>'));
const demo=exported.replace('教學範例　／　經驗為虛構情境','校園市集範例｜人物與經驗皆為虛構')
 .replace('<style>', '<meta name="description" content="校園市集個人頁教學範例。看看小予如何從顧客的問題出發，調整陶杯的陳列方式。"><style>/* Hallmark · shape: Profile · genre: editorial · theme: Loom · job: read · draw: f1f777 · imagery: generated photo · posture: committed */\n')
 .replace('min(100%,640px)','min(100%,456px)')
 .replace('</style>', '::selection{color:var(--color-paper);background:var(--color-accent)}html{scrollbar-color:var(--color-muted) var(--color-paper)}.link:active{color:var(--color-ink)}</style>')
 .replace('<div class="visual"><span aria-hidden="true" class="initial">小</span></div>',()=>'<div class="visual" role="img" aria-label="'+r.alt+'" style="aspect-ratio:1;background-image:url('+sheet+');background-size:301% 201%;background-position:50% 100%"></div>');
assert.ok(demo.includes(sheet));
assert.ok(demo.includes('人物與經驗皆為虛構')&&demo.includes(profileCss)&&demo.includes(palette)&&demo.includes(r.example));
assert.ok(!demo.includes('<script')&&!demo.includes('undefined'));
write('dist/校園市集_個人頁範例.html',demo);
console.log('Verified 6 scenarios, 24 compositions, prompts, workbook, input/HTML safety, profile and anchors. Market portrait embedded.');
