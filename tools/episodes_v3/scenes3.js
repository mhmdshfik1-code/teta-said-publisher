// v3 drawn scenes: one staged world per episode (1080x1920, white paper), Teta & Kevin act inside it.
const I=PAL.ink;let uid=0;
const G=(tr,s)=>`<g transform="${tr}">${s}</g>`;
const fix=(s,w,h)=>s.replace('width="100%" height="100%"',`width="${w}" height="${h}"`);
const nosh=s=>s.replace(/<ellipse cx="\d+" cy="745"[^>]*\/>/,'');
const lerp=(a,b,k)=>a+(b-a)*clamp(k), seg=(t,a,b)=>clamp((t-a)/(b-a));
const el=(cx,cy,rx,ry,f,st=6)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${I}" stroke-width="${st}"/>`;
const rc=(x,y,w,h,f,r=14,st=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${I}" stroke-width="${st}"/>`;
const pa=(d,f='none',st=6,c=I)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${st}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tx=(x,y,s,txt,f=I,ff='B',a='middle')=>`<text x="${x}" y="${y}" font-family="${ff}" font-size="${s}" fill="${f}" text-anchor="${a}">${txt}</text>`;
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const blinkT=t=>(t%3.7)>3.55, blinkK=t=>((t+1.3)%3.1)>2.96;
// characters: cx = body centre, fy = feet, s = scale, r = lean (deg, around feet)
function K(t,cx,fy,s,o={}){const v=nosh(fix(kevin({talk:env('kevin',t),blink:blinkK(t),bob:Math.sin(t*3)*4,...o}),520,760));
 return G(`translate(${cx} ${fy}) rotate(${o.r||0}) scale(${o.flip?-s:s} ${s}) translate(-260 -745)`,v)}
function Te(t,cx,fy,s,o={}){const v=nosh(fix(teta({talk:env('teta',t),blink:blinkT(t),bob:Math.sin(t*2.2)*4,...o}),560,760));
 return G(`translate(${cx} ${fy}) rotate(${o.r||0}) scale(${o.flip?-s:s} ${s}) translate(-280 -745)`,v)}
// heads only (for water, doors, boxes): centred on the face
function KH(t,cx,cy,s,o={}){const id='c'+(uid++);return `<clipPath id="${id}"><rect x="60" y="60" width="420" height="${o.cut||352}"/></clipPath>`+G(`translate(${cx} ${cy}) rotate(${o.r||0}) scale(${s}) translate(-260 -290)`,`<g clip-path="url(#${id})">`+nosh(fix(kevin({talk:env('kevin',t),blink:blinkK(t),arm:'none',...o}),520,760))+'</g>')}
function TH(t,cx,cy,s,o={}){const id='c'+(uid++);return `<clipPath id="${id}"><rect x="60" y="60" width="440" height="${o.cut||410}"/></clipPath>`+G(`translate(${cx} ${cy}) rotate(${o.r||0}) scale(${s}) translate(-280 -315)`,`<g clip-path="url(#${id})">`+nosh(fix(teta({talk:env('teta',t),blink:blinkT(t),arm:'none',...o}),560,760))+'</g>')}
const kArm=(x1,y1,x2,y2,b=0,w=36)=>pa(`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+b} ${x2} ${y2}`,'none',w,PAL.shirtK)+`<circle cx="${x2}" cy="${y2}" r="${w*.58}" fill="${PAL.skinK}"/>`;
const leg=(x,y,r,L=190)=>G(`translate(${x} ${y}) rotate(${r})`,`<rect x="0" y="-28" width="${L}" height="56" rx="22" fill="${I}"/><ellipse cx="${L}" cy="-14" rx="26" ry="42" fill="${PAL.orange}"/>`);
const rock=(x,y,r,i,f)=>{let d='';for(let k=0;k<8;k++){const a=k/8*6.283,q=r*(.78+.3*rnd(i*9+k));d+=(k?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q*.82).toFixed(1)}return pa(d+'Z',f||['#A9B0B7','#8C959D','#C3C9CE','#9AA0A6'][i%4],5)+pa(`M${x-r*.4} ${y-r*.35} l${r*.35} ${-r*.12}`,'none',5,'#ffffffaa')};
const drop=(x,y,s,f='#7CC6DB')=>pa(`M${x} ${y-s} Q${x+s*.9} ${y+s*.3} ${x} ${y+s*.6} Q${x-s*.9} ${y+s*.3} ${x} ${y-s}Z`,f,4);
const cloud=(x,y,s)=>G(`translate(${x} ${y}) scale(${s})`,pa('M0 60 Q-50 60 -50 25 Q-50 -10 -10 -8 Q5 -55 60 -45 Q105 -45 112 -8 Q165 -10 160 30 Q158 60 120 60Z','#fff',7,'#C9D6DE'));
const wave=(y,amp,ph,f,st=0)=>{let d=`M-300 ${y}`;for(let x=-300;x<=1400;x+=50)d+=` L${x} ${(y+Math.sin(x*.018+ph)*amp).toFixed(1)}`;return `<path d="${d} L1400 2300 L-300 2300Z" fill="${f}" ${st?`stroke="${I}" stroke-width="${st}"`:''}/>`};
const star=(x,y,r,f,n=9)=>{let d='';for(let k=0;k<n*2;k++){const a=k/(n*2)*6.283,q=k%2?r*.55:r;d+=(k?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return pa(d+'Z',f,6)};
const sun=(x,y,t)=>{let s='';for(let k=0;k<10;k++){const a=k*.628+t*.3;s+=pa(`M${x+Math.cos(a)*82} ${y+Math.sin(a)*82} L${x+Math.cos(a)*108} ${y+Math.sin(a)*108}`,'none',10,PAL.gold)}return s+`<circle cx="${x}" cy="${y}" r="62" fill="${PAL.shirtK}"/>`};
// camera: [t, worldX, worldY, zoom, roll, easeSeconds] ; hard cut unless easeSeconds; slow push-in on every shot
function cam(t,keys,shake=0){let i=0;while(i+1<keys.length&&t>=keys[i+1][0])i++;const k=keys[i],p=keys[i-1];let [t0,x,y,z,r=0,e=0]=k;
 if(e&&p){const q=ease((t-t0)/e);x=lerp(p[1],x,q);y=lerp(p[2],y,q);z=lerp(p[3]*1.03,z,q);r=lerp(p[4]||0,r,q)}
 z*=1+.012*Math.min(t-t0,4);const sx=shake*Math.sin(t*95),sy=shake*Math.cos(t*83);
 return `translate(${540+sx} ${880+sy}) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}
const hit=(t,t0,a=18,d=.35)=>t>=t0&&t<t0+d?a*(1-(t-t0)/d):0;
const burst=(t,t0,x,y,n,sp,fn,g=1500)=>{const a=t-t0;if(a<0||a>1.1)return'';let s='';for(let i=0;i<n;i++){const an=-Math.PI*(.1+.8*rnd(i+t0*7)),v=sp*(.55+.6*rnd(i*3+1));s+=fn(x+Math.cos(an)*v*a,y+Math.sin(an)*v*a+g*a*a/2,i)}return s};

const SC={};
/* ---------- 22 SEA: pier, flying cake, fish party ---------- */
const cake=(x,y,s,r=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,el(0,92,150,24,'#fff')+rc(-120,0,240,92,'#F6C1C7',18)+pa('M-120 30 Q-90 62 -60 30 Q-30 62 0 30 Q30 62 60 30 Q90 62 120 30 L120 14 Q120 0 104 0 L-104 0 Q-120 0 -120 14Z','#fff')+rc(-80,-62,160,64,'#F6C1C7',16)+pa('M-80 -36 Q-53 -12 -26 -36 Q0 -12 26 -36 Q53 -12 80 -36 L80 -48 Q80 -62 66 -62 L-66 -62 Q-80 -62 -80 -48Z','#fff')+[-44,0,44].map(q=>rc(q-7,-110,14,48,PAL.orange,5,4)+pa(`M${q} -138 q14 18 0 26 q-14 -8 0 -26`,PAL.gold,4)).join(''));
const fish=(x,y,s,f,o={})=>G(`translate(${x} ${y}) rotate(${o.r||0}) scale(${o.flip?-s:s} ${s})`,pa('M-95 0 L-165 -55 L-150 0 L-165 55Z',f)+el(0,0,110,72,f)+pa('M-20 -68 Q10 -118 45 -62Z',f)+el(55,-18,22,24,'#fff',5)+`<circle cx="${60}" cy="-16" r="10" fill="${I}"/>`+(o.open?el(98,22,18,20,I,2):pa('M76 26 Q92 38 106 22'))+(o.hat?pa('M-6 -66 L30 -158 L62 -58Z',PAL.gold)+`<circle cx="30" cy="-160" r="13" fill="${PAL.orange}"/>`+pa('M8 -100 L48 -94','none',8,PAL.orange):'')+(o.cream?`<g fill="#fff" stroke="${I}" stroke-width="3"><circle cx="92" cy="44" r="14"/><circle cx="72" cy="50" r="11"/><circle cx="108" cy="30" r="9"/></g>`:''));
SC['22_sea']={cam:T=>[[0,560,900,1.0],[T.teta,185,850,1.75],[T.kevin,470,860,1.7],[T.kevin+1.35,640,980,1.15],[T.beat,860,1090,1.5],[T.beat+1.5,560,960,1.02],[T.punch,470,850,1.95],[T.tag,185,850,1.95],[T.mean,300,600,1.15]],
 draw(t){let s=sun(930,560,t)+cloud(500,470,1.1)+cloud(130+t*6,560,.8);
  const land=.62;s+=wave(1240,14,t*2.2,'#BFE6EE',6);
  // cake arc, then sinks
  const a=t/land;if(t<land+.02)s+=cake(lerp(560,850,a),lerp(700,1200,a)-Math.sin(a*3.1416)*190,.95,a*150);
  else if(t<T.teta+.2)s+=cake(850,1215+18*Math.sin(t*5)+(t-land)*50,.95,150+8*Math.sin(t*4));
  // fish party
  const b=t-T.beat+.05;if(b>0&&t<T.punch+.6){[[735,'#F08A4B',0],[905,'#E9B44C',.35],[1060,'#8CCB9B',.7]].forEach(([x,f,d],i)=>{const u=ease((b-d)/.3),out=t>T.beat+2.05?ease((t-T.beat-2.05-i*.08)/.3):0;if(u>0)s+=fish(x-20,1330-190*u+250*out+Math.sin(t*9+i)*8,.78,f,{hat:1,cream:b>d+.4,open:Math.sin(t*16+i*2)>0&&b<1.6,r:-14+Math.sin(t*7+i)*5,flip:i!=0})});
   if(b<1.7)s+=cake(890,1230+b*22,.7*(1-b*.35),8)}
  s+=burst(t,land,850,1230,16,900,(x,y,i)=>drop(x,y,20+10*rnd(i)));
  s+=burst(t,T.beat+2.05,800,1230,18,1000,(x,y,i)=>drop(x,y,22+10*rnd(i)));
  s+=wave(1290,16,-t*2.6+1,'#7CC6DB',6)+wave(1370,18,t*2+2,'#5BB0C9',0)+wave(1500,18,-t*2,'#4A9DB8',0);
  // pier
  s+=rc(95,1370,52,700,'#A8713F')+rc(480,1370,52,700,'#A8713F')+rc(-60,1330,690,62,'#D49A5B',10)+pa('M120 1334 V1388 M300 1334 V1388 M470 1334 V1388','none',5);
  const wet=t>T.beat+2.2;
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,185,1342,.86,{mood:tm});
  let km='happy',arm='throw';if(t>=T.teta){km='neutral'}if(t>=T.kevin){km='confused';arm=undefined}if(t>=T.beat+.3)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='aha';
  s+=K(t,470,1342,.86,{mood:km,arm});
  if(wet&&t<T.mean)for(let i=0;i<7;i++)s+=drop(395+i*26,1000+((t*260+i*47)%300),13);
  if(wet&&t<T.mean)s+=pa('M405 905 Q470 850 540 905','none',16,'#7CC6DB');
  return s},shake:(t,T)=>hit(t,.62,16)+hit(t,T.beat+2.05,14),accent:'#7CC6DB'};

/* ---------- 23 GRAVEL: dinner table, bowl of rocks ---------- */
SC['23_gravel']={cam:T=>[[0,330,800,1.9],[.75,520,900,1.0,0,.35],[T.teta,780,820,1.8],[T.kevin,330,820,1.8],[T.beat,520,900,1.0],[T.beat+1.3,400,900,1.45],[T.punch,330,830,1.85],[T.tag,780,820,1.95],[T.mean,700,610,1.1]],
 draw(t){let s=rc(400,440,280,210,'#EAF4F7',12)+pa('M540 440 V650 M400 545 H680','none',6)+pa('M380 430 Q420 560 392 670 M700 430 Q660 560 688 670','none',26,'#F2B6A0');
  s+=pa('M540 0 V390','none',6)+pa('M470 440 Q480 385 540 385 Q600 385 610 440Z',PAL.orange);
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='smug';if(t>=T.beat)tm='calm';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const crunch=t<T.teta, p=t>=T.beat;
  let km=crunch?'shocked':'confused';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='confused';if(p)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';
  const kx=330+(t<.7?Math.sin(t*90)*5:0);
  s+=K(t,kx,1385,.92,{mood:km,arm:crunch?undefined:'none'});
  s+=Te(t,785,1385,.92,{mood:tm,flip:false});
  const mx=kx,my=1385-(745-374)*.92;
  if(crunch&&env('kevin',t)<.12){s+=rock(mx,my+4,44,2,'#A9B0B7')+[-24,-6,12].map(q=>rc(mx+q,my-34,17,22,'#fff',4,4)).join('')}
  if(t<.9){s+=[[-120,-90],[130,-70],[-140,40],[150,50]].map(([dx,dy],i)=>pa(`M${mx+dx*.75} ${my+dy*.75} L${mx+dx*(1.1+.4*Math.sin(t*30+i))} ${my+dy*1.2}`,'none',12,PAL.orange)).join('')+burst(t,.02,mx,my,8,620,(x,y,i)=>rock(x,y,12,i))}
  // table
  s+=rc(-80,1190,1240,60,'#D49A5B',10)+`<rect x="-80" y="1250" width="1240" height="900" fill="#F9D9C5"/>`+[...Array(9)].map((_,i)=>pa(`M${-60+i*140} 1250 v900`,'none',30,'#F2B6A0')).join('')+pa('M-80 1250 H1160');
  // Kevin's bowl; second helping pours in the beat
  const pour=p?clamp((t-T.beat-.35)/1.5):0,n=9+Math.floor(pour*19);
  for(let i=0;i<n;i++){let row=0,k=i,w=7;while(k>=w&&w>1){k-=w;row++;w=7-row}
   const x=mx-22+(k-(w-1)/2)*48+(rnd(i)-.5)*12,y=1118-row*34;let yy=y;if(i>=9){const born=T.beat+.35+(i-9)/19*1.5;yy=lerp(y-520,y,(t-born)/.16)}
   s+=rock(x,yy,30+8*rnd(i+4),i)}
  s+=pa(`M${mx-190} 1100 Q${mx-170} 1196 ${mx-60} 1196 H${mx+20} Q${mx+130} 1196 ${mx+150} 1100Z`,'#fff',7)+pa(`M${mx-172} 1130 H${mx+132}`,'none',10,PAL.teal);
  if(p&&t<T.punch){const u=ease((t-T.beat)/.3),v=t>T.beat+1.95?ease((t-T.beat-1.95)/.25):0;const px=lerp(1000,560,u)+v*400;s+=pa(`M${lerp(790,690,u)} 1130 Q${px+20} 960 ${px+62} 762`,'none',46,PAL.teal)+`<circle cx="${px+60}" cy="752" r="28" fill="${PAL.skinT}"/>`+G(`translate(${px-30} 700) rotate(${-38+6*Math.sin(t*20)})`,rc(-130,-80,240,150,'#B9C2C9',24)+pa('M-118 -58 H98','none',9)+[0,1,2,3].map(i=>rock(-90+i*56,-84,32,i+3)).join(''))}
  if(!p){s+=G(`translate(${mx+185} 1185) rotate(-24)`,rc(-8,-120,16,130,'#C9D1D7',8,5)+el(0,-140,26,36,'#C9D1D7',5))}
  if(t>=T.punch&&t<T.mean)s+=kArm(mx+120,1190,mx+150,1030,0,40)+rock(mx+150,985,50,5);
  s+=pa('M980 1090 l14 100 h64 l14 -100Z','#ffffffcc')+pa('M987 1120 l10 66 h58 l10 -66Z','#B5541B',0);
  return s},shake:(t,T)=>hit(t,.02,22,.5)+(t>T.beat+.35&&t<T.beat+1.85?5:0),accent:'#F2C14E'};

/* ---------- 24 BATH: cross-section of a wall, Kevin wedged in the tiny door ---------- */
const popup=(x,y,a,q,y1,y2,hot)=>{const z=back(a/.22);if(a<0)return'';return G(`translate(${x} ${y}) scale(${.4+.6*z})`,rc(-215,-105,430,210,'#fff',26,7)+`<rect x="-212" y="-102" width="424" height="44" rx="20" fill="${PAL.orange}"/>`+tx(0,-10,42,q)+rc(-190,18,175,64,hot?PAL.orange:'#E8EDF0',18,5)+tx(-102,64,38,y1,hot?'#fff':I)+rc(15,18,175,64,'#E8EDF0',18,5)+tx(102,64,38,y2))};
SC['24_bath']={cam:T=>[[0,520,960,1.12],[1.0,430,940,1.35],[T.teta,160,900,1.9],[T.kevin,430,930,1.32],[T.beat,470,890,1.12],[T.beat+1.45,470,870,1.3],[T.punch,480,930,1.12],[T.punch+.8,430,950,1.5],[T.tag,170,900,1.95],[T.mean,250,590,1.1]],
 draw(t){let s=`<rect x="800" y="-200" width="900" height="1580" fill="#DDF1F5"/>`;
  for(let i=0;i<9;i++)s+=pa(`M800 ${200+i*150} H1700`,'none',4,'#A9D5DF');for(let i=0;i<5;i++)s+=pa(`M${900+i*150} -200 V1370`,'none',4,'#A9D5DF');
  for(let i=0;i<5;i++){const q=(t*.35+i*.21)%1;s+=`<circle cx="${890+i*55+Math.sin(t*2+i)*16}" cy="${900-q*420}" r="${36+q*30}" fill="#fff" opacity="${.85*(1-q)}"/>`}
  s+=`<rect x="-900" y="1370" width="2600" height="900" fill="#EAD9BF"/>`+pa('M-900 1370 H1700');
  const cozy=t>=T.punch, kick=cozy?6:34, y0=1110;
  // legs inside
  const a1=Math.sin(t*15)*kick*.6,a2=-Math.sin(t*15+.6)*kick*.6;
  s+=leg(845,y0+22,8+a2)+leg(845,y0-22,-4+a1);
  s+=G(`translate(${1020} 1290)`,pa('M-70 0 h140 l-16 76 h-108Z','#D49A5B')+pa('M-66 24 h130','none',5));
  // wall with small arched opening
  s+=rc(760,-300,90,1310,'#D98E63',0)+rc(760,1210,90,160,'#D98E63',0);
  for(let i=0;i<8;i++)s+=pa(`M764 ${330+i*85} h82 M${i%2?790:822} ${330+i*85} v85`,'none',4,'#B56E47');
  s+=rc(738,985,134,34,'#B56E47',8)+rc(738,1203,134,34,'#B56E47',8);
  s+=G('translate(640 590) rotate(-4)',rc(-175,-78,350,156,PAL.shirtK,20,7)+tx(0,-14,56,'BATHHOUSE',I,'BN')+tx(0,48,50,'FREE TRIAL!',PAL.scarf));
  // torso + arms
  const push=cozy?0:Math.sin(t*15)*8, hx=500+push, hy=cozy?1010:1000+Math.sin(t*15)*4;
  s+=pa(`M${800+push*.3} ${y0} L${560+push} ${y0+6}`,'none',172,PAL.shirtK);
  let km='shocked';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='confused';if(t>=T.beat)km='shocked';if(cozy)km='confused';if(t>=T.mean)km='neutral';
  if(cozy)s+=kArm(560,1170,430,1130,60)+kArm(620,1180,660,1262,0);
  else{const f=Math.sin(t*12)*40;s+=kArm(580,1160,380,1190+f,40)+kArm(600,1070,360,1120-f,-20)}
  s+=KH(t,hx,hy,.92,{mood:km,r:cozy?-6:Math.sin(t*15)*4});
  // foam
  if(!cozy){[[-70,-120,40],[-10,-150,52],[55,-135,44],[92,-92,30],[-104,-78,28]].forEach(([x,y,r],i)=>s+=el(hx+x,hy+y+Math.sin(t*3+i)*3,r,r*.9,'#fff',5));
   for(let i=0;i<4;i++){const q=(t*.5+i*.27)%1;s+=`<g opacity="${1-q}">`+el(hx-90+i*60,hy-190-q*220,12+i*3,12+i*3,'#EAF7FA',4)+'</g>'}}
  if(cozy){ // he moved in: curtain, plant, mailbox, lamp
   const u=back((t-T.punch)/.35);
   s+=G(`translate(690 ${900}) scale(1 ${u})`,pa('M-70 0 H60','none',12)+pa('M-62 4 Q-70 90 -40 150 L-14 150 Q-24 60 -12 4Z','#F2B6A0')+pa('M12 4 Q22 70 10 140 L48 140 Q56 60 52 4Z','#F2B6A0'));
   s+=G(`translate(650 1370) scale(${u})`,pa('M-38 -70 h76 l-10 70 h-56Z',PAL.orange)+pa('M0 -70 Q-50 -120 -46 -160 Q-6 -130 0 -70 Q10 -150 52 -152 Q48 -100 0 -70','#8CCB9B'));
   s+=G(`translate(390 1370) scale(${u})`,rc(-9,-120,18,120,'#A8713F',4)+rc(-78,-190,156,84,PAL.teal,30)+tx(0,-132,46,'KEVIN','#fff','BN'))}
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(t>=T.beat)tm='calm';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,165,1375,.84,{mood:tm});
  // cancel maze
  const b=t-T.beat;if(b>0&&t<T.punch){s+=popup(330,600,b,'Cancel?','YES','NO',1)+popup(560,720,b-.7,'Are you sure?','YES','NO',1)+popup(400,830,b-1.4,'REALLY sure?','NO','ALSO NO',0)}
  return s},shake:(t,T)=>t<.5?6:0,accent:'#F2B6A0'};

/* ---------- 25 CAMEL: Kevin (himself crooked) audits the room; the camel visits the mirror ---------- */
const camel=(x,y,s,t,o={})=>{const b=o.bend??1,w=o.walk?Math.sin(t*10)*14:0,f='#D9A866',hx=lerp(205,230,1-b),hy=lerp(-330,-560,1-b);
 return G(`translate(${x} ${y}) scale(${o.flip?-s:s} ${s})`,[[-120,w],[-70,-w],[70,w],[120,-w]].map(([q,d],i)=>pa(`M${q} -160 L${q+d} -6`,'none',44)+pa(`M${q} -160 L${q+d} -6`,'none',32,i%2?'#C4924F':f)).join('')
 +pa('M-175 -250 Q-215 -210 -200 -150','none',14)+pa('M-180 -215 Q-180 -300 -90 -300 Q-60 -420 0 -420 Q60 -420 85 -300 Q180 -300 180 -210 Q170 -130 0 -130 Q-170 -130 -180 -215Z',f)
 +[[70,I],[56,f]].map(([W,c])=>pa(b>.05?`M140 -225 C${140+190*b} ${-150-40*(1-b)} ${200+110*b} ${lerp(-400,-300,b)} ${lerp(200,150,b)} ${lerp(-440,-400,b)} S${lerp(205,120,b)} ${lerp(-520,-520,b)} ${hx} ${hy-90}`:`M140 -225 Q205 -300 205 -440 L${hx-10} ${hy-60}`,'none',W,c)).join('')
 +G(`translate(${hx+20} ${hy-110}) rotate(${o.nod||0})`,pa('M-48 -30 Q-66 -76 -34 -74 Q-22 -60 -24 -36Z',f)+pa('M-60 0 Q-60 -46 0 -46 Q50 -44 96 -20 Q122 0 104 26 Q60 44 0 40 Q-60 38 -60 0Z',f)+(o.wink?pa('M-8 -14 Q8 -26 24 -14','none',7):el(8,-14,15,17,'#fff',4)+`<circle cx="12" cy="-12" r="8" fill="${I}"/>`+pa('M-10 -30 Q6 -42 26 -30','none',7))+pa('M56 16 Q80 28 100 10','none',6)+`<circle cx="94" cy="-8" r="4" fill="${I}"/>`))};
SC['25_camel']={cam:T=>[[0,470,950,1.12,-17],[1.35,350,920,1.5,-17],[T.teta-.12,560,900,1.0,0,.45],[T.teta+.55,800,850,1.75],[T.kevin,330,890,1.4],[T.beat,560,920,1.0],[T.beat+1.75,760,890,1.45],[T.punch,350,860,1.75],[T.tag,830,850,1.45],[T.mean,620,590,1.08]],
 draw(t){let s=pa('M-900 1250 H2000','none',8,'#D9C7AC')+`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  // straight pictures + sofa (they were never crooked)
  s+=rc(150,480,200,170,'#EAF4F7',6,10)+pa('M165 635 L225 550 L265 600 L295 570 L338 635Z','#8CCB9B',4)+rc(420,500,150,190,'#FBE3D6',6,10)+el(495,580,38,44,PAL.skinT,4)+pa('M450 676 Q495 610 540 676Z',PAL.teal,4);
  s+=rc(330,1040,400,220,PAL.scarf2,40)+rc(300,1160,460,160,PAL.scarf,36)+pa('M340 1320 v44 M720 1320 v44','none',16)+rc(400,1070,120,110,PAL.shirtK,20,5);
  const b=t-T.beat,vis=b>-.05&&t<T.mean;
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(t>=T.beat)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,860,1385,.84,{mood:tm});
  if(vis){const x=lerp(-420,470,ease(b/1.5)*.9+b*.03),wk=b<1.35,un=t>T.tag+.3?ease((t-T.tag-.3)/.25):0;
   { // hand mirror held by the camel's own admiration
    if(t<T.punch)s+=G(`translate(${lerp(1300,905,ease((b-.9)/.4))} 760)`,rc(-10,90,20,130,PAL.gold,8)+el(0,0,84,104,PAL.gold,7)+el(0,0,64,84,'#DDF1F5',5)+pa('M-28 -30 L20 -60 M-20 10 L30 -22','none',7,'#fff'));
    s+=t<T.punch?camel(x+90,1400,1.12,t,{walk:wk,bend:1,wink:b>2.1,nod:b>1.6?Math.sin(t*6)*6:0}):camel(t<T.tag?-60:470,1400,1.12,t,{bend:1-un,wink:un>.5,nod:0})}
   if(b>1.95&&t<T.punch)s+=G(`translate(630 600) scale(${back((b-1.95)/.25)})`,rc(-200,-66,400,120,'#fff',44,7)+tx(0,20,64,'Perfect.'))}
  // Kevin: bent like a question mark, upright only in his own (tilted) camera
  const lean=17,hide=b>.0&&t<T.punch;
  let km='confused';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(t>=T.punch)km='shocked';if(t>=T.mean)km='confused';
  const kx=t>=T.tag?170:hide?170:330;
  s+=K(t,kx,1385,.86,{mood:km,r:lean,arm:t<T.kevin?'throw':undefined});
  if(t<T.beat)s+=G(`translate(${kx+(t<T.kevin?294:120)} ${t<T.kevin?1100:1215}) rotate(${t<T.kevin?17:20+4*Math.sin(t*5)}) scale(.62)`,rc(-150,-24,300,48,PAL.gold,8)+rc(-46,-14,92,28,'#CDEBC8',12,4)+`<circle cx="${t<T.teta?0:30}" cy="0" r="10" fill="#fff" stroke="${I}" stroke-width="3"/>`);
  return s},shake:(t,T)=>hit(t,.02,10,.4),accent:'#E9B44C'};

/* ---------- 26 LEAKY: the water bag, and the room fills up ---------- */
const duck=(x,y,s,r)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-70 0 Q-80 50 0 52 Q80 50 78 -4 Q40 6 20 -10 Q-20 10 -70 0Z',PAL.shirtK)+el(38,-44,42,40,PAL.shirtK)+pa('M74 -48 q34 4 30 14 q-18 8 -36 0Z',PAL.orange,5)+`<circle cx="50" cy="-52" r="6" fill="${I}"/>`);
SC['26_leaky']={cam:T=>[[0,400,880,1.18],[1.15,400,820,1.6],[T.teta,850,900,1.4],[T.kevin,400,880,1.35],[T.beat,540,900,1.0],[T.beat+1.6,440,960,1.4],[T.punch,520,940,1.0],[T.punch+1.0,400,960,1.7],[T.tag,850,900,1.7],[T.mean,640,600,1.08]],
 draw(t){const lv=t<T.beat?lerp(1375,1310,t/T.beat):lerp(1310,1010,(t-T.beat)/2.2);const fl=t>=T.beat+1.9;
  let s=rc(700,480,230,190,'#EAF4F7',10)+pa('M815 480 V670 M700 575 H930','none',6)+`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  const kx=400+Math.sin(t*7)*4, ky=fl?1385-60+Math.sin(t*3)*10:1385, by=ky-745*.84;
  let km='happy';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(t>=T.beat)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';
  // streams behind/around Kevin
  const holes=[[-150,20,-1.5],[160,40,1.6],[-60,60,-.4],[90,66,.5],[-190,-30,-2.1],[200,-30,2.2],[10,70,.1]];
  const nh=t<T.teta?2:t<T.beat?3:Math.min(7,3+Math.floor((t-T.beat)/.4)+1);
  const jets=holes.slice(0,nh).map(([x,y,v],i)=>{const X=kx+x,Y=by+y;let d='';for(let q=0;q<=1;q+=.1){const px=X+v*150*q,py=Y+q*60*(v*v>1?-1:1)+q*q*620;d+=(q?'L':'M')+px.toFixed(0)+' '+Math.min(py,lv+30).toFixed(0)}return pa(d,'none',26+4*Math.sin(t*20+i),I)+pa(d,'none',16+4*Math.sin(t*20+i),'#7CC6DB')}).join('');
  s+=jets+K(t,kx,ky,.84,{mood:km,arm:'up'});
  for(let i=0;i<4;i++){const q=(t*1.9+i*.27)%1;s+=drop(kx-45+i*32,by+80+q*110,12)}
  s+=G(`translate(${kx} ${by+8}) rotate(${Math.sin(t*9)*3})`,pa('M-215 10 Q-240 -120 -70 -140 L-40 -190 H40 L70 -140 Q240 -120 215 10 Q190 90 0 84 Q-190 90 -215 10Z','#B5764A',7)+rc(-46,-214,92,34,PAL.orange,10)+pa('M-150 -60 Q-90 -100 -20 -96','none',12,'#D49A6B')+pa('M-215 10 Q0 60 215 10','none',5)+G('translate(60 -30) rotate(8)',pa('M-92 -36 H70 L100 0 L70 36 H-92Z',PAL.shirtK,5)+tx(-8,17,46,'70% OFF',I,'BN')));
  // Teta: umbrella, then inflatable ring
  const float=lv<1200, ty=float?lerp(1385,1255,(1200-lv)/190)+Math.sin(t*2.4)*10:1385;
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(t>=T.beat)tm='calm';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,850,ty,.84,{mood:tm});
  const uy=ty-690;s+=pa(`M${680} ${ty-150} V${uy}`,'none',14)+pa(`M${640} ${uy+20} Q${660} ${uy-170} 850 ${uy-175} Q1040 ${uy-170} 1060 ${uy+20} Q1008 ${uy-25} 955 ${uy+20} Q902 ${uy-25} 850 ${uy+20} Q797 ${uy-25} 745 ${uy+20} Q692 ${uy-25} 640 ${uy+20}Z`,PAL.orange,7);
  if(t>T.beat+.9)s+=duck(lerp(1200,620,ease((t-T.beat-.9)/1.6))+Math.sin(t)*10,lv-14,.85,Math.sin(t*3)*8);
  s+=`<g opacity=".72">`+wave(lv+12,10,t*3,'#7CC6DB')+wave(lv+60,12,-t*2.4,'#5BB0C9')+'</g>'+`<clipPath id="wl"><rect x="-900" y="${lv-20}" width="2900" height="62"/></clipPath><g clip-path="url(#wl)">`+wave(lv+12,10,t*3,'none',6)+'</g>';
  if(float){const y=lv+26+Math.sin(t*2.4)*8;s+=el(850,y,220,56,'#F6C1C7')+pa(`M700 ${y-28} l34 56 M850 ${y-54} v106 M1000 ${y-28} l-34 56`,'none',26,'#fff')+el(850,y,220,56,'none')}
  for(let i=0;i<8;i++){const q=(t*1.6+i*.37)%1;s+=drop(kx-240+i*68+Math.sin(i)*20,lv-10-q*(1-q)*300,12)}
  return s},shake:(t,T)=>t<.6?4:(t>T.beat&&t<T.beat+1.6?4:0),accent:'#8CCB9B'};

/* ---------- 27 ELDER: the grandma shop, and the delivery ---------- */
const GR=[['CLASSIC',5,'#8E3B46','#A84E5A'],['SPICY',4,'#D35400','#E8772E'],['SLEEPY',3,'#5B7083','#7C90A2'],['EXTRA STRICT',5,'#4F7A5B','#6E9B7A']];
const gm=(x,y,s,i,t,o)=>TH(t,x,y,s,{mood:i==2?'smug':i==1?'side':'calm',talk:0,...o}).replaceAll(PAL.scarf,GR[i][2]).replaceAll(PAL.scarf2,GR[i][3]);
const stars=(x,y,n,s)=>[0,1,2,3,4].map(k=>{let d='';for(let j=0;j<10;j++){const a=-1.571+j*.6283,q=j%2?s*.45:s;d+=(j?'L':'M')+(x+(k-2)*s*2.1+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return pa(d+'Z',k<n?PAL.gold:'#fff',3)}).join('');
SC['27_elder']={cam:T=>[[0,540,880,1.0],[T.teta,2380,860,1.75],[T.kevin,330,900,1.75],[T.kevin+1.1,540,880,1.0],[T.beat,2240,930,1.0],[T.beat+1.15,2300,960,1.3],[T.beat+1.85,2300,900,1.2],[T.punch,1980,850,1.75],[T.tag,2360,960,1.5],[T.mean,2170,600,1.08]],
 draw(t){let s='';
  if(t<T.teta||(t>=T.kevin&&t<T.beat)){ // the phone fills the frame
   s+=`<rect x="-900" y="-600" width="2900" height="3200" fill="#F6C1C7"/>`+rc(70,215,940,1500,I,80,0)+`<rect x="100" y="245" width="880" height="1440" rx="56" fill="#fff"/>`;
   s+=`<rect x="100" y="395" width="880" height="110" fill="${PAL.teal}"/>`+tx(140,472,66,'GRANDMA SHOP','#fff','BN','start');
   const n=t>.35?1:0,j=t>.35&&t<.8?Math.sin(t*50)*6:0;
   s+=G(`translate(${900+j} 452)`,pa('M-52 -26 h16 l14 44 h44 l14 -34 h-64','none',7,'#fff')+`<circle cx="-16" cy="32" r="7" fill="#fff"/><circle cx="16" cy="32" r="7" fill="#fff"/>`+(n?`<circle cx="34" cy="-26" r="24" fill="${PAL.orange}"/>`+tx(34,-14,34,'1','#fff'):''));
   GR.forEach(([nm,st],i)=>{const x=305+(i%2)*470,y=745+Math.floor(i/2)*490;s+=rc(x-205,y-215,410,465,'#fff',28,5)+gm(x,y-55+(i==0&&t<1?Math.sin(t*18)*8:Math.sin(t*3+i)*4),.68,i,t)+tx(x,y+142,46,'GRANDMA: '+nm.split(' ').pop(),I,'BN')+stars(x,y+172,st,15);
    const on=i==0&&t>.35;s+=rc(x-150,y+192,300,50,on?'#6E9B7A':PAL.orange,24,4)+tx(x,y+231,38,on?'ADDED!':'ADD TO CART','#fff','BN')});
   const px=lerp(520,420,ease(t/.3)),py=lerp(1200,985,ease(t/.3))+(t>.45?ease((t-.45)/.4)*240:0);
   s+=G(`translate(${px} ${py}) rotate(-18)`,rc(-30,0,60,520,PAL.skinK,30,6)+rc(-19,8,38,40,'#FBE3D6',16,4));
   return s}
  // living room (offset x+1700)
  s+=`<rect x="1000" y="1370" width="3000" height="1200" fill="#EAD9BF"/>`+pa('M1000 1370 H4000')+rc(1990,560,220,170,'#FBE3D6',8,9)+pa('M2010 715 L2070 630 L2110 680 L2140 650 L2190 715Z','#8CCB9B',4);
  const b=t-T.beat;
  let km='happy';if(t>=T.beat)km='happy';if(t>=T.beat+1.9)km='shocked';if(t>=T.mean)km='confused';
  if(t>=T.beat)s+=K(t,1960,1385,.86,{mood:km});
  if(t<T.kevin){s+=Te(t,2380,1385,.86,{mood:'say'})+K(t,2010,1385,.86,{mood:'happy',arm:'phone'})+G('translate(2170 1040) rotate(12)',rc(-34,-62,68,118,I,12)+rc(-26,-52,52,92,'#F6C1C7',6,0));return s}
  // the box
  const land=.55,by=b<land?lerp(300,1385,(b/land)**2):1385,up=ease((b-1.85)/.28),wob=b>1.1&&b<1.85?Math.sin(t*45)*5:0,sq=hit(b,land,.14,.3);
  let tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const bx=2360;
  if(b>1.8)s+=pa(`M${bx-190} ${by-330} L${bx-310} ${by-400} M${bx+190} ${by-330} L${bx+310} ${by-400}`,'none',40)+pa(`M${bx-190} ${by-330} L${bx-310} ${by-400} M${bx+190} ${by-330} L${bx+310} ${by-400}`,'none',28,'#C98F55');
  if(up>0){const id='bx'+(uid++);s+=`<clipPath id="${id}"><rect x="1900" y="0" width="1000" height="${by-318}"/></clipPath><g clip-path="url(#${id})">`+Te(t,bx,by+lerp(330,-115,up),.86,{mood:tm})+'</g>'+(up>.9?G(`translate(${bx-150} ${by-560}) rotate(${-14+Math.sin(t*3)*5})`,pa('M0 -50 L44 -16 V62 H-44 V-16Z','#fff',5)+tx(0,40,40,'NEW',PAL.orange,'BN')):'')}
  s+=G(`translate(${bx+wob} ${by}) scale(${1+sq} ${1-sq})`,rc(-200,-325,400,325,'#D9A866',8,7)+`<rect x="-30" y="-322" width="60" height="319" fill="#F2D3A2"/>`+rc(-176,-150,150,112,'#fff',6,4)+tx(-101,-106,40,'1 x','#13293D','BN')+tx(-101,-62,44,'GRANDMA','#13293D','BN')+pa('M70 -60 v-80 m-24 26 l24 -28 l24 28 M130 -60 v-80 m-24 26 l24 -28 l24 28','none',9));
  if(t>=T.tag+.02&&t<T.mean){const z=lerp(2.2,1,(t-T.tag)/.12);s+=G(`translate(${bx+20} ${by-190}) rotate(-12) scale(${z})`,rc(-190,-62,380,124,'#fff',14,0)+`<rect x="-190" y="-62" width="380" height="124" rx="14" fill="none" stroke="#C0392B" stroke-width="12"/>`+tx(0,32,100,'NO RETURNS','#C0392B','BN'))}
  if(b>1.85)s+=burst(t,T.beat+1.85,bx,by-330,12,800,(x,y,i)=>rc(x,y,18,18,['#F2D3A2','#F6C1C7','#8CCB9B'][i%3],4,3));
  return s},shake:(t,T)=>hit(t,T.beat+.55,20)+hit(t,.35,8,.2)+hit(t,T.tag+.1,14,.25),accent:'#F6C1C7'};

/* ---------- 28 SHORE: Kevin coaches from the sand, then swims on it ---------- */
const mega=(x,y,r,s=1)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M0 -24 L130 -74 V74 L0 24Z',PAL.orange,7)+rc(-46,-26,50,52,'#fff',10)+el(130,0,18,74,'#F2B6A0',6));
const chair=(x,y)=>G(`translate(${x} ${y})`,pa('M-150 0 L60 -210 M110 0 L-110 -130 M-150 -60 L-190 -330','none',18,'#A8713F')+pa('M-196 -340 Q-150 -130 -60 -120 L120 -130 L122 -96 L-70 -84 Q-190 -90 -228 -330Z','#8CCB9B',6));
const crab=(x,y,t)=>G(`translate(${x} ${y})`,[-1,1].map(d=>[0,1,2].map(i=>pa(`M${d*40} ${10+i*8} l${d*34} ${14+i*6+Math.sin(t*22+i*2)*8}`,'none',8,'#C0392B')).join('')+pa(`M${d*44} -16 q${d*40} -10 ${d*30} -50`,'none',10,'#C0392B')+el(d*76,-70,20,16,'#E05A47',5)+pa(`M${d*18} -34 v-28`,'none',6)+`<circle cx="${d*18}" cy="-66" r="10" fill="#fff" stroke="${I}" stroke-width="4"/>`).join('')+el(0,0,58,40,'#E05A47'));
SC['28_shore']={cam:T=>[[0,540,920,1.0],[1.0,300,900,1.55],[T.teta,790,930,1.75],[T.kevin,300,900,1.5],[T.kevin+1.25,540,920,1.0],[T.beat+.5,480,1080,1.25],[T.beat+1.6,560,1130,1.55],[T.punch,330,1080,1.75],[T.tag,790,930,1.75],[T.mean,560,600,1.08]],
 draw(t){let s=sun(180,560,t)+cloud(430+t*5,480,1)+cloud(820,570,.75);
  s+=pa('M-900 960 H2000','none',6,'#7CC6DB')+wave(975,8,t*2,'#BFE6EE',5);
  // Teta swims, glasses on, tea in hand
  const ty=960+Math.sin(t*3)*12,b=t-T.beat;let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(t>=T.beat)tm='calm';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const tag=t>=T.tag-.15;
  if(!tag){const a=t*4.2;[0,3.14].forEach((p,i)=>{const q=Math.sin(a+p);if(q>-.3)s+=pa(`M${790+(i?90:-90)} ${ty+110} Q${790+(i?190:-190)} ${ty-40-q*90} ${790+(i?210:-210)} ${ty+70-q*140}`,'none',44,PAL.teal)+`<circle cx="${790+(i?210:-210)}" cy="${ty+70-q*140}" r="25" fill="${PAL.skinT}"/>`})}
  s+=TH(t,790,ty,.84,{mood:tm=='say'||tm=='sip'?'calm':tm,cut:440});
  if(tag)s+=pa(`M880 ${ty+130} Q930 ${ty+100} 905 ${ty+75}`,'none',44,PAL.teal)+G('scale(1 1)',mega(745,ty+62,172,.9))+`<circle cx="${880}" cy="${ty+70}" r="26" fill="${PAL.skinT}"/>`;
  s+=wave(1075,12,-t*2.4,'#7CC6DB',6)+wave(1130,12,t*2,'#5BB0C9');
  for(let i=0;i<8;i++){const q=(t*1.7+i*.31)%1;if(!tag)s+=drop(600+i*54,1070-q*(1-q)*(260+60*rnd(i)),12)}
  // sand
  s+=pa('M-900 1235 Q-200 1195 250 1215 Q700 1240 2000 1200 V2600 H-900Z','#F3DDB0',6)+[...Array(40)].map((_,i)=>`<circle cx="${-100+rnd(i)*1300}" cy="${1290+rnd(i+50)*600}" r="4" fill="#D9BD85"/>`).join('');
  const dive=b>=.0,flat=b>=.55;
  if(!flat||t>=T.mean)s+=chair(290,1400);else s+=chair(150,1330);
  let km='happy';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(t>=T.punch)km='confused';
  if(!dive){s+=K(t,290,1390,.8,{mood:km,arm:'mega'})+(t<T.kevin?mega(385,1108,-8+Math.sin(t*20)*3*(env('kevin',t)>.1)):'')}
  else if(!flat){const q=b/.55;s+=K(t,lerp(290,480,q),lerp(1390,1330,q)-Math.sin(q*3.14)*330,.8,{mood:'aha',arm:'up',r:q*72})}
  else{const p=t>=T.punch,cx=p?300:lerp(430,470,(b-.55)/2),cy=1300+(p?0:Math.sin(t*16)*5),a=t*(p?0:15);
   s+=el(cx+170,cy+92,340,40,'#E2C78F',0);
   s+=leg(cx+330,cy+30,p?4:Math.sin(a)*24,170)+leg(cx+330,cy+64,p?-2:-Math.sin(a)*24,170);
   s+=pa(`M${cx+60} ${cy+48} H${cx+330}`,'none',140,PAL.shirtK);
   s+=kArm(cx+70,cy+70,cx-110+Math.cos(a)*70,cy+70+Math.min(20,Math.sin(a)*110),-60,38)+KH(t,cx,cy-46,.84,{mood:p?'confused':'happy',r:p?-8:Math.sin(t*15)*4});
   s+=kArm(cx+90,cy+80,cx-20-Math.cos(a)*90,cy+80-Math.max(-10,Math.sin(a)*130),40,38);
   if(!p){for(let i=0;i<14;i++){const q=(t*2.2+i*.17)%1;s+=`<circle cx="${cx-130+i*48+(rnd(i)-.5)*60}" cy="${cy+80-q*(1-q)*(420+200*rnd(i+3))}" r="${8+6*rnd(i)}" fill="#D9BD85" stroke="${I}" stroke-width="3"/>`}}
   else s+=[[-40,-10],[30,-34],[52,30],[-60,40],[0,64],[70,-6]].map(([x,y])=>`<circle cx="${cx+x}" cy="${cy-46+y}" r="9" fill="#D9BD85"/>`).join('')+pa(`M${cx-70} ${cy-138} Q${cx} ${cy-190} ${cx+72} ${cy-134} Q${cx} ${cy-152} ${cx-70} ${cy-138}Z`,'#F3DDB0',5);
   s+=pa(`M${cx-190} ${cy+118} Q${cx+100} ${cy+84} ${cx+520} ${cy+122} V${cy+190} H${cx-190}Z`,'#F3DDB0',0);
   if(b>1.4&&!p)s+=crab(lerp(-80,1250,(b-1.4)/1.9),1500-60,t)}
  return s},shake:(t,T)=>hit(t,T.beat+.55,20),accent:'#FFD29D'};
/* ---------- 29 APPLAUSE: Teta takes a bow, Kevin claps with the hand that is not holding popcorn ---------- */
const palm=(x,y,r,s=1,f=PAL.skinK)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,[-27,-9,9,27].map((q,i)=>`<rect x="${q-9}" y="${[-74,-86,-84,-70][i]}" width="18" height="70" rx="9" fill="${f}" stroke="${I}" stroke-width="4"/>`).join('')+`<rect x="30" y="-30" width="18" height="50" rx="9" fill="${f}" stroke="${I}" stroke-width="4" transform="rotate(42 39 0)"/>`+`<rect x="-38" y="-32" width="76" height="66" rx="28" fill="${f}" stroke="${I}" stroke-width="4"/><rect x="-32" y="-36" width="64" height="30" fill="${f}"/>`);
const corn=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#FFF6DC" stroke="${I}" stroke-width="4"><circle cx="-11" cy="2" r="13"/><circle cx="11" cy="3" r="13"/><circle cx="0" cy="-11" r="13"/></g>`;
const cornBox=(x,y,r,full)=>G(`translate(${x} ${y}) rotate(${r})`,(full?[[-48,-72],[-16,-84],[18,-82],[50,-70],[-32,-98],[2,-108],[34,-98]].map(([a,b])=>corn(a,b)).join(''):'')+pa('M-72 -62 H72 L54 84 H-54Z','#fff',7)+pa('M-44 -62 L-34 84 H-12 L-16 -62Z M16 -62 L12 84 H34 L44 -62Z',PAL.orange,0));
SC['29_applause']={cam:T=>[[0,500,900,1.0],[1.1,330,900,1.5],[T.teta,800,760,1.6],[T.kevin,320,920,1.55],[T.beat,350,900,1.25],[T.beat+1.7,320,900,1.6],[T.punch,320,900,1.8],[T.tag,800,760,1.7],[T.mean,520,600,1.05]],
 draw(t){const b=t-T.beat,fy=1385,s0=.92,cx=320;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  // stage, spotlight, side curtains
  s+=pa('M800 300 L560 1165 H1040Z','#FFF3CF',0)+el(800,1165,250,34,'#FFE9A8',0);
  s+=rc(545,1165,900,220,'#D49A5B',10)+[0,1,2,3].map(i=>pa(`M${650+i*130} 1172 V1378`,'none',5,'#A8713F')).join('');
  s+=pa('M985 330 H1500 V1165 H1005 Q1050 980 1000 800 Q960 560 985 330Z',PAL.scarf,7)+pa('M1050 340 Q1030 700 1070 1160 M1130 340 V1160','none',9,PAL.scarf2);
  let tm='smug';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='smug';if(t>=T.beat)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,790,1175,.8,{mood:tm,r:t<1?6*Math.sin(clamp(t)*3.14):0});
  for(let i=0;i<5;i++){const q=[[610,1160],[700,1178],[905,1172],[965,1156],[840,1186]][i];s+=G(`translate(${q[0]} ${q[1]}) rotate(${i*50})`,pa('M0 0 L34 6','none',6,'#4F7A5B')+`<circle r="13" fill="#C0392B" stroke="${I}" stroke-width="4"/>`)}
  const spilled=b>=1.0,slap=b>=1.8;
  let km='happy';if(t>1.1)km='confused';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(b>=0)km='neutral';if(spilled)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';
  s+=K(t,cx,fy,s0,{mood:km,arm:'none',r:b>=1.8&&b<2.2?-6*(1-(b-1.8)/.4):0});
  const sy=fy-255*s0,fyc=fy-455*s0;
  // popcorn arm
  s+=kArm(cx-105,sy,cx-150,sy+95,-10,40)+cornBox(cx-120,sy+60,spilled?-24:-6+2*Math.sin(t*12),!spilled)+`<circle cx="${cx-165}" cy="${sy+72}" r="23" fill="${PAL.skinK}"/>`;
  // the lonely hand: waves at nothing, hits the box, hits his face
  const clapping=t<T.teta||(b>=0&&b<.85),sp=b>=0?24:13;let hx=cx+215,hy=sy-150,hr=-10;
  if(clapping){const q=Math.sin(t*sp);hx=cx+195+75*q;hy=sy-150-18*Math.cos(t*sp*2);hr=-14+34*q;
   s+=[0,1,2].map(i=>pa(`M${cx+95-i*6} ${hy-60+i*46} q-16 16 0 32`,'none',8,'#C9D6DE')).join('')}
  else if(b>=.85&&b<1.3){const q=ease((b-.85)/.15);hx=lerp(cx+215,cx-50,q);hy=lerp(sy-150,sy-20,q);hr=-70*q}
  else if(b>=1.3&&b<1.8){const q=ease((b-1.3)/.4);hx=lerp(cx-50,cx+290,q);hy=lerp(sy-20,sy-250,q);hr=lerp(-70,30,q)}
  else if(slap&&b<2.65){hx=cx+72;hy=fyc+40;hr=-28}
  else if(t<T.mean&&b>=2.65){hx=cx+215;hy=sy-60;hr=20}
  else if(t>=T.kevin&&t<T.beat){hx=cx+205;hy=sy-110+8*Math.sin(t*9);hr=12}
  s+=pa(`M${cx+105} ${sy} Q${cx+190} ${sy+50} ${hx} ${hy+30}`,'none',40,PAL.shirtK)+palm(hx,hy,hr,.95);
  if(b>=2.65)s+=`<g opacity=".55">`+G(`translate(${cx+66} ${fyc+44}) rotate(-28) scale(.62)`,[-27,-9,9,27].map((q,i)=>`<rect x="${q-8}" y="${[-74,-86,-84,-70][i]}" width="16" height="64" rx="8" fill="#D9543F"/>`).join('')+`<rect x="-34" y="-24" width="68" height="56" rx="24" fill="#D9543F"/>`)+'</g>';
  if(b>=1.8&&b<2.15)s+=[0,1,2,3,4].map(i=>{const a=-1.2+i*.6;return pa(`M${cx+90+Math.cos(a)*85} ${fyc+30+Math.sin(a)*85} l${Math.cos(a)*46} ${Math.sin(a)*46}`,'none',12,PAL.orange)}).join('');
  s+=burst(t,T.beat+1.0,cx-120,sy-20,22,1050,(x,y,i)=>corn(x,y,.8+.5*rnd(i)));
  if(b>1.5)for(let i=0;i<16;i++)s+=corn(60+rnd(i)*520,1392+rnd(i+30)*70,.75);
  if(b>1.6&&t<T.mean)s+=corn(cx-40,fyc-128,.95)+corn(cx+30,fyc-134,.85);
  return s},shake:(t,T)=>hit(t,T.beat+1.0,12)+hit(t,T.beat+1.8,24),accent:'#F2C14E'};

/* ---------- 30 JAR: a tower of clay jars on one confident head ---------- */
const jar=(x,y,r,s,f='#C9764B')=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-58 -104 Q-116 -96 -84 -46 M58 -104 Q116 -96 84 -46','none',15,'#A8573A')+pa('M-40 -132 H40 Q36 -108 48 -96 Q96 -66 82 -30 Q70 0 44 4 H-44 Q-70 0 -82 -30 Q-96 -66 -48 -96 Q-36 -108 -40 -132Z',f,7)+pa('M-82 -56 Q0 -30 82 -56','none',9,'#F4E9D8')+el(0,-132,44,11,'#8A4530',6));
const shard=(x,y,r,s,f)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-30 12 L-16 -22 L14 -28 L34 6 L6 20Z',f||'#C9764B',5));
SC['30_jar']={cam:T=>[[0,400,880,1.0],[1.2,370,800,1.35],[T.teta,800,880,1.6],[T.kevin,370,850,1.35],[T.beat,430,860,1.0],[T.beat+.75,400,800,1.2],[T.beat+1.35,480,900,1.0],[T.punch,370,930,1.75],[T.tag,560,930,1.25],[T.mean,560,600,1.05]],
 draw(t){const b=t-T.beat,cx=370,fy=1385,s0=.84,top=fy-592*s0;
  let s=cloud(720+t*5,470,.9)+`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  // shelf: only gaps where the jars were
  s+=rc(885,610,330,24,'#A8713F',8)+jar(990,608,0,.62,'#B9674A')+pa('M905 640 V690 M1060 640 V690','none',10,'#A8713F');
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(t>=T.beat)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,810,1385,.84,{mood:tm});
  const gone=b>=2.35,panic=b>0&&!gone,amp=b>0?Math.min(1,.35+b*.75):.3,w=Math.sin(t*(b>0?8:3.2))*amp;
  let km='happy';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(b>=.2)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';
  const r=gone?0:w*5;
  s+=K(t,cx,fy,s0,{mood:km,arm:'none',r,bob:0});
  // arms straight out like a tightrope walker
  const ay=fy-255*s0,k=gone?20:0,sw=gone?0:w*46;
  if(t<T.punch){s+=kArm(cx-95,ay,cx-270,ay-40+sw+k,-14,36)+kArm(cx+95,ay,cx+270,ay-40-sw+k,-14,36)}
  else{s+=kArm(cx-95,ay,cx-150,ay+120,-8,36);
   if(t<T.tag)s+=kArm(cx+95,ay,cx+175,ay-90,30,36)}
  // tower: top jar goes first
  const hx=cx+Math.sin(r*Math.PI/180)*592*s0;
  for(let i=0;i<3;i++){const t0=1.0+(2-i)*.35,q=b-t0,bx=hx+w*(16*(i+1)+10*i*i),by=top+8-i*118;
   if(q<0)s+=jar(bx,by,w*(5+4*i),.92);
   else if(q<.45){const d=[-1,1,1][i]*(150+60*i),z=q/.45;s+=jar(cx+d*z*1.1,lerp(top+8-i*118,1375,z*z),d*z*.9,.92)}}
  for(let i=0;i<3;i++){const t0=T.beat+1.45+(2-i)*.35,d=[-1,1,1][i]*(150+60*i)*1.1;if(t>=t0){s+=burst(t,t0,cx+d,1350,9,560,(x,y,k)=>shard(x,Math.min(y,1400),k*47+t*200,.8));
    if(t>t0+.5)s+=[0,1,2,3,4].map(k=>shard(cx+d+(rnd(k+i*7)-.5)*190,1392+rnd(k+i*5)*46,k*77,.9,k%2?'#C9764B':'#A8573A')).join('')}}
  if(panic)for(let i=0;i<5;i++){const q=(t*1.6+i*.23)%1;s+=drop(cx-150+i*75,fy-560*s0-q*90,12)}
  // the broom
  if(t>=T.tag-.1){const u=ease((t-T.tag+.1)/.3),x=lerp(1250,cx+190,u);s+=G(`translate(${x} 1380) rotate(${lerp(30,6,u)})`,rc(-11,-520,22,430,'#A8713F',10)+pa('M-46 -96 H46 L70 4 H-70Z',PAL.gold,7)+pa('M-30 -70 L-40 0 M0 -70 V0 M30 -70 L40 0','none',5)+rc(-48,-112,96,26,PAL.orange,8))+kArm(cx+95,ay,x-u*2+14,ay+10,26,36)}
  return s},shake:(t,T)=>hit(t,T.beat+1.45,16,.3)+hit(t,T.beat+1.8,18,.3)+hit(t,T.beat+2.15,22),accent:'#E9A07A'};

/* ---------- 31 NEIGHBOR: moving day, the neighbour goes first ---------- */
const sofaBack=(x,y)=>rc(x-265,y-235,530,190,PAL.scarf2,46,7);
const sofaFront=(x,y)=>rc(x-235,y-112,470,92,PAL.scarf,26,7)+rc(x-300,y-165,90,150,PAL.scarf,36,7)+rc(x+210,y-165,90,150,PAL.scarf,36,7)+pa(`M${x-240} ${y-14} v14 M${x+240} ${y-14} v14`,'none',20);
const house=(x,y,sk,door)=>`<g transform="translate(${x} ${y}) skewX(${sk})">`+rc(-150,-330,300,330,'#FBE3D6',8,8)+rc(70,-520,52,130,'#D98E63',6,7)+pa('M-190 -320 L0 -490 L190 -320Z',PAL.orange,8)+rc(-112,-262,86,86,'#DDF1F5',8,7)+pa('M-69 -262 V-176 M-112 -219 H-26','none',6)+rc(20,-262,86,86,'#DDF1F5',8,7)+pa('M63 -262 V-176 M20 -219 H106','none',6)+(door?rc(-44,-136,88,136,PAL.teal,8,7)+`<circle cx="-24" cy="-66" r="8" fill="${PAL.gold}"/>`:rc(-44,-136,88,136,I,8,7))+'</g>';
SC['31_neighbor']={cam:T=>[[0,500,900,1.0],[1.3,440,900,1.2],[T.teta,440,620,1.65],[T.kevin,440,890,1.17],[T.beat,520,920,1.0],[T.beat+1.3,660,1010,1.3],[T.beat+2.3,520,940,1.0],[T.punch,392,1060,1.7],[T.tag,185,1060,1.8],[T.mean,470,740,1.05]],
 draw(t){const b=t-T.beat;let s=sun(170,520,t)+cloud(760+t*6,500,.9)+`<rect x="-900" y="1370" width="2900" height="1200" fill="#CFE6C6"/>`+pa('M-900 1370 H2000');
  const set=b>=.55,pull=b>=1.0&&b<2.35,snap=b>=2.35,land=b>=2.75;
  // the house: leans, refuses, loses its front door
  s+=house(890,1375,pull?Math.sin(t*22)*2+6*clamp((b-1)/.8):snap&&b<2.8?-8*Math.cos((b-2.35)*20)*(1-(b-2.35)/.45):0,!snap);
  let tm='calm';if(t<T.teta)tm='smug';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const lift=!set,q=ease(b/.55),wob=lift?Math.sin(t*9)*2.4:0;
  const sx=b<0?440:lerp(440,262,q),syy=b<0?935+Math.sin(t*18)*4:lerp(935,1385,q*q);
  let km='happy';if(t>1.3)km='shocked';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(pull)km='shocked';if(snap)km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';
  if(b<0){s+=K(t,440+Math.sin(t*40)*3,1385,.8,{mood:km,arm:'up',bob:0});for(let i=0;i<4;i++){const z=(t*1.5+i*.27)%1;s+=drop(290+i*100,1010-z*60,13)}}
  // sofa with its passenger(s)
  const inside=sofaBack(sx,syy)+Te(t,land?sx-110:sx-20,syy-15,.62,{mood:tm})+(land?K(t,sx+115,syy-15,.62,{mood:km,arm:'none'}):'')+sofaFront(sx,syy);
  s+=G(`rotate(${wob} ${sx} ${syy})`,inside);
  if(b>=0&&b<1.0)s+=K(t,lerp(440,690,(b-.2)/.7),1385,.72,{mood:'happy',arm:'throw',bob:-Math.abs(Math.sin(t*16))*20});
  if(pull){const kx=690-20*clamp(b-1);s+=pa(`M${kx+70} 1185 L846 1306`,'none',14,'#A8713F')+K(t,kx,1385,.72,{mood:km,arm:'none',r:-14+Math.sin(t*26)*2})+kArm(kx-10,1190,kx+95,1192,16,34)+kArm(kx-60,1200,kx+70,1184,26,34);for(let i=0;i<4;i++){const z=(t*2+i*.27)%1;s+=drop(kx-190+i*45,1000-z*70,12)}}
  if(snap&&!land){const z=(b-2.35)/.4;s+=K(t,lerp(670,377,z),lerp(1385,1370,z)-Math.sin(z*3.14)*430,lerp(.72,.62,z),{mood:'shocked',arm:'up',r:-300*z})}
  // the souvenir: the front door, still on its rope
  if(snap){const z=clamp((b-2.35)/.45),dx=lerp(890,land?602:690,z),dy=1385-Math.sin(z*3.14)*220;s+=G(`translate(${dx} ${dy}) rotate(${lerp(0,-12,z)+(z<1?z*360:0)})`,rc(-44,-136,88,136,PAL.teal,8,7)+`<circle cx="-24" cy="-66" r="8" fill="${PAL.gold}"/>`)}
  if(land&&t<T.mean)s+=pa('M462 1220 Q522 1300 578 1318','none',12,'#A8713F')+kArm(432,1215,467,1222,18,30);
  return s},shake:(t,T)=>hit(t,T.beat+.55,18)+(t>T.beat+1&&t<T.beat+2.35?4:0)+hit(t,T.beat+2.75,20),accent:'#8CCB9B'};
/* ---------- 20 CATS: caught with the pot, one of the gang ---------- */
const SAUCE='#C8502B';
const cat=(x,y,s,f,t,o={})=>{const h=o.no?Math.sin(t*22)*16:0,l=o.look||0;return G(`translate(${x} ${y}) scale(${s})`,pa(`M55 -20 Q140 -10 128 -${80+14*Math.sin(t*5+x)}`,'none',30)+pa(`M55 -20 Q140 -10 128 -${80+14*Math.sin(t*5+x)}`,'none',18,f)
 +pa('M-64 0 Q-84 -130 0 -152 Q84 -130 64 0Z',f)+el(-28,-4,24,14,f,5)+el(28,-4,24,14,f,5)
 +G(`translate(${h} -190) rotate(${h*.5})`,pa('M-70 -20 L-66 -92 L-20 -56Z M70 -20 L66 -92 L20 -56Z',f)+el(0,0,78,64,f)+el(-28,-10,17,20,'#fff',4)+el(28,-10,17,20,'#fff',4)+`<circle cx="${-28+l*8}" cy="-8" r="9" fill="${I}"/><circle cx="${28+l*8}" cy="-8" r="9" fill="${I}"/>`
 +`<ellipse cx="0" cy="30" rx="40" ry="22" fill="${SAUCE}"/><circle cx="-46" cy="20" r="8" fill="${SAUCE}"/>`+pa('M-9 12 H9 L0 21Z','#F6C1C7',4)+pa('M-14 34 Q-7 42 0 32 Q7 42 14 34','none',5)+pa('M-54 20 l-44 -8 M-54 32 l-44 8 M54 20 l44 -8 M54 32 l44 8','none',4)))};
const pot=(x,y,r,s=1)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-150 -30 h-34 v40 h40 M150 -30 h34 v40 h-40','none',14)+pa('M-140 -70 H140 L126 80 Q124 100 100 100 H-100 Q-124 100 -126 80Z',PAL.scarf2,7)+el(0,-70,140,26,'#5B2A22')+pa('M-104 -56 Q-110 10 -96 20 Q-84 10 -90 -52Z M40 -50 Q36 30 52 44 Q68 30 62 -52Z',SAUCE,0));
const bowl=(x,y)=>pa(`M${x-52} ${y-46} H${x+52} Q${x+46} ${y} ${x+20} ${y} H${x-20} Q${x-46} ${y} ${x-52} ${y-46}Z`,'#fff',6);
SC['20_cats']={cam:T=>[[0,330,960,1.45],[.5,520,920,1.0,0,.3],[T.teta,850,850,1.65],[T.kevin,330,950,1.25],[T.kevin+1.2,500,930,1.02],[T.beat,470,930,1.0],[T.beat+1.1,370,960,1.2],[T.beat+2.2,330,940,1.55],[T.punch,370,960,1.4],[T.punch+1.3,480,960,1.08],[T.tag,850,850,1.75],[T.mean,620,600,1.08]],
 draw(t){const b=t-T.beat,cx=330,fy=1385,s0=.88,my=fy-373*s0;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  // stove with an empty ring where the pot was
  s+=rc(610,1090,330,280,'#fff',14,7)+rc(645,1160,260,150,'#DDF1F5',12)+rc(665,1070,220,22,I,8,0)+[660,710,840,890].map(q=>`<circle cx="${q}" cy="1127" r="12" fill="${PAL.orange}" stroke="${I}" stroke-width="4"/>`).join('')+pa('M720 1052 v-30 M775 1046 v-42 M830 1052 v-30','none',8,'#C9D6DE');
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,860,1385,.86,{mood:tm});
  const no=(t>.9&&t<T.teta)||(b>1.1&&b<2.15),look=b>=2.2&&t<T.punch?1:0,m=b>=2.2;
  let km='shocked';if(t>.45)km='happy';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(b>=0)km='neutral';if(m)km='shocked';if(t>=T.punch)km='happy';if(t>=T.mean)km='neutral';
  const sx=no?Math.sin(t*22)*9:0;
  // the gang behind him
  const up=(d,x,y,q,f,l)=>{const u=back((b-d)/.25);return b>d?cat(x,y,q*Math.max(.05,u),f,t,{no,look:l}):''};
  s+=up(.7,75,1385,.82,'#9AA0A6',look);
  s+=K(t,cx+sx,fy,s0,{mood:km,arm:'none',r:sx*.35});
  const fx=cx+sx*1.6;
  if(t<T.mean){s+=`<g fill="${SAUCE}"><circle cx="${fx-52}" cy="${my-8}" r="17"/><circle cx="${fx+56}" cy="${my+2}" r="20"/><circle cx="${fx-34}" cy="${my+34}" r="15"/><circle cx="${fx+26}" cy="${my+42}" r="17"/><circle cx="${fx+76}" cy="${my-34}" r="9"/><circle cx="${fx-4}" cy="${my-52}" r="8"/><circle cx="${fx-74}" cy="${my-36}" r="7"/></g>`+pa(`M${fx+26} ${my+42} v34`,'none',12,SAUCE)}
  if(m){const u=back((b-2.2)/.22),ty=fy-600*s0;s+=G(`translate(${cx} ${ty+34}) scale(${u})`,pa('M-96 40 L-100 -58 L-30 -4Z M96 40 L100 -58 L30 -4Z',PAL.hairK)+pa('M-84 18 L-86 -30 L-52 -4Z M84 18 L86 -30 L52 -4Z','#F6C1C7',0))+pa(`M${cx-86} ${my-14} l-74 -16 M${cx-86} ${my+4} l-76 8 M${cx+86} ${my-14} l74 -16 M${cx+86} ${my+4} l76 8`,'none',6)}
  // pot in his arms; in the punch he holds it out for more
  const ask=t>=T.punch&&t<T.mean,py=ask?1235-20*Math.sin(t*9):1240;
  s+=pot(cx,py,ask?6:-4+2*Math.sin(t*9),.86);
  s+=kArm(cx-108,fy-255*s0,cx-140,py-10,-20,38);
  if(t<.45){const q=Math.sin(t*40)*5;s+=pa(`M${cx+190} ${my+10+q} L${cx+30} ${my+20+q}`,'none',18)+pa(`M${cx+190} ${my+10+q} L${cx+30} ${my+20+q}`,'none',9,'#C9D1D7')+el(cx+14,my+18+q,46,30,'#C9D1D7')+el(cx+14,my+10+q,34,16,SAUCE,0)+kArm(cx+108,fy-255*s0,cx+190,my+14+q,60,38)+drop(cx+20,my+66+(t*500)%120,13,SAUCE)}
  else{s+=kArm(cx+108,fy-255*s0,cx+140,py-10,20,38);if(t<1.1){const q=(t-.45)/.65;s+=G(`translate(${lerp(500,1240,q)} ${1050-Math.sin(q*3.14)*330}) rotate(${q*620})`,pa('M0 0 L150 0','none',18)+pa('M0 0 L150 0','none',9,'#C9D1D7')+el(-10,8,46,30,'#C9D1D7'))}}
  // cats in front, never hiding very hard
  s+=cat(545,1405,.9,PAL.gold,t,{no,look:-look});
  s+=up(0,675,1410,.74,'#fff',-look);
  if(b>.35&&t<T.mean){const u=back((b-.35)/.25);s+=cat(170,1440,.74*Math.max(.05,u),'#5B7083',t,{no,look})}
  if(ask)s+=[[170,1475],[545,1450],[690,1452]].map(([x,y],i)=>bowl(x,y-14*Math.abs(Math.sin(t*9+i)))).join('');
  return s},shake:(t,T)=>hit(t,T.beat+2.2,12),accent:'#F2B6A0'};

/* ---------- 21 LIAR: Teta follows him home, two steps behind ---------- */
const cbox=(x,y,r,s=1,i=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,rc(-80,-100,160,100,['#F6C1C7','#fff','#F2C14E'][i%3],8,7)+pa('M-80 -72 H80','none',5)+tx(0,-20,50,'CAKE',I,'BN'));
const PILE=[[430,0],[590,1],[750,2],[910,0],[1060,1],[500,2],[665,0],[830,1],[990,2],[575,1],[745,0],[900,2],[660,2],[820,1]].map(([x,c],i)=>({x,c,row:i<5?0:i<9?1:i<12?2:3}));
SC['21_liar']={cam:T=>[[0,450,930,1.12],[1.3,620,920,1.5],[T.teta,215,860,1.65],[T.kevin,610,900,1.5],[T.kevin+1.2,440,930,1.08],[T.beat,470,920,1.0],[T.beat+1.35,640,930,1.12],[T.beat+1.95,620,930,1.0],[T.punch,640,960,1.6],[T.tag,200,870,1.7],[T.mean,560,600,1.05]],
 draw(t){const b=t-T.beat,stop=1.3,v0=170;
  const scr=x=>x<T.beat?v0*x:v0*T.beat+(()=>{const q=Math.min(x-T.beat,stop);return 900*q})();const off=scr(t),end=scr(T.beat+stop),hx=1010+end-off,walk=b<stop,fast=b>=0&&walk;
  let s=cloud(((900-off*.15)%1500+1500)%1500-200,470,1)+cloud(((300-off*.15)%1500+1500)%1500-200,590,.75);
  s+=`<rect x="-900" y="1370" width="2900" height="1200" fill="#E3E7EA"/>`+pa('M-900 1370 H2000');
  for(let i=0;i<9;i++){const x=((i*260-off)%2340+2340)%2340-500;s+=pa(`M${x} 1370 l-50 90`,'none',5,'#B9C2C9')}
  for(let i=0;i<3;i++){const x=((500+i*780-off)%2340+2340)%2340-600;if(x<hx-520)s+=pa(`M${x} 1370 V1120`,'none',24,'#A8713F')+el(x,1040,110,120,'#8CCB9B')}
  // Kevin's house
  if(hx<2200){s+=rc(hx-230,560,900,810,'#FBE3D6',0,8)+pa(`M${hx-300} 570 L${hx+200} 330 L${hx+900} 330 V570Z`,PAL.orange,8);
   const open=b>=1.95;s+=rc(hx-150,890,250,480,open?I:PAL.teal,10,8)+(open?'':`<circle cx="${hx+66}" cy="1140" r="13" fill="${PAL.gold}" stroke="${I}" stroke-width="4"/>`)+rc(hx-115,800,180,64,'#fff',10,6)+tx(hx-25,850,54,'KEVIN',I,'BN');
   if(open){const k=ease((b-1.95)/.2);s+=pa(`M${hx+100} 890 L${hx+100+130*k} 930 V1420 L${hx+100} 1370Z`,PAL.teal,8)}}
  const step=fast?17:8.5,bob=walk?-Math.abs(Math.sin(t*step))*16:0,kr=walk?Math.sin(t*step)*3+(fast?9:0):0;
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const tag=t>=T.tag-.05&&t<T.mean;
  s+=Te(t,200,1385,.86,{mood:tm,bob:walk?-Math.abs(Math.sin(t*step*.5))*8:undefined,arm:tag?'none':undefined});
  if(tag){const u=ease((t-T.tag+.05)/.2);s+=pa(`M300 1200 Q400 1160 372 ${lerp(1200,1010,u)}`,'none',42,PAL.teal)+G(`translate(372 ${lerp(1190,1000,u)}) rotate(8)`,pa('M0 40 V-90 M-26 -170 V-120 Q-26 -90 0 -90 Q26 -90 26 -120 V-170 M0 -170 V-90','none',22)+pa('M0 40 V-90 M-26 -170 V-120 Q-26 -90 0 -90 Q26 -90 26 -120 V-170 M0 -170 V-90','none',10,'#C9D1D7'))+`<circle cx="372" cy="${lerp(1190,1000,u)}" r="24" fill="${PAL.skinT}"/>`}
  const buried=b>=2.5,kx=640,s0=.84,my=1385-373*s0;
  if(!buried){
   let km='happy';if(t>1.3)km='neutral';if(t>=T.kevin)km='shocked';if(t>=T.kevin+1.2)km='happy';if(fast)km='shocked';if(b>=stop)km='happy';if(b>=1.95)km='shocked';
   s+=K(t,kx,1385,s0,{mood:km,arm:b>=stop?'up':'none',bob,r:kr});
   if(b>=stop)s+=cake(kx,1385-600*s0-88+(b-stop<.25?-260*(1-(b-stop)/.25):0),.62,3*Math.sin(t*6));else{const cy=1180+bob,cxk=440; // the cake he is "hiding"
    s+=kArm(kx-95,1385-255*s0+bob,cxk+60,cy+84,40,36)+cake(cxk,cy,.82,-6+kr)+kArm(kx+95,1385-255*s0+bob,kx+165,1385-150*s0+bob+(walk?Math.sin(t*step)*26:0),14,36)}
   s+=`<g transform="rotate(${kr} ${kx} 1385) translate(0 ${bob*s0})">`+`<g fill="#fff" stroke="${I}" stroke-width="4"><circle cx="${kx-50}" cy="${my+4}" r="17"/><circle cx="${kx+52}" cy="${my-4}" r="19"/><circle cx="${kx+30}" cy="${my+38}" r="14"/><circle cx="${kx-26}" cy="${my+40}" r="12"/></g><circle cx="${kx+66}" cy="${my-34}" r="10" fill="#C0392B" stroke="${I}" stroke-width="4"/></g>`;
   if(walk)for(let i=0;i<4;i++){const q=(t*1.5+i*.27)%1;s+=drop(kx-120+i*80,850-q*60,12)}
   if(walk)for(let i=0;i<5;i++){const q=(t*1.2+i*.2)%1;s+=`<circle cx="${430-q*(fast?500:160)}" cy="${1270+q*q*110}" r="9" fill="#F6C1C7" stroke="${I}" stroke-width="3"/>`}
   if(fast)s+=[0,1,2,3].map(i=>pa(`M${20-i*30+((t*900+i*200)%200)} ${800+i*130} h-150`,'none',9,'#C9D6DE')).join('')}
  // the avalanche
  if(b>=1.95){PILE.forEach((p,i)=>{const t0=1.95+i*.05,q=clamp((b-t0)/.4),x=lerp(hx-25,p.x,q),y=lerp(1250,1392-p.row*98,q)-Math.sin(q*3.14)*(260+rnd(i)*160);if(b>t0&&!(p.row==3))s+=cbox(x,y,q<1?q*360:(rnd(i)-.5)*12,1,p.c)});
   if(buried){let km='shocked';if(t>=T.punch)km='confused';if(t>=T.mean)km='neutral';const u=back((b-2.5)/.25),hy=lerp(1250,1010,u);
    s+=KH(t,665,hy,.84,{mood:km,r:-6})+`<g fill="#fff" stroke="${I}" stroke-width="4"><circle cx="617" cy="${hy+74}" r="15"/><circle cx="722" cy="${hy+58}" r="18"/><circle cx="700" cy="${hy+98}" r="12"/></g>`+cake(655,hy-160,.5,-12);
    PILE.forEach((p,i)=>{if(p.row==2)s+=cbox(p.x,1392-196+34,(rnd(i)-.5)*12,1,p.c)});
    PILE.forEach((p,i)=>{if(p.row==1)s+=cbox(p.x,1392-98,(rnd(i)-.5)*12,1,p.c)});PILE.forEach((p,i)=>{if(p.row==0)s+=cbox(p.x,1392,(rnd(i)-.5)*12,1,p.c)})}}
  return s},shake:(t,T)=>(t>T.beat+1.95&&t<T.beat+2.5?7:0)+hit(t,T.beat+2.55,18),accent:'#F6C1C7'};
/* ---------- 39 SOUP: whatever the ladle lifts, it is not vegetables ---------- */
const chefHat=(x,y,s,r=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-88 0 V-56 Q-150 -84 -118 -140 Q-92 -176 -56 -158 Q-34 -208 16 -194 Q52 -204 66 -162 Q118 -170 124 -122 Q132 -78 88 -56 V0Z','#fff',7)+pa('M-88 -22 H88','none',6,'#C9D1D7'));
const courier=(x,y,s,t,o={})=>{const b=(t%2.9)>2.75;return G(`translate(${x} ${y}) rotate(${o.r||0}) scale(${s})`,(o.body===0?'':pa('M-120 300 Q-130 130 0 118 Q130 130 120 300Z','#4F7A5B',7)+pa('M0 124 V300','none',6)+rc(36,176,62,40,'#fff',6,5)+tx(67,206,28,'FAST',I,'BN'))
 +el(0,20,88,98,'#B97F52',6)+(b?pa('M-48 10 h30 M18 10 h30','none',7):el(-32,10,17,21,'#fff',4)+el(32,10,17,21,'#fff',4)+`<circle cx="${-32+(o.look||0)*7}" cy="13" r="8" fill="${I}"/><circle cx="${32+(o.look||0)*7}" cy="13" r="8" fill="${I}"/>`)
 +pa('M-46 62 Q-24 38 0 54 Q24 38 46 62 Q22 74 0 64 Q-22 74 -46 62Z',I,2)+(o.smile?pa('M-24 84 Q0 102 24 84','none',6):pa('M-16 88 h32','none',6))
 +pa('M-104 -6 Q-112 -130 0 -134 Q112 -130 104 -6 Q60 -34 0 -34 Q-60 -34 -104 -6Z','#6E9B7A',7)+pa('M-22 -132 Q0 -90 -20 -36 M22 -132 Q0 -90 20 -36','none',5)
 +pa('M-92 6 Q-88 90 -40 112','none',7))};
const noodle=(x,y,s,t)=>G(`translate(${x} ${y}) scale(${s})`,[0,1,2].map(i=>pa(`M${-60+i*36} 0 q${16+6*Math.sin(t*5+i)} 34 0 62 q-14 26 4 ${46+i*10}`,'none',15)+pa(`M${-60+i*36} 0 q${16+6*Math.sin(t*5+i)} 34 0 62 q-14 26 4 ${46+i*10}`,'none',8,'#F2D98C')).join(''));
const food={box:(x,y)=>G(`translate(${x} ${y})`,rc(-98,-112,196,112,'#fff',8,7)+`<rect x="-95" y="-109" width="190" height="34" fill="${PAL.orange}"/>`+tx(0,-26,50,'TAKEOUT',I,'BN')),
 burger:(x,y)=>G(`translate(${x} ${y})`,pa('M-84 -64 Q-80 -136 0 -138 Q80 -136 84 -64Z','#E9B44C',7)+[[-36,-100],[6,-116],[40,-96]].map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="8" ry="5" fill="#fff"/>`).join('')+pa('M-92 -62 Q-70 -40 -46 -58 Q-22 -38 0 -58 Q24 -38 46 -58 Q70 -40 92 -62Z','#8CCB9B',5)+rc(-86,-46,172,24,'#7A4A2B',10,6)+rc(-80,-24,160,26,'#E9B44C',12,6)),
 fries:(x,y)=>G(`translate(${x} ${y})`,[-50,-28,-6,16,38].map((q,i)=>`<rect x="${q}" y="${-150-(i%2)*22}" width="18" height="110" fill="${PAL.shirtK}" stroke="${I}" stroke-width="5" transform="rotate(${(i-2)*4} ${q} -60)"/>`).join('')+pa('M-66 -88 Q0 -62 66 -88 L52 0 H-52Z','#C0392B',7)),
 carrot:(x,y)=>G(`translate(${x+4} ${y-44}) rotate(38) scale(1.5)`,pa('M-46 -16 Q-50 10 -40 18 L62 4Z',PAL.orange,5)+pa('M-46 0 l-34 -16 M-46 0 l-38 4 M-46 0 l-28 20','none',7,'#4F7A5B'))};
const ladle=(x,y,hx,hy)=>pa(`M${x-60} ${y} L${hx} ${hy}`,'none',24)+pa(`M${x-60} ${y} L${hx} ${hy}`,'none',13,'#C9D1D7')+pa(`M${x-92} ${y-6} H${x+92} Q${x+82} ${y+74} ${x} ${y+74} Q${x-82} ${y+74} ${x-92} ${y-6}Z`,'#C9D1D7',7);
SC['39_soup']={cam:T=>[[0,470,900,1.08],[1.2,390,880,1.38],[T.teta,690,870,1.22],[T.kevin,340,900,1.45],[T.beat,480,880,1.05],[T.beat+.75,520,800,1.3],[T.beat+1.5,520,880,1.05],[T.beat+2.1,530,860,1.4],[T.punch,420,880,1.32],[T.tag,730,880,1.3],[T.mean,600,600,1.05]],
 draw(t){const b=t-T.beat,px=560,ry=1000,kx=200,s0=.88,fy=1385,tip=t>=T.tag&&t<T.mean;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  s+=rc(390,1180,340,190,'#fff',12,7)+rc(425,1222,270,108,'#DDF1F5',10,6)+[0,1,2,3].map(i=>pa(`M${470+i*60} 1178 q${10*Math.sin(t*16+i)} -16 0 -26`,'none',13,PAL.orange)).join('');
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,895,1385,.84,{mood:tm,arm:tip?'none':undefined});
  let km='happy';if(t>.0&&t<.5)km='shocked';if(t>=T.teta+.5)km='shocked';if(t>=T.kevin)km='happy';if(b>=.1)km='shocked';if(b>=.75&&b<1.5)km='confused';if(t>=T.punch)km='shocked';if(t>=T.tag)km='neutral';
  s+=K(t,kx,fy,s0,{mood:km,arm:'none'})+chefHat(kx,fy-590*s0,.95,-6+3*Math.sin(t*4));
  // steam + pot back
  for(let i=0;i<4;i++){const q=(t*.6+i*.25)%1;s+=`<circle cx="${px-90+i*60+Math.sin(t*3+i)*12}" cy="${ry-60-q*260}" r="${16+q*22}" fill="#EEF2F4" opacity="${(1-q)*.9}"/>`}
  s+=el(px,ry,158,34,'#C8502B',7);
  // one lift per item: [start, up, hold until, item]
  const L=[[-.3,.0,1.15,'box'],[T.teta+.45,T.teta+.8,T.kevin-.05,'burger'],[T.kevin+.1,T.kevin+.4,T.beat-.05,'carrot'],[T.beat+.05,T.beat+.3,T.beat+.7,'fries'],[T.beat+.72,T.beat+1.0,T.beat+1.5,'bill']];
  let y=1090,it=null;for(const [a,u,h,n] of L){if(t>=a&&t<h+.25){y=t<h?lerp(1090,840,back((t-a)/(u-a))):lerp(840,1090,(t-h)/.22);it=n}}
  const guy=b>=1.5;
  if(!guy){y+=Math.sin(t*9)*5;const hx=385,hy=y-210;
   if(it=='bill'){const u=clamp((b-.9)/.45),len=60+330*u;let z='';for(let i=0;i<6;i++)if(len>90+i*52)z+=pa(`M-58 ${70+i*52} h${60+(i*37)%40} M44 ${70+i*52} h18`,'none',7,'#5B7083');
     s+=G(`translate(${px} ${y-len}) rotate(${4*Math.sin(t*8)} 0 ${len})`,pa(`M-82 0 l20 14 l21 -14 l21 14 l20 -14 l21 14 l20 -14 l21 14 l20 -14 V${len} H-82Z`,'#fff',7)+(len>120?tx(0,58,46,'DELIVERY',PAL.orange,'BN'):'')+z)}
   else if(it)s+=food[it](px,y+4);
   if(it&&y<1000)for(let i=0;i<3;i++)s+=drop(px-54+i*54,y+96+((t*420+i*70)%150),11,'#C8502B');
   s+=ladle(px,y,hx,hy)+kArm(kx+108*s0,fy-255*s0,hx,hy,40,38)}
  else{const u=back((b-1.5)/.3),hy=lerp(1180,t>=T.punch?800:770,u)+Math.sin(t*3)*5;
   s+=courier(px,hy,1,t,{r:3*Math.sin(t*2.4),look:t<T.punch?-1:tip?1:-1,smile:t>=T.punch})+noodle(px-6,hy-128,1.15,t);
   if(t<T.mean){const w=Math.sin(t*12)*14;s+=pa(`M${px+104} ${hy+190} Q${px+170} ${hy+130} ${px+150+w*.4} ${hy+50}`,'none',38,'#4F7A5B')+`<circle cx="${px+150+w}" cy="${hy+34}" r="23" fill="#B97F52" stroke="${I}" stroke-width="4"/>`}
   s+=kArm(kx+108*s0,fy-255*s0,kx+160,fy-430*s0,24,38);
   s+=burst(t,T.beat+1.5,px,ry,11,760,(x,y,i)=>drop(x,y,15,'#C8502B'))}
  s+=kArm(kx-108*s0,fy-255*s0,kx-150,guy?fy-430*s0:fy-120*s0,-16,38);
  // pot front
  s+=pa(`M${px-158} ${ry+14} h-44 v46 h52 M${px+158} ${ry+14} h44 v46 h-52`,'none',15)+pa(`M${px-160} ${ry} Q${px} ${ry+62} ${px+160} ${ry} L${px+146} ${ry+130} Q${px+142} ${ry+156} ${px+112} ${ry+156} H${px-112} Q${px-142} ${ry+156} ${px-146} ${ry+130}Z`,PAL.scarf2,7)+pa(`M${px-118} ${ry+50} v54`,'none',12,'#F6C1C7');
  if(t<T.beat)s+=rc(px-112,ry+62,224,62,'#fff',10,6)+tx(px,ry+110,50,'HOMEMADE',I,'BN');
  else s+=G(`translate(${px} ${ry+93}) rotate(${clamp((b-1.5)/.2)*13})`,rc(-112,-31,224,62,'#fff',10,6)+tx(0,17,50,'HOMEMADE',I,'BN'));
  if(tip){const u=ease((t-T.tag)/.25),q=seg(t,T.tag+.35,T.tag+.75);s+=pa(`M${895-100} ${1385-255*.84} Q770 1130 ${lerp(790,752,u)} ${lerp(1200,985,u)}`,'none',40,PAL.teal)+`<circle cx="${lerp(790,752,u)}" cy="${lerp(1200,985,u)}" r="23" fill="${PAL.skinT}"/>`;
   const cx=lerp(745,705,q),cy=lerp(950,845,q)-Math.sin(q*3.14)*110;s+=el(cx,cy,24*Math.max(.25,Math.abs(Math.cos(q*9))),24,PAL.gold,5)}
  return s},shake:(t,T)=>hit(t,T.beat+1.5,16),accent:'#F2C14E'};

