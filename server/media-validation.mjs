// Structural JPEG validation, not a full decoder or malware scan.
export const MAX_MEDIA_BYTES=1048576
export function validateJpegDataUrl(value){
  if(typeof value!=='string'||!value.startsWith('data:image/jpeg;base64,')||value.length>1400000)return null
  const encoded=value.slice(23)
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)||encoded.length%4!==0)return null
  const bytes=Buffer.from(encoded,'base64')
  if(bytes.length<16||bytes.length>MAX_MEDIA_BYTES||bytes.toString('base64')!==encoded||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)return null
  let size=null,offset=2
  while(offset+4<=bytes.length){
    if(bytes[offset++]!==255)return null
    while(bytes[offset]===255)offset++
    const marker=bytes[offset++]
    if(marker===0xda){
      if(offset+2>bytes.length)return null
      const length=bytes.readUInt16BE(offset)
      return size&&length>=6&&offset+length<bytes.length-2?size:null
    }
    if(marker===0xd9||marker===0xd8||marker===0||marker===1||marker>=0xd0&&marker<=0xd7||offset+2>bytes.length)return null
    const length=bytes.readUInt16BE(offset)
    if(length<2||offset+length>bytes.length-2)return null
    if([0xc0,0xc1,0xc2].includes(marker)){
      if(size||length<8||bytes[offset+2]!==8)return null
      const height=bytes.readUInt16BE(offset+3),width=bytes.readUInt16BE(offset+5)
      if(!width||!height||width>4096||height>4096||width*height>4000000)return null
      size={width,height,bytes:bytes.length}
    }
    offset+=length
  }
  return null
}
