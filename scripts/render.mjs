import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {metrics} from './data.mjs'

const c=JSON.parse(fs.readFileSync('profile/config.json'))
const d=metrics(c.login)
const avatar=await sharp('profile/avatar.jpg').resize(40,40).greyscale().raw().toBuffer()
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const letters={B:[30,17,17,30,17,17,30],U:[17,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],A:[14,17,17,31,17,17,17],K:[17,18,20,24,20,18,17]}
const preview=[]
for(const mode of ['dark','light']){
 const dark=mode==='dark'
 const [bg,line,ink,dim,...p]=(dark?'100B1D 352451 F6F0FF B7A6D4 24183C 492578 7340BC 995AFF C098FF':'FAF7FF DCCEF4 211333 695783 EDE5FA D5BDFB B28AF4 8751DC 6226B6').split(' ').map(x=>'#'+x)
 const accent=p[4]
 const box=(x,y,w,h,color,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
 const txt=(x,y,s,size=24,color=ink,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
 const motion=(body,delay=0,kind='pop')=>`<g class="${kind}" style="animation-delay:${delay.toFixed(2)}s">${body}</g>`
 const title=s=>box(38,36,16,16,accent)+txt(70,54,s,28)
 const strokes={
   Sql:'M3 5C3 1 21 1 21 5S3 9 3 5V19C3 23 21 23 21 19V5M3 12C3 16 21 16 21 12',
   Svg:'M3 16L12 4L21 16ZM2 15H5V18H2ZM19 15H22V18H19ZM10 2H14V6H10Z',
   Vscode:'M3 7L6 5L17 14V3L22 5V19L17 21L6 12L3 10ZM3 17L17 3M3 17L6 19L17 10',
   Canvas:'M2 4H22V20H2ZM2 18L9 11L14 16L17 13L22 18M16 8A1 1 0 1 0 18 8A1 1 0 1 0 16 8',
   Sharp:'M8 2L5 22M19 2L16 22M2 8H22M2 16H22',
   Actions:'M2 2H12V12H2ZM6 5L9 7L6 9ZM7 12V18H13M13 14H22V22H13ZM15 18L17 20L20 16'
 }
 const icon=(slug,x,y,size)=>strokes[slug]?`<path transform="translate(${x} ${y}) scale(${size/24})" fill="none" stroke="${accent}" stroke-width="1.7" stroke-linejoin="round" d="${strokes[slug]}"/>`:`<path transform="translate(${x} ${y}) scale(${size/24})" fill="${accent}" d="${icons['si'+slug].path}"/>`
 const out='cards/violet/'+mode
 fs.mkdirSync(out,{recursive:true})
 let md='',html=''
 async function card(id,h,body,alt,width=100,url=''){
   const w=width===100?1280:width===49?630:300
   const chars=[...body.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join('')+'&<>'
   const face=await subset(font,chars,{targetFormat:'woff2'})
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${esc(alt)}</title>
<style>\n.noise{opacity:0}
@font-face{font-family:Jet;src:url(data:font/woff2;base64,${face.toString('base64')})}
text{font-family:Jet,monospace}
@media(prefers-reduced-motion:no-preference){
g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both}
g.noise{animation-name:noise;opacity:0}@keyframes noise{0%,5%{opacity:.85}10%,100%{opacity:0}}g.flip{animation-name:flip}g.drop{animation-name:drop}g.glow{animation-name:glow}
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.3)}4%,91%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}5%,91%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-25px)}4%,91%{opacity:1;transform:translateY(0)}}
@keyframes glow{0%,96%,100%{opacity:0}4%,91%{opacity:1}12%,20%{filter:none}16%{filter:brightness(1.5)}}
}
</style>
<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="26" fill="${bg}" stroke="${line}" stroke-width="2"/>
${body}</svg>`
   fs.writeFileSync(out+'/'+id+'.svg',svg)
   const picture=`<picture><source media="(prefers-color-scheme: dark)" srcset="./cards/violet/dark/${id}.svg"><img width="${width}%" alt="${esc(alt)}" src="./cards/violet/light/${id}.svg"></picture>`
   md+=(url?`<a href="${esc(url)}">${picture}</a>`:picture)+'\n'
   html+=`<img width="${width}%" src="${out}/${id}.svg"> `
 }
 const shades=(dark?'24183c 39205f 582397 7931d8 a25bff ca95ff f4ddff':'ede5fa d8c1ff bc91fc 9957ef 722ec1 4c1989 2a0b54').split(' ')
 const eye=repeat(40,x=>motion(repeat(40,y=>box(41+x*8.5,41+y*8.5,7.4,7.4,'#'+shades[Math.min(6,Math.floor(Math.sqrt(avatar[y*40+x]/155)*7))],1.5)),x*.017))
 const name=repeat(29,x=>repeat(7,y=>{
   const on=letters[c.name[Math.floor(x/6)]][y] & (16>>(x%6))
   const sq=color=>box(461+x*26,104+y*26,22,22,color,5)
   return sq(p[0])+motion(sq(p[(x*7+y*11+x*y)%4]),x*.035,'noise')+(on?motion(sq(accent),.35+x*.04,'glow'):'')
 }))
 await card('header',420,eye+name+txt(462,75,'@'+c.login,26,accent)+txt(1212,75,d.followers+' followers',22,dim,'end')+txt(462,345,c.role,32)+txt(1212,345,c.location,25,dim,'end'),c.name+' · '+c.role+' · '+c.location)
 await card('about',108+c.log.length*57,title('git log --graph')+c.log.map(([date,msg],i)=>{
   const y=109+i*57
   return motion((i?box(45,y-64,4,57,p[2]):'')+box(38,y-16,18,18,accent,6)+txt(83,y,createHash('sha1').update(msg).digest('hex').slice(0,7),23,accent)+txt(210,y,msg,24)+(!i?txt(823,y,'(HEAD -> main)',21,accent):'')+txt(1235,y,date,22,dim,'end'),i*.32,'drop')
 }).join(''),'About Burak · '+c.log.map(l=>l[1]).join(' · '))
 for(const [id,label,items] of [['skills','Languages & markup',c.languages],['stack','Frameworks & tools',c.stack]]){
 await card(id,80+Math.ceil(items.length/8)*150,title(label)+items.map((s,i)=>{
   const x=36+i%8*152,y=81+Math.floor(i/8)*150
   const slug=s[0].toUpperCase()+s.slice(1).toLowerCase().replace('.','dot').replace(' ','')
   return motion(box(x,y,138,133,p[0],15)+icon(slug,x+43,y+22,52)+txt(x+69,y+109,s,s.length>10?17:19,ink,'middle'),i*.08,'flip')
 }).join(''),items.join(', '))
 }

 const labels=['Commits','PRs','Issues','Stars','Repos']
 await card('stats',412,title('GitHub stats')+d.stats.map((v,i)=>{
   const x=86+114*i,n=Math.ceil(10*Math.log1p(v)/Math.log1p(Math.max(1,...d.stats)))
   return repeat(10,j=>box(x-34,304-20*j,68,15,p[0])+(j<n?motion(box(x-34,304-20*j,68,15,p[2+Math.floor(j/4)]),j*.09+i*.1,'drop'):''))+txt(x,308-n*20,v,27,ink,'middle')+txt(x,358,labels[i],21,dim,'middle')
 }).join('')+txt(315,390,'Activity · past year   /   Stars & repos · total',17,dim,'middle'),labels.map((l,i)=>l+' '+d.stats[i]).join(', '),49)
 const colors=[accent,p[3],p[2],dim,ink]
 const cells=d.langs.flatMap(([,v],i)=>Array(v).fill(colors[i%5]))
 await card('languages',412,title('Public code by language')+repeat(100,i=>motion(box(38+i%10*28,94+Math.floor(i/10)*28,24,24,cells[i]||p[0]),i*.015))+d.langs.slice(0,5).map(([s,v],i)=>box(350,117+i*48,16,16,colors[i])+txt(380,133+i*48,s,21)+txt(594,133+i*48,v+'%',21,accent,'end')).join('')+txt(350,360,'1 square = 1%',20,dim),d.langs.map(([s,v])=>s+' '+v+'%').join(', '),49)
 const dates=a=>a.length?a[0].date.slice(5)+' / '+a.at(-1).date.slice(5):'—'
 const graph=d.days.map((day,i)=>{
   const x=38+Math.floor((i+d.days[0].weekday)/7)*16,y=125+day.weekday*16
   const k=d.best.indexOf(day)
   return (day.date.endsWith('-01')&&x<840?txt(x,107,new Date(day.date).toLocaleString('en',{month:'short',timeZone:'UTC'}),17,dim):'')+
    motion(box(x,y,13,13,p[Math.min(3,day.contributionCount)],3),i*.002)+(k>=0?motion(box(x,y,13,13,accent,3),.85+k*1.3/d.best.length,'glow'):'')
 }).join('')
 await card('activity',300,title('Contributions')+graph+txt(38,273,d.days[0].date+'  /  '+d.days.at(-1).date,20,dim)+box(655,257,15,15,accent)+txt(682,272,'Longest streak',20,dim)+[['Total',d.total,'365 days'],['Current',d.current.length,dates(d.current)],['Longest',d.best.length,dates(d.best)]].map(([s,n,date],i)=>txt(923,85+i*76,s,23,dim)+txt(1234,85+i*76,n,30,accent,'end')+txt(1234,112+i*76,date,18,dim,'end')).join(''),d.total+' contributions · Current streak '+d.current.length+' · Longest '+d.best.length)
 await card('projects',90,title('Selected projects')+txt(1236,53,'~/'+c.login,22,dim,'end'),'Selected projects')
 for(const [repo,heading,desc,lang,...tags] of c.projects){
   await card('repo-'+repo,238,motion(icon('Github',34,31,35)+txt(86,60,repo,32)+txt(595,60,'↗',32,accent,'end'),0,'drop')+txt(34,111,heading,25)+txt(34,149,desc,19,dim)+box(35,191,15,15,'#f1c40f',8)+txt(63,206,lang,20)+tags.map((t,i)=>motion(box(310+145*i,178,137,40,p[0],10)+txt(378+145*i,205,t,19,accent,'middle'),.25+i*.2)).join(''),repo+' · '+heading,49,'https://github.com/'+c.login+'/'+repo)
 }
 await card('gallery',90,title('Axify examples')+txt(1236,53,'PNG previews',22,dim,'end'),'Axify example gallery')
 for(const [id,label,description] of c.examples){
   const glyphs={
     welcome:[0,31,17,27,21,17,31], 'level-up':[4,14,31,4,4,4,4],
     leaderboard:[0,4,4,20,20,21,21], stats:[0,1,3,6,12,24,31]
   }
   const mark=repeat(35,i=>motion(box(35+i%5*13,31+Math.floor(i/5)*13,10,10,glyphs[id][Math.floor(i/5)]&(16>>(i%5))?accent:p[0],2),i*.025))
   await card('example-'+id,154,mark+txt(133,65,label,30)+txt(588,65,'↗',30,accent,'end')+txt(133,107,description,18,dim),label+' · '+description,49,'https://github.com/'+c.login+'/axify/blob/main/assets/previews/'+id+'.png')
 }
 for(const [label,slug,url] of c.links){
   await card('link-'+label,96,motion(icon(slug,68,30,36)+txt(124,57,label,25),.15,'flip'),label,23,url)
 }
 await card('footer',150,txt(38,58,'$ git push origin main',26)+motion(txt(1240,58,'Everything up-to-date',23,accent,'end'),1.6,'drop')+repeat(52,i=>motion(box(39+i*23.2,89,19,19,p[2+Math.floor(i/18)]),i*.03)),'git push origin main · Everything up-to-date')
 preview.push(`<section style="background:${dark?'#0d1117':'white'}">${html}</section>`)
 fs.writeFileSync('README.md','<p align="center">\n'+md+'</p>\n')
}
fs.writeFileSync('preview.html','<meta charset="utf-8"><style>section{max-width:850px;margin:auto;padding:25px;text-align:center}img{margin-bottom:8px}</style>'+preview.join(''))
