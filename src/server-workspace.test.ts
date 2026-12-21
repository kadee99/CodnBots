import {describe,it,expect,vi} from 'vitest'
import {openServerWorkspace,saveServerWorkspace,serverStudioHref} from './server-workspace'
const id='70000000-0000-4000-8000-000000000001'
const empty={grades:[],mediaAssets:[]}
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status})
describe('server workspace client',()=>{
  it('opens only assigned server data, without local fallback',async()=>{
    const request=vi.fn<typeof fetch>().mockResolvedValueOnce(reply({workspaces:[{id,name:'Class',role:'editor'}]})).mockResolvedValueOnce(reply({revision:3,curriculum:empty}))
    expect(await openServerWorkspace(id,new AbortController().signal,request)).toEqual({id,name:'Class',role:'editor',revision:3,curriculum:empty})
    expect(request.mock.calls[1][0]).toBe('/api/workspaces/'+id+'/curriculum')
    expect(serverStudioHref(id)).toBe('/server-studio?workspace='+id)
  })
  it('does not fetch curriculum if access is denied or membership absent',async()=>{
    const request=vi.fn<typeof fetch>().mockResolvedValueOnce(reply({},401)).mockResolvedValueOnce(reply({workspaces:[]}))
    await expect(openServerWorkspace(id,new AbortController().signal,request)).rejects.toMatchObject({status:401})
    await expect(openServerWorkspace(id,new AbortController().signal,request)).rejects.toMatchObject({status:404})
    expect(request).toHaveBeenCalledTimes(2)
  })
  it('rejects untrusted media URLs in a server response',async()=>{
    const request=vi.fn<typeof fetch>().mockResolvedValueOnce(reply({workspaces:[{id,name:'Class',role:'viewer'}]})).mockResolvedValueOnce(reply({revision:1,curriculum:{grades:[],mediaAssets:[{id:'a',name:'Photo',kind:'image',src:'https://example.test/track'}]}}))
    await expect(openServerWorkspace(id,new AbortController().signal,request)).rejects.toMatchObject({status:503})
  })
  it('sends exact revisions and never retries a conflict',async()=>{
    const request=vi.fn<typeof fetch>().mockResolvedValueOnce(reply({revision:4})).mockResolvedValueOnce(reply({},409)).mockResolvedValueOnce(reply({revision:8}))
    expect(await saveServerWorkspace(id,3,empty,request)).toBe(4)
    expect(JSON.parse(String(request.mock.calls[0][1]?.body))).toEqual({revision:3,curriculum:empty})
    await expect(saveServerWorkspace(id,4,empty,request)).rejects.toMatchObject({status:409})
    await expect(saveServerWorkspace(id,4,empty,request)).rejects.toThrow('outcome unclear')
    expect(request).toHaveBeenCalledTimes(3)
  })
})
