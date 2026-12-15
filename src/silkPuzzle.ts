export const SILK_WIDTH=1324, SILK_HEIGHT=590;
export const silkPieces=[
  {id:0, x:0, y:0, width:442, height:497},
  {id:1, x:411, y:3, width:514, height:587},
  {id:2, x:838, y:0, width:486, height:546}
];
export type SilkPiece = typeof silkPieces[number];
export function shuffleSilk(previous: readonly number[] = []) {
  const order=silkPieces.map(p=>p.id);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.every((n,i)=>n===(previous.length?previous[i]:i))) order.push(order.shift()!);
  return order;
}