/* ---------- 40 SNOW: dishes hidden in the garden, and the sun has plans ---------- */
const DISH=[...Array(13)].map((_,i)=>({k:['plate','pan','cup','plate','bowl'][i%5],x:(rnd(i+3)-.5)*56,f:['#fff','#9AA6AE','#F2B6A0','#DDF1F5','#F2C14E'][(i*3)%5]}));
const dish=(d,x,y)=>G(`translate(${x} ${y})`,d.k=='plate'?pa('M-118 -28 H118 Q92 0 54 0 H-54 Q-92 0 -118 -28Z',d.f,6)+pa('M-60 -30 q14 26 30 4 q12 22 34 -2','none',9,'#A8573A'):
 d.k=='pan'?pa('M96 -30 L230 -52','none',26)+pa('M-104 -44 H104 L92 -4 Q90 0 82 0 H-82 Q-90 0 -92 -4Z','#5B7083',6)+pa('M-40 -42 q8 30 22 4 q14 24 26 -4','none',9,'#F2D98C'):
 d.k=='cup'?pa('M52 -44 q40 4 12 34','none',11)+rc(-54,-52,108,52,d.f,10,6)+pa('M-30 -50 v22 M0 -50 v32','none',9,'#7A4A2B'):
 pa('M-92 -48 H92 Q84 0 40 0 H-40 Q-84 0 -92 -48Z',d.f,6)+pa('M-50 -48 q10 34 26 2','none',10,'#C8502B'));
