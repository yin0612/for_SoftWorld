// Shared by the scheduled archive and the gaming page. A work match is not publisher attribution.
(function(root) {
    'use strict';
    const companies = root.GamingCompanies, model = root.GamingMonitoring;
    const domestic = companies.groups.find(([key]) => key === '台灣')[1];
    const platforms = ['GASH','FunOne','ONE Store','Google Play','App Store','Steam','PlayStation'];
    const works = [
        { name:'ODIN Q', names:['ODIN Q','奧丁 Q','奥丁 Q'], candidate:'KAKAO Games', market:'台日韓', evidence:'遊戲基地、GNN 2026-12-29' },
        { name:'仙境傳說', names:['RO仙境傳說','RO仙境传说','Ragnarok','라그나로크','ラグナロク'], candidate:'Gravity', market:'跨區', evidence:'追蹤名單 2026-12-31，版本與角色須另查' },
        { name:'FreeStyle 2 Classic', names:['FreeStyle 2 Classic'], candidate:'樂意傳播', market:'台灣', evidence:'gaming-companies 主檔 2026-12-31' }
    ];
    const targets = [...companies.groups.flatMap(([,rows]) => rows), ...platforms.map(name=>({name,market:'平台'}))]
        .map(row=>({...row, priority:companies.priority.has(row.name), terms:[row.name,...(row.aliases||[]),
            ...works.filter(w=>w.candidate===row.name).flatMap(w=>w.names)]}));
    const key = s => String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'')
        .replace(/国/g,'國').replace(/传/g,'傳').replace(/说/g,'說').replace(/台|臺/g,'台').replace(/韩/g,'韓').replace(/湾/g,'灣').replace(/养/g,'養');
    const day = value => new Date(Date.parse(value)+28800000).toISOString().slice(0,10);
    const shift = (date,n) => new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10);
    const media = /遊戲|游戏|[手端頁页][遊游]|電玩|MMO|RPG|게임|ゲーム|video game|電競|电竞/i;
    const routine = /\d+\.\d+\s*版|設定集|设定集|首賣|首卖|周邊|周边|畫集|畫冊|首刷|卡帶|賽季|赛季|新角色|角色登場|改版|更新|維護|聯動|聯名|特價|促銷|優惠|節慶|聖誕|禮包|週年|周年|序號|攻略|造型|DLC/i;
    const milestone = [
        ['rights',/韓國代理|代理(?:權|权|計畫|计划|發行|发行)|取得.{0,18}代理|獨家代理|代理《/],
        ['preorder',/預約|预约|預先註冊|事前登錄|사전예약|事前登録|pre.registr/i],
        ['recruit',/(?:封測|封测|測試|CBT|비공개 테스트).{0,16}(?:招募|報名|모집)|招募.{0,10}封測/i],
        ['test',/封測|封测|封閉測試|內測|CBT|비공개 테스트|クローズドβ/i],
        ['beta',/公測|公测|OBT|公開測試/i],
        ['launch',/上市|上線|上线|開服|发售|發售|正式推出|登陸|登陆|正式營運|출시|サービス開始|\blaunch(?:es|ed)?\b/i],
        ['plan',/台港澳發行|發行計畫|发行计划|將.{0,15}發行|進軍|揮軍|海外發行|跨平台發行|海外拓展/],
        ['announce',/首次公開|首度公開|首度曝光|首次曝光|公開新作|新作.{0,8}(?:曝光|公開|發表)/],
        ['metrics',/首[日週月周].{0,15}(?:突破|銷量|營收|下載|玩家)/]
    ];
    function namesFor(a) {
        const text = a.title+' '+(a.sourceKind==='official_rss' ? (a.excerpt||'').slice(0,320) : '');
        const names = new Set(companies.mentionedCompanies(a));
        for(const p of platforms) if(key(text).includes(key(p))) names.add(p);
        for(const w of works) if(w.names.some(n=>key(text).includes(key(n)))) names.add(w.candidate);
        if(/\bGravity\b/i.test(text) && /遊戲|게임|封測|CBT|仙境|Ragnarok/i.test(text)) names.add('Gravity');
        return [...names];
    }
    function decide(a) {
        const title=a.title, names=namesFor(a), weekly=model.weeklyEvent(a);
        const lead=a.sourceKind==='official_rss' ? (a.excerpt||'').split(/\n\n/)[0].slice(0,320) : '';
        const text=title+' '+lead;
        const local=domestic.some(row=>names.includes(row.name));
        const tracked=local || works.some(w=>w.names.some(n=>key(title).includes(key(n)))) || model.isKnownGame(title)
            || /經典|重製|重制|續作|懷舊服|手遊化|知名\s*IP|買斷制|首[日週月].{0,10}突破/i.test(title);
        const game=media.test(title)||/《.+》|仙境傳說|Ragnarok|MyCard|GASH/i.test(title)||names.some(n=>platforms.includes(n));
        const reject=reason=>[{...a,names,kind:'excluded',reason}];
        if(/^(?:login|登入|會員登入)\b/i.test(title)) return reject('登入頁');
        if(model.isIndex(a)||model.isAmbiguous(a)||/上市櫃|《金融》|《外資》|買超股|ETF|股票上市|掛牌上市|上櫃掛牌/.test(title)) return reject('非遊戲事件');
        const result=[];
        const labels={rights:'代理',recruit:'封測招募',test:'封測',beta:'公測',launch:'上市',planned:'上市計畫',plan:'發行計畫',announce:'首次公開',metrics:'營運成績',preorder:'事前預約'};
        const add=(kind,reason,eventKey,part=title)=>result.push({...a,names,kind,reason,eventKey,part});
        const approval=/版[號号]|[遊游][戲戏][審审]批|款(?:国产|网络)?游戏获批/.test(title);
        if(approval && !/撤銷|變更|变更|年度|全年.{0,4}汇总/.test(title)) {
            const month=title.match(/(?:(20\d\d)\s*年)?\s*(1[0-2]|0?[1-9])\s*月/);
            const batch=month && /\d+\s*款|下[發发]|公布|出[爐炉]|[發发]放|[發发]布|新一批|[國国][產产]|[進进]口/.test(title);
            const types=[/[國国][產产]/.test(title)&&'國產',/[進进]口/.test(title)&&'進口'].filter(Boolean);
            for(const type of types.length?types:['綜合']) {
                const year=month && (month[1] || Number(a.date.slice(0,4))-Number(+month[2]>+a.date.slice(5,7)));
                add('industry','版號・'+type,batch ? ['approval',year,+month[2],type].join('|') : '');
            }
        }
        const main=routine.test(title) && !/(?:台灣|韓國|日本|港澳|海外|新市場|全球|進軍).{0,12}(?:正式上市|正式上線|推出新作|開服)|(?:正式上市|正式上線).{0,8}(?:台灣|韓國|日本|海外)/.test(title);
        if(!main && (game||local||tracked)) {
            const detail=(!/《/.test(title)&&local&&/代理|發行|法說|布局|策略|遊戲/.test(title)&&/《/.test(lead))?lead:title;
            const parts=detail.split(/[；;。]|[，、和及](?=[^《》]{0,12}《)/).filter(Boolean);
            for(const part of parts) {
                const subject=part.match(/《([^》]+)》/)?.[1] || part.match(/['‘]([^'’]+)['’]/)?.[1];
                const stage=milestone.find(([,r])=>r.test(part))?.[0];
                if((approval && !/正式上[市線线]|代理權|公[測测]|封[測测]/.test(part)) || !stage || (!subject&&!media.test(part)&&!tracked) || /股價|股票|新版本|伺服器維護/.test(part)) continue;
                if(!subject&&!/新作|新遊|新游|手遊|游戏新|게임|Ragnarok|仙境傳說|代理權|海外發行/i.test(part)&&!model.isKnownGame(part)) continue;
                const name=key(subject).replace(/^(?:奧丁|奥丁|odin)q(?:女武神的呼喚|女武神的呼唤|valkyriescall)?$/,'odinq');
                const market=/그라비티.*(?:국내|비공개 테스트)/.test(part)&&a.source==='ZDNet Korea'?'韓國':/台日韓|台韓日/.test(part)?'台灣、日本、韓國':model.marketKey(part) || (lead.includes('全球市場')?'全球':'');
                const phase=stage==='launch'&&/預定|預計|將於|即將/.test(part)?'planned':stage;
                const batch=part.match(/第[一二三四五\d]+[次輪波批]|[二三四]測|CBT\s*\d+/i)?.[0]||'';
                const version=part.match(/國際版|全球版|日版|韓版|台版|重製版|懷舊服|PC版|手機版|Switch版|Steam版/i)?.[0]||'';
                const date=(phase!=='preorder'&&part.match(/\d{1,2}\s*月\s*\d{1,2}\s*日/)?.[0])||a.date;
                const id=name ? [name,phase,market,batch,version,date].join('|') : '';
                add(tracked?'new':'review',tracked?'追蹤對象或指標作品・'+labels[phase]:'發行商或市場關聯待確認',id,part);
            }
        }
        if(result.length) return result;
        if(/法人說明會|法說會|專訪/.test(title) && local && !/海外|策略|布局|發行|代理/.test(title))
            add('review','需核實法說或專訪中的實際遊戲計畫','');
        else if(weekly?.section==='industry' && (!main||['policy','shutdown','payment'].includes(weekly.stage)) && !['finance'].includes(weekly.stage))
            add('industry','產業事件・'+(model.eventLabels[weekly.stage]||'營運動態'),'');
        else if((game||local)&&/網頁商城|网页商城|遊戲支付|第三方支付|儲值|點數|會員整合|抽成|平台政策|遊戲法規|版[號号]|通路合作|收購|併購|授權|轉型|停運|停止營運|市場數據|營運策略|布局|法說會|雙引擎|海外拓展|分潤|手續費/.test(title)&&!/(?:信用卡|銀行).{0,15}優惠/.test(title))
            add('industry','遊戲交易、發行或經營動態','');
        else if(main) return reject('周邊、促銷或例行活動');
        else if(/股價|財報|股利|營收|淨利|股東會|漲停|每股|除息/.test(title)) return reject('純財務消息');
        else if((names.some(n=>!platforms.includes(n))&&game)||weekly?.section==='release') add('review','事件或公司角色待核實','');
        return result.length?result:reject('未確認遊戲產業關聯');
    }
    function group(rows) {
        const map=new Map();
        const originals=new Map();
        for(const a of rows) if(a.eventKey) {
            const id=a.eventKey.split('|').slice(0,-1).join('|');
            if(!originals.has(id)||originals.get(id)>a.date) originals.set(id,a.date);
        }
        // Match an unspecified territory only to a unique same-day global launch.
        const markets=new Map();
        for(const a of rows) if(a.eventKey?.includes('|launch|')) {
            const bits=a.eventKey.split('|'), market=bits[2];
            bits[2]='';
            const k=bits.join('|');
            if(!markets.has(k)) markets.set(k,new Set());
            if(market) markets.get(k).add(market);
        }
        for(const a of rows) {
            let event=a.eventKey;
            const regions=markets.get(event);
            if(regions?.size===1 && regions.has('全球')) event=event.replace('|launch||','|launch|全球|');
            if(event && /\|(preorder|launch)\|/.test(event) && event.endsWith(a.date)) {
                const stem=event.split('|').slice(0,-1).join('|');
                const first=originals.get(stem);
                if(first && a.date<=shift(first,2)) event=stem+'|'+first;
            }
            const headline=a.title.replace(/^《[^》]{1,6}股》/,'').replace(/(?:[-－–]\s*(?:遊戲新聞|日報)|\s*\[[^\]]+報\])\s*$/,'');
            const id=a.kind+'|'+(event||[key(headline),a.date,a.reason].join('|'));
            if(!map.has(id)) map.set(id,new Map());
            const origin=key(a.sourceHomepage)+'|'+key(headline)+'|'+a.date;
            const sourceId=a.sourceHomepage?origin:a.url;
            const prior=map.get(id).get(sourceId);
            if(!prior||prior.sourceKind==='google_news_rss') map.get(id).set(sourceId,a);
        }
        const rank=a=>a.official?3:a.sourceKind!=='google_news_rss'?2:/GNN|遊戲基地|4Gamers/i.test(a.source)?1:0;
        return [...map.values()].map(m=>{
            const [main,...relatedReports]=[...m.values()].sort((a,b)=>rank(b)-rank(a));
            const earliest=[main,...relatedReports].map(a=>a.date).sort()[0];
            return {...main,relatedReports,earliest};
        });
    }
    // Read the Word header from the ZIP central directory, without opening external relationships.
    async function reportMatches(bytes,iso) {
        const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
        const u16=i=>view.getUint16(i,true), u32=i=>view.getUint32(i,true);
        let end=bytes.length-22;
        while(end>=0 && u32(end)!==0x06054b50) end--;
        if(end<0) return false;
        const decoder=new TextDecoder();
        let i=u32(end+16), body=false, dated=false;
        while(i<end && u32(i)===0x02014b50) {
            const name=decoder.decode(bytes.subarray(i+46,i+46+u16(i+28)));
            if(name==='word/document.xml' && u32(i+24)>0) body=true;
            if(/^word\/header\d+\.xml$/.test(name) && u32(i+24)<1000000) {
                const offset=u32(i+42);
                const start=offset+30+u16(offset+26)+u16(offset+28);
                const data=bytes.subarray(start,start+u32(i+20));
                const xml=u16(i+10)===8 ? await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : decoder.decode(data);
                dated ||= xml.replace(/<[^>]+>/g,'').includes(iso.replaceAll('-','/'));
            }
            i+=46+u16(i+28)+u16(i+30)+u16(i+32);
        }
        return body && dated;
    }
    const api={reportMatches,namesFor,decide,group,day,shift,targets,platforms,works};
    root.GamingReview=api;
    if(typeof module!=='undefined') module.exports=api;
})(globalThis);
