import { useState, type CSSProperties } from 'react'

const rgbPalette = [['Red','#ff657d'],['Green','#51e5a1'],['Blue','#739fff']] as const
const accentText = 'text-[color:var(--accent-text)]'

const campaigns = [
  { name:'Summer Launch', channel:'Paid Search', status:'Active', spend:8420, impressions:518200, clicks:24960, conversions:872, color:rgbPalette[0][1] },
  { name:'Always-on Retargeting', channel:'Paid Social', status:'Active', spend:4860, impressions:384100, clicks:16840, conversions:514, color:rgbPalette[1][1] },
  { name:'June Newsletter', channel:'Email', status:'Completed', spend:1240, impressions:162400, clicks:10380, conversions:276, color:rgbPalette[2][1] },
  { name:'Brand Awareness', channel:'Display', status:'Paused', spend:3980, impressions:218300, clicks:6120, conversions:180, color:'#c7a2ff' },
]
const paths: Record<string,string> = {
  Overview:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  Campaigns:'m3 10 15-6v14L3 14zm4 5 2 6h3l-2-5M21 9v4',
  Channels:'M12 4v6M5 14v-4h14v4M3 14h4v5H3zm14 0h4v5h-4zM10 2h4v4h-4z',
  'Ad spend':'M3 6h18v13H3zm0 4h18m-14 5h4',
  calendar:'M4 6h16v15H4zm0 5h16M8 3v5m8-5v5',
  export:'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  arrow:'M5 16 16 5M7 5h9v9',
}
function Icon({name}:{name:string}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
const number = (n:number) => Math.round(n).toLocaleString('en-US')
const money = (n:number) => '$'+number(n)
const compact = (n:number) => Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n)
const control = 'min-h-11 rounded-lg border border-[#363947] bg-[#20222b] px-3 text-sm text-[#eeeef5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]'
const panel = 'rounded-xl border border-[#363947] bg-[#20222b]'
const shape = [0.21,0.28,0.24,0.39,0.34,0.53,0.43,0.49,0.44,0.62,0.56,0.75,0.67,0.72,0.64,0.86,0.77,0.91,0.81,0.95]
const date = (ago:number) => { const d = new Date(); d.setDate(d.getDate()-ago); return d.toLocaleDateString('en-US',{month:'short',day:'numeric'}) }
const statuses = ['Active','Paused','Completed','Draft']
const channels = campaigns.map(({channel,color})=>({channel,color}))
type Campaign = typeof campaigns[number] & {id:number; budget:number}
const ratio = (a:number,b:number) => b ? a/b : 0
const csvCell = (value:string|number) => `"${String(value).replace(/^\s*[=+\-@]/, match=>"'"+match).replaceAll('"','""')}"`

