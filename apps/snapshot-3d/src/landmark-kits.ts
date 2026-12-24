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
