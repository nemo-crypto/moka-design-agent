import { build } from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['live.jsx'],bundle:true,write:false,minify:true,metafile:true,
 format:'iife',target:'es2020',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
const licenses=new Set()
for(const file of Object.keys(result.metafile.inputs)){
 const parts=file.split('/')
 if(parts[0]!=='node_modules')continue
 const path=parts.slice(0,parts[1].startsWith('@')?3:2).join('/')
 const license=fs.readdirSync(path).find(f=>/^licen[cs]e(\.|$)/i.test(f))
 if(license)licenses.add(path+'\n'+fs.readFileSync(path+'/'+license,'utf8'))
}
const notice=[...licenses].sort().join('\n').replaceAll('*/','* /')
fs.writeFileSync('../live-examples.js',('/*!\n'+notice+'\n*/\n'+result.outputFiles[0].text).replace(/<\/script/gi,'<\\/script'))
