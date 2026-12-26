import type {Piece} from './parts';

// Named buildings, in metres, shared by the atlas and the game (docs/design/landmarks.md).
// Local +Z is the front. Total heights and floor counts come from the cited sources in that note.
// Plans, podiums, bays and colours are illustrative unless it says otherwise.

const glass='#46585d',stone='#a49986',roofing='#9f9a8e';

export function landmarkKit(kind:string):Piece[]|undefined {
  const p:Piece[]=[];
  const add=(form:Piece['form'],color:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0,yaw=0)=>{
    p.push({form,color,x,y,z,w,h,d,tilt,...(yaw?{yaw}:{})});
  };
  const box=(color:string,x:number,y:number,z:number,w:number,h:number,d:number)=>add('box',color,x,y,z,w,h,d);
  /** A block standing between two levels. */
  const rise=(color:string,x:number,z:number,w:number,d:number,from:number,to:number)=>box(color,x,(from+to)/2,z,w,to-from,d);
  /** One glazed strip round the block for each floor. */
  const strips=(color:string,x:number,z:number,w:number,d:number,from:number,to:number,floors:number,open=.46)=>{
    const pitch=(to-from)/floors;
    for(let f=0;f<floors;f++)box(color,x,from+(f+.55)*pitch,z,w,pitch*open,d);
  };
  /** A regular octagon, `w` across its flats, from four crossed boxes. */
  const octagon=(color:string,x:number,z:number,w:number,from:number,to:number)=>{
    // Each a little lower than the last, so the tops don't flicker.
    for(let i=0;i<4;i++)add('box',color,x,(from+to)/2-i*.03,z,w,to-from,w*.4142,0,i*Math.PI/4);
  };
  const base=(w:number,d:number)=>box(stone,0,-.65,0,w+.6,2.5,d+.6);

  if(kind==='electronics-proxy'){
    // 69.4 m. Continuous window strips and a blind, darker end follow the 1983 street photograph.
    const w=46,d=19.6,top=66,n=20;
    base(w,d);
    rise('#d3cfbe',0,0,w,d,0,top);
    rise('#929287',w/2,0,.5,d,0,top);
    strips(glass,-1.5,0,w-6,d+.36,3.8,top-.6,n-1);
    for(let b=0;b<=10;b++)rise('#c4c1b2',-1.5+(b/10-.5)*(w-6),0,.42,d+.7,3.8,top);
    for(let f=1;f<n;f+=2)box(glass,w/2+.2,f*3.3+1.9,0,.3,1.3,3);
    rise(glass,0,d/2+.1,w-8,.3,.4,3.4);
    box('#bcb7a6',0,3.9,d/2+2,20,.45,4.4);
    rise(roofing,0,0,w+.6,d+.6,top,top+.9);
    rise('#b8b4a4',4,0,15,9,top+.9,69.4);
    return p;
  }
  if(kind==='guoshang-proxy'){
    // 67.5 m in two blocks on one podium. How the two stand to each other is a guess.
    base(60,46);
    rise('#cbc5b3',0,0,60,46,0,14.6);
    strips(glass,0,0,60.3,46.3,3.6,14,3,.5);
    for(let b=0;b<=10;b++)rise('#d9d4c3',b*5.9-29.5,0,.8,46.9,0,14.6);
    rise('#d9d4c3',0,0,60.8,46.8,14.6,15.5);
    for(const x of [-15.5,15.5]){
      rise('#dcd7c7',x,-2,24,34,14.6,64.6);
      strips(glass,x,-2,24.3,34.3,15.4,63.6,16);
      for(const u of [-9,-3,3,9])rise('#dcd7c7',x+u,-2,.7,34.9,14.6,64.6);
      for(const v of [-12.8,-4.3,4.3,12.8])rise('#dcd7c7',x,v-2,24.9,.7,14.6,64.6);
      rise(roofing,x,-2,24.9,34.9,64.6,65.4);
      rise('#b8b3a4',x,-4,10,12,65.4,67.5);
    }
    box('#bbb4a3',0,5.2,25,24,.5,5);
    return p;
  }
  if(kind==='haifengyuan'){
    // 94.8 m, 30 floors, two blocks. The notched plan suits 1980s flats of about 520 m² a floor; it is a guess.
    base(62,34);
    rise('#cfc8b6',0,0,62,34,0,9.6);
    strips(glass,0,0,62.3,34.3,.6,9.2,2,.55);
    rise('#ddd7c8',0,0,62.8,34.8,9.6,10.4);
    for(const x of [-16.5,16.5]){
      rise('#ddd2bd',x,-1,25,15,9.6,91.6);
      rise('#e6dcc9',x,-1,14,26,9.6,91.6);
      strips('#5a6a6b',x,-1,25.3,8,11,91,27,.44);
      // Dark recesses in the notches, and behind the balconies.
      rise('#5a6a6b',x,-1,19.5,15.3,11,91);
      rise('#5a6a6b',x,-1,9,26.3,11,91);
      // Balcony fronts on the two arms that face the street and the back.
      strips('#f1e9da',x,-1,9,27.6,10,90,27,.34);
      rise('#b9b2a2',x,-1,25.6,15.6,91.6,92.4);
      rise('#b9b2a2',x,-1,14.6,26.6,91.6,92.4);
      rise('#cfc5b2',x,-1,9,9,92.4,94.8);
    }
    return p;
  }
  if(kind==='shanghai-hotel'){
    // Twelve floors by the archive's account. No source gives a height, so floors are drawn at 3.3 m.
    const w=50,d=16,top=39.6;
    base(60,30);
    rise('#d5ccb9',0,4,60,22,0,7.4);
    strips(glass,0,4,60.3,22.3,.6,7,2,.55);
    rise('#ece5d6',0,4,60.7,22.7,7.4,8.2);
    rise('#e9e1d0',0,-3,w,d,0,top);
    strips(glass,0,-3,w-4,d+.3,8.4,top-.4,9,.42);
    for(let b=0;b<=14;b++)rise('#e9e1d0',(b/14-.5)*(w-4),-3,.9,d+.8,8.2,top);
    rise('#cbb9a0',w/2-3,-3,6,d+1.4,0,top+2.6);
    rise(roofing,0,-3,w+.6,d+.6,top,top+.8);
    box('#ddd5c4',0,4.6,17.6,18,.6,6.4);
    for(const x of [-8,8])rise('#cfc6b3',x,20,.9,.9,0,4.4);
    return p;
  }
  if(kind==='guomao-tower'){
    // 160 m, a square tower with the revolving restaurant at the top. The 34 m side is a guess.
    const s=34,top=148;
    base(74,58);
    rise('#ddd8cb',0,3,74,52,0,21);
    strips('#4a5557',0,3,74.3,52.3,1,20.4,5,.5);
    for(let b=0;b<=12;b++)rise('#e6e1d4',(b/12-.5)*73,3,.9,53,0,21);
    rise('#e6e1d4',0,3,74.8,52.8,21,22.2);
    rise('#4d4a44',0,0,s-.3,s-.3,21,top);
    // White piers from the podium to the crown give the tower its upright stripes.
    for(let b=0;b<=11;b++){
      const u=(b/11-.5)*(s-5);
      rise('#ebe7dc',u,0,1.3,s+.5,22.2,top);
      rise('#ebe7dc',0,u,s+.5,1.3,22.2,top);
    }
    for(const x of [-1,1])for(const z of [-1,1])rise('#e3ded1',x*(s/2-1.6),z*(s/2-1.6),3.4,3.4,21,top);
    for(const y of [84,top-2])rise('#e3ded1',0,0,s+.9,s+.9,y,y+3);
    add('drum','#e9e5da',0,top+2,0,41,2.4,41);
    add('drum','#3f4c50',0,top+5,0,40,3.8,40);
    add('drum','#e9e5da',0,top+7.8,0,42,1.9,42);
    add('drum','#c9c4b6',0,top+10,0,24,2.6,24);
    add('drum','#8f9290',0,160-.35,0,27,.7,27);
    box('#d8d2c3',0,6,31.5,26,.8,8);
    return p;
  }
  const works=/^guomao-works:([\d.]+)$/.exec(kind);
  if(works){
    // The same tower going up. `share` is how much of the 148 m shaft is poured.
    const s=34,h=22+126*Math.min(1,Math.max(0,Number(works[1]))),clad=Math.max(21,h-24);
    base(74,58);
    rise('#b9b2a2',0,3,74,52,0,16);
    strips('#5e5d56',0,3,74.3,52.3,1,15.4,4,.5);
    rise('#a79f8f',0,0,s-1.2,s-1.2,16,clad);
    strips('#5a5750',0,0,s-.9,s-.9,16,clad,Math.max(1,Math.round((clad-16)/3.2)),.42);
    rise('#a49e91',0,0,14,14,clad,h+3);
    for(let y=clad+3.2;y<=h;y+=3.2)box('#c6bfac',0,y,0,s,.5,s);
    for(const x of [-1,0,1])for(const z of [-1,1]){
      rise('#a49e91',x*15.6,z*15.6,1.5,1.5,clad,h);
      if(x)rise('#a49e91',x*15.6,0,1.5,1.5,clad,h);
    }
    // Slipform platform with its hanging nets.
    rise('#c58f3d',0,0,s+3,s+3,h+.4,h+1.4);
    for(const side of [-1,1]){rise('#4f7f63',0,side*(s/2+1.6),s+3,.3,h-6,h+2.6);rise('#4f7f63',side*(s/2+1.6),0,.3,s+3,h-6,h+2.6);}
    const mast=h+22;
    rise('#d2a03f',s/2+5,0,2,2,0,mast);
    box('#d2a03f',s/2-7,mast-3,0,56,1.5,1.7);
    box('#6d6f69',s/2+20,mast-5,0,6,3.4,3);
    rise('#5e6058',s/2-28,0,.35,.35,mast-26,mast-3);
    return p;
  }
  if(kind==='luohu-terminal'){
    // Twelve floors with one below ground, and three-floor wings to each side. White bays between red columns under
    // stepped tile eaves follow the 1980s photographs. Heights and widths are scaled from them, not measured.
    const red='#a8463a',tile='#b9603c',white='#ebe6da',dark='#4f5355';
    base(96,60);
    for(const x of [-38,38]){
      rise('#ddd6c6',x,-4,18,46,0,13);
      strips(glass,x,-4,18.3,46.3,.6,12.6,3,.45);
      rise('#c7bfae',x,-4,18.6,46.6,13,14);
    }
    rise('#cfc8b8',0,0,60,40,0,11);
    strips(glass,0,0,60.3,40.3,.8,10.6,2,.6);
    rise(tile,0,1.6,62,43,11,12.2);
    rise(white,0,-1,58,34,12.2,36);
    strips(dark,0,-1,54,34.5,12.8,35.6,6,.42);
    strips(dark,0,-1,58.5,30,12.8,35.6,6,.42);
    for(let b=0;b<=20;b++)rise(white,(b/20-.5)*53,-1,.8,35.1,12.2,36);
    for(const x of [-26.5,-16,16,26.5])rise(red,x,-1,1.7,36,12.2,36);
    // Two tiers of eaves, the upper one set back.
    const eaves=(w:number,d:number,y:number)=>{for(const [k,h] of [[0,.9],[1,1],[2,1]] as const)rise(k?'#a9552f':tile,0,-1,w-k*4.4,d-k*4.4,y+k*.95,y+k*.95+h);};
    eaves(68,44,36);
    rise(white,0,-1,46,24,38.8,43.4);
    rise(dark,0,-1,43,24.4,39.8,42.4);
    for(let b=0;b<=10;b++)rise(red,(b/10-.5)*44,-1,.9,25,38.8,43.4);
    eaves(54,32,43.4);
    rise(tile,0,-1,38,16,46.2,47);
    box('#d8d1c1',0,6.4,25,70,.8,9);
    for(let b=0;b<8;b++)rise('#cfc8b8',b*9.4-32.9,28.4,.8,.8,0,6);
    return p;
  }
  if(kind==='shenzhen-arena'){
    // A 90 m square roof on four columns (stated by the designers' account). Heights are scaled from a 1985 photograph.
    const white='#e6e4dc',shade='#c2c0b7',dark='#3d4242';
    base(96,96);
    rise('#cfc9ba',0,0,96,96,.6,5.2);
    rise(dark,0,0,90,96.3,1,4);rise(dark,0,0,96.3,90,1,4);
    for(let b=0;b<=12;b++){const u=(b/12-.5)*94;rise('#cfc9ba',u,0,1,97,0,5.2);rise('#cfc9ba',0,u,97,1,0,5.2);}
    rise('#dad5c8',0,0,97.4,97.4,5.2,6);
    // Broad steps up to the deck on the front and back.
    for(const s of [-1,1])for(let k=0;k<5;k++)rise('#c9c3b4',0,s*(48.6-k*.1),30,1+k*.2,k,k+1.04);
    // The seating leans out over a glazed foyer.
    rise(dark,0,0,66,66,6,9.4);
    for(let k=0;k<4;k++)rise(k%2?white:'#dedcd3',0,0,68+k*2,68+k*2,9.4+k*2.2,11.6+k*2.2);
    rise(dark,0,0,64,64,18.2,20.6);
    for(const x of [-1,1])for(const z of [-1,1])octagon(shade,x*40,z*40,4.6,0,20.6);
    rise('#8d8f8a',0,0,84,84,20.4,21);
    rise(white,0,0,90,90,21,26);
    for(const y of [21.7,25.2])rise(shade,0,0,90.3,90.3,y,y+.25);
    rise('#b3b5ae',0,0,86,86,26,26.4);
    return p;
  }
  if(kind==='science-museum'){
    // A ten-floor octagon whose floors step outward, over octagonal wings joined by a hall (the architects' account).
    // The outline follows later photographs of the same building; heights are 3.8 m a floor.
    const white='#e9e8e2',dark='#474c4c';
    base(94,74);
    const tier=(x:number,z:number,w:number,from:number,open:number,wall:number)=>{
      octagon(dark,x,z,w-1.6,from,from+open);octagon(white,x,z,w,from+open,from+open+wall);
    };
    octagon('#8f9691',-23,2,44,.5,6);octagon('#8f9691',24,4,42,.5,6);
    rise('#6f7c7c',0,3,50,50,.5,6);
    octagon(white,-23,2,47,6,12);octagon(white,24,4,45,6,12);
    rise(white,0,6,46,50,6,11.4);
    octagon(dark,24,4,41,12,13.6);octagon(white,24,4,43,13.6,17.6);
    octagon('#b7b6ae',-23,2,44,12,12.5);
    // The tower leans outward to its widest floor, then in again.
    for(const [k,w] of [27,30,33,36,30,24].entries())tier(-2,-6,w,12+k*4.3,1.7,2.6);
    octagon('#b7b6ae',-2,-6,18,37.8,38.4);
    box('#cfcdc4',0,5.2,33.5,22,1,9);
    for(const x of [-9,9])rise('#cfcdc4',x,36.6,1,1,0,5);
    // Rooflights over the central hall.
    for(const x of [5,9.4])for(const z of [14,18.4,22.8])rise('#9db0b1',x,z,3.4,3.4,11.4,12.6);
    return p;
  }
  if(kind==='museum-old'){
    // The exhibition block: four floors, 24 m (the museum's entry). Tan tile, dark upright slots and a white parapet
    // follow later photographs. The site's other three buildings are left out.
    const tan='#d3b48a',dark='#34332f',white='#e4e0d5';
    base(66,58);
    rise('#cbc3b1',0,0,72,64,.4,1.8);
    rise(tan,0,-2,56,46,1.8,20.4);
    for(const x of [-1,1])rise(tan,x*21,0,20,50,1.8,20.4);
    for(const x of [-9.4,9.4])rise(dark,x,-2,3.2,47,2.4,19.6);
    for(const z of [-14,8])rise(dark,0,z,63,2.6,2.4,19.6);
    rise(white,0,-1,64,52,20.4,21.6);
    rise(white,0,-3,30,26,21.6,24);
    rise('#7f8f8e',0,-3,24,20,24,24.35);
    for(const x of [-22,22])for(const z of [-18,14])rise(white,x,z,9,9,21.6,23.2);
    box('#d9d2c2',0,5,24.4,17,.9,9);
    for(const x of [-7,7])rise('#d9d2c2',x,27.6,1.2,1.2,1.8,4.6);
    for(let k=0;k<4;k++)rise('#bfb7a6',0,31+k*1.1,26,1.2,.2,1.8-k*.38);
    return p;
  }
  if(kind==='grand-theatre'){
    // A long glazed band leaning out over a recessed ground floor, with the stage tower behind. The form follows later
    // photographs; the glass was gold before the 2006 works, by the encyclopedia's account. Heights are guesses.
    const gold='#d9b65e',sash='#a88d4b',roof='#c9c4b7';
    box('#b8ae9b',0,.2,0,96,.8,188);
    for(let k=0;k<6;k++)box(k%2?'#a69c8a':'#cbc2af',0,.62,90-k*7,92,.12,3.4);
    rise('#4a4f4f',0,-6,80,100,.6,8);
    for(let b=0;b<=12;b++)rise('#d6cfbf',(b/12-.5)*78,-6,.8,101,.6,8);
    // Three slices make the lean.
    for(let k=0;k<3;k++)rise(k===1?'#e6c873':gold,0,-6,86+k*2.4,106+k*2.4,8+k*2.8,10.8+k*2.8);
    for(let b=0;b<=18;b++)rise(sash,(b/18-.5)*88,-6,.35,111.2,8,16.4);
    for(let b=0;b<=20;b++)rise(sash,0,-6+(b/20-.5)*108,91.2,.35,8,16.4);
    rise('#d9d4c8',0,-6,91.6,111.6,16.4,17.2);
    rise(roof,-16,-2,48,84,17.2,19.4);
    rise('#8d877b',22,8,34,40,17.2,20.4);
    rise('#b9b3a5',-4,-52,46,30,17.2,25);
    rise('#a7a194',-4,-56,34,24,25,34);
    rise('#59595a',-4,-43.9,30,.4,26,33);
    rise('#c3bdaf',0,-78,72,30,.6,13);
    strips(glass,0,-78,72.3,30.3,1.4,12.6,3,.4);
    return p;
  }
  if(kind==='development-center'){
    // 165.3 m. Three quarters of the plan is a circle of 17.7 m radius with a 2.75 m overhang and one quarter is square;
    // the upper balconies step back in a spiral (the encyclopedia's account of the structural paper).
    const steel='#9fb0b8',band='#d8dad6',r=41;
    base(90,62);
    rise('#c9cbc6',0,0,90,62,0,19);
    strips('#5b7079',0,0,90.3,62.3,1,18.6,4,.55);
    rise('#dcdcd6',0,0,90.8,62.8,19,20);
    // The square quarter, with its flat white walls.
    rise('#e2e1da',-11,-11,22,22,19,154);
    rise('#5f6f77',-18,-22.1,3,.3,24,150);rise('#5f6f77',-22.1,-18,.3,3,24,150);
    add('drum',steel,0,(19+100)/2,0,r-3,81,r-3);
    for(let y=24;y<100;y+=9.4)add('drum','#87999f',0,y,0,r-2.6,.5,r-2.6);
    // From floor 29 up the ring balconies retreat floor by floor.
    for(let k=0;k<7;k++){
      const y=100+k*7.6,w=r-1.5-k;
      add('drum','#54656d',0,y+2.4,0,w-3.4,5,w-3.4);add('drum',band,0,y+6.2,0,w,2.8,w);
    }
    rise('#e2e1da',-9,-9,20,20,153,158);
    add('drum',band,0,154,0,26,1.6,26);
    rise('#a9aeb0',-9,-9,1,1,158,165.3);
    return p;
  }
  if(kind==='guanghua-building'){
    // The corner building of the first McDonald's. White bands, long windows, the arcade, the tiled eave over the second
    // floor and the third floor over the east part follow the October 1990 opening photographs. The 24 m depth comes from
    // the present-day map; the 28 m front and the heights are scaled from the photographs, not measured.
    const white='#e4e0d4',tile='#565a58',dark='#3f474a',pier='#d8d3c5',w=28,d=24;
    // A tiled eave on all four sides of a block, in three courses that shorten as they climb, so the corners mitre.
    const eave=(l:number,b:number,r:number,f:number,run:number,from:number,to:number)=>{
      const n=3,over=.55,step=(run+over)/n,up=(to-from)/n,tilt=-Math.atan2(up,step),length=Math.hypot(step,up)+.12;
      for(let k=0;k<n;k++){
        const y=from+(k+.5)*up,out=over-(k+.5)*step,x=(l+r)/2,z=(b+f)/2;
        add('box',tile,x,y,f+out,length,.3,r-l+2*out+step*.2,tilt,-Math.PI/2);
        add('box',tile,x,y,b-out,length,.3,r-l+2*out+step*.2,tilt,Math.PI/2);
        add('box',tile,r+out,y,z,length,.3,f-b+2*out+step*.2,tilt);
        add('box',tile,l-out,y,z,length,.3,f-b+2*out+step*.2,tilt,Math.PI);
      }
    };
    base(w-.6,d-.6);
    box('#c9beaa',-w/2-8,-.4,0,16,1.3,d);
    // Shops set back behind the columns on the two street sides.
    rise(dark,1.4,-1.4,w-2.8,d-2.8,.4,4.4);
    rise(white,0,-d/2+.2,w,.4,0,4.4);
    for(let k=0;k<=6;k++)rise(pier,-w/2+.45+k*(w-.9)/6,d/2-.45,.8,.8,0,4.4);
    for(let k=1;k<=3;k++)rise(pier,-w/2+.45,d/2-.45-k*(d-.9)/4,.8,.8,0,4.4);
    rise(dark,0,0,w-.7,d-.7,4.4,8.8);
    rise(white,0,0,w,d,4.4,5.8);
    rise(white,0,0,w,d,8,8.8);
    for(let k=0;k<=6;k++)for(const z of [-1,1])rise(pier,-w/2+.3+k*(w-.6)/6,z*(d/2-.3),.6,.6,5.8,8);
    for(let k=1;k<4;k++)for(const x of [-1,1])rise(pier,x*(w/2-.3),-d/2+.3+k*(d-.6)/4,.6,.6,5.8,8);
    eave(-14,-12,14,12,3,8.7,10.2);
    // The third floor stands over the east part, flush with the street. A terrace is left on the west.
    rise('#a9a294',-9,0,8,18.4,8.8,9.4);
    rise(dark,4.6,.6,18.1,20.9,8.8,12.6);
    rise(white,4.6,.6,18.8,21.6,8.8,10.1);
    rise(white,4.6,.6,18.8,21.6,11.9,12.6);
    for(let k=0;k<=4;k++)for(const z of [-1,1])rise(pier,-4.5+k*4.55,.6+z*10.5,.6,.6,10.1,11.9);
    eave(-4.8,-10.2,14,11.4,4.5,12.5,14.9);
    add('roof',tile,4.6,14.8,.6,11,1.5,13.2);
    return p;
  }
  if(kind==='guanghua-shop-signs'){
    // The restaurant's signs, where the opening photographs have them: over the entrance and round the corner, a panel
    // on the third floor and one on the roof. The mark is a parody W, for WcDonalds: two bowls, not the real arches.
    const red='#c23a2b',yellow='#f0bc36';
    /** A yellow W on an upright face, `w` wide and `h` tall, its foot at `y`. A quarter turn faces it east and west. */
    const mark=(x:number,y:number,z:number,w:number,h:number,yaw=0,thick=h*.17,deep=.3)=>{
      const n=5,at=(k:number)=>2*k/n-1;
      for(const side of [-1,1])for(let k=0;k<n;k++){
        const u=(at(k)+at(k+1))/2,run=w/2/n,climb=h*(at(k+1)**2-at(k)**2),along=(side+u)*w/4;
        add('box',yellow,x+Math.cos(yaw)*along,y+h*(at(k)**2+at(k+1)**2)/2,z-Math.sin(yaw)*along,Math.hypot(run,climb)+thick*.5,thick,deep,Math.atan2(climb,run),yaw);
      }
    };
    box(red,-14.1,4.05,1,.4,1,20);
    box(yellow,-14.35,3.68,1,.12,.16,20);
    box(red,-8.4,4.05,12.1,11.4,1,.4);
    box(yellow,-8.4,3.68,12.35,11.4,.16,.12);
    // The lit counter hall behind the columns.
    box('#e8cf8f',-12.75,2.1,0,.3,2.6,17);
    box(red,11.4,10.9,13.2,.35,2.6,2.2);
    mark(11.4,10.2,13.2,1.7,1.4,Math.PI/2,.24,.55);
    mark(-14.3,3.7,1,1.6,.7,Math.PI/2);mark(-8.4,3.7,12.3,1.6,.7);
    rise('#6d6f69',-5.6,6.4,.4,.4,9,14.6);
    box(red,-5.6,15.2,6.4,4.6,1.2,.5);
    mark(-5.6,16,6.4,4.4,3.4,0,.5);
    return p;
  }
  const stationWorks=/^station-1991-works:([\d.]+)$/.exec(kind);
  if(stationWorks){
    // The same east building going up floor by floor. At 0 only the ground is broken.
    const share=Math.min(1,Math.max(0,Number(stationWorks[1]))),top=3+37*share;
    box('#a98f68',0,.2,14,226,.8,42);
    for(let b=0;b<=20;b++)for(const z of [-13,0,13])rise('#a49e91',(b/20-.5)*206,z,1.4,1.4,0,top+2.4);
    for(let y=4.2;y<=top;y+=4.2)box('#c6bfac',0,y,0,210,.6,30);
    for(const x of [-70,62]){
      rise('#d2a03f',x,20,2,2,0,top+20);
      box('#d2a03f',x+9,top+17,20,46,1.4,1.6);
      box('#6d6f69',x-12,top+15,20,5,3,3);
    }
    for(const x of [-40,10,40])box('#76563b',x,1.4,26,12,2,5);
    return p;
  }
  if(kind==='station-1991'){
    // The east building: 210 m long and 53 m tall (the encyclopedia's entry). A white frame that steps down round dark
    // glass, a great arch and an end tower follow photographs from the 1990s. Depth and bay sizes are guesses.
    const white='#e6e6e0',blue='#40576b',sill='#5f7788';
    box('#b3aa99',0,.2,20,226,.8,54);
    rise('#d6d3c8',0,2,210,34,.6,13);
    strips(glass,0,2,206,34.4,1.6,12.4,2,.55);
    rise(white,0,0,210,30,13,40);
    rise(blue,8,.4,150,30,16,36);
    for(let y=19;y<36;y+=3.4)box(sill,8,y,.6,150,.35,30.2);
    for(let b=0;b<=24;b++)rise(sill,8+(b/24-.5)*150,.6,.35,30.4,16,36);
    // The white frame steps up the glass at both ends.
    for(let k=0;k<4;k++){rise(white,-64+k*7,.9,8,30.4,13,30-k*4.6);rise(white,80-k*7,.9,8,30.4,13,32-k*4.6);}
    // The arch, over the entrance.
    add('drum',white,-30,17,15.4,39,1.6,39,Math.PI/2);
    add('drum','#2f3b44',-30,17,15.9,32,1.8,32,Math.PI/2);
    rise('#d6d3c8',-30,16.4,44,3,.6,13);
    rise(white,97,0,16,33,13,53);
    rise(blue,97,.2,6,33.2,18,49);
    rise(white,-101,0,8,32,13,44);
    rise('#cfcdc4',0,-1,196,24,40,41.4);
    box('#a83f36',-30,14.6,19.4,46,2,3);
    box('#d6d3c8',0,6.4,25,204,.9,10);
    for(let b=0;b<=17;b++)rise('#cbc8bd',(b/17-.5)*200,29,.9,.9,.6,6);
    return p;
  }
  if(kind==='luohu-rail-bridge'){
    // The 1959 truss: 32 m long and 12 m wide. The side spans only carry the line over the river as the game draws it.
    const rust='#75503d',iron='#5d4739',deck=2.4;
    for(const side of [-1,1]){
      box('#8d8574',0,deck-.7,side*33,9,1.2,34);
      for(const z of [17.6,34,50])box('#a39a88',0,.1,side*z,10,3.4,2.2);
      const x=side*5.7;
      box(rust,x,deck+.3,0,.6,1,32);
      box(rust,x,deck+6.6,0,.6,.7,24);
      for(const z of [-12,-6,0,6,12])box(iron,x,deck+3.4,z,.4,6,.4);
      for(const s of [-1,1]){
        const slope=(from:number,to:number)=>{
          // A brace from the deck at `from` up to the top chord at `to`.
          const run=to-from,rises=6.2;
          add('box',rust,x,deck+3.5,s*(from+to)/2,Math.hypot(run,rises),.45,.45,Math.atan2(rises,-run*s),Math.PI/2);
        };
        slope(16,12);slope(6,12);slope(6,0);
      }
      // Walkway under a tin roof, as built in 1962.
      box('#a9a697',side*3.9,deck+3.4,0,2.9,.22,31);
    }
    box('#4b4540',0,deck,0,11.4,.5,32);
    for(const z of [-12,-4,4,12])box(iron,0,deck+6.6,z,11.6,.4,.4);
    for(let z=-49;z<50;z+=2.6)box('#b6b4a5',0,deck+.4,z,5.4,.25,.9);
    for(const x of [-1.5,1.5])box('#333d42',x,deck+.65,0,.5,.35,100);
    return p;
  }
  if(kind==='luohu-footbridge'){
    // Opened in January 1981, 11 m east of the railway bridge. Width, roof and approaches are guesses.
    box('#d6d0c0',0,2.5,0,4.4,.6,92);
    for(const x of [-2.1,2.1])box('#e8e2d2',x,3.4,0,.25,1.2,92);
    for(let z=-44;z<=44;z+=8){
      for(const x of [-2,2])box('#7f9296',x,4.2,z,.25,3,.25);
      if(z%16)box('#b5ae9e',0,.7,z,3.6,3.4,1.2);
    }
    box('#8fa6a3',0,5.8,0,5.2,.3,92);
    for(const side of [-1,1])add('box','#cfc8b7',0,1.2,side*50.5,9.4,.5,4.4,side*.28,-Math.PI/2);
    return p;
  }
  if(kind==='wenjindu-crossing'){
    // A freight crossing's canopy, booths and customs block. The arrangement is a guess: no plan or measured view exists.
    box('#a39b8b',0,.2,2,56,.4,44);
    box('#d9d2c1',0,6.4,6,34,.9,13);
    box('#b4483a',0,6.4,12.6,34.2,.95,.3);
    for(const x of [-15,-5,5,15])for(const z of [2,10])rise('#c9c2b1',x,z,.8,.8,0,6);
    for(const x of [-10,0,10]){
      rise('#e2dac8',x,6,2.2,4.6,.4,3.2);
      box(glass,x,2.2,6,2.4,1,4.8);
      add('box','#d9d9d0',x+5,1.5,10.6,6,.18,.18);
    }
    rise('#ddd4c0',0,-13,46,11,0,7.6);
    strips(glass,0,-13,42,11.3,.5,7.2,2,.42);
    rise('#a99f8d',0,-13,47,12,7.6,8.2);
    for(const [x,z,color] of [[-5,17,'#4f7285'],[5,-2,'#6f8157'],[5,19,'#8a5a42']] as const){
      box(color,x,1.7,z+3.4,2.4,2.2,2);
      box('#c8bda3',x,2,z-.8,2.5,2.6,5.6);
      box('#2f3131',x,.7,z+.4,2.2,.8,7.6);
    }
    return p;
  }
  return undefined;
}