const DH=d=>d.k=='plate'?30:d.k=='pan'?44:d.k=='cup'?52:48;
SC['40_snow']={cam:T=>[[0,480,930,1.05],[1.3,400,930,1.35],[T.teta,720,760,1.15],[T.kevin,330,920,1.4],[T.beat,520,880,1.0],[T.beat+.95,590,930,1.2],[T.beat+1.9,520,900,1.0],[T.punch,400,900,1.28],[T.tag,790,900,1.38],[T.mean,600,600,1.05]],
 draw(t){const b=t-T.beat,mx=585,kx=215,s0=.88,fy=1385,melt=ease(clamp((b-.45)/1.9)),H=lerp(650,0,clamp(melt)),gone=b>1.9;
  const su=ease((t-T.teta-.1)/.8),hot=clamp((b-.2)/.8),sunx=lerp(1250,885,su),suny=lerp(300,600,su);
  let s=G(`translate(${sunx} ${suny}) scale(${1+.35*hot+.03*Math.sin(t*8)}) translate(${-sunx} ${-suny})`,sun(sunx,suny,t*2)+(t>T.kevin?`<circle cx="${sunx-20}" cy="${suny-8}" r="6" fill="${I}"/><circle cx="${sunx+20}" cy="${suny-8}" r="6" fill="${I}"/>`+pa(`M${sunx-20} ${suny+14} q20 20 40 0`,'none',6):''));
  s+=cloud(lerp(800,1150,su),480,1.15)+cloud(170-t*6,500,.8);
  const green=clamp((b-.6)/1.5);
  s+=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EDF4F7"/><g opacity="${green}"><rect x="-900" y="1370" width="2900" height="1200" fill="#B9DDBF"/></g>`+pa('M-900 1370 H2000');
  if(green>.3)for(let i=0;i<11;i++){const x=-60+i*118;s+=pa(`M${x} 1370 q-4 -24 -14 -34 M${x} 1370 q2 -28 4 -40 M${x} 1370 q8 -22 18 -28`,'none',7,'#4F7A5B');if(i%3==1)s+=pa(`M${x+40} 1370 v-44`,'none',6,'#4F7A5B')+el(x+40,1318,15,15,'#F6C1C7',5)}
  if(b<1.2)for(let i=0;i<22;i++){const q=(t*.28+rnd(i))%1;s+=`<circle cx="${rnd(i+40)*1080+Math.sin(t*2+i)*18}" cy="${380+q*980}" r="${7+rnd(i+9)*7}" fill="#fff" stroke="#9DB4C2" stroke-width="4" opacity="${1-clamp(b)}"/>`}
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='smug';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const tag=t>=T.tag-.05&&t<T.mean;
  s+=Te(t,900,1385,.84,{mood:tm,arm:tag?'none':undefined});
  // the tower, and the snow over it
  const wob=(b>1?Math.sin(t*7)*clamp(b-1)*7:0);let y=1374,tw='';DISH.forEach((d,i)=>{tw+=dish(d,mx+d.x+wob*i/5,y);y-=DH(d)});s+=tw;
  if(H>8){const w=lerp(215,300,melt);s+=pa(`M${mx-w} 1376 Q${mx-w*.92} ${1376-H*.62} ${mx-w*.42} ${1376-H*.86} Q${mx-20} ${1376-H*1.12} ${mx+w*.4} ${1376-H*.84} Q${mx+w*.95} ${1376-H*.6} ${mx+w} 1376Z`,'#fff',7)+pa(`M${mx-w*.6} ${1376-H*.4} q30 -26 62 -12 M${mx+w*.2} ${1376-H*.62} q34 -18 58 4`,'none',7,'#C9D6DE');
   // things that refuse to stay hidden
   if(melt<.5){s+=G(`translate(${mx-118} ${1376-H*.5}) rotate(-38)`,dish(DISH[0],0,0))+G(`translate(${mx+110} ${1376-H*.28}) rotate(28)`,dish(DISH[2],0,0))+G(`translate(${mx+72} ${1376-H*.74}) rotate(-24) scale(.9)`,dish(DISH[1],0,0))}
   if(b>.4)for(let i=0;i<6;i++){const q=(t*1.3+i*.17)%1;s+=drop(mx-w*.8+i*w*.32,1376-H*.5+q*H*.5,13)}}
  if(b>.6&&t<T.mean+1)s+=`<ellipse cx="${mx}" cy="1392" rx="${330*clamp((b-.6)/1.3)}" ry="17" fill="#7CC6DB" stroke="${I}" stroke-width="5"/>`;
  // Kevin: shovel, hope, umbrella, last snowball
  let km='happy';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='happy';if(b>=0)km='shocked';if(gone)km='neutral';if(t>=T.punch)km='happy';if(t>=T.tag)km='confused';if(t>=T.mean)km='neutral';
  const dig=t<T.teta||(t>=T.kevin&&b<0),umb=b>=.15&&!gone,ball=b>=1.9&&t<T.punch;
  s+=K(t,kx,fy,s0,{mood:km,arm:t>=T.punch&&t<T.tag?'up':'none',r:dig?3*Math.sin(t*9):0});
  // scarf
  s+=pa(`M${kx-70} ${fy-318*s0} Q${kx} ${fy-280*s0} ${kx+70} ${fy-318*s0}`,'none',34,PAL.scarf)+pa(`M${kx+46} ${fy-300*s0} q26 50 6 ${92+8*Math.sin(t*5)}`,'none',30,PAL.scarf);
  const shL=[kx-100,fy-255*s0],shR=[kx+100,fy-255*s0];
  if(dig){const q=(t*1.5)%1,sw=Math.sin(q*6.283),hx=kx+150,hy=1150-40*sw;s+=pa(`M${kx+20} ${1240+30*sw} L${kx+240} ${1120-90*sw}`,'none',20)+pa(`M${kx+20} ${1240+30*sw} L${kx+240} ${1120-90*sw}`,'none',10,'#A8713F')+G(`translate(${kx+250} ${1116-92*sw}) rotate(${-25-18*sw})`,pa('M-20 -46 H70 Q92 0 70 46 H-20Z','#9AA6AE',7)+(sw>-.2?pa('M-10 -40 Q30 -92 66 -40Z','#fff',6):''))+kArm(shL[0],shL[1],kx+50,1228+26*sw,40,36)+kArm(shR[0],shR[1],hx,hy+20,14,36);
   for(let i=0;i<4;i++){const u=(q+i*.06)%1;s+=`<circle cx="${kx+300+u*190+i*16}" cy="${1000-Math.sin(u*3.14)*(330+i*20)+u*60}" r="${15-i*2}" fill="#fff" stroke="${I}" stroke-width="5"/>`}}
  else if(umb){const ux=mx-10,uy=Math.min(720,1376-H-120);s+=pa(`M${kx+150} 1110 L${ux} ${uy}`,'none',16)+G(`translate(${ux} ${uy}) rotate(${10+4*Math.sin(t*10)})`,pa('M-250 30 Q-210 -140 0 -150 Q210 -140 250 30 Q205 -6 168 30 Q126 -6 84 30 Q42 -6 0 30 Q-42 -6 -84 30 Q-126 -6 -168 30 Q-205 -6 -250 30Z',PAL.orange,7)+pa('M-84 30 Q-70 -90 0 -150 Q70 -90 84 30','none',6))+kArm(shL[0],shL[1],kx+110,1150,46,36)+kArm(shR[0],shR[1],kx+152,1106,10,36)}
  else if(ball){const u=seg(t,T.beat+1.95,T.beat+2.35),ty=y-22,pl=b>2.5;const hx=lerp(kx+170,mx-70,u),hy=lerp(1090,ty+20,ease(u));
   s+=kArm(shL[0],shL[1],kx-140,fy-120*s0,-16,36)+kArm(shR[0],shR[1],hx,hy,-30,36);if(!pl)s+=`<circle cx="${hx+48}" cy="${hy-22}" r="34" fill="#fff" stroke="${I}" stroke-width="6"/>`;else s+=burst(t,T.beat+2.5,mx,ty,7,330,(x,y)=>drop(x,y,12),900)}
  else if(!(t>=T.punch&&t<T.tag))s+=kArm(shL[0],shL[1],kx-136,fy-120*s0,-16,36)+kArm(shR[0],shR[1],kx+136,fy-120*s0,16,36);
  if(tag){const u=ease((t-T.tag+.05)/.22),hx=lerp(770,700,u),hy=lerp(1230,1040,u),sq=1+.08*Math.sin(t*14);s+=pa(`M${900-102} ${1385-255*.84} Q740 1180 ${hx} ${hy}`,'none',40,PAL.teal)+G(`translate(${hx-10} ${hy-44}) rotate(-8) scale(${1/sq} ${sq})`,rc(-88,-50,176,64,PAL.shirtK,14,7)+rc(-88,-62,176,26,'#4F7A5B',10,7)+[[-50,-14],[-10,-4],[34,-18],[60,2]].map(([a,c])=>`<circle cx="${a}" cy="${c}" r="7" fill="#D9A83A"/>`).join(''))+`<circle cx="${hx}" cy="${hy}" r="23" fill="${PAL.skinT}"/>`}
  return s},shake:(t,T)=>hit(t,T.beat+2.5,8),accent:'#7CC6DB'};

