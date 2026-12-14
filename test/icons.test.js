import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>readFileSync(new URL('../'+file,import.meta.url))
const html=read('index.html').toString()
const manifest=JSON.parse(read('public/site.webmanifest'))
const hosted=new URL('https://example.test/child/island/')

test('home screen labels and launch paths stay with this game in a subfolder',()=>{
  assert.equal(manifest.name,html.match(/<title>([^<]+)<\/title>/)[1])
  assert.ok(html.includes('name="apple-mobile-web-app-title" content="'+manifest.name+'"'))
  assert.ok(html.includes('rel="manifest" href="./site.webmanifest"'))
  assert.equal(new URL(manifest.start_url,hosted).href,hosted.href+'index.html')
  assert.equal(new URL(manifest.scope,hosted).href,hosted.href)
  assert.equal(manifest.display,'standalone')
})

test('touch and browser icons are local opaque PNGs of the advertised sizes',()=>{
  const apple=html.match(/<link rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/)
  assert.ok(apple)
  const icons=[{src:apple[1],sizes:'180x180'},...manifest.icons]
  for(const size of ['48x48','192x192']){
    const link=html.match(new RegExp('rel="icon" type="image/png" sizes="'+size+'" href="([^"]+)"'))
    assert.ok(link)
    icons.push({src:link[1],sizes:size})
  }
  for(const size of ['192x192','512x512']){
    assert.ok(manifest.icons.some(i=>i.sizes===size && (!i.purpose||i.purpose==='any')))
  }
  assert.ok(manifest.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'))
  for(const {src,sizes} of icons){
    assert.match(src,/^\.\/[\w-]+\.png$/)
    const png=read('public/'+src)
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes)
    assert.equal(png[25],2)
  }
})

