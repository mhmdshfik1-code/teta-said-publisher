// Teta & Kevin v1 — SVG by code. Same shapes every episode; only expression/mouth/eyes/arm change.
// teta(o) / kevin(o): o={mood, talk(0..1 mouth open), blink(bool), bob(px)}
const PAL={ink:'#13293D',teal:'#0F4C5C',orange:'#E36414',scarf:'#8E3B46',scarf2:'#A84E5A',skinT:'#C68B59',skinK:'#F5CBA7',hairK:'#D35400',shirtK:'#F2C14E',cream:'#F4E9D8',gold:'#E9B44C'};
function teta(o={}){const m=o.mood||'calm',k=Math.max(0,Math.min(1,o.talk||0)),b=o.blink,I=PAL.ink;
 // eyes
 let eyes;
 if(b||m=='sip'||m=='smug') eyes=`<path d="M215 304 Q235 292 255 304" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M305 304 Q325 292 345 304" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 else if(m=='side') eyes=`<circle cx="246" cy="302" r="10" fill="${I}"/><circle cx="336" cy="302" r="10" fill="${I}"/>`;
 else eyes=`<circle cx="235" cy="303" r="10" fill="${I}"/><circle cx="325" cy="303" r="10" fill="${I}"/>`;
 const brows= m=='smug'||m=='side' ? `<path d="M205 252 Q232 240 258 250" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M302 240 Q330 226 356 238" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/>`
  : `<path d="M207 256 Q232 246 258 254" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M302 254 Q328 246 353 256" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 let mouth;
 if(k>0.05) mouth=`<ellipse cx="280" cy="372" rx="${22+6*k}" ry="${5+16*k}" fill="${I}"/><ellipse cx="280" cy="${378+8*k}" rx="${12+3*k}" ry="${2+5*k}" fill="#E07A5F"/>`;
 else if(m=='smug'||m=='side') mouth=`<path d="M250 368 Q285 388 318 360" stroke="${I}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
 else if(m=='sip') mouth=`<ellipse cx="300" cy="372" rx="10" ry="8" fill="${I}"/>`;
 else mouth=`<path d="M248 366 Q280 390 312 366" stroke="${I}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
 // arm: tea glass held low, or raised to lips when sipping, or finger up when saying
 let arm;
 if(m=='sip') arm=`<path d="M395 520 Q430 450 340 395" stroke="${PAL.teal}" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="335" cy="392" r="24" fill="${PAL.skinT}"/><g transform="translate(288 352) rotate(-18)"><path d="M0 0 L46 0 L40 70 L6 70Z" fill="#ffffffcc" stroke="${I}" stroke-width="5"/><rect x="4" y="22" width="38" height="44" fill="#B5541B" opacity=".85"/></g>`;
 else if(m=='say') arm=`<path d="M400 530 Q470 470 460 380" stroke="${PAL.teal}" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="460" cy="372" r="26" fill="${PAL.skinT}"/><rect x="436" y="300" width="16" height="64" rx="8" fill="${PAL.skinT}"/><ellipse cx="482" cy="364" rx="9" ry="14" fill="${PAL.skinT}" transform="rotate(30 482 364)"/>`;
 else arm=`<path d="M400 530 Q440 600 380 640" stroke="${PAL.teal}" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="372" cy="640" r="24" fill="${PAL.skinT}"/><g transform="translate(350 560)"><path d="M0 0 L46 0 L40 70 L6 70Z" fill="#ffffffcc" stroke="${I}" stroke-width="5"/><rect x="4" y="22" width="38" height="44" fill="#B5541B" opacity=".85"/></g>`;
 if(o.arm=='none') arm='';
 if(o.arm=='mega') arm=`<path d="M400 530 Q470 480 420 410" stroke="${PAL.teal}" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="412" cy="400" r="24" fill="${PAL.skinT}"/>`;
 const bob=o.bob||0;
 return `<svg viewBox="0 0 560 760" width="100%" height="100%" style="overflow:visible"><ellipse cx="280" cy="745" rx="200" ry="16" fill="#13293D22"/>
 <g transform="translate(0 ${bob})">
 <path d="M100 745 Q105 450 280 425 Q455 450 460 745Z" fill="${PAL.teal}"/>
 <path d="M175 745 Q185 540 280 515 Q375 540 385 745Z" fill="${PAL.orange}"/>
 <g fill="${PAL.cream}" opacity=".55"><circle cx="230" cy="600" r="7"/><circle cx="280" cy="580" r="7"/><circle cx="330" cy="600" r="7"/><circle cx="255" cy="650" r="7"/><circle cx="305" cy="650" r="7"/><circle cx="280" cy="700" r="7"/></g>
 <path d="M135 290 Q120 100 280 92 Q440 100 425 290 Q448 470 280 480 Q112 470 135 290Z" fill="${PAL.scarf}"/>
 <path d="M150 240 Q170 120 280 118 Q390 120 410 240" stroke="${PAL.scarf2}" stroke-width="14" fill="none"/>
 <ellipse cx="280" cy="315" rx="118" ry="128" fill="${PAL.skinT}"/>
 <path d="M170 225 Q280 175 390 225 Q370 200 280 195 Q190 200 170 225Z" fill="${PAL.scarf}"/>
 <circle cx="190" cy="352" r="17" fill="${PAL.orange}" opacity=".35"/><circle cx="370" cy="352" r="17" fill="${PAL.orange}" opacity=".35"/>
 ${brows}${eyes}
 <circle cx="235" cy="302" r="36" fill="none" stroke="${I}" stroke-width="7"/><circle cx="325" cy="302" r="36" fill="none" stroke="${I}" stroke-width="7"/><path d="M271 300 Q280 292 289 300" stroke="${I}" stroke-width="7" fill="none"/>
 <path d="M280 318 Q272 340 282 345" stroke="#9C6A43" stroke-width="6" fill="none" stroke-linecap="round"/>
 ${mouth}
 <circle cx="335" cy="402" r="4" fill="#9C6A43"/>
 ${arm}
 </g></svg>`}
function kevin(o={}){const m=o.mood||'neutral',k=Math.max(0,Math.min(1,o.talk||0)),b=o.blink,I=PAL.ink;
 let eyeL='<ellipse cx="215" cy="295" rx="27" ry="33" fill="#fff" stroke="'+I+'" stroke-width="4"/>',eyeR='<ellipse cx="305" cy="295" rx="27" ry="33" fill="#fff" stroke="'+I+'" stroke-width="4"/>';
 let px=0,py=0,pr=12;
 if(m=='imagine'){px=6;py=-14}else if(m=='confused'){px=-4;py=2}else if(m=='shocked'){pr=8;eyeL=eyeL.replace('rx="27" ry="33"','rx="33" ry="40"');eyeR=eyeR.replace('rx="27" ry="33"','rx="33" ry="40"')}
 let pupils=`<circle cx="${218+px}" cy="${300+py}" r="${pr}" fill="${I}"/><circle cx="${302+px}" cy="${300+py}" r="${pr}" fill="${I}"/>`;
 let eyes=eyeL+eyeR+pupils;
 if(b) eyes=`<path d="M190 298 Q215 308 240 298" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M280 298 Q305 308 330 298" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 let brows;
 if(m=='confused') brows=`<path d="M188 250 l52 12" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M280 248 l52 -20" stroke="${I}" stroke-width="8" stroke-linecap="round"/>`;
 else if(m=='shocked') brows=`<path d="M186 238 Q214 222 242 236" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M278 236 Q306 222 334 238" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 else if(m=='happy'||m=='aha') brows=`<path d="M190 248 Q214 238 240 246" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M280 246 Q306 238 330 248" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 else brows=`<path d="M190 252 l50 4" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M280 256 l50 -4" stroke="${I}" stroke-width="8" stroke-linecap="round"/>`;
 let mouth;
 if(k>0.05) mouth=`<ellipse cx="260" cy="372" rx="${18+8*k}" ry="${5+17*k}" fill="${I}"/>`;
 else if(m=='shocked') mouth=`<ellipse cx="260" cy="378" rx="22" ry="26" fill="${I}"/>`;
 else if(m=='happy'||m=='aha') mouth=`<path d="M225 360 Q260 400 295 360Z" fill="${I}"/>`;
 else if(m=='confused') mouth=`<path d="M232 376 Q248 366 262 376 Q276 386 290 374" stroke="${I}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 else mouth=`<path d="M238 372 L284 372" stroke="${I}" stroke-width="8" stroke-linecap="round"/>`;
 let arm;
 if(m=='confused') arm=`<path d="M380 470 Q450 420 420 330" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="410" cy="322" r="24" fill="${PAL.skinK}"/>`;
 else if(m=='aha') arm=`<path d="M380 470 Q450 410 440 320" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="440" cy="312" r="24" fill="${PAL.skinK}"/><rect x="416" y="240" width="16" height="64" rx="8" fill="${PAL.skinK}"/><ellipse cx="462" cy="304" rx="9" ry="14" fill="${PAL.skinK}" transform="rotate(30 462 304)"/>`;
 else if(m=='shocked') arm=`<path d="M140 470 Q90 400 150 360" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="160" cy="356" r="24" fill="${PAL.skinK}"/><path d="M380 470 Q430 400 370 360" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="360" cy="356" r="24" fill="${PAL.skinK}"/>`;
 else arm=`<path d="M380 470 Q420 560 400 610" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="398" cy="618" r="22" fill="${PAL.skinK}"/>`;
 const sl=(d,x,y)=>`<path d="${d}" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="24" fill="${PAL.skinK}"/>`;
 let left=`<path d="M140 470 Q100 560 120 610" stroke="${PAL.shirtK}" stroke-width="42" fill="none" stroke-linecap="round"/>`+(m=='shocked'?'':`<circle cx="122" cy="618" r="22" fill="${PAL.skinK}"/>`);
 if(o.arm=='none') {arm='';left=''}
 if(o.arm=='throw') arm=sl('M380 470 Q470 440 490 350',494,338);
 if(o.arm=='up') {left=sl('M145 470 Q60 400 66 200',68,180);arm=sl('M375 470 Q460 400 454 200',452,180)}
 if(o.arm=='phone') arm=sl('M380 470 Q470 520 440 420',436,410);
 if(o.arm=='mega') arm=sl('M380 470 Q450 470 372 392',362,384);
 const q= m=='confused'?`<text x="400" y="200" font-family="B" font-size="110" fill="${PAL.orange}">?</text>`: m=='aha'?`<text x="395" y="210" font-family="B" font-size="110" fill="${PAL.orange}">!</text>`:'';
 const bob=o.bob||0;
 return `<svg viewBox="0 0 520 760" width="100%" height="100%" style="overflow:visible"><ellipse cx="260" cy="745" rx="170" ry="16" fill="#13293D22"/>
 <g transform="translate(0 ${bob})">
 <rect x="175" y="580" width="70" height="165" rx="22" fill="${I}"/><rect x="275" y="580" width="70" height="165" rx="22" fill="${I}"/>
 <path d="M128 610 Q128 425 260 412 Q392 425 392 610Z" fill="${PAL.shirtK}"/>
 <path d="M225 418 L260 460 L295 418" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" opacity=".8"/>
 ${left}
 <circle cx="260" cy="290" r="122" fill="${PAL.skinK}"/>
 <ellipse cx="138" cy="300" rx="18" ry="28" fill="${PAL.skinK}"/><ellipse cx="382" cy="300" rx="18" ry="28" fill="${PAL.skinK}"/>
 <path d="M138 270 Q140 150 262 145 Q385 150 384 262 Q352 196 300 212 Q252 168 205 214 Q162 214 138 270Z" fill="${PAL.hairK}"/>
 <path d="M240 150 Q250 110 280 118 Q262 128 262 150Z" fill="${PAL.hairK}"/>
 <g fill="#D9825B" opacity=".6"><circle cx="190" cy="342" r="4"/><circle cx="204" cy="352" r="4"/><circle cx="182" cy="356" r="4"/><circle cx="318" cy="342" r="4"/><circle cx="332" cy="352" r="4"/><circle cx="310" cy="356" r="4"/></g>
 ${brows}${eyes}${mouth}${arm}${q}
 </g></svg>`}
if(typeof module!=='undefined')module.exports={teta,kevin};