/* ---------- 41 MENU: the cover already apologised ---------- */
const flame=(x,y,s,t,i=0)=>G(`translate(${x} ${y}) scale(${s} ${s*(1+.14*Math.sin(t*15+i*2))})`,pa('M0 0 Q-52 -8 -42 -58 Q-34 -44 -24 -46 Q-34 -96 6 -130 Q4 -92 28 -74 Q34 -84 32 -96 Q62 -40 0 0Z',PAL.orange,6)+pa('M0 -6 Q-22 -12 -14 -40 Q0 -62 10 -40 Q24 -18 0 -6Z',PAL.shirtK,0));
const waterGlass=(x,y,s,t)=>G(`translate(${x} ${y}) scale(${s})`,flame(-34,-118,.62,t,1)+flame(30,-118,.7,t,2)+flame(0,-122,.95,t,3)+pa('M-64 -130 H64 L52 0 H-52Z','#DDF1F5',7)+pa('M-59 -98 H59 L50 -5 H-50Z','#2B2B33',0)+`<circle cx="-16" cy="${-30-(t*70)%50}" r="6" fill="#77777f"/><circle cx="18" cy="${-24-(t*90+20)%60}" r="5" fill="#77777f"/>`);
const smoke=(x,y,t,n,c='#C9D1D7')=>[...Array(n)].map((_,i)=>{const q=(t*.55+i/n)%1;return `<circle cx="${x+Math.sin(t*2+i*2)*18+q*30}" cy="${y-q*300}" r="${18+q*40}" fill="${c}" opacity="${(1-q)*.8}"/>`}).join('');
SC['41_menu']={cam:T=>[[0,490,930,1.06],[1.35,540,930,1.28],[T.teta,710,900,1.22],[T.kevin,370,900,1.24],[T.beat,560,920,1.05],[T.beat+1.0,560,900,1.2],[T.beat+2.05,420,900,1.05],[T.beat+2.65,390,940,1.55],[T.punch,350,900,1.4],[T.tag,800,880,1.45],[T.mean,600,600,1.05]],
 draw(t){const b=t-T.beat,kx=205,s0=.86,fy=1385,open=b>=0&&b<2.05,w=b>=2.05,tag=t>=T.tag-.05&&t<T.mean;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#F6E3D2"/>`+pa('M-900 1370 H2000');
  // window with a customer who knows better
  s+=rc(420,480,300,270,'#DDF1F5',12,9)+`<clipPath id="win"><rect x="425" y="485" width="290" height="260"/></clipPath><g clip-path="url(#win)">`+courier(570+(w?6:0)+4*Math.sin(t*2),630,.82,t,{r:open?7*Math.sin(t*9):0,look:w?-1:0})+'</g>'+pa('M420 750 H720','none',14)+pa('M420 480 q36 44 75 0 q36 44 75 0 q36 44 75 0 q36 44 75 0 V450 H420Z',PAL.orange,7);
  s+=smoke(70,1000,t,6);
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,900,1385,.84,{mood:tm,arm:tag?'none':undefined});
  let km='happy';if(t>=T.teta+.8)km='neutral';if(t>=T.kevin)km='happy';if(w)km='happy';if(b>=2.5)km='shocked';if(t>=T.tag)km='confused';if(t>=T.mean)km='neutral';
  s+=K(t,kx,fy,s0,{mood:km,arm:'none'})+chefHat(kx,fy-590*s0,.95,5+3*Math.sin(t*4))+pa(`M${kx} ${fy-318*s0} l-44 -24 v48Z M${kx} ${fy-318*s0} l44 -24 v48Z`,PAL.scarf,5);
  const shL=[kx-100,fy-255*s0],shR=[kx+100,fy-255*s0];
  // the menu
  if(!open){const sl=back((t-0)/.35),x=590,yb=1372,dx=t<.35?lerp(260,0,sl):0;const jig=t>=T.kevin&&t<T.beat?4*Math.sin(t*20):0;
   s+=G(`translate(${x+dx} ${yb}) rotate(${jig*.5-2})`,rc(-148,-460,310,456,'#fff',8,6)+rc(-160,-470,310,462,PAL.scarf,14,8)+rc(-138,-448,266,418,'none',8,5).replace(`stroke="${I}"`,`stroke="${PAL.gold}"`)+tx(-5,-372,56,'MENU',PAL.gold,'BN')+tx(-5,-262,104,'SORRY','#fff','BN')+tx(-5,-188,62,'IN ADVANCE','#fff','BN')
    +(t>=T.teta+.85?G(`translate(-5 -98) rotate(-9) scale(${lerp(2.2,1,(t-T.teta-.85)/.12)})`,rc(-118,-36,236,66,PAL.shirtK,8,6)+tx(0,15,50,'NO REFUNDS',I,'BN')):''))}
  else{const u=ease(b/.25),W=330*u,x=565;const row=(d,y,a,c)=>{const q=back((b-d)/.2);return b>d?G(`translate(0 ${y}) scale(${Math.max(.1,q)})`,tx(0,0,58,a,I,'BN')+tx(0,52,58,c,PAL.orange,'BN')):''};
   s+=G(`translate(${x} 1010)`,pa(`M0 -250 Q${-W/2} -286 ${-W} -250 V230 Q${-W/2} 196 0 232 Q${W/2} 196 ${W} 230 V-250 Q${W/2} -286 0 -250Z`,'#fff',9)+pa('M0 -250 V232','none',6)
    +(u>.9?G('translate(-165 0)',row(.4,-170,'TOAST','ALL GONE')+row(.9,0,'SOUP','CRUNCHY')+(b>1.1?pa('M-60 110 q20 -16 40 0 t40 0 t40 0','none',9,'#C9D1D7'):''))+G('translate(165 0)',row(1.35,-130,'WATER','WELL DONE')+(b>1.5?flame(0,150,1.1,t):'')):''));
   s+=kArm(shR[0],shR[1],x-W+14,1120,40,36)}
  if(w&&!tag&&t<T.mean){const u=back((b-2.05)/.28),hx=kx+lerp(40,165,u),hy=1120-8*Math.sin(t*12);s+=smoke(hx+60,hy-190,t*1.5,5,'#8C959D')+waterGlass(hx+62,hy+30,.98*Math.max(.2,u),t)+kArm(shR[0],shR[1],hx+8,hy+8,26,36)}
  else if(!open)s+=kArm(shR[0],shR[1],t<T.mean&&!tag?kx+215:kx+136,t<T.mean&&!tag?1120+10*Math.sin(t*8):fy-120*s0,10,36);
  s+=kArm(shL[0],shL[1],w&&b>2.5&&t<T.tag?kx-120:kx-136,w&&b>2.5&&t<T.tag?fy-430*s0:fy-120*s0,-16,36);
  if(tag){const u=ease((t-T.tag+.05)/.2),hx=lerp(790,712,u),hy=lerp(1200,1040,u);s+=smoke(hx,hy-190,t*1.5,5,'#8C959D')+waterGlass(hx-8,hy+40,.95,t)+pa(`M${900-102} ${1385-255*.84} Q760 1190 ${hx+44} ${hy+8}`,'none',40,PAL.teal)+`<circle cx="${hx+40}" cy="${hy+4}" r="23" fill="${PAL.skinT}"/>`}
  return s},shake:(t,T)=>hit(t,T.teta+.85,10)+hit(t,T.beat+2.5,12),accent:'#F2B6A0'};

