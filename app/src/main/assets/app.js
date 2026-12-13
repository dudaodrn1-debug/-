const FPS=5,TICK=1000/FPS,FOUR=14400000,MAX=6,KEY='mulmeong-core-v3';
const zones=[
{name:'하천 하류',text:'유속이 느려지고 모래와 수초가 늘어나는 민물 구역입니다.',env:'담수 · 완만한 흐름 · 수초',food:'플랑크톤 · 수서곤충 · 작은 새우',chain:'조류 → 수서곤충 → 송사리 → 농어'},
{name:'강어귀 기수대',text:'강의 민물과 바닷물이 섞이며 어린 생물의 성장장이 됩니다.',env:'변동 염도 · 탁한 물 · 조류',food:'플랑크톤 · 새우 · 갯지렁이',chain:'플랑크톤 → 새우 → 송사리 → 숭어'},
{name:'갯벌·펄바닥',text:'조수에 따라 환경이 바뀌고 바닥 먹이생물이 풍부합니다.',env:'기수 · 펄 · 조수 변화',food:'갯지렁이 · 조개 · 게',chain:'유기물 → 갯지렁이 → 망둥어 → 농어'},
{name:'해초밭',text:'해초가 은신처와 산란장을 제공하는 얕은 연안입니다.',env:'연안 · 풍부한 산소 · 해초',food:'부착조류 · 작은 갑각류',chain:'해조류 → 새우 → 멸치 → 고등어'},
{name:'암초 연안',text:'바위 틈과 그늘이 많아 정착성 생물이 생활합니다.',env:'연안 · 암반 · 파도',food:'갑각류 · 치어 · 연체동물',chain:'플랑크톤 → 소형어 → 볼락 → 능성어'},
{name:'외해 표층',text:'넓은 바다의 표층으로 회유성 무리가 긴 거리를 이동합니다.',env:'고염도 · 강한 빛 · 해류',food:'크릴 · 멸치 · 정어리',chain:'식물플랑크톤 → 크릴 → 멸치 → 참치'}];
const feedEvents=['수서곤충 유충을 발견해 빠르게 삼켰습니다','작은 새우 무리를 뒤쫓아 한 마리를 사냥했습니다','수초 표면의 작은 먹이를 뜯어 먹었습니다','플랑크톤이 모인 물살을 따라 이동합니다'];
const chatEvents=['🐣 어느 사용자의 송사리에게 새끼가 태어났습니다','🌊 외해에서 정어리 무리가 발견됐습니다','🦐 새우 무리가 해초밭으로 이동했습니다','🐟 어린 숭어가 강어귀에 도착했습니다','🌿 하천 하류의 먹이생물량이 회복됐습니다'];
const today=()=>new Date().toLocaleDateString('en-CA'),saved=JSON.parse(localStorage.getItem(KEY)||'{}');
let state={day:today(),ads:0,activeUntil:0,growth:28,distance:0,zone:1,...saved};if(state.day!==today()){state.day=today();state.ads=0}
const $=s=>document.querySelector(s),fish=$('#fish'),toast=$('#toast'),tiles=$('#tiles');
let x=.20,y=.39,vx=.004,vy=.0015,phase=0,last=0,lastFeed=0,lastChat=0,chatIndex=0;
for(let i=0;i<3;i++){const t=document.createElement('div');t.className='tile';t.dataset.slot=i;t.style.backgroundPosition=`${25+i*27}% center`;t.style.filter=`saturate(${.86+i*.1}) brightness(${.9+i*.035})`;tiles.appendChild(t)}
const tileEls=[...document.querySelectorAll('.tile')];
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function left(){return Math.max(0,state.activeUntil-Date.now())}
function format(ms){const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`}
function zone(){return zones[state.zone%zones.length]}
function zoneUI(){const z=zone();$('#zoneButton').textContent=z.name;$('#zoneTitle').textContent=z.name;$('#zoneText').textContent=z.text;$('#zoneEnv').textContent=z.env;$('#zoneFood').textContent=z.food;$('#zoneChain').textContent=z.chain}
function ui(){const ms=left();$('#timeLeft').textContent=format(ms);$('#adCount').textContent=state.ads;$('#growthBar').style.width=Math.min(100,state.growth)+'%';$('#stage').textContent=state.growth<35?'치어기':state.growth<70?'성장기':'성체기';$('#rewardButton').disabled=state.ads>=MAX;$('#rewardButton').innerHTML=state.ads>=MAX?'오늘 광고를 모두 봤습니다':'<span>▶</span> 광고 보고 4시간 생태 활성화'}
function showFeed(){const el=$('#feed');el.textContent='먹이활동 · '+feedEvents[Math.floor(Math.random()*feedEvents.length)];el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function advanceZone(){state.zone=(state.zone+1)%zones.length;zoneUI();$('#event').textContent=zone().name+'에 진입했습니다';save()}
function step(ts){if(document.hidden)return;if(ts-last<TICK){requestAnimationFrame(step);return}last=ts;phase+=.16;x+=vx;y+=vy;state.distance+=.055;if(state.distance>=100){state.distance-=100;advanceZone()}const px=(state.distance/100)*innerWidth;tileEls.forEach((t,i)=>{let pos=i*innerWidth-px;while(pos<-innerWidth)pos+=innerWidth*3;t.style.transform=`translate3d(${pos}px,${Math.sin(phase*.12+i)*2}px,0) scale(1.07)`});if(x>.62||x<.10)vx*=-1;if(y>.58||y<.28)vy*=-1;fish.style.transform=`translate3d(${x*innerWidth}px,${Math.sin(phase)*5}px,0) scaleX(${vx>0?1:-1}) rotate(${Math.sin(phase)*1.5}deg)`;fish.style.top=`${y*100}%`;document.querySelectorAll('.npc').forEach((n,i)=>{let p=Number(n.dataset.p||0)+.0023+(i%3)*.0003;n.dataset.p=p;n.style.transform=`translate3d(${(p%1)*innerWidth}px,${Math.sin(p*20+i)*7}px,0)`});if(ts-lastFeed>45000){lastFeed=ts;showFeed()}if(ts-lastChat>15000){lastChat=ts;$('#worldChat').textContent=chatEvents[chatIndex++%chatEvents.length]}requestAnimationFrame(step)}
function msg(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
$('#rewardButton').onclick=()=>{if(state.ads>=MAX)return;state.ads++;state.day=today();state.activeUntil=Math.max(Date.now(),state.activeUntil)+FOUR;save();ui();msg('테스트 광고 완료 · 생태시간 4시간 추가')};
$('#zoneButton').onclick=()=>$('#zoneDialog').showModal();$('#zoneDialog .close').onclick=()=>$('#zoneDialog').close();
for(let i=0;i<10;i++){const n=document.createElement('i');n.className='npc';n.dataset.p=Math.random();n.style.top=(30+Math.random()*38)+'%';$('#npc').appendChild(n)}
for(let i=0;i<18;i++){const b=document.createElement('i');b.className='bubble';b.style.left=Math.random()*100+'%';b.style.top=Math.random()*100+'%';b.style.opacity=.25+Math.random()*.5;$('#particles').appendChild(b)}
setInterval(()=>{if(left()>0){state.growth=Math.min(100,state.growth+.002);save()}ui()},1000);
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else requestAnimationFrame(step)});addEventListener('beforeunload',save);
zoneUI();ui();$('#worldChat').textContent=chatEvents[0];requestAnimationFrame(step);
