const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('ielts-word-garden/dist/app.js','utf8');
const saved={status:{education:'mastered',curriculum:'review'},days:{}};
const storage={'word-island-ielts-v1':JSON.stringify(saved)};
function boot(){const nodes=new Map();const el=s=>{if(!nodes.has(s))nodes.set(s,{value:['#topic','#frequency'].includes(s)?'all':'',innerHTML:'',textContent:'',style:{},classList:{toggle(){},add(){},remove(){}},scrollIntoView(){}});return nodes.get(s)};
const ctx={document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},Date,Math,setTimeout,clearTimeout,console,assert};vm.createContext(ctx);vm.runInContext(source,ctx);return ctx}
let c=boot();vm.runInContext(`
assert.equal(categories.length,24);assert.equal(words.length,3000);assert.equal(new Set(words.map(w=>w.word)).size,3000);
assert(words.every(w=>w.ipa.length>2&&/[\u4e00-\u9fff]/.test(w.meaning)));
assert.equal(state.status.education,'mastered');assert.equal(state.status.curriculum,'review');
assert.equal(document.querySelector('#mastered').textContent,1);
assert.equal(document.querySelector('#review-count').textContent,1);
view='library';render();assert.equal((document.querySelector('#word-list').innerHTML.match(/class="entry"/g)||[]).length,60);
assert.equal(document.querySelector('#list-count').textContent,'共 3000 词 · 第 1 / 50 页');
libraryPage=49;renderList();assert(document.querySelector('#next-page').disabled);
assert.equal((document.querySelector('#word-list').innerHTML.match(/class="entry"/g)||[]).length,60);
document.querySelector('#search').value='sustainable';document.querySelector('#search').oninput();assert.equal(libraryPage,0);assert(document.querySelector('#list-count').textContent.startsWith('共 1 词'));
document.querySelector('#search').value='生物多样性';renderList();assert(document.querySelector('#word-list').innerHTML.includes('biodiversity'));
document.querySelector('#search').value='zzzzzzzzz';renderList();assert.equal(document.querySelector('#list-count').textContent,'共 0 词');
document.querySelector('#search').value='';document.querySelector('#topic').value='科技与信息';renderList();assert.equal(pool().length,words.filter(w=>w.topic==='科技与信息').length);assert(pool().every(w=>w.topic==='科技与信息'));document.querySelector('#frequency').value='基础高频';resetFilters();assert(pool().every(w=>w.topic==='科技与信息'&&w.frequency==='基础高频'));assert(pool().length>0);document.querySelector('#frequency').value='all';
view='review';document.querySelector('#topic').value='all';assert.equal(pool().length,1);
mark(words.find(w=>w.word==='curriculum'),'mastered');assert.equal(pool().length,0);
const w=words.find(w=>w.word==='the');mark(w,'review');mark(w,'review');assert.equal(studied().filter(x=>x==='the').length,1);
view='learn';mode='card';index=60;revealed=true;render();assert(!document.querySelector('#detail').innerHTML.includes('<p class="example"></p>'));
mode='quiz';answered=false;render();assert.equal((document.querySelector('#detail').innerHTML.match(/class="choice"/g)||[]).length,4);
assert.equal(esc('<b>'),'&lt;b&gt;');
const expected={education:'教育与学术',biodiversity:'自然与环境',computer:'科技与信息',doctor:'医疗与健康',bank:'经济与金融',government:'社会与政治',lawyer:'法律与治安',train:'城市与交通',music:'文化与传媒',mother:'家庭与人际',anxiety:'情绪与心理',bread:'饮食与农业',football:'运动与休闲',yesterday:'时间与顺序',hundred:'数量与逻辑',furniture:'居家与日常',john:'人名地名与缩写',red:'颜色与外观',the:'语法与功能词',give:'通用动作',good:'性质与评价',potential:'抽象概念'};
for(const [word,category] of Object.entries(expected))assert.equal(words.find(w=>w.word===word).topic,category,word);
for(const category of categories){document.querySelector('#topic').value=category;document.querySelector('#frequency').value='all';resetFilters();assert(pool().length>0);assert(pool().every(w=>w.topic===category));}
assert.equal(words.filter(w=>categories.includes(w.topic)).length,3000);

`,c);
c=boot();vm.runInContext("assert.equal(state.status.the,'review');assert.equal(state.status.curriculum,'mastered');",c);
const html=fs.readFileSync('ielts-word-garden/雅思单词背诵.html','utf8');assert(html.includes('3000 个高频练习词'));assert(!html.includes('src="app.js"'));assert(html.includes('MIT License'));assert.equal((html.match(/<script>/g)||[]).length,1);assert.equal((html.match(/<\/script>/g)||[]).length,1);
const data=JSON.parse(fs.readFileSync('ielts-word-garden/data/words-3000.json','utf8'));assert(data.every(w=>!w[2].includes('\\r')));console.log('PASS: 3000 unique bilingual entries with pronunciation; legacy records; 50-page browsing; English/Chinese search; empty results; 24 category mappings; combined frequency filtering; category counts; review/mastery; daily deduplication; quiz choices; reload persistence; standalone HTML and license.');