/* ---------- 32 GREET: a shut door that keeps serving lunch ---------- */
const plate=(x,y,r,s,k)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,[
 ()=>pa('M-95 -46 H95 Q84 24 34 24 H-34 Q-84 24 -95 -46Z','#fff',6)+el(0,-46,95,20,'#E9823A')+[-40,0,38].map((q,i)=>el(q,-48+i%2*5,15,7,'#8CCB9B',3)).join(''),
 ()=>pa('M-110 -6 H110 Q84 22 40 22 H-40 Q-84 22 -110 -6Z','#fff',6)+pa('M-72 -8 Q-80 -74 -8 -78 Q66 -78 72 -8Z','#C98545',6)+pa('M62 -34 L108 -72','none',18)+pa('M62 -34 L108 -72','none',8,'#FBE3D6')+`<circle cx="112" cy="-76" r="13" fill="#FBE3D6" stroke="${I}" stroke-width="5"/>`,
 ()=>el(0,-6,98,28,'#E8BC78')+el(0,-24,98,28,'#F2D3A2')+[-50,-8,38].map(q=>el(q,-28,14,5,'#C98545',0)).join(''),
 ()=>pa('M-110 -6 H110 Q84 22 40 22 H-40 Q-84 22 -110 -6Z','#fff',6)+[-54,0,54].map((q,i)=>el(q,-28-(i%2)*6,38,24,['#8CCB9B','#C0392B','#8CCB9B'][i],5)).join('')+el(0,-58,36,22,'#F2C14E',5),
 ()=>pa('M-100 -40 H100 L78 24 H-78Z',PAL.teal,6)+pa('M-90 -42 Q-60 -86 -20 -60 Q10 -98 44 -62 Q84 -76 92 -42Z','#FFF6DC',6)][k%5]());
