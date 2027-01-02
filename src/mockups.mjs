// Run from the repository root with Playwright and a Chromium installation.
import {createRequire} from 'node:module'; const {chromium}=createRequire(import.meta.url)('playwright')
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-gpu']})
const page=await browser.newPage({viewport:{width:1800,height:1200}})
const names=['luma','puls','seve']
for(const [i,name] of names.entries()){
const art='data:image/webp;base64,'+fs.readFileSync('assets/film'+(2*i+1)+'.webp').toString('base64')
const sites=[
`<div class="luma"><img src="${art}"><nav><b>Luma</b><span>Exposities　　 Kunstenaars　　 Bezoek <u></u></span></nav><article>LICHTKUNST　 /　 ONLINE EXPO<h1>Vang het<br><i>licht.</i></h1><strong>Stap naar binnen　 <u></u></strong></article><footer>Nu te zien　　<em>Breking</em><span>01　——　05　　 ←　 →</span></footer></div>`,
`<div class="puls"><nav><b>PULS<span>&bull;</span></b><span>Agenda　　 Podium　　 Info　　 <strong>Tickets <u></u></strong></span></nav><section><main>VR 18 JUN　 /　 GROTE ZAAL<h1>NACHT<br>DIENST</h1><b>Elektronisch　 /　 23.00 uur</b></main><img src="${art}"></section><footer>BINNENKORT　　<span>24 JUN　　KORAAL</span><span>02 JUL　　ONDERSTROOM</span> <u></u></footer></div>`,
`<div class="seve"><nav><span>Collectie　　 Atelier</span><b>Sève</b><span>Zoeken　　 Tas (0)</span></nav><section><img src="${art}"><main>OBJECTEN IN HARS<h1>Laag voor<br><i>laag.</i></h1><strong>Ontdek de collectie　<u></u></strong></main></section><footer>Vormstudie Nº 03<span>Hars　 /　 Pistache</span><span>←　　 →</span></footer></div>`]
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;font:22px Arial,sans-serif;background:radial-gradient(ellipse at 48% 42%,#eeeefe 0%,${['#a7a5bc','#b4a9af','#a1b5b4'][i]} 58%,#686877 100%);height:1200px;overflow:hidden}
.shadow{position:absolute;left:8%;width:84%;height:34px;background:#100d24;top:1103px;filter:blur(19px);border-radius:100%}
.lid{position:absolute;left:190px;top:77px;width:1420px;height:996px;border-radius:49px 49px 23px 23px;background:linear-gradient(112deg,#eee,#a4a5aa 11%,white 43%,#8d8e94 85%,white);padding:6px;box-shadow:0 0 0 1px #666,0 2px 6px #0005}
.black{background:linear-gradient(#080809 94%,#1a1a1c 95%,#222);border-radius:44px 44px 17px 17px;height:100%;padding:23px}
.screen{background:radial-gradient(ellipse at 5% 90%,#84bdcf,transparent 58%),radial-gradient(ellipse at 95% 38%,#8572c8,transparent 55%),linear-gradient(155deg,#b7b4cb,#44355b 43%,#11101f);height:910px;border-radius:23px 23px 0 0;overflow:hidden;position:relative}
.bar{font:600 14px/32px Arial;padding:0 23px;color:#141418;background:#fffd;display:flex;justify-content:space-between}
.notch{position:absolute;top:0;left:50%;transform:translateX(-50%);width:164px;height:31px;background:radial-gradient(circle,#304058 0 2px,#111 4px,#080809 8px);border-radius:0 0 10px 10px}
.window{width:1250px;margin:26px auto 0;border-radius:13px;overflow:hidden;box-shadow:0 18px 50px #110c2288}
.tools{background:#29282e;display:flex;align-items:center;justify-content:space-between;height:52px;color:#c3becb;padding:0 21px;font:22px Arial}
.tools small{font-size:14px;width:46%;text-align:center;background:#403f46;padding:7px;border-radius:7px;margin-right:44px}
.tools b{display:inline-block;width:12px;height:12px;border-radius:100%;background:#ff655c;box-shadow:20px 0 #fbc14b,40px 0 #53c757;margin-right:66px}
.dock{display:flex;gap:10px;width:fit-content;margin:11px auto;background:#ffffff40;padding:7px 10px;border-radius:17px;border:1px solid #fff4}
.dock span{width:37px;height:37px;display:grid;place-items:center;border-radius:10px;color:white;font:700 23px Arial;box-shadow:inset 0 2px 3px #fff5,0 1px 2px #1115}
.base{position:absolute;width:1620px;height:43px;top:1069px;left:90px;background:linear-gradient(90deg,#73747a,#fff 1%,#c9c8c8 2%,#e0e0e2 8%,#fff 48%,#e3e3e5 76%,#aeafb0 97%,#fff 99%,#777);border-radius:4px 4px 34px 34px;box-shadow:inset 0 -7px 7px #0005,0 3px 1px #444}
.base:before{content:'';display:block;margin:auto;width:300px;height:21px;border-radius:0 0 22px 22px;background:linear-gradient(90deg,#999,#e1e1e1 7%,#ddd 94%,#999)}
.base:after{content:'';display:block;margin:23px 90px;width:135px;height:7px;border-radius:0 0 10px 10px;background:#292929;box-shadow:1305px 0 #292929}
.window>div:last-child{height:716px;position:relative;overflow:hidden}
nav,footer{display:flex;justify-content:space-between;align-items:center;position:relative;z-index:2;padding:0 55px;height:112px;font-size:21px}
footer{position:absolute;bottom:0;width:100%;height:85px}
h1{margin:0;font-weight:400}section{display:flex}img{object-fit:cover}strong{font-weight:500}
.luma{background:#0a0522;color:#fff}.luma img{position:absolute;right:-110px;width:900px;height:900px;top:-85px;mask-image:linear-gradient(90deg,transparent,#000 25%)}.luma nav b{font:54px Georgia;letter-spacing:-3px}
article{position:absolute;top:165px;left:55px;font:17px Arial;letter-spacing:3px;color:#d4cbff}.luma h1{font:132px/.9 Georgia;letter-spacing:-7px;color:white;margin:28px 0 46px}.luma h1 i{color:#c6bbff}.luma strong,.seve strong{font:23px Arial;letter-spacing:0;border-bottom:1px solid;padding-bottom:8px}.luma footer{justify-content:flex-start;background:#0a0522bb}.luma footer span{margin-left:auto}
.puls{color:#151012;background:#f9f6ed}.puls nav{font-weight:bold;height:100px;padding:0 37px}.puls nav b{font:bold 58px Arial;letter-spacing:-5px}.puls nav b span{color:#ff5428;margin-left:10px}.puls strong{background:#141111;color:white;padding:13px 25px}.puls section{background:#ff552a;height:528px;overflow:hidden}.puls main{padding:42px 0 0 37px;width:52%;font:bold 22px Arial;z-index:1}.puls h1{font:bold 153px/.83 Arial;letter-spacing:-12px;margin:52px 0 46px}.puls img{width:48%}.puls footer{font:bold 21px Arial;padding:0 37px}
.seve{background:#f4f3e7;color:#12382d}.seve nav{height:101px}.seve nav b{font:italic 59px Georgia;letter-spacing:-3px}.seve section{height:536px}.seve img{width:53%}.seve main{padding:85px 45px;font-size:17px;letter-spacing:3px}.seve h1{font:102px/.95 Georgia;letter-spacing:-5px;margin:40px 0 64px}.seve footer{font:20px Georgia;height:79px}
u{display:inline-block;width:.58em;height:.58em;border-top:.09em solid;border-right:.09em solid;position:relative}u:before{content:"";position:absolute;top:-.04em;right:0;width:.76em;height:.09em;background:currentColor;transform-origin:100% 50%;transform:rotate(-45deg)}</style><div class="shadow"></div><div class="lid"><div class="black"><div class="screen"><div class="bar">◈　 Browser　　 Archief　 Wijzig　 Weergave<span>◒　 ◉　 ▰　　 10:24</span></div><div class="notch"></div><div class="window"><div class="tools"><span><b></b>‹　 ›</span><small>${name}.studio</small><span>⇧　＋　▢</span></div>${sites[i]}</div><div class="dock">${['#2687ed','#094ccd','#11a9cb','#f06836','#837ada','#26ba75','#4b82ed','#ffbf22','#da4381','#585466','#f4f4fa'].map((col,k)=>'<span style="background:'+col+'">'+['◡','✦','➤','♫','◇','◌','✉','▤','✿','⚙','♢'][k]+'</span>').join('')}</div></div></div></div><div class="base"></div>`)
await page.screenshot({path:'assets/'+name+'-laptop.jpg',quality:94})
}
await browser.close()
