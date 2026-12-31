// Independent 30-day archive. Does not write the shared Worker or finance feeds.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import '../js/gaming.js';
import '../js/gaming-companies.js';
import review from '../js/gaming-review.js';
import {parseRss} from '../worker/src/rss-parser.mjs';
import {verifyItemSource} from '../worker/src/source-verification.mjs';

const {day,shift,targets,namesFor,decide,group}=review;
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const output='data/gaming-archive.json';
export function stamp(raw) {
    if(/^\d{4}-\d\d-\d\d$/.test(raw)) {
        if(!Number.isFinite(Date.parse(raw))||new Date(raw).toISOString().slice(0,10)!==raw) return null;
        return {date:raw,precision:'day',publishedAt:raw};
    }
    if(!/(?:Z|GMT|UTC|[+-]\d\d:?\d\d)$/i.test(raw)||!Number.isFinite(Date.parse(raw))) return null;
    return {date:day(raw),precision:'time',publishedAt:new Date(raw).toISOString(),originalTime:raw};
}
export function status(checks,count) {
    if(!checks.length) return '尚未查核';
    const errors=checks.filter(c=>c.error).length;
    return errors===checks.length?'查核失敗':errors?'部分來源失敗':count?'查有事件':'已查無符合新聞';
}
const officialDomains={'橘子':'gamania.com','昱泉':'interserv.com.tw','華義':'wayi.com.tw','鈊象':'igs.com.tw','宇峻':'uj.com.tw','辣椒':'cayennetech.com.tw',Gravity:'gravity.co.kr'};
export async function search(target,sources,from,to,official,request=fetch) {
    const domain=officialDomains[target.name];
    const kr=target.name==='Gravity';
    const terms=target.terms.map(t=>'"'+t+'"').join(' OR ');
    const feed=new URL('https://news.google.com/rss/search');
    const q=(official?'site:'+domain+' ':'')+'('+terms+') '+(kr?'(게임 OR 라그나로크 OR CBT)':'(遊戲 OR 手遊 OR 代理 OR 法說 OR 發行 OR 抽成 OR 儲值)')+' after:'+shift(from,-1)+' before:'+shift(to,1);
    feed.search=new URLSearchParams({q,hl:kr?'ko':'zh-TW',gl:kr?'KR':'TW',ceid:kr?'KR:ko':'TW:zh-Hant'});
    const check={source:official?domain+'（Google News）':'Google News 媒體白名單',url:String(feed),checked:new Date().toISOString(),rejected:0,undated:[]};
    const rows=[];
    try {
        const res=await request(feed,{signal:AbortSignal.timeout(12000)});
        if(!res.ok) throw Error('HTTP '+res.status);
        const xml=await res.text();
        if(!/<channel\b/i.test(xml)||!/<\/rss>/i.test(xml)) throw Error('非完整 RSS');
        const parsed=parseRss(xml);
        if(/<item\b/i.test(xml)&&!parsed.length) throw Error('RSS 解析失敗');
        for(const item of parsed) {
            const src=official?{domain,name:item.publisherName}:sources.find(s=>verifyItemSource(item,s,true));
            if(!src||!verifyItemSource(item,src,true)) { check.rejected++; continue; }
            const time=stamp(item.publishedAt);
            if(!time) {check.undated.push({title:item.title,url:item.link});continue;}
            if(time.date<from||time.date>to||Date.parse(time.publishedAt)>Date.now()) continue;
            const title=item.title.endsWith(' - '+item.publisherName)?item.title.slice(0,-3-item.publisherName.length):item.title;
            const a={...time,title,url:item.link,source:item.publisherName,sourceKind:'google_news_rss',sourceHomepage:item.publisherUrl,
                sourceFeed:String(feed),official,ruleIds:[],matchedTerms:[target.name]};
            if(namesFor(a).includes(target.name)) rows.push(a);
        }
        if(check.undated.length) check.error='發布日期待查證';
        if(parsed.length && check.rejected===parsed.length) check.error='無可驗證的發布者';
    } catch(e) { check.error=String(e).slice(0,150); }
    return {check,rows};
}
// Keep publication metadata and selected facts, never the article body.
export async function koreanReports(request=fetch) {
    const url='https://search.zdnet.co.kr/?kwd='+encodeURIComponent('라그나로크');
    const check={source:'ZDNet Korea',url,checked:new Date().toISOString(),rejected:0,undated:[]};
    const rows=[];
    async function html(link) {
        const res=await request(link,{signal:AbortSignal.timeout(12000),redirect:'error'});
        if(!res.ok) throw Error('HTTP '+res.status);
        return res.text();
    }
    try {
        const results=await html(url);
        const links=[...new Set([...results.matchAll(/href="(https:\/\/zdnet\.co\.kr\/view\/\?no=\d+)"/g)].map(m=>m[1]))];
        if(!links.length) throw Error('查無可驗證的新聞索引');
        for(const link of links.slice(0,8)) {
            try {
                const page=await html(link);
                const title=page.match(/property="og:title" content="([^"]+)"/)?.[1];
                if(!title||!/그라비티|라그나로크/.test(title)) continue;
                const time=stamp(page.match(/property="article:published_time" content="([^"]+)"/)?.[1]);
                if(!time) {check.undated.push({title,url:link});check.error='日期待查證';continue;}
                const body=page.split('id="articleBody"')[1]?.split('<!-- 관련기사')[0].slice(0,12000)||'';
                const limit=body.match(/최대\s*([\d,]+)(만?)\s*명/);
                const deadline=body.match(/(?:새해 )?(\d+)월 (\d+)일 (오전|오후) (\d+)시까지/);
                const facts=[limit && '最多 '+limit[1]+(limit[2]?' 萬':'')+' 人',deadline && deadline[1]+'/'+deadline[2]+' 韓國時間 '+(Number(deadline[4])%12+(deadline[3]==='오후'?12:0))+':00 截止',body.includes('PC와 모바일') && 'PC、手機'];
                rows.push({...time,title,url:link,source:'ZDNet Korea',sourceKind:'publisher',sourceFeed:url,sourceHomepage:'https://zdnet.co.kr',
                    excerpt:facts.filter(Boolean).join(' · '),matchedTerms:['Gravity','라그나로크'],ruleIds:[]});
            } catch(e) {check.error=String(e).slice(0,120);}
        }
    } catch(e) {check.error=String(e).slice(0,120);}
    return {check,rows};
}
export async function build(previous,rss,aggregate,sources,now,online=true) {
    const to=day(now),from=shift(to,-29), articles=new Map(), checks={}, health={...previous.health};
    function save(a) {
        if(a.date>=from&&a.date<=to&&Date.parse(a.publishedAt)<=Date.parse(now)&&/^https?:\/\//.test(a.url)) articles.set(a.url,a);
    }
    for(const a of previous.articles||[]) save(a);
    for(const feed of [rss,aggregate]) for(const a of feed.articles) {
        const time=stamp(a.published_at);
        if(!time||a.review_status!=='approved'||!a.rule_ids) continue;
        if(a.source_kind==='google_news_rss'&&!sources.some(s=>s.id===a.source_id&&verifyItemSource({link:a.url,publisherName:a.source,publisherUrl:a.source_homepage},s,true))) continue;
        const row={...time,title:a.title,url:a.url,source:a.source,sourceKind:a.source_kind,excerpt:a.excerpt?.slice(0,650),
            ruleIds:a.rule_ids.split(','),sourceFeed:a.source_feed,sourceHomepage:a.source_homepage,matchedTerms:a.matched_terms||[]};
        if(namesFor(row).length||row.ruleIds.some(id=>/game|gaming|esport/.test(id))||decide(row).some(x=>x.kind!=='excluded')) save(row);
    }
    for(const r of rss.results) health[r.source_id]={...r,lastSuccess:r.result==='success'?r.checked_at:health[r.source_id]?.lastSuccess||null};
    const queue=targets.slice().sort((a,b)=>Number(b.priority)-Number(a.priority));
    async function run() {
        while(queue.length) {
            const target=queue.shift(), reports=[];
            if(online) for(const official of officialDomains[target.name]?[false,true]:[false]) {
                const {rows,check}=await search(target,sources,from,to,official);
                for(const a of rows) if(!articles.has(a.url)||articles.get(a.url).source==='Google News 媒體露出') save(a);
                reports.push({...check,count:rows.length});
            }
            if(online && target.name==='Gravity') {
                const {rows,check}=await koreanReports();
                rows.forEach(save);
                reports.push({...check,count:rows.length});
            }
            checks[target.name]={reports};
        }
    }
    await Promise.all(Array.from({length:2},run));
    const rows=[...articles.values()].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)||a.url.localeCompare(b.url));
    return summarize({from,to,generated:now,checks,health,articles:rows});
}
export function summarize(data) {
    const {articles:rows,checks}=data;
    const classified=rows.map(a=>decide(a));
    for(const [i,list] of classified.entries()) rows[i].classification=list.map(({kind,reason})=>({kind,reason}));
    const events=classified.flat().filter(e=>['new','industry'].includes(e.kind));
    for(const {name} of targets) {
        const c=checks[name];
        c.candidates=classified.filter(list=>list[0].names.includes(name)).length;
        c.events=group(events.filter(e=>e.names.includes(name))).length;
        c.status=status(c.reports,c.events);
    }
    return data;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
    const previous=await read(output).catch(e=>{if(e.code==='ENOENT') return {}; throw e;});
    const result=await build(previous,await read('data/rss-snapshot.json'),await read('data/fintech-aggregated.json'),
        (await read('config/fintech_media_sources.json')).sources.filter(s=>s.enabled&&s.auto_publish&&s.access_mode==='google_news_rss'),
        new Date().toISOString(),!process.argv.includes('--offline'));
    await fs.writeFile(output+'.tmp',JSON.stringify(result)+'\n');
    await fs.rename(output+'.tmp',output);
    console.log(result.from,result.to,result.articles.length);
}