const apron=(x,fy,s)=>G(`translate(${x} ${fy}) scale(${s})`,pa('M-72 -300 H72 L96 -120 Q0 -96 -96 -120Z','#fff',6)+pa('M-72 -300 Q-50 -330 -44 -336 M72 -300 Q50 -330 44 -336','none',8,'#fff')+rc(-36,-226,72,54,'#F6C1C7',8,5));
SC['32_greet']={cam:T=>[[0,500,960,1.08],[1.25,430,900,1.35],[T.teta,640,930,1.15],[T.kevin,420,885,1.24],[T.beat,520,920,1.0],[T.beat+1.5,700,925,1.13],[T.punch,420,900,1.3],[T.punch+1.45,720,930,1.35],[T.tag,770,900,1.45],[T.tag+1.8,600,930,1.1],[T.mean,620,600,1.05]],
 draw(t){const b=t-T.beat,open=t>=T.punch-.15,dx=330,slot=1090;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  for(const [x,y] of [[40,620],[120,1180],[610,560],[940,520],[980,1180],[60,880]])s+=pa(`M${x} ${y} h56 m14 0 h34 M${x+24} ${y+28} h58`,'none',5,'#E3C9B4');
  s+=pa('M90 520 Q330 430 570 520 L540 556 H120Z',PAL.orange,7)+rc(128,556,404,830,'#8A5A34',8,8);
  if(open)s+=`<rect x="160" y="590" width="340" height="780" fill="#FFE9B8"/>`;
  // door (swings away for the punch)
  const u=open?ease((t-T.punch+.15)/.3):0,shake=b>1.5&&b<2.3?Math.sin(t*60)*4:0;
  s+=G(`translate(${160+shake} 0) scale(${1-.86*u} 1)`,rc(0,590,340,780,'#4FA3A5',6,7)+rc(34,980,272,44,'none',8,5)+rc(34,1180,272,150,'none',8,5)+`<circle cx="300" cy="1030" r="16" fill="${PAL.gold}" stroke="${I}" stroke-width="5"/>`+`<circle cx="170" cy="768" r="128" fill="#FFE9B8" stroke="${I}" stroke-width="9"/>`);
  if(!open){const id='w'+(uid++);s+=`<clipPath id="${id}"><circle cx="${dx+shake}" cy="768" r="122"/></clipPath><g clip-path="url(#${id})">`+KH(t,dx+shake,800+8*Math.sin(t*9),.78,{mood:t<T.teta?'happy':t<T.kevin?'neutral':b<0?'happy':'shocked',cut:500})+chefHat(dx+shake,690+8*Math.sin(t*9),.6,-4)+'</g>';
   s+=rc(dx-118+shake,slot-26,236,52,I,10,6)}
  // Teta and her orange slippers, slowly buried
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const tx0=780;s+=el(tx0-66,1380,60,26,PAL.orange)+el(tx0+62,1380,60,26,PAL.orange)+Te(t,tx0,1372,.84,{mood:tm});
  // dishes: one on the first frame, then a steady stream, every one lands in the pile
  const born=[-.28,.55,1.2,T.teta+.2,T.teta+1.1,T.teta+1.9,T.kevin+.5,T.kevin+1.3,b0(.1),b0(.4),b0(.7),b0(1.0),b0(1.3),b0(2.35)];function b0(q){return T.beat+q}
  const spot=[[640,0],[770,0],[900,0],[700,1],[840,1],[640,1],[760,2],[900,2],[690,2],[820,3],[750,3],[680,4],[860,4],[780,5]];
  let air='';born.forEach((t0,i)=>{const a=(t-t0)/.55;if(a<0)return;const [X,r]=spot[i],Y=1368-r*52,big=i==13?1.25:.78;
   if(a<1)air+=plate(lerp(dx,X,a),lerp(slot,Y,a)-Math.sin(a*3.1416)*(190+r*16),a*360*(i%2?1:-1)+(i==0?0:0),big,i);else s+=plate(X,Y+6,(rnd(i)-.5)*16,.78*(i==13?1.35:1),i)});
  s+=air;
  // last, a pot jams the slot
  if(b>1.45&&b<2.4)s+=pot(dx+shake+30*ease((b-1.45)/.3),slot-4,82,.72);
  if(t>=T.punch-.15){const kx=dx+20;s+=K(t,kx,1376,.84,{mood:t<T.tag?'happy':'confused',arm:t<T.punch+1.4?'throw':undefined})+apron(kx,1376,.84)+chefHat(kx,1376-590*.84,.9,5)}
  // one bowl ends up as Teta's hat
  if(b>2.9||t>=T.punch-.15)s+=G(`translate(${tx0} ${1372-658*.84}) rotate(8)`,pa('M-92 46 H92 Q84 -26 34 -30 H-34 Q-84 -26 -92 46Z','#fff',7)+pa('M-62 48 q4 52 -8 74 M66 48 q2 34 12 58','none',15,'#E9823A'));
  s+=burst(t,T.beat+2.9,tx0,820,10,520,(x,y,i)=>drop(x,y,15,'#E9823A'));
  return s},shake:(t,T)=>hit(t,.27,12)+hit(t,T.beat+2.9,16),accent:'#F2C14E'};

