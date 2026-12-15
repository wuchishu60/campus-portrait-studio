(function(root){
'use strict';
const {escapeText:esc}=typeof module!=='undefined' && module.exports?require('./scenes.js'):root.Campus;
const profileCss=`
.student-page{display:grid;grid-template-columns:minmax(0,1fr);background:var(--color-field);border-top:5px solid var(--color-accent);overflow-wrap:anywhere;color:var(--color-ink)}
.student-page .visual{min-width:0;aspect-ratio:16/10;display:flex;justify-content:center;align-items:center;background:var(--color-accent);color:var(--color-paper);overflow:hidden}
.student-page .initial{font:400 clamp(4rem,7vw,6.5rem)/1 var(--font-display)}
.student-page .visual:has(img){aspect-ratio:auto;background:var(--color-paper-2)}
.student-page .visual img{display:block;width:100%;height:auto;max-height:580px;min-height:0;object-fit:contain}
.student-page .story{padding:var(--page-space);align-self:center;min-width:0}
.student-page .identity{font:400 clamp(2rem,3.1vw,3.25rem)/1.25 var(--font-display);margin:var(--n);letter-spacing:normal;overflow-wrap:anywhere}
.student-page .major{font:500 1rem/1.65 var(--font-body);margin:var(--space-xs) var(--n) var(--n);color:var(--color-accent)}
.student-page .words{font:400 1.05rem/1.9 var(--font-body);white-space:pre-line;margin:var(--space-lg) var(--n) var(--n);max-width:35em}
.student-page .words+.words{margin-top:var(--space-md)}
.student-page .link{display:inline-block;color:var(--color-accent);text-decoration:underline;text-underline-offset:.2em;margin-top:var(--space-lg);font:700 1rem/1.6 var(--font-body)}
.student-page .keywords{border-top:1px solid var(--color-rule);margin:var(--space-lg) var(--n) var(--n);padding-top:var(--space-md);font-size:.97rem;color:var(--color-muted)}
`;
function safeLink(text){
 if(!text||!text.trim())return '';
 try{const u=new URL(text.trim());return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function card(values,photo='',live=false){
 const name=values.name.trim()||'你的名字',department=values.major.trim();
 const link=safeLink(values.link);
 const hasImage=/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(photo);
 const tag=live?'h3':'h1';
 const visual=hasImage?'<img alt="'+esc(name)+'的照片" src="'+photo+'">':'<span aria-hidden="true" class="initial">'+esc(Array.from(name)[0])+'</span>';
 const line=(cls,txt)=>txt?'<p class="'+cls+'">'+esc(txt)+'</p>':'';
 return '<article class="student-page"><div class="visual">'+visual+'</div><div class="story"><'+tag+' class="identity">'+esc(name)+'</'+tag+'>'+line('major',department)+line('words',values.story.trim()||(live?'填入一件親身經驗，就能預覽你的介紹。':''))+line('words',values.goal.trim())+line('keywords',values.keywords.trim())+(link?'<a class="link" rel="noopener noreferrer" target="_blank" href="'+esc(link)+'">查看我的作品</a>':'')+'</div></article>';
}
function file(values,photo,palette,demo=false){
 if(!values.name.trim()||!values.story.trim())throw Error('請先填入名字與實際經驗。');
 if(values.link.trim()&&!safeLink(values.link))throw Error('請輸入完整的 https 網址，或留空。');
 return '<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+esc(values.name.trim())+'｜個人介紹</title><style>'+palette+` 
 :root{--n:0;--page-space:clamp(24px,5vw,64px);--color-field:var(--color-paper-2)}
*{box-sizing:border-box}html,body{overflow-x:clip}body{min-height:100dvh;margin:0;padding:clamp(20px,5vw,48px);display:grid;grid-template-columns:minmax(0,1fr);place-items:center;background:var(--color-paper);font-family:var(--font-body)}main{width:min(100%,640px)}:focus-visible{outline:3px solid var(--color-accent);outline-offset:4px} `+profileCss+`
`+'</style></head><body><main>'+(demo?'<p style="color:var(--color-muted)">教學範例　／　經驗為虛構情境</p>':'')+card(values,photo)+'</main></body></html>';
}
const api={profileCss,safeLink,card,file};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudentPage=api;
})(globalThis);
