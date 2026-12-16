import {portals, type Portal} from './interactions';

export type Hotspot = keyof typeof hoverCues;
const desktopCues = {
  'breaking-trenches':['DESK 01','Read the desk'],
  'rug-report':['DESK 02','Open the case files'],
  community:['DESK 03','Visit the community'],
  manifest:['DESK 04','Read the manifesto'],
} as const;
function desk(id:Portal) {
  const {center,size,color,label}=portals[id];
  const [stamp,action]=desktopCues[id];
  return {center,size,color,label,stamp,action};
}
type Point = readonly [number,number,number];
const cue=(center:Point,size:Point,color:string,label:string,stamp:string,action:string)=>({center,size,color,label,stamp,action});
export const hoverCues = {
  'breaking-trenches':desk('breaking-trenches'),
  'rug-report':desk('rug-report'),
  community:desk('community'),
  manifest:desk('manifest'),
  recruitment:cue([-4.50,1.00,6.17],[1.51,.79,.07],'#f4cb83','Empty chair','PERSONNEL / 04','Read the notice'),
  'social-x':cue([4.90,5.63,-4.24],[.99,.99,.10],'#e8eeed','Official X profile','OFFSITE / X','Opens in a new tab'),
  'pump-fun':cue([9.21,5.11,-.24],[1.59,1.18,.14],'#8ce9a8','HISSWIRE on Pump.fun','OFFSITE / PUMP.FUN','Opens in a new tab'),
  boss:cue([.14,3.54,.07],[2.25,2.1,1.35],'#ebc27d','Boss','PERSONNEL / CHIEF','Open profile'),
  wick:cue([-6.22,2.78,-1.80],[1.60,1.62,1.10],'#e8a4c9','Wick','PERSONNEL / MARKET','Open profile'),
  byte:cue([6.22,2.78,-1.80],[1.60,1.62,1.10],'#68e4d7','Byte','PERSONNEL / PROTOCOL','Open profile'),
};