/* ---------- 33 SAW: a staircase shaped like a blade, and a porter paid in cookies ---------- */
const cookie=(x,y,s,r=0,bite=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,(bite?pa('M14 -38 A40 40 0 1 0 38 12 Q16 14 18 -6 Q-2 -14 14 -38Z','#D9A25F',6):`<circle r="40" fill="#D9A25F" stroke="${I}" stroke-width="6"/>`)+[[-16,-12],[2,18],[-20,14],[8,-8]].map(([a,c])=>`<circle cx="${a}" cy="${c}" r="6" fill="#6B3F22"/>`).join(''));
const bags=(x,y,s)=>G(`translate(${x} ${y}) scale(${s})`,pa('M-30 -90 Q-60 -160 -20 -168 M30 -96 L46 -190','none',16,'#8CCB9B')+pa('M40 -90 Q60 -150 92 -140','none',14,'#E9823A')+pa('M-84 -96 L-70 60 H70 L84 -96 L56 -82 L28 -98 L0 -82 L-28 -98 L-56 -82Z','#D9A866',7)+rc(-40,-40,80,54,'#fff',8,4)+tx(0,0,40,'TETA',I,'BN'));
SC['33_saw']={cam:T=>{const B=T.beat;return[[0,430,930,1.12],[1.35,430,880,1.33],[T.teta,560,880,1.05],[T.teta+1.75,500,970,1.17],[T.kevin,430,900,1.32],[B,520,900,1.0],[B+1.5,430,930,1.3],[T.punch,330,980,1.5],[T.punch+1.25,360,960,1.25],[T.tag,520,980,1.15],[T.mean,560,620,1.05]]},
 draw(t){const b=t-T.beat,n=6,x0=70,w=112,h=58,Y=q=>1370-h*Math.max(0,Math.min(n,(q-x0)/w));
  let s=t<T.mean&&!window.COVER?rc(60,560,250,150,'#fff',16,8)+tx(185,618,48,'COOKIES PAID',PAL.scarf,'BN'):'';
  // trips: up, down, up, down. One cookie per tooth of the blade
  const S=.72,key=[[0,1.2],[T.teta,3.4],[T.kevin,5.6],[T.kevin+.9,4.4],[T.beat,2.2],[T.beat+.75,5.9],[T.beat+1.5,.4],[T.beat+2.1,5.2],[T.punch-.35,1.6]];
  let st=key[key.length-1][1];for(let i=0;i<key.length-1;i++)if(t>=key[i][0]&&t<key[i+1][0]){st=lerp(key[i][1],key[i+1][1],(t-key[i][0])/(key[i+1][0]-key[i][0]));break}
  const eaten=Math.floor(t<T.beat?1+t*1.05:1+T.beat*1.05+(t-T.beat)*3.6),cnt=t>=T.punch?'TOO MANY':eaten;
  if(t<T.mean&&!window.COVER)s+=tx(185,688,t>=T.punch?56:78,cnt,I,'BN');
  // the saw: steel blade with teeth for steps, wooden handle as the landing
  const top=1370-n*h,xe=x0+n*w;let d=`M${x0-90} 1374 `;for(let i=0;i<n;i++)d+=`L${x0+i*w} ${1374-i*h} L${x0+i*w+26} ${1374-(i+1)*h} `;d+=`L${xe+30} ${top} L${xe+30} 1374Z`;
  s+=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`;
  s+=pa(d,'#C9D1D7',8)+pa(`M${x0+70} 1346 L${xe} ${top+60} V1346Z`,'#DDE3E8',0)+tx(xe-130,1330,64,'SAW ST.','#8C959D','BN');
  s+=pa(`M${xe+20} ${top} H1120 V1374 H${xe+20}Z`,'#B5764A',8)+pa(`M${xe+110} ${top+110} Q${xe+200} ${top+60} ${xe+270} ${top+120} V1290 Q${xe+190} 1330 ${xe+110} 1280Z`,'#fff',8)+pa('M-900 1374 H2000');
  s+=`<circle cx="${xe+62}" cy="${top+50}" r="13" fill="${PAL.gold}" stroke="${I}" stroke-width="5"/>`;
  const end=t>=T.punch-.1,tag=t>=T.tag-.05;
  // Teta on the handle, throwing wages
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const ty=top+2,Ts=.72,tcx=890;
  if(!tag){s+=Te(t,tcx,ty,Ts,{mood:tm,arm:t>=T.teta&&t<T.kevin?undefined:'none'});if(!(t>=T.teta&&t<T.kevin))s+=pa(`M${tcx-80} ${ty-190} Q${tcx-170} ${ty-170} ${tcx-188} ${ty-225+18*Math.sin(t*9)}`,'none',34,PAL.teal)+`<circle cx="${tcx-190}" cy="${ty-236+18*Math.sin(t*9)}" r="19" fill="${PAL.skinT}"/>`}
  const fat=clamp((eaten-4)/18)*1.0;
  const body=(x,y,sc,mood,o={})=>{const r=lerp(0,112,end?1:fat);return K(t,x,y,sc,{mood,...o})+(r>8?`<ellipse cx="${x}" cy="${y-215*sc}" rx="${(70+r)*sc}" ry="${(78+r*.55)*sc}" fill="${PAL.shirtK}" stroke="${I}" stroke-width="5"/>`+pa(`M${x-12*sc} ${y-190*sc} q${12*sc} ${14*sc} ${24*sc} 0`,'none',5):'')};
  if(!end){const X=x0+st*w,hop=Math.abs(Math.sin(t*9))*22,y=Y(X)-2-hop,mx=X,my=y-372*S;
   s+=bags(X-120,y-215,.92);
   let km=t<T.teta?'happy':t<T.kevin?'neutral':b<0?'happy':b>1.9?'shocked':'happy';
   s+=body(X,y,S,km);
   const per=b>=0?.28:.95,q=((t+.45*(b<0))%per)/per;
   s+=cookie(lerp(tcx-190,mx+10,q),lerp(ty-236,my,q)-Math.sin(q*3.1416)*120,lerp(.75,.62,q),q*500);
   for(let i=0;i<7;i++){const p=(t*1.5+i*.143)%1;s+=`<circle cx="${mx-46+i*15}" cy="${my+p*330}" r="6" fill="#D9A25F" stroke="${I}" stroke-width="3"/>`}}
  else if(!tag){const X=300;s+=bags(95,1310,.9)+body(X,1376,.9,t<T.punch+1.6?'confused':'shocked',{arm:t<T.mean?'none':undefined})+kArm(X+92,1376-250*.9,X+170,1376-350*.9+8*Math.sin(t*6),30,38)+cookie(X+178,1376-392*.9+8*Math.sin(t*6),.95,10,1)+kArm(X-92,1376-250*.9,X-150,1376-140*.9,-20,38)+[[-60,-120],[30,-96],[70,-150],[-10,-160]].map(([a,c])=>`<circle cx="${X+a}" cy="${1376+c}" r="7" fill="#D9A25F" stroke="${I}" stroke-width="3"/>`).join('')}
  else{ // Kevin is furniture now: on the hand truck, Teta bills him
   const r=4*Math.sin(t*3),X=330,Yc=1180;
   s+=pa('M90 1310 H600 M600 1310 L690 960','none',20)+pa('M90 1310 H600 M600 1310 L690 960','none',9,PAL.orange)+`<circle cx="170" cy="1340" r="34" fill="${I}"/><circle cx="520" cy="1340" r="34" fill="${I}"/><circle cx="170" cy="1340" r="12" fill="#fff"/><circle cx="520" cy="1340" r="12" fill="#fff"/>`;
   s+=leg(480,1240,-4+r,120)+leg(480,1278,3-r,120)+`<ellipse cx="380" cy="1212" rx="165" ry="${104+r}" fill="${PAL.shirtK}" stroke="${I}" stroke-width="6"/>`+kArm(330,1230,250,1290,10,36)+KH(t,205,1180,.84,{mood:t<T.mean?'shocked':'confused',r:-14});
   const Tx=820;s+=Te(t,Tx,1376,.86,{mood:tm,arm:t<T.mean?'none':undefined});
   if(t<T.mean)s+=pa(`M${Tx-102} ${1376-215} Q${Tx-190} 1180 ${Tx-186} 1080`,'none',40,PAL.teal)+`<circle cx="${Tx-186}" cy="1068" r="24" fill="${PAL.skinT}"/>`+cookie(Tx-214,1012,.95,-10,t>T.tag+1.9)+cookie(Tx-148,1000,.95,20)}
  return s},shake:(t,T)=>t>T.beat&&t<T.punch?4:hit(t,T.punch-.1,16),accent:'#E9B44C'};

/* ---------- 34 BEAN: matchmaking with a tape measure ---------- */
const fava=(x,y,s,o={})=>G(`translate(${x} ${y}) rotate(${o.r||0}) scale(${s})`,pa('M-120 20 Q-140 -96 -28 -104 Q96 -112 126 -14 Q140 70 62 84 Q18 90 -4 62 Q-30 96 -74 86 Q-112 76 -120 20Z',o.f||'#A9743F',8)+pa('M-84 -22 Q-72 -72 -18 -76','none',11,'#D2A06A')+(o.sad?pa('M-44 -14 q16 -14 30 0 M34 -14 q16 -14 30 0','none',7):`<circle cx="-28" cy="-12" r="19" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="48" cy="-12" r="19" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="${-28+(o.lx||0)*8}" cy="-10" r="9" fill="${I}"/><circle cx="${48+(o.lx||0)*8}" cy="-10" r="9" fill="${I}"/>`)+(o.happy?pa('M-10 22 Q10 50 32 22Z',I,4):o.sad?pa('M-8 40 Q10 20 30 40','none',7):pa('M-8 28 Q10 40 30 28','none',7))+(o.bow?pa('M0 -104 L-52 -136 V-76Z M0 -104 L52 -136 V-76Z','#F6C1C7',6)+`<circle cx="0" cy="-105" r="13" fill="#F6C1C7" stroke="${I}" stroke-width="5"/>`:''));
const suitor=(k,x,y,s,t)=>G(`translate(${x} ${y}) scale(${s})`,[
 ()=>el(0,0,46,46,'#8CCB9B'),
 ()=>pa('M0 -86 Q104 -92 104 0 Q104 88 0 90 Q-104 88 -104 0 Q-104 -84 0 -86Z','#F2D3A2',7)+pa('M-12 -86 L6 -112 L22 -84','#F2D3A2',6),
 ()=>el(0,0,66,90,'#5B3A22',7)+pa('M4 -84 Q-24 -30 4 0 Q28 34 -2 84','none',8,'#2E1C10')][k]()+(k==2?`<circle cx="-24" cy="-16" r="21" fill="#fff"/><circle cx="26" cy="-16" r="21" fill="#fff"/><circle cx="${-24+Math.sin(t*50)*4}" cy="-16" r="6" fill="${I}"/><circle cx="${26+Math.cos(t*47)*4}" cy="-16" r="6" fill="${I}"/>`:`<circle cx="-16" cy="-8" r="${k?13:9}" fill="#fff" stroke="${I}" stroke-width="3"/><circle cx="16" cy="-8" r="${k?13:9}" fill="#fff" stroke="${I}" stroke-width="3"/><circle cx="-16" cy="-8" r="4" fill="${I}"/><circle cx="16" cy="-8" r="4" fill="${I}"/>`)+pa('M-12 16 Q0 26 12 16','none',5,k==2?'#fff':I));
const tape=(x1,y1,x2,y2,h=34)=>{const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1)*57.3;let s=rc(0,-h/2,L,h,PAL.shirtK,4,5);for(let i=1;i*22<L;i++)s+=pa(`M${i*22} ${-h/2+3} v${i%5?10:19}`,'none',4);return G(`translate(${x1} ${y1}) rotate(${a})`,s)};
const heart=(x,y,s,f)=>G(`translate(${x} ${y}) scale(${s})`,pa('M0 36 Q-64 -8 -40 -38 Q-16 -58 0 -28 Q16 -58 40 -38 Q64 -8 0 36Z',f,6));
SC['34_bean']={cam:T=>[[0,470,950,1.1],[1.3,480,985,1.42],[T.teta,620,930,1.14],[T.kevin,420,960,1.3],[T.beat,520,920,1.02],[T.beat+1.05,600,970,1.22],[T.beat+2.1,520,960,1.1],[T.punch,440,970,1.4],[T.tag,690,930,1.2],[T.tag+.95,440,980,1.36],[T.mean,620,610,1.05]],
 draw(t){const b=t-T.beat,ty=1150,bx=530,by=1068,tag=t>=T.tag,love=t>=T.tag+.95;
  let s=t<T.mean&&!window.COVER?rc(290,565,500,190,'#fff',22,9)+heart(360,658,.95,'#F6C1C7')+heart(720,658,.95,'#F6C1C7'):'';
  let txt='BEAN',sub='LOOKING FOR LOVE';if(b>=0){const k=b<1?['MATCH 4%','TOO SMALL']:b<2?['MATCH 7%','TOO ROUND']:['MATCH 2%','TOO MUCH COFFEE'];txt=k[0];sub=k[1]}if(t>=T.punch){txt='MATCH 0%';sub='STILL SINGLE'}if(love){txt='MATCH 100%';sub='IT IS KEVIN'}
  if(t<T.mean&&!window.COVER)s+=tx(540,655,love?62:76,txt,love?'#4F7A5B':PAL.orange,'BN')+tx(540,716,46,sub,I,'BN');
  s+=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1370 H2000');
  let km='confused';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='confused';if(b>=0)km=b%1>.45?'shocked':'happy';if(t>=T.punch)km='confused';if(love)km='shocked';if(t>=T.mean)km='neutral';
  const kx=215;s+=K(t,kx,1385,.88,{mood:km,arm:'none'});
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,880,1385,.84,{mood:tm});
  s+=rc(60,ty,960,48,'#D49A5B',10)+`<rect x="90" y="${ty+48}" width="900" height="230" fill="#F6C1C7"/>`+[0,1,2,3,4,5,6,7,8].map(i=>pa(`M${90+i*100} ${ty+48} q50 46 100 0`,'#fff',5)).join('')+pa(`M90 ${ty+48} V1374 M990 ${ty+48} V1374`);
  // suitors, one at a time, each measured and refused
  if(b>=0&&t<T.punch){const k=Math.min(2,Math.floor(b/1.0)),q=b-k,inn=back(q/.25),outt=k<2?ease((q-.8)/.2):ease((q-1.0)/.25);const X=lerp(1180,770,inn)+outt*500,Y=ty-[46,90,90][k];
   s+=suitor(k,X,Y-Math.abs(Math.sin(t*12))*10,1,t);if(q>.45&&outt<.5)s+=G(`translate(${X} ${Y}) scale(${lerp(2,1,(q-.45)/.1)})`,pa('M-74 -74 L74 74 M74 -74 L-74 74','none',34)+pa('M-74 -74 L74 74 M74 -74 L-74 74','none',20,'#C0392B'))}
  const jump=t<T.teta?Math.abs(Math.sin(t*8))*16:0,sad=t>=T.punch&&!love;
  const fx0=love?lerp(530,500,1):530;
  s+=fava(fx0,by-jump,.98,{bow:1,r:sad?5:4*Math.sin(t*5),sad,happy:love||(t<T.teta)||(b>0&&b%1<.45),lx:love?-1:b>=0&&!sad?1:0});
  if(sad)s+=drop(560,1092+((t*150)%70),11)+drop(482,1092+((t*150+35)%70),11);
  // Kevin's hands and the tape
  const sh=1385-255*.88;
  if(!love){const m=t<T.teta?1+.05*Math.sin(t*18):1,y=by+(b>=0?-122:78),x1=395-30*(m-1),x2=(b>=0&&t<T.punch?860:665)*m;if(!sad)s+=tape(x1,y-jump*.3,x2,y-jump*.3);else s+=tape(330,1122,440,1120);s+=kArm(kx+96,sh,sad?338:x1-4,sad?1105:y+4-jump*.3,30,36)+kArm(kx-98,sh,kx-130,sad?1290:1120,-14,36);}
  else{const u=ease((t-T.tag-.95)/.35);s+=tape(470,1040,lerp(470,140,u),lerp(1040,1010,u),30)+kArm(kx+96,sh,kx+150,1290,10,36)+kArm(kx-98,sh,kx-130,1290,-14,36);
   for(let i=0;i<5;i++){const q=((t-T.tag)*.6+i*.2)%1;s+=`<g opacity="${1-q}">`+heart(420+i*46+Math.sin(t*3+i)*14,930-q*240,.45+.2*(i%2),'#E05A47')+'</g>'}}
  return s},shake:(t,T)=>hit(t,T.beat+.45,10)+hit(t,T.beat+1.45,12)+hit(t,T.beat+2.45,10),accent:'#F6C1C7'};

/* ---------- 35 LOOK UP: Kevin's neck climbs to the neighbour's balcony ---------- */
const giraffe=(x,y,s,t,o={})=>G(`translate(${x} ${y}) scale(${o.flip?-s:s} ${s})`,pa('M-30 260 L-26 20 H34 L46 260Z','#F2C14E',7)+[[0,80],[16,140],[-6,200]].map(([a,c])=>el(a,c,15,18,'#B5764A',0)).join('')+pa('M-34 -62 L-40 -104 M10 -62 L14 -104','none',11)+`<circle cx="-40" cy="-108" r="11" fill="#B5764A"/><circle cx="14" cy="-108" r="11" fill="#B5764A"/>`+pa('M-58 -46 L-96 -62 L-62 -18Z','#F2C14E',6)+pa('M-62 -20 Q-62 -72 -10 -70 Q50 -66 96 -30 Q118 0 86 22 Q40 40 -6 38 Q-60 34 -62 -20Z','#F2C14E',7)+`<circle cx="6" cy="-24" r="17" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="12" cy="-22" r="8" fill="${I}"/>`+pa('M50 14 Q74 22 96 4','none',6)+`<circle cx="86" cy="-12" r="5" fill="${I}"/>`);
function KB(cx,fy,s,t){const id='c'+(uid++);return `<clipPath id="${id}"><rect x="0" y="402" width="520" height="400"/></clipPath>`+G(`translate(${cx} ${fy}) scale(${s}) translate(-260 -745)`,`<g clip-path="url(#${id})">`+nosh(fix(kevin({mood:'neutral',bob:0}),520,760))+'</g>')}
SC['35_lookup']={cam:T=>[[0,470,900,1.06],[1.3,520,790,1.3],[T.teta,560,930,1.08],[T.kevin,420,800,1.28],[T.beat,540,880,1.0],[T.beat+1.0,620,760,1.15],[T.beat+2.0,540,880,1.0],[T.punch,420,740,1.3],[T.punch+1.3,460,900,1.04],[T.tag,500,960,1.1],[T.tag+.75,330,1010,1.4],[T.tag+2.6,470,930,1.08],[T.mean,530,600,1.05]],
 draw(t){const b=t-T.beat,kx=250,fy=1385,S=.84,fl=y=>y;
  let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+cloud(120+t*5,500,.8);
  // the building and the balcony that keeps getting better
  s+=rc(700,430,560,945,'#FBE3D6',6,8)+[0,1].map(i=>rc(780+i*170,1010,110,130,'#DDF1F5',8,6)).join('')+rc(820,1200,130,172,'#B5764A',8,7)+pa('M-900 1370 H2000');
  const by=800,bx=480,has=q=>clamp(back((t-q)/.35),0,1.1);
  if(t>=T.beat+.85){const u=has(T.beat+.85);s+=pa(`M960 ${by-20} V${by-300*u}`,'none',18,'#8C959D')+pa(`M960 ${by-300*u} Q880 ${by-300*u} 820 ${by-170*u} Q780 ${by-70} 700 ${by-50}`,'none',56)+pa(`M960 ${by-300*u} Q880 ${by-300*u} 820 ${by-170*u} Q780 ${by-70} 700 ${by-50}`,'none',42,'#E05A47')}
  if(b>=1.75){const u=clamp(back((b-1.75)/.4),0,1.06);s+=giraffe(600,by-10-210*u+(1-u)*120,.95,t,{flip:1})}
  s+=`<clipPath id="pool"><rect x="${bx+14}" y="${by-76}" width="620" height="80"/></clipPath><g clip-path="url(#pool)">`+wave(by-56,7,t*4,'#7CC6DB',5)+'</g>'+duck(880+Math.sin(t)*30,by-62,.55,Math.sin(t*3)*8);
  if(t<T.teta+.4||b>.1)for(let i=0;i<6;i++){const q=(t*1.3+i*.17)%1;s+=drop(bx+50+i*70,by-60-q*(1-q)*260,11)}
  s+=rc(bx,by-40,660,44,'#DDF1F5',6,6).replace('fill="#DDF1F5"','fill="#DDF1F5" opacity=".6"')+rc(bx-16,by,700,34,PAL.scarf2,8,7)+pa(`M${bx+40} ${by+36} L700 ${by+110}`,'none',16);
  // Teta under the balcony
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  s+=Te(t,620,1385,.76,{mood:tm});
  // Kevin: the neck grows, then finally folds down
  const ny=fy-(745-425)*S,down=t>=T.tag+.55?ease((t-T.tag-.55)/.45):0;
  const H=t<T.teta?lerp(120,170,t/T.teta):t<T.beat?lerp(170,250,(t-T.teta)/(T.beat-T.teta)):lerp(250,455,(t-T.beat)/2.2);
  const wob=Math.sin(t*3)*12,hx=lerp(kx+wob,kx-118,down),hy=lerp(ny-H-70,1160,down);
  s+=KB(kx,fy,S,t);
  const neck=down>0?`M${kx} ${ny+20} C${kx+10} ${lerp(ny-H*.6,760,down)} ${lerp(kx,kx-110,down)} ${lerp(ny-H,760,down)} ${hx} ${hy-20}`:`M${kx} ${ny+20} Q${kx-wob} ${ny-H*.5} ${hx} ${hy+60}`;
  s+=pa(neck,'none',66)+pa(neck,'none',54,PAL.skinK);
  let km='imagine';if(t>=T.punch)km='imagine';if(t>=T.tag+.55)km='shocked';if(t>=T.mean)km='happy';
  s+=KH(t,hx,hy,.84,{mood:km,r:down>0?lerp(-24,8,down):-24+4*Math.sin(t*2)});
  if(t>=T.punch&&down==0)s+=[0,1,2].map(i=>{const a=t*4+i*2.09;return star(hx+Math.cos(a)*120,hy-118+Math.sin(a)*24,20,PAL.gold,5)}).join('');
  // the pool comes down to him
  if(t>=T.tag+2.6){const a=clamp((t-T.tag-2.6)/.45);s+=duck(lerp(500,kx+48,a),lerp(760,ny-14,a*a)-(a<1?0:Math.abs(Math.sin((t-T.tag-3.05)*9))*26*Math.exp(-2*(t-T.tag-3.05))),.72,a<1?a*360:5*Math.sin(t*3))+burst(t,T.tag+3.05,kx+48,ny,10,420,(x,y)=>drop(x,y,14))}
  // the ground has been nice all along
  if(t>=T.tag-.3)s+=G(`translate(${kx-130} 1368) scale(${clamp(back((t-T.tag+.3)/.3),0,1.1)})`,pa('M0 0 V-62','none',9,'#4F7A5B')+[0,1,2,3,4].map(i=>el(Math.cos(i*1.257)*23,-78+Math.sin(i*1.257)*23,16,16,'#F6C1C7',4)).join('')+el(0,-78,13,13,PAL.gold,4));
  return s},shake:(t,T)=>hit(t,T.beat+.85,8)+hit(t,T.beat+1.75,10),accent:'#7CC6DB'};

/* ---------- 36 TRAFFIC: split screen, two truths on one phone call ---------- */
const lid=(x,y,r,s=1)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,`<circle r="104" fill="#C9D1D7" stroke="${I}" stroke-width="8"/><circle r="80" fill="#DDE3E8" stroke="${I}" stroke-width="4"/>`+pa('M-62 -22 Q-44 -58 -6 -64','none',10,'#fff')+rc(-34,-16,68,32,PAL.orange,14,6));
const phone=(x,y,r,s,who)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,rc(-42,-78,84,156,I,16,6)+rc(-32,-62,64,120,'#DDF1F5',6,0)+tx(0,8,34,who,I,'BN'));
const toy=(x,y,s,f,w)=>G(`translate(${x} ${y}) scale(${s})`,pa('M-44 -34 L-26 -66 H24 L44 -34Z','#DDF1F5',6)+rc(-72,-38,144,40,f,14,6)+[-40,40].map(q=>`<circle cx="${q}" cy="4" r="17" fill="${I}"/><circle cx="${q}" cy="4" r="6" fill="#fff"/>`).join('')+`<circle cx="-66" cy="-20" r="7" fill="${w?'#FFE9B8':'#fff'}" stroke="${I}" stroke-width="3"/>`);
SC['36_traffic']={cam:T=>[[0,540,980,1.06],[1.3,490,985,1.16],[T.teta,540,800,1.05],[T.teta+2.3,520,800,1.16],[T.kevin,500,925,1.07],[T.beat,540,880,1.0],[T.beat+1.45,560,930,1.12],[T.beat+2.1,540,900,1.03],[T.punch,490,950,1.13],[T.tag,590,930,1.12],[T.mean,560,620,1.05]],
 draw(t){const b=t-T.beat,tag=t>=T.tag-.2,DIV=880;let s='';
  // upstairs: Teta, dinner getting cold, clock running
  if(!tag){
   s+=`<circle cx="850" cy="545" r="76" fill="#fff" stroke="${I}" stroke-width="9"/>`+[0,1,2,3].map(i=>{const a=i*1.571;return pa(`M${850+Math.cos(a)*54} ${545+Math.sin(a)*54} L${850+Math.cos(a)*64} ${545+Math.sin(a)*64}`,'none',7)}).join('')+pa(`M850 545 L${850+Math.cos(t*2.6)*50} ${545+Math.sin(t*2.6)*50}`,'none',8,PAL.orange)+pa(`M850 545 L${850+Math.cos(t*.22-1)*32} ${545+Math.sin(t*.22-1)*32}`,'none',10);
   let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';
   s+=Te(t,390,930,.76,{mood:tm,arm:'none'});
   const sc=t>=T.teta+2.3;
   if(!sc)s+=pa('M312 770 Q230 760 268 640','none',36,PAL.teal)+phone(272,596,10,.66,'KEVIN')+`<circle cx="268" cy="644" r="21" fill="${PAL.skinT}"/>`;
   else if(b<.0)s+=pa('M466 790 Q560 800 560 690','none',36,PAL.teal)+G(`translate(470 606) rotate(${-4+6*Math.sin(t*3)})`,rc(0,-30,110,60,PAL.scarf,10,7)+rc(104,-38,110,76,PAL.orange,10,7)+rc(208,-48,70,96,PAL.gold,10,7))+`<circle cx="562" cy="672" r="22" fill="${PAL.skinT}"/>`;
   s+=rc(600,818,420,40,'#D49A5B',8)+plate(740,800,0,.72,1)+plate(905,800,0,.72,0)+(b<0?smoke(740,742,t,2,'#E3E8EB'):'');
  }
  // downstairs: the "traffic"
  const top=tag?-900:DIV;
  if(!tag)s+=`<rect x="-900" y="${DIV}" width="2900" height="1600" fill="#E6EFF6"/>`+pa(`M-900 ${DIV} H2000`,'none',26)+pa(`M-900 ${DIV} H2000`,'none',12,PAL.orange);
  s+=`<rect x="-900" y="1440" width="2900" height="1200" fill="#EAD9BF"/>`+pa('M-900 1440 H2000');
  const kx=430,fy=1400,hide=b>=2.1&&t<T.punch-.15,up=hide?ease((b-2.1)/.25):0;
  s+=rc(130,1000,800,420,'#A8713F',46,8)+rc(170,1040,720,330,'#C98D55',30,5)+rc(210,1080,250,150,'#fff',50,6)+rc(560,1080,270,150,'#fff',50,6);
  if(tag){let tm='smug';if(t>=T.mean)tm='sip';s+=Te(t,800,1400,.84,{mood:tm,arm:'none'})}
  let km='happy';if(t>=T.teta)km='neutral';if(t>=T.teta+2.3)km='confused';if(t>=T.kevin)km='shocked';if(b>=0)km='happy';if(b>=1.4)km='shocked';if(t>=T.punch)km='neutral';if(tag)km='shocked';if(t>=T.mean)km='neutral';
  const drive=t<T.teta||(t>=T.kevin&&b<1.4),rot=drive?Math.sin(t*6.5)*50:0,kl=drive?Math.sin(t*6.5)*7:0,ky=fy;
  if(up<1)s+=K(t,kx+kl,ky,.84,{mood:km,arm:'none',r:kl*.5});
  // nightcap
  if(up<.6)s+=G(`translate(${kx+kl} ${ky-556*.84}) rotate(${kl})`,pa('M-92 20 Q-70 -96 40 -104 Q118 -100 150 10 Q92 -44 92 20Z','#7CC6DB',7)+`<circle cx="152" cy="22" r="22" fill="#fff" stroke="${I}" stroke-width="6"/>`+rc(-102,4,204,32,'#fff',16,6));
  // quilt, with a queue of little cars crawling under it
  const q=1210,lum=[0,1,2,3].map(i=>{const x=((t*(drive?150:60)+i*250)%1000)+50;return x});
  s+=pa(`M70 ${q+30} Q${kx-110} ${q-20} ${kx} ${q-10} Q${kx+150} ${q-20} 990 ${q+30} V1420 Q530 1450 70 1420Z`,'#F2B6A0',8)+[0,1,2,3,4,5,6].map(i=>[0,1].map(j=>el(140+i*130,1300+j*76,20,20,j%2^i%2?'#fff':'#E9A07A',0)).join('')).join('');
  if(up>0){const Y=lerp(1230,925,up);s+=pa(`M${kx-215} 1300 C${kx-190} ${Y+40} ${kx-140} ${Y} ${kx} ${Y} C${kx+140} ${Y} ${kx+190} ${Y+40} ${kx+215} 1300Z`,'#F2B6A0',8)+`<rect x="${kx-213}" y="1285" width="426" height="28" fill="#F2B6A0"/>`+[[-90,90],[20,60],[100,130],[-30,190],[70,240],[-120,230]].map(([a,c],i)=>c<1260-Y?el(kx+a+Math.sin(t*30)*3,Y+c,20,20,i%2?'#fff':'#E9A07A',0):'').join('')+G(`translate(${kx+80} ${Y+10}) rotate(${20+Math.sin(t*30)*4})`,pa('M-70 0 Q-40 -80 40 -70 Q100 -60 120 10 Q80 -20 60 8Z','#7CC6DB',7)+`<circle cx="122" cy="20" r="21" fill="#fff" stroke="${I}" stroke-width="6"/>`)}
  if(t<T.punch)s+=lum.map((x,i)=>`<g clip-path="url(#qc)">`+pa(`M${x-90} 1408 Q${x-66} 1318 ${x} 1314 Q${x+66} 1318 ${x+90} 1408`,'#F7C9B8',6)+'</g>').join('').replace(/^/,`<clipPath id="qc"><rect x="76" y="1200" width="908" height="214"/></clipPath>`);
  if(!hide&&t<T.punch){const wy=1190;s+=lid(kx+kl,wy,rot,.95);const a=rot/57.3;s+=kArm(kx-88,1160,kx+kl-Math.cos(a)*96,wy-Math.sin(a)*96,24,34)+kArm(kx+88,1160,kx+kl+Math.cos(a)*96,wy+Math.sin(a)*96,24,34)}
  if(!tag)s+=phone(700,1120,16+2*Math.sin(t*12),.92,'TETA');
  // the truth arrives through the ceiling
  if(b>=0&&t<T.punch+.0){const u=b<.7?ease(b/.7)*.45:.45+.55*back((b-.7)/.3),y=lerp(640,1010,clamp(u,0,1.05));
   s+=pa(`M760 620 V${y-20} Q760 ${y} 720 ${y}`,'none',88)+pa(`M760 620 V${y-20} Q760 ${y} 720 ${y}`,'none',72,PAL.scarf)+rc(704,y-190,112,34,PAL.gold,10,6);
   s+=`<circle cx="680" cy="${y}" r="78" fill="${PAL.gold}" stroke="${I}" stroke-width="8"/><circle cx="680" cy="${y}" r="60" fill="#fff" stroke="${I}" stroke-width="6"/><circle cx="${660+5*Math.sin(t*5)}" cy="${y}" r="26" fill="#6B3F22"/><circle cx="${658+5*Math.sin(t*5)}" cy="${y}" r="13" fill="${I}"/>`+((t%1.3)>1.18?`<circle cx="680" cy="${y}" r="60" fill="${PAL.skinT}" stroke="${I}" stroke-width="6"/>`:'');
   if(b>.7&&b<1.3)s+=burst(t,T.beat+.7,760,DIV,12,420,(x,y,i)=>rock(x,y,13,i,'#F2B6A0'))}
  // confession: the queue drives out
  if(t>=T.punch-.05){const a=t-T.punch;const cols=['#E05A47','#8CCB9B','#F2C14E','#7CC6DB'];
   s+=pa('M70 1330 Q530 1290 990 1330 L990 1420 Q530 1450 70 1420Z','#8C959D',7)+pa('M110 1378 Q530 1350 950 1378','none',9,'#fff').replace('fill="none"','fill="none" stroke-dasharray="36 34"');
   cols.forEach((f,i)=>{const x=lerp(1120,190+i*205,ease((a-i*.1)/.45))+Math.sin(t*16+i*2)*3;s+=toy(x,1356,1.02,f,1)});
   if(!tag)s+=kArm(kx-88,1170,kx-150,1275,-20,34)+kArm(kx+88,1170,kx+172,1090+10*Math.sin(t*7),30,34)}
  if(tag&&t<T.mean){const u=back((t-T.tag+.2)/.35),r=7*Math.sin(t*6);s+=pa('M706 1190 Q612 1170 628 1080','none',38,PAL.teal)+G(`translate(628 1072) rotate(${r-6}) scale(${u})`,rc(-9,-120,18,150,'#A8713F',5,5)+pa('M-36 -292 H36 L88 -240 V-168 L36 -116 H-36 L-88 -168 V-240Z','#E05A47',8)+tx(0,-180,68,'STOP','#fff','BN'))+`<circle cx="628" cy="1072" r="23" fill="${PAL.skinT}"/>`}
  return s},shake:(t,T)=>t<T.teta||(t>=T.kevin&&t<T.beat)?3:hit(t,T.beat+.7,18),accent:'#E9A07A'};

/* ---------- 37 PIGEONS: payday with wings ---------- */
const bird=(x,y,s,t,o={})=>{const f=o.f||'#9AA6AE',w=o.fly?Math.sin(t*26+(o.p||0)):0;return G(`translate(${x} ${y}) rotate(${o.r||0}) scale(${o.flip?-s:s} ${s})`,
 pa('M-58 8 L-118 -8 L-112 22 L-54 30Z','#7D8A93',6)+(o.fly?pa(`M-20 -6 Q-50 ${-96*w-20} 14 ${-120*w-10} Q40 ${-50*w} 24 2Z`,'#C3C9CE',6):'')+pa('M-64 14 Q-52 -34 6 -32 Q22 -74 58 -70 Q92 -62 84 -26 Q78 50 6 54 Q-50 54 -64 14Z',f,7)+pa('M30 -30 Q56 -14 80 -28','none',9,'#8CCB9B')+(o.fly?pa(`M-24 2 Q-46 ${-110*w} 22 ${-132*w} Q44 ${-50*w} 30 8Z`,'#DDE3E8',6):pa('M-40 10 Q-10 -12 24 12 Q0 40 -40 10Z','#C3C9CE',5)+pa('M0 54 v18 M22 52 v20','none',6,PAL.orange))+pa('M84 -50 L112 -42 L84 -34Z',PAL.orange,5)+`<circle cx="62" cy="-48" r="12" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="65" cy="-47" r="5" fill="${I}"/>`+(o.tag?pa('M14 54 V92','none',5)+rc(-52,90,132,58,'#fff',8,6)+G(`translate(14 135) scale(${o.flip?-1:1} 1)`,tx(0,0,46,o.tag,PAL.orange,'BN')):'')+(o.cash?pa('M14 54 V84','none',5)+rc(-34,82,96,50,'#8CCB9B',5,5)+`<circle cx="14" cy="107" r="13" fill="#fff" stroke="${I}" stroke-width="4"/>`:''))};
const wallet=(x,y,s,r)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M0 -62 L-96 -84 Q-106 -84 -106 -74 V52 L0 76Z','#8A5A34',7)+pa('M0 -62 L96 -84 Q106 -84 106 -74 V52 L0 76Z','#B5764A',7)+pa('M-88 -50 L-16 -32 M-88 -18 L-16 0 M88 -50 L16 -32','none',5,'#E8C79C')+pa('M30 24 q-10 34 16 40 q20 2 18 -44Z','#FFF6DC',5)+pa('M0 -62 V76','none',6));
SC['37_pigeons']={cam:T=>{const B=T.beat;return[[0,420,960,1.16],[1.2,560,980,1.3],[T.teta,620,930,1.08],[T.teta+2,500,940,1.24],[T.kevin,400,930,1.2],[T.kevin+1,520,900,1.06],[B,540,860,1.0],[B+1.1,430,800,1.14],[B+2.0,540,900,1.02],[T.punch,330,960,1.42],[T.punch+1.5,480,930,1.1],[T.tag,560,950,1.12],[T.tag+.5,380,920,1.34],[T.mean,540,610,1.05]]},
 draw(t){const b=t-T.beat,open=t>=T.kevin+1,gone=b>2.2,kx=240,cx=590;let s=cloud(120+t*6,470,.9)+cloud(780-t*4,410,.7);
  // rooftop
  s+=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`+rc(-900,1235,2900,138,'#FBE3D6',0,7)+[...Array(14)].map((_,i)=>pa(`M${-880+i*200} 1240 v128`,'none',4,'#E3C9B4')).join('')+pa('M-900 1370 H2000');
  // Teta
  let tm='side';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const um=b>=1.2&&t<T.mean,Tx=910;
  s+=Te(t,Tx,1378,.8,{mood:tm,arm:um||t>=T.teta&&t<T.teta+.0?'none':undefined});
  // cage: crammed, then empty
  const cw=330,ct=850,cy0=1366;
  s+=pa(`M${cx-cw/2} ${ct+70} Q${cx-cw/2} ${ct-70} ${cx} ${ct-76} Q${cx+cw/2} ${ct-70} ${cx+cw/2} ${ct+70} V${cy0} H${cx-cw/2}Z`,'#FFF6DC',8)+`<circle cx="${cx}" cy="${ct-100}" r="24" fill="none" stroke="${I}" stroke-width="9"/>`;
  const left=open?clamp(1-(t-T.kevin-1)/(T.beat+2-T.kevin-1)):1,N=21,keep=Math.ceil(N*left);
  for(let i=0;i<keep;i++){const r=Math.floor(i/3),c=i%3;s+=bird(cx-96+c*92+(r%2)*18,1318-r*66+Math.sin(t*14+i*1.7)*5,.62,t,{flip:(i%2)==0,f:['#9AA6AE','#B9C2C8','#8C959D'][i%3]})}
  for(let i=0;i<=6;i++)s+=pa(`M${cx-cw/2+i*cw/6} ${ct+(Math.abs(i-3)==3?60:Math.abs(i-3)==2?-20:-56)} V${cy0}`,'none',6,'#8A5A34');
  s+=pa(`M${cx-cw/2} 1100 H${cx+cw/2}`,'none',8,'#8A5A34')+rc(cx-cw/2-14,1340,cw+28,34,'#A8713F',6,7);
  if(t<T.kevin+1)s+=rc(cx-96,1010,192,82,'#fff',10,7)+tx(cx,1068,t<1.2?56:46,t<1.2?'200 BIRDS':'NO REFUNDS',PAL.scarf,'BN');
  else s+=G(`translate(${cx-cw/2} 1110) scale(${-.55} 1)`,rc(0,0,190,220,'none',6,9)+pa('M48 0 V220 M96 0 V220 M144 0 V220','none',6,'#8A5A34'));
  // Kevin
  let km='happy',arm='throw';if(t>=T.teta){km='neutral';arm=undefined}if(t>=T.kevin){km='happy';arm='throw'}if(b>=.9){km='happy'}if(b>=1.9){km='shocked'}if(t>=T.punch){km='confused';arm='none'}if(t>=T.tag+.45)km='shocked';if(t>=T.mean)km='neutral';
  s+=K(t,kx,1380,.86,{mood:km,arm});
  if(t>=T.punch&&t<T.mean)s+=kArm(kx+92,1380-250*.86,kx+128,1110,24,35)+wallet(kx+150,1062,.95,8+4*Math.sin(t*3))+kArm(kx-92,1380-250*.86,kx-122,1270,-16,35);
  // birds that already live on Kevin
  if(!open){s+=bird(kx-4,1380-600*.86,.62,t,{r:4*Math.sin(t*6)})+bird(kx-112,1380-330*.86,.5,t,{flip:1})+bird(430,1330,.55,t,{r:12*Math.abs(Math.sin(t*7))})}
  if(t<T.teta)for(let i=0;i<4;i++){const a=(t*.9+i*.25)%1;s+=bird(lerp(-120,1180,a),700-Math.sin(a*3.14)*130+i*30,.6,t,{fly:1,p:i,cash:i%2})}
  // the whole payday leaves
  if(open&&t<T.punch+1.2){for(let i=0;i<40;i++){const t0=T.kevin+1+i*((T.beat+1.9-T.kevin-1)/40),a=(t-t0)/1.5;if(a<0||a>1)continue;const d=i%4==0?-1:i%4==1?1:(rnd(i)-.5)*2,X=cx-130+d*640*a+Math.sin(a*7+i)*40,Y=1180-1000*a+(rnd(i+3)-.5)*160;
    if(Y<450)continue;s+=bird(X,Y,.62+.2*rnd(i+9),t,{fly:1,p:i,flip:d<0,r:d<0?18:-18,tag:i%5==0?['RENT','FOOD','SHOES','BUS'][(i/5)%4]:0,cash:i%5==2})}}
  // feathers
  if(b>.8&&t<T.mean)for(let i=0;i<9;i++){const a=((t*.28+i*.113)%1);s+=`<g opacity="${clamp(3*(1-a))}">`+G(`translate(${90+i*96+Math.sin(t*2+i)*36} ${640+a*690}) rotate(${Math.sin(t*2+i)*50})`,pa('M-26 0 Q0 -16 30 0 Q0 16 -26 0Z','#DDE3E8',4)+pa('M-34 0 H18','none',3))+'</g>'}
  // Teta came prepared
  if(um){const u=back((b-1.2)/.3);s+=pa(`M${Tx-82} 1180 Q${Tx-150} 1160 ${Tx-132} 1060`,'none',38,PAL.teal)+G(`translate(${Tx-132} 1050) scale(${clamp(u,0,1.08)})`,pa('M0 20 V-270','none',13)+pa('M-150 -250 Q-120 -400 20 -408 Q200 -400 270 -250 Q232 -286 190 -250 Q150 -286 104 -250 Q60 -286 14 -250 Q-28 -286 -72 -250 Q-112 -286 -150 -250Z',PAL.orange,8))+`<circle cx="${Tx-132}" cy="1054" r="23" fill="${PAL.skinT}"/>`}
  // it left you something
  const h=t-T.tag;if(h>=-.5&&t<T.mean+.6){const X=h<.2?lerp(820,kx+20,ease((h+.5)/.7)):lerp(kx+20,-240,(h-.55)/.9);s+=bird(X,690+Math.sin(t*8)*12,.85,t,{fly:1,flip:1})}
  const hy=1380-560*.86;if(h>.18&&h<.45)s+=el(kx,lerp(730,hy,(h-.18)/.27),13,22,'#fff',5);
  if(h>=.45)s+=pa(`M${kx-62} ${hy+4} Q${kx-58} ${hy-34} ${kx-10} ${hy-32} Q${kx+54} ${hy-34} ${kx+60} ${hy+6} Q${kx+58} ${hy+52} ${kx+42} ${hy+30} Q${kx+28} ${hy+6} ${kx+14} ${hy+44} Q${kx} ${hy+74} ${kx-12} ${hy+32} Q${kx-30} ${hy+4} ${kx-42} ${hy+28} Q${kx-58} ${hy+36} ${kx-62} ${hy+4}Z`,'#fff',6)+burst(t,T.tag+.45,kx,hy,9,420,(x,y)=>el(x,y,8,9,'#fff',4));
  return s},shake:(t,T)=>(t>T.kevin+1&&t<T.beat+1.9?3:0)+hit(t,T.tag+.45,14),accent:'#8CCB9B'};