export default function App() {
  const [accent,setAccent] = useState<string>(rgbPalette[2][1])
  const rgb = [1,3,5].map(i=>parseInt(accent.slice(i,i+2),16))
  const [view,setView] = useState('Overview')
  const [days,setDays] = useState(30)
  const [channel,setChannel] = useState('All channels')
  const [metric,setMetric] = useState<'clicks'|'conversions'|'impressions'|'spend'>('clicks')
  const [records,setRecords] = useState<Campaign[]>(()=>campaigns.map((c,id)=>({...c,id,budget:[10000,5500,1500,3800][id]})))
  const [query,setQuery] = useState('')
  const [status,setStatus] = useState('All statuses')
  const [sort,setSort] = useState<'spend'|'clicks'|'conversions'>('spend')
  const [editing,setEditing] = useState<Campaign|null>(null)
  const [notice,setNotice] = useState('')
  const chosen = records.filter(c => (channel === 'All channels' || c.channel === channel) && (status==='All statuses'||c.status===status) && c.name.toLowerCase().includes(query.trim().toLowerCase()))
  const rows = chosen.map(c => ({...c, budget:Math.round(c.budget*days/30), spend:Math.round(c.spend*days/30), impressions:Math.round(c.impressions*days/30), clicks:Math.round(c.clicks*days/30), conversions:Math.round(c.conversions*days/30)})).sort((a,b)=>b[sort]-a[sort])
  const sum = (key:'spend'|'impressions'|'clicks'|'conversions') => rows.reduce((a,c)=>a+c[key],0)
  const budget = rows.reduce((a,c)=>a+c.budget,0)
  const shareKey = view==='Ad spend'?'spend':'clicks'
  const shares = channels.map(c=>({...c,value:rows.filter(r=>r.channel===c.channel).reduce((a,r)=>a+r[shareKey],0)})).filter(c=>c.value>0)
  const metrics = [['Impressions',compact(sum('impressions')),'Overview'],['Total clicks',compact(sum('clicks')),'Campaigns'],['Conversions',number(sum('conversions')),'Channels'],['Total ad spend',money(sum('spend')),'Ad spend']]
  const points = shape.map((y,i)=>[i*800/(shape.length-1), sum(metric) ? 205-y*195 : 205])
  const line = points.map(([x,y],i)=>`${i?'L':'M'}${x},${y}`).join(' ')
  const range = `${date(days-1)} – ${date(0)}`
  const exportReport = () => {
    const csv = ['Campaign,Channel,Status,Budget,Spend,Impressions,Clicks,Conversions',...rows.map(c=>[c.name,c.channel,c.status,c.budget,c.spend,c.impressions,c.clicks,c.conversions].map(csvCell).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    const a = document.createElement('a'); a.href=url; a.download=`signal-last-${days}-days.csv`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <div style={{'--accent':accent,'--accent-text':`color-mix(in srgb, ${accent} 40%, white)`} as CSSProperties} className="min-h-screen bg-[#15161e] text-[#f1f1f8] [font-family:Inter,system-ui,sans-serif]">
    <div className="mx-auto grid max-w-[1700px] lg:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-[#363947] bg-[#1a1c25] px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0 lg:py-7">
        <div className="flex items-center gap-3 px-2"><div className="grid size-10 place-items-center rounded-xl bg-[var(--accent-text)] text-[#15161e]"><svg viewBox="0 0 32 32" width="25" aria-hidden="true"><path d="M3 20h6l4-11 5 15 4-10h7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg></div><span className="text-2xl font-bold tracking-tight">signal<span className={accentText}>.</span></span></div>
        <div className="mt-8 hidden px-3 text-xs font-semibold tracking-[.18em] text-[#bdb0a4] lg:block">WORKSPACE</div>
        <nav aria-label="Workspace" className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">{Object.keys(paths).slice(0,4).map(item=><button key={item} onClick={()=>setView(item)} aria-current={view===item?'page':undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-[var(--accent-text)] ${view===item?`bg-[#292c38] ${accentText}`:'text-[#d1ceda] hover:bg-[#252732]'}`}><Icon name={item}/>{item}</button>)}</nav>
        <fieldset className="mt-5 min-w-0 border-t border-[#363947] px-2 pb-5 pt-2">
          <legend className="text-sm font-semibold text-[#d1ceda]">RGB accent</legend>
          <div className="flex flex-wrap gap-1">{rgbPalette.map(([name,color])=><button type="button" key={name} aria-label={`${name} accent`} aria-pressed={accent===color} title={name} onClick={()=>setAccent(color)} className="grid size-11 place-items-center rounded-lg border border-transparent aria-pressed:border-[#9295aa] aria-pressed:bg-[#292c38] focus-visible:outline-2 focus-visible:outline-white"><span className="size-4 rounded-full" style={{backgroundColor:color}}/></button>)}</div>
          <label className="mt-2 flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-[#d1ceda]"><input type="color" aria-label="Custom RGB accent" value={accent} onChange={e=>setAccent(e.target.value)} className="size-11 shrink-0 cursor-pointer rounded-lg border border-[#363947] bg-[#20222b] p-2 focus-visible:outline-2 focus-visible:outline-white"/><span>Custom<output className="block tabular-nums">{rgb.join(' / ')}</output></span></label>
        </fieldset>
        <div className="mt-auto hidden items-center gap-3 border-t border-[#37332f] px-2 pt-5 lg:flex"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#3d3029] text-sm font-semibold text-[#ffc2a4]">S</div><div><div className="text-sm font-semibold">Studio North</div><div className="text-sm text-[#c3b5a8]">Demo workspace</div></div></div>
      </aside>
      <main className="min-w-0 px-4 pb-8 pt-5 sm:px-7 lg:px-8">
        <div aria-hidden="true" className="mb-3 h-1 rounded-full bg-linear-to-r from-[#ff657d] via-[#51e5a1] to-[#739fff]"/>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#37332f] pb-4"><div className="text-sm text-[#c3b5a8]">Workspace <span className="px-2">/</span> <span className="text-[#f7eee5]">{view}</span></div><button onClick={exportReport} className={`${control} flex items-center gap-2 hover:bg-[#302a26]`}><Icon name="export"/> Export report</button></header>
        <section className="my-6 flex flex-wrap items-end justify-between gap-4">
          <div><div className={`mb-2 flex items-center gap-2 text-xs font-semibold tracking-[.18em] ${accentText}`}><span className="size-2 rounded-full bg-current"/> MARKETING INTELLIGENCE</div><h1 className="text-4xl font-semibold tracking-[-.045em] sm:text-5xl">{view === 'Overview' ? 'Performance overview' : view}</h1><p className="mt-2 text-sm text-[#c3b5a8]">{({Overview:'Track how your marketing is performing across every channel.',Campaigns:'Compare results across your marketing campaigns.',Channels:'See which channels are driving traffic and conversions.','Ad spend':'Review how your budget is distributed across campaigns.'})[view]}</p></div>
          <div className="flex flex-wrap gap-2"><select aria-label="Channel" className={control} value={channel} onChange={e=>setChannel(e.target.value)}><option>All channels</option>{campaigns.map(c=><option key={c.channel}>{c.channel}</option>)}</select><div className="relative"><span className="pointer-events-none absolute left-3 top-3 text-[#d5c4b6]"><Icon name="calendar"/></span><select aria-label="Date range" className={`${control} pl-9`} value={days} onChange={e=>setDays(+e.target.value)}>{[7,30,90].map(d=><option key={d} value={d}>Last {d} days</option>)}</select></div></div>
        </section>
        <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">{metrics.map(([label,value,icon],i)=><article key={label} className={`${panel} p-4`}><div className="flex items-center justify-between gap-2 text-sm text-[#d1ceda]">{label}<span className="rounded-md bg-[#2b2e3b] p-1.5" style={{color:i<3?rgbPalette[i][1]:'var(--accent-text)'}}><Icon name={icon}/></span></div><div className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{value}</div><div className="mt-1 text-sm text-[#c0becd]">{range}</div></article>)}</section>
        <section aria-label="Efficiency and budget" className={`${panel} mt-4 grid grid-cols-2 gap-4 p-4 sm:grid-cols-4 sm:p-5`}>
          {[['Click-through rate',sum('impressions')?`${(ratio(sum('clicks'),sum('impressions'))*100).toFixed(2)}%`:'—'],['Conversion rate',sum('clicks')?`${(ratio(sum('conversions'),sum('clicks'))*100).toFixed(2)}%`:'—'],['Cost per conversion',sum('conversions')?`$${ratio(sum('spend'),sum('conversions')).toFixed(2)}`:'—'],['Budget used',budget?`${Math.round(ratio(sum('spend'),budget)*100)}%`:'—']].map(([label,value])=><div key={label}><div className="text-sm text-[#c3b5a8]">{label}</div><div className="mt-1 text-xl font-semibold text-[#ffab86]">{value}</div></div>)}
        </section>
        {view==='Ad spend'&&<section className={`${panel} mt-4 p-5`}><h2 className="text-lg font-semibold">Campaign budget pacing</h2><p className="mt-1 text-sm text-[#c3b5a8]">{money(sum('spend'))} spent of {money(budget)} planned for {range}</p><ul className="mt-4 grid gap-4 sm:grid-cols-2">{rows.map(c=><li key={c.id}><div className="flex flex-wrap justify-between gap-1 text-sm"><span>{c.name}</span><span className={c.spend>c.budget?'text-[#ffab86]':'text-[#c3b5a8]'}>{money(c.spend)} / {money(c.budget)}{c.spend>c.budget?' · Over budget':''}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#37332f]"><div className="h-full rounded-full bg-[#ff864f]" style={{width:`${c.budget?Math.min(100,ratio(c.spend,c.budget)*100):c.spend?100:0}%`}}/></div></li>)}</ul>{!rows.length&&<p className="mt-3 text-sm">No campaigns match these filters.</p>}</section>}
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,2.25fr)_minmax(250px,1fr)]">
          <section className={`${panel} min-w-0 p-4 sm:p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">Performance trend</h2><p className="mt-1 text-sm text-[#c3b5a8]">Illustrative {metric} over the selected period{metric==='spend'?' (USD)':''}</p></div><select aria-label="Trend metric" className={control} value={metric} onChange={e=>setMetric(e.target.value as typeof metric)}>{['Clicks','Conversions','Impressions','Spend'].map(m=><option key={m} value={m.toLowerCase()}>{m}</option>)}</select></div>
            <div className="mt-5 flex gap-3"><div className="flex h-[180px] flex-col justify-between text-right text-xs text-[#c3b5a8] sm:h-[205px]">{[1,.75,.5,.25,0].map(f=><span key={f}>{compact(Math.ceil(sum(metric)*.1*f))}</span>)}</div><div className="min-w-0 flex-1"><svg className="h-[180px] w-full overflow-visible sm:h-[205px]" viewBox="0 0 800 205" preserveAspectRatio="none" role="img" aria-label={`Illustrative ${metric} trend for ${range}`}><defs><linearGradient id="area" x2="0%" y2="100%"><stop stopColor="var(--accent)" stopOpacity=".32"/><stop offset="1" stopColor="var(--accent)" stopOpacity=".015"/></linearGradient></defs>{[5,54,103,152,201].map(y=><path key={y} d={`M0 ${y}H800`} stroke="#363947" strokeDasharray="4 5" vectorEffect="non-scaling-stroke"/>)}<path d={`${line} L800 205 H0 Z`} fill="url(#area)"/><path d={line} fill="none" stroke="var(--accent-text)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg><div className="mt-3 flex justify-between gap-2 text-xs text-[#c3b5a8]">{[1,.67,.33,0].map(f=><span key={f}>{date(Math.round((days-1)*f))}</span>)}</div></div></div>
          </section>
          <section className={`${panel} p-4 sm:p-5`}><h2 className="text-lg font-semibold">{view==='Ad spend'?'Spend by channel':'Clicks by channel'}</h2><p className="mt-1 text-sm text-[#c3b5a8]">Share of selected {shareKey}</p><div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-[#37332f]" aria-hidden="true">{shares.map(c=><div key={c.channel} style={{background:c.color,flex:c.value}}/>)}</div><ul className="mt-3 divide-y divide-[#37332f]">{shares.map(c=><li key={c.channel} className="flex items-center justify-between gap-2 py-3 text-sm"><span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{background:c.color}}/>{c.channel}</span><span className="font-medium text-[#e9dcd0]">{Math.round(ratio(c.value,sum(shareKey))*100)}%</span></li>)}</ul>{!shares.length&&<p className="mt-3 text-sm text-[#c3b5a8]">No {shareKey} in this selection.</p>}</section>
        </div>
        <section className={`${panel} mt-4 overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5"><div><h2 className="text-lg font-semibold">Campaign performance</h2><p className="mt-1 text-sm text-[#c3b5a8]">{rows.length} {rows.length===1?'campaign':'campaigns'} · Sample data</p></div>{view==='Overview'&&<button className={`${control} flex items-center gap-2`} onClick={()=>setView('Campaigns')}>View campaigns <Icon name="arrow"/></button>}</div>
          <div className="flex flex-wrap gap-2 px-4 pb-4 sm:px-5">
            <input className={`${control} min-w-0 grow sm:grow-0`} type="search" aria-label="Search campaigns" placeholder="Search campaigns" value={query} onChange={e=>setQuery(e.target.value)}/>
            <select className={control} aria-label="Campaign status" value={status} onChange={e=>setStatus(e.target.value)}>{['All statuses',...statuses].map(s=><option key={s}>{s}</option>)}</select>
            <select className={control} aria-label="Sort campaigns" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="spend">Highest spend</option><option value="clicks">Most clicks</option><option value="conversions">Most conversions</option></select>
            <button className="min-h-11 rounded-lg bg-[#ff864f] px-4 text-sm font-semibold text-[#21170f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff925e]" onClick={()=>{setNotice('');setEditing({id:Date.now(),name:'',...channels[0],status:'Draft',budget:0,spend:0,impressions:0,clicks:0,conversions:0})}}>+ New campaign</button>
          </div>
          <p role="status" className={notice?'px-5 pb-4 text-sm text-[#a2e5be]':'sr-only'}>{notice}</p>
          {editing&&<form className="grid gap-3 border-t border-[#37332f] bg-[#262320] p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={e=>{e.preventDefault();if(!editing.name.trim())return;const exists=records.some(c=>c.id===editing.id);const updated={...editing,name:editing.name.trim()};setRecords(prev=>exists?prev.map(c=>c.id===updated.id?updated:c):[...prev,updated]);setNotice(exists?'Campaign updated for this session.':'Campaign created for this session.');setEditing(null);setQuery('');setStatus('All statuses');setChannel('All channels')}}>
            <div className="sm:col-span-2 lg:col-span-4"><h3 className="font-semibold">{records.some(c=>c.id===editing.id)?'Edit campaign':'New campaign'}</h3><p className="text-sm text-[#c3b5a8]">Budget is a 30-day amount. Changes last until you reload.</p></div>
            <label className="grid gap-1 text-sm">Campaign name<input autoFocus required maxLength={80} className={`${control} w-full`} value={editing.name} onChange={e=>{e.target.setCustomValidity(e.target.value.trim()?'':'Enter a campaign name.');setEditing({...editing,name:e.target.value})}}/></label>
            <label className="grid gap-1 text-sm">Channel<select className={control} value={editing.channel} onChange={e=>setEditing({...editing,...channels.find(c=>c.channel===e.target.value)!})}>{channels.map(c=><option key={c.channel}>{c.channel}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Status<select className={control} value={editing.status} onChange={e=>setEditing({...editing,status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Budget (USD)<input required type="number" min="0" max="100000000" className={`${control} w-full`} value={editing.budget} onChange={e=>setEditing({...editing,budget:+e.target.value})}/></label>
            <div className="flex flex-wrap gap-2 sm:col-span-2"><button className={control} type="submit">Save campaign</button><button className={control} type="button" onClick={()=>setEditing(null)}>Cancel</button></div>
          </form>}
          <table className="w-full text-left text-sm"><thead className="border-y border-[#37332f] bg-[#262320] text-[#d5c8bc]"><tr>{['Campaign','Channel','Status','Spend','Clicks','Conversions'].map((h,i)=><th key={h} scope="col" className={`px-3 py-3 font-medium sm:px-5 ${i===1||i===4?'hidden md:table-cell':i===5?'hidden sm:table-cell':''}`}>{h}</th>)}</tr></thead><tbody className="divide-y divide-[#37332f]">{rows.map(c=><tr key={c.id}><th scope="row" className="px-3 font-medium sm:px-5"><button className="min-h-11 max-w-full break-all rounded text-left text-[#ffab86] hover:underline focus-visible:outline-2 focus-visible:outline-[#ff925e]" aria-label={`Edit ${c.name}`} onClick={()=>{setNotice('');setEditing(records.find(r=>r.id===c.id)!)}}>{c.name}</button><span className="mb-2 block font-normal text-[#c3b5a8] md:hidden">{c.channel}</span></th><td className="hidden px-5 text-[#d5c8bc] md:table-cell">{c.channel}</td><td className="px-3 sm:px-5"><span className={`inline-block rounded-full px-2 py-1 text-xs ${c.status==='Active'?'bg-[#263b31] text-[#a2e5be]':c.status==='Paused'?'bg-[#433322] text-[#f4cb98]':'bg-[#372e47] text-[#e1cafa]'}`}>{c.status}</span></td><td className="px-3 sm:px-5">{money(c.spend)}</td><td className="hidden px-5 md:table-cell">{number(c.clicks)}</td><td className="hidden px-5 sm:table-cell">{number(c.conversions)}</td></tr>)}</tbody></table>
          {!rows.length&&<p className="p-5 text-sm text-[#c3b5a8]">No campaigns match your filters. Try another search or channel.</p>}
        </section>
      </main>
    </div>
  </div>
}
