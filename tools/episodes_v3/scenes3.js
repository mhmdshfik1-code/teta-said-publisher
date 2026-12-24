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
function frame(id,t){uid=0;const s=SC[id];return `<rect width="1080" height="1920" fill="#fff"/><g transform="${cam(t,s.cam(T),s.shake?s.shake(t,T):0)}">${s.draw(t)}</g>`}