/* ---------- 38 DONKEY: forty buttons against four hooves ---------- */
const YARN='#8E6BBF',FUR='#A7A3A0';
const donkey=(x,y,s,t,o={})=>{const n=Math.sin(t*(o.v||16)),blink=(t%2.7)>2.55;return G(`translate(${x} ${y}) scale(${s})`,
 pa('M150 -60 Q214 -90 196 -170','none',16)+el(196,-184,16,26,I,0)+el(0,-170,142,170,FUR,8)+el(0,-130,92,112,'#D6D2CE',0)
 +[-1,1].map(d=>pa(`M${d*84} -40 Q${d*150} -20 ${d*164} 0`,'none',64)+pa(`M${d*84} -40 Q${d*150} -20 ${d*164} 0`,'none',50,FUR)+rc(d*176-32,-44,64,56,I,16,5)).join('')
 +G(`translate(0 -350) rotate(${3*Math.sin(t*3)})`,[-1,1].map(d=>G(`translate(${d*58} -96) rotate(${d*(20+5*Math.sin(t*4+d))})`,el(0,-62,28,84,FUR,8)+el(0,-56,12,58,'#F6C1C7',0))).join('')+pa('M-92 -60 Q-92 -130 0 -132 Q92 -130 92 -60 L74 66 H-74Z',FUR,8)+pa('M-26 -128 Q-34 -172 0 -176 Q34 -172 26 -128 Q0 -100 -26 -128Z',I,4)+el(0,64,96,64,'#EDE9E4',8)+el(-34,48,11,15,I,0)+el(34,48,11,15,I,0)+pa(o.smile?'M-44 84 Q0 118 44 84':'M-34 94 Q0 104 34 94','none',7)
  +[-42,42].map(q=>blink?pa(`M${q-20} -32 h40`,'none',7):`<circle cx="${q}" cy="-34" r="25" fill="#fff" stroke="${I}" stroke-width="5"/><circle cx="${q+(o.lx||0)*9}" cy="-28" r="11" fill="${I}"/>`+(o.smile?'':pa(`M${q-26} -38 Q${q} -66 ${q+26} -38Z`,FUR,5))).join('')+(o.specs?`<circle cx="-42" cy="-30" r="34" fill="none" stroke="${I}" stroke-width="7"/><circle cx="42" cy="-30" r="34" fill="none" stroke="${I}" stroke-width="7"/>`+pa('M-8 -32 h16','none',7):''))
 +(o.knit?pa(`M-64 -150 h128 v${o.len} h-128Z`,YARN,7)+[...Array(Math.max(1,Math.floor(o.len/26)))].map((_,i)=>pa(`M-62 ${-136+i*26} q10 12 21 0 q10 12 21 0 q10 12 21 0 q10 12 21 0 q10 12 21 0 q10 12 20 0`,'none',4,'#C9B6E4')).join('')+[-1,1].map(d=>G(`translate(0 -160) rotate(${d*(52+n*d*13)})`,pa(`M0 30 V-112`,'none',15)+pa(`M0 30 V-112`,'none',7,PAL.gold)+`<circle cx="0" cy="-116" r="12" fill="${PAL.orange}" stroke="${I}" stroke-width="5"/>`)).join(''):'')
 +[-1,1].map(d=>{const hx=d*74,hy=-196+n*d*16;return pa(`M${d*112} -236 Q${d*158} -170 ${hx} ${hy}`,'none',56)+pa(`M${d*112} -236 Q${d*158} -170 ${hx} ${hy}`,'none',42,FUR)+rc(hx-28,hy-24,56,48,I,14,5)}).join(''))};
const machine=(x,t,o={})=>{let s=pa(`M${x+40} 690 V610 M${x+360} 690 V590`,'none',16)+rc(x,680,420,690,'#7CC6DB',34,9)+rc(x+34,714,352,120,I,18,6)+tx(x+210,796,o.ts||62,o.msg,o.c||'#8CCB9B','BN');
 for(let i=0;i<40;i++){const c=i%8,r=Math.floor(i/8),on=rnd(Math.floor(t*7)+i*3)>.55;s+=`<circle cx="${x+48+c*46}" cy="${880+r*46}" r="17" fill="${on?['#E05A47','#F2C14E','#8CCB9B','#fff'][i%4]:'#DDE3E8'}" stroke="${I}" stroke-width="5"/>`}
 s+=rc(x+60,1130,300,90,'#DDE3E8',14,7)+[0,1,2,3,4,5].map(i=>pa(`M${x+90+i*48} 1130 v${-8+Math.sin(t*20+i)*14}`,'none',8)).join('');
 s+=G(`translate(${x+40} 600) rotate(${t*200})`,rc(-34,-34,68,68,PAL.gold,8,7))+`<circle cx="${x+360}" cy="584" r="26" fill="${(t*3%1)>.5?'#E05A47':'#F6C1C7'}" stroke="${I}" stroke-width="7"/>`;return s};
const tangle=(x,y,t,k)=>{let s='';for(let i=0;i<Math.round(3+k*6);i++){const yy=y-300+i*38,d=Math.sin(t*4+i)*5;if(yy>y-60)break;s+=pa(`M${x-112+d} ${yy} Q${x} ${yy+46+(i%3)*12} ${x+112-d} ${yy-14+(i%2)*26}`,'none',17)+pa(`M${x-112+d} ${yy} Q${x} ${yy+46+(i%3)*12} ${x+112-d} ${yy-14+(i%2)*26}`,'none',9,'#E05A47')}return s};
const ball=(x,y,r,t,f=YARN)=>G(`translate(${x} ${y}) rotate(${t*150})`,`<circle r="${r}" fill="${f}" stroke="${I}" stroke-width="7"/>`+[-.5,0,.5].map(q=>pa(`M${-r*.8} ${q*r} Q0 ${q*r-r*.5} ${r*.8} ${q*r}`,'none',5,'#fff')).join(''));
SC['38_donkey']={cam:T=>{const B=T.beat;return[[0,440,970,1.14],[1.25,620,1000,1.3],[T.teta,660,930,1.1],[T.kevin,340,940,1.2],[T.kevin+1.9,620,980,1.24],[B,540,900,1.0],[B+1.2,330,960,1.16],[B+1.9,560,920,1.04],[T.punch,300,990,1.42],[T.punch+1.4,480,960,1.16],[T.tag,555,960,1.06],[T.mean,560,610,1.05]]},
 draw(t){const b=t-T.beat,done=t>=T.punch-.55,kx=265,boom=b>=1.25;let s=`<rect x="-900" y="1370" width="2900" height="1200" fill="#EAD9BF"/>`;
  let msg='PRESS MORE',c='#8CCB9B';if(t>=T.teta)msg='PLEASE WAIT';if(t>=T.kevin)msg='40 BUTTONS';if(b>=0)msg=b<.5?'FASTER?':'TANGLING…';if(boom){msg='OUT OF ORDER';c='#E05A47'}
  s+=G(boom?'rotate(-3 265 1370)':'rotate(0)',machine(50+(b>0&&!boom?Math.sin(t*70)*4:0),boom?0:t,{msg,c,ts:boom?58:62}))+pa('M-900 1370 H2000');
  if(b>=1.25&&b<3.4||t>=T.punch-.6&&t<T.tag)s+=smoke(260,690,t,5);
  // Teta winds the yarn
  let tm='calm';if(t>=T.teta)tm='say';if(t>=T.kevin)tm='side';if(b>=0)tm='calm';if(t>=T.punch)tm='side';if(t>=T.tag)tm='smug';if(t>=T.mean)tm='sip';
  const Tx=930;s+=Te(t,Tx,1374,.74,{mood:tm});
  // donkey on a stool, needles never stop
  const len=done?60+60*((t-T.punch)%3)/3:clamp(60+t*16,60,330)*.82;
  s+=rc(560,1290,190,80,'#A8713F',12,7)+donkey(655,1330,.86,t,{v:b>=0&&!done?30:18,knit:1,len,smile:done,lx:t>=T.kevin&&b<0||done?-1:0,specs:1});
  const by=1336;s+=pa(`M${655+20} 1200 Q760 1400 ${800} ${by+20}`,'none',12)+pa(`M${655+20} 1200 Q760 1400 ${800} ${by+20}`,'none',6,YARN)+ball(812,by,36,t);
  // Kevin
  let km='shocked';if(t>=T.teta)km='neutral';if(t>=T.kevin)km='confused';if(b>=0)km='happy';if(b>=.5)km='shocked';if(boom)km='confused';if(done)km='happy';if(t>=T.tag)km='neutral';if(t>=T.mean)km='happy';
  if(!done){const r=b>.5&&!boom?Math.sin(t*26)*5:0,tp=Math.sin(t*19)>0;
   s+=K(t,kx,1382,.86,{mood:km,arm:'none',r});
   s+=kArm(kx+92,1168,tp?kx+128:kx+100,tp?1010:1060,26,35)+kArm(kx-92,1168,tp?kx-132:kx-150,tp?1060:1000,-26,35);
   s+=tangle(kx,1382,t,clamp(t/T.beat*.6+(b>.5?.4:0)))+pa(`M${kx+100} 1180 Q${kx+150} 1290 ${kx+70} 1364`,'none',17)+pa(`M${kx+100} 1180 Q${kx+150} 1290 ${kx+70} 1364`,'none',9,'#E05A47');
   if(boom)s+=burst(t,T.beat+1.25,260,900,16,800,(x,y,i)=>`<circle cx="${x}" cy="${y}" r="15" fill="${['#E05A47','#F2C14E','#8CCB9B','#fff'][i%4]}" stroke="${I}" stroke-width="5"/>`)}
  else{const u=back((t-T.punch+.55)/.35);
   s+=K(t,kx,1382,.86*lerp(.9,1,u),{mood:km,arm:t<T.mean?'throw':undefined}).replaceAll(PAL.shirtK,YARN);
   s+=G(`translate(${kx} ${1382-196*.86}) scale(${.27*u})`,[-1,1].map(d=>G(`translate(${d*58} -96) rotate(${d*22})`,el(0,-62,30,84,'#D6D2CE',14))).join('')+pa('M-92 -60 Q-92 -130 0 -132 Q92 -130 92 -60 L74 66 H-74Z','#D6D2CE',14)+el(0,64,96,64,'#fff',14)+el(-34,54,13,17,I,0)+el(34,54,13,17,I,0)+el(-42,-34,16,20,I,0)+el(42,-34,16,20,I,0))}
  if(t>=T.tag&&t<T.mean+2)for(let i=0;i<3;i++){const q=((t-T.tag)*.55+i*.33)%1;s+=`<g opacity="${1-q}">`+heart(600+i*50,900-q*170,.42,'#E05A47')+'</g>'}
  return s},shake:(t,T)=>t>T.beat&&t<T.beat+1.25?4:hit(t,T.beat+1.25,20),accent:'#C9B6E4'};
function frame(id,t){uid=0;const s=SC[id];return `<rect width="1080" height="1920" fill="#fff"/><g transform="${cam(t,s.cam(T),s.shake?s.shake(t,T):0)}">${s.draw(t)}</g>`}
