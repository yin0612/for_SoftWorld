import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {stamp,status,build,search} from '../scripts/gaming-archive.mjs';
import review from '../js/gaming-review.js';
const {decide,group,targets,reportMatches}=review;
const sample=(title,i=0)=>({title,url:'https://example.org/'+i,date:'2026-12-28',source:'來源'+i,sourceKind:'official_rss'});
const events=(...titles)=>group(titles.flatMap((title,i)=>decide(sample(title,i))));
test('01 separate agency and regional publishing plans',()=>{
    const list=events('紅心辣椒《Project G》韓國代理、《一匡天下》台港澳發行計畫');
    assert.equal(list.length,2);
    assert.ok(list.every(a=>a.kind==='new'&&a.names.includes('辣椒')));
    assert.match(list[0].eventKey,/韓國/);
    assert.match(list[1].eventKey,/台灣、香港、澳門/);
});
test('02 recruitment keeps the original facts and work version',()=>{
    const excerpt='名額、截止日與平台依發布者原文';
    const [a]=decide({...sample('그라비티, 신작 ‘라그나로크: 뉴 월드’ 비공개 테스트 참가자 모집'),excerpt,source:'ZDNet Korea'});
    assert.ok(a.names.includes('Gravity'));assert.equal(a.kind,'new');assert.equal(a.excerpt,excerpt);
    assert.match(a.eventKey,/recruit/);
});
test('03 localized titles, two sources, same preorder',()=>{
    const list=events('《ODIN Q》台日韓搶先預約','《奧丁 Q：女武神的呼喚》於台灣、韓國及日本同步開放搶先預約');
    assert.equal(list.length,1);assert.equal(list[0].relatedReports.length,1);
});
test('04 three reports grouped without inferring the distributor from MyCard',()=>{
    const list=events('《三國志 GO！放置養成 RPG》正式上線','《三國志GO！放置養成RPG》於全球正式上線','highbrow《三國志GO!放置養成RPG》正式上線');
    assert.equal(list.length,1);assert.equal(list[0].relatedReports.length,2);assert.equal(list[0].kind,'review');
    assert.ok(!decide({...sample(list[0].title),source:'MyCard 娛樂中心'})[0].names.includes('智冠'));
});
test('05 routine and merchandise, including an independent regional launch',()=>{
    for(const t of ['設定集首賣','角色遊戲卡帶將於明日登場','全新賽季上線']) assert.equal(events('《棕色塵埃2》'+t)[0].kind,'excluded');
    assert.equal(events('遊戲橘子《試作》改版並於日本正式上市')[0].kind,'new');
});
test('06 stages, versions, regions and batches',()=>{
    assert.equal(events(...['《RO仙境傳說：甲》韓國封測','《RO仙境傳說：甲》韓國正式上市','《RO仙境傳說：乙》韓國封測','《RO仙境傳說：甲》日本封測','《RO仙境傳說：甲》韓國第二次封測']).length,5);
});
test('07 approval batch and independent launch',()=>{
    const list=events('12月國產遊戲版號公布','12月国产游戏版号下发','12月進口遊戲版號公布','橘子代理《測試甲》台灣正式上市');
    assert.equal(list.length,3);assert.ok(list.some(a=>a.kind==='new'));
});
test('08 commerce and exclusions',()=>{
    for(const t of ['遊戲網頁商城上線','遊戲平台抽成調降']) assert.equal(events(t)[0].kind,'industry');
    for(const t of ['銀行信用卡優惠','鈊象本月營收公告','《外資》買超股：鈊象- 上市櫃']) assert.equal(events(t)[0].kind,'excluded');
});
test('09 priority coverage and interrupted feed',async()=>{
    const priority=targets.filter(t=>t.priority);
    assert.equal(priority.length,6);
    const failed=await search(priority[0],[],'2026-12-02','2026-12-31',false,async()=>{throw Error('timeout')});
    assert.equal(status([failed.check,{}],0),'部分來源失敗');assert.equal(status([failed.check],0),'查核失敗');
    assert.equal(status([],0),'尚未查核');
});
test('10 Word header must match the index, and a missing report cannot pass',async()=>{
    const bytes=await fs.readFile('Sensor_Tower_Weekly_20261218.docx');
    assert.ok(await reportMatches(bytes,'2026-12-18'));
    assert.equal(await reportMatches(bytes,'2026-12-25'),false);
    assert.equal(await reportMatches(new Uint8Array(),'2026-12-25'),false);
});
test('11 Taipei midnight, missing dates, outage and reruns',async()=>{
    assert.equal(stamp('2026-12-31T16:00:00Z').date,'2027-01-01');
    assert.equal(stamp('2026-12-31').precision,'day');assert.equal(stamp(''),null);
    const run=prev=>build(prev,{articles:[],results:[{source_id:'game',result:'failed'}]},{articles:[]},[],'2027-01-01T05:00:00Z',false);
    const row={...sample('宇峻《測試》正式上市'),...stamp('2026-12-03')};
    const once=await run({articles:[row,row,{...row,url:'https://example.org/2',...stamp('2026-12-02')}],health:{game:{lastSuccess:'previous'}}});
    assert.equal(once.from,'2026-12-03');assert.equal(once.articles.length,1);assert.equal(once.health.game.lastSuccess,'previous');
    assert.deepEqual((await run(once)).articles,once.articles);
});
test('12 filter actual reports before grouping or pagination',()=>{
    const rows=Array.from({length:25},(_,i)=>sample('宇峻《作品'+i+'》正式上市',i)).flatMap(decide);
    const source=rows.filter(a=>a.names.includes('宇峻')&&a.source==='來源1'&&a.date==='2026-12-28');
    assert.equal(group(source).length,1);
    const all=group([...rows,...rows]);assert.equal(all.length,25);assert.equal(all.slice(20).length,5);
});
