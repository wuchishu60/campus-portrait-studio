const fs=require('fs'),r=(p)=>fs.readFileSync(p,'utf8');
const css=r('src/hero.css').replace('@import url("../tokens.css");',()=>r('tokens.css')).replace('@import url("../base.css");',()=>r('base.css').split('[data-slot] {')[0]).replace('campus.png',()=> 'data:image/png;base64,'+fs.readFileSync('src/campus.png').toString('base64'));
module.exports=css;
if(require.main===module)fs.writeFileSync('.hallmark/intro.html',r('src/hero.html').replace('BASE_THEME',()=>r('tokens.css')).replace('STYLES_HERE',()=>css).replace('class="turns live" hidden','class="turns live"')+'</main></body></html>');
