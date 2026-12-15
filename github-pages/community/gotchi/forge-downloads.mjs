// Small, dependency-free ZIP writer. Files are stored as-is: image bytes and
// GLB textures are already compressed, and all entries use public ZIP fields.
const encoder=new TextEncoder();
const table=Uint32Array.from({length:256},(_,x)=>{
 for(let bit=0;bit<8;bit++)x=(x>>>1)^((x&1)?0xedb88320:0);
 return x>>>0;
});
function crc32(bytes){
 let crc=0xffffffff;
 for(const byte of bytes)crc=(crc>>>8)^table[(crc^byte)&255];
 return (crc^0xffffffff)>>>0;
}
export function archive(entries){
 if(!entries.length||entries.length>12)throw Error('Invalid download archive.');
 const start=[],central=[],names=new Set();
 let pos=0,dirSize=0;
 for(const [name,data] of entries){
  if(!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,89}$/.test(name)||names.has(name)||!(data instanceof Uint8Array)||!data.length||data.length>32_000_000)throw Error('Could not package one of the files.');
  names.add(name);
  const bytes=encoder.encode(name), checksum=crc32(data);
  const local=new Uint8Array(30+bytes.length), dir=new Uint8Array(46+bytes.length);
  const l=new DataView(local.buffer), d=new DataView(dir.buffer);
  l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);
  l.setUint32(14,checksum,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,bytes.length,true);local.set(bytes,30);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(14,33,true);
  d.setUint32(16,checksum,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,bytes.length,true);d.setUint32(42,pos,true);dir.set(bytes,46);
  start.push(local,data);central.push(dir);pos+=local.length+data.length;dirSize+=dir.length;
 }
 const end=new Uint8Array(22), e=new DataView(end.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);
 e.setUint32(12,dirSize,true);e.setUint32(16,pos,true);
 return new Blob([...start,...central,end],{type:'application/zip'});
}
export function fileStem(name,id){
 const slug=name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,36).replace(/-$/,'');
 return 'hisswire-'+(slug||'cat')+'-'+id.slice(0,8);
}
