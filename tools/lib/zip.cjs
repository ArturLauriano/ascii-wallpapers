// Minimal ZIP writer, enough for the Lively package and free of dependencies.
const zlib=require('zlib');
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=table[(c^x)&255]^(c>>>8);return ~c>>>0};
module.exports=entries=>{
 const parts=[],index=[];let offset=0;
 for(const [name,data] of entries){
  const n=Buffer.from(name),packed=zlib.deflateRawSync(data),h=Buffer.alloc(26);
  h.writeUInt16LE(20,0);h.writeUInt16LE(0x800,2);h.writeUInt16LE(8,4);h.writeUInt16LE(0,6);h.writeUInt16LE(0x21,8);
  h.writeUInt32LE(crc(data),10);h.writeUInt32LE(packed.length,14);h.writeUInt32LE(data.length,18);h.writeUInt16LE(n.length,22);
  parts.push(Buffer.from('PK\x03\x04','latin1'),h,n,packed);
  const tail=Buffer.alloc(14);tail.writeUInt32LE(offset,10);
  index.push(Buffer.from('PK\x01\x02\x14\x00','latin1'),h,tail,n);
  offset+=30+n.length+packed.length
 }
 const dir=Buffer.concat(index),end=Buffer.alloc(22);
 end.write('PK\x05\x06',0,'latin1');end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);
 end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...parts,dir,end])
};
