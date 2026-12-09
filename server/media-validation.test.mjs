import {describe,it,expect} from 'vitest'
import {validateJpegDataUrl} from './media-validation.mjs'
import {validateCurriculumWrite} from './curriculum-validation.mjs'
const src='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAEAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDIooopHMf/2Q=='
describe('bounded JPEG workspace storage',()=>{
  it('accepts actual JPEG data and rejects external/SVG/malformed values',()=>{
    expect(validateJpegDataUrl(src)).toMatchObject({width:4,height:4})
    for(const v of ['https://example.test/image.jpg','data:image/svg+xml;base64,AAAA','data:image/jpeg;base64,YmFk',src+'A',src.slice(0,-4),null])expect(validateJpegDataUrl(v)).toBeNull()
  })
  it('rejects oversized dimensions in JPEG headers',()=>{
    const bytes=Buffer.from(src.slice(23),'base64'),i=bytes.indexOf(Buffer.from([255,192]))
    expect(i).toBeGreaterThan(0);bytes.writeUInt16BE(65535,i+5)
    expect(validateJpegDataUrl('data:image/jpeg;base64,'+bytes.toString('base64'))).toBeNull()
  })
  it('preserves visual block and saved asset with strict typed fields',()=>{
    const p={revision:0,curriculum:{grades:[{id:'g',name:'Grade',ageRange:'',learningScope:'',subjects:[{id:'s',name:'Subject',description:'',lectures:[{id:'l',title:'Lecture',updatedAt:'2026-12-09T00:00:00.000Z',sections:[{id:'sec',title:'Section',blocks:[{id:'b',type:'snippet',content:'',caption:'Snapshot',src}]}]}]}]}],mediaAssets:[{id:'a',kind:'snippet',name:'Image',src}]}}
    expect(validateCurriculumWrite(p)).toEqual(p)
    p.curriculum.mediaAssets[0].src='https://example.test/'
    expect(validateCurriculumWrite(p)).toBeNull()
  })
})
