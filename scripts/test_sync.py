"""本地模拟 Figma 变量接口，检查预览、写入、重跑与冲突中止。"""
import json
import subprocess
import sys
from pathlib import Path

folder = Path(__file__).resolve().parents[1] / 'skills/moka-figma-design/scripts'
sys.path.insert(0, str(folder))
from library import library

fixture = """
const assert = require('node:assert/strict');
const groups = [], vars = [];
let writes = 0;
const figma = {variables:{
  getLocalVariableCollectionsAsync: async()=>groups.slice(),
  getLocalVariablesAsync: async()=>vars.slice(),
  createVariableCollection(name){
    const c = {id:'g'+groups.length,name,defaultModeId:'0',modes:[{modeId:'0'}],
      renameMode(i,name){ this.modes[i].name=name },
      addMode(name){ this.modes.push({name,modeId:String(this.modes.length)}) }};
    groups.push(c);
    return c;
  },
  createVariable(name,c,resolvedType){
    const item = {id:'v'+vars.length,variableCollectionId:c.id,name,resolvedType,valuesByMode:{},codeSyntax:{},
      setVariableCodeSyntax(platform,syntax){ assert.equal(platform,'WEB'); this.codeSyntax.WEB=syntax },
      setValueForMode(id,value){ assert.ok(c.modes.some(m=>m.modeId===id)); this.valuesByMode[id]=value; writes++ }};
    vars.push(item);
    return item;
  },
  createVariableAlias(v){ return {type:'VARIABLE_ALIAS',id:v.id} }
}};
"""
tests = """
(async()=>{
  assert.equal((await sync(false)).create.length,354);
  assert.equal(groups.length+vars.length,0);
  await sync(true);
  assert.equal(groups.length,4);
  assert.equal(vars.length,354);
  for(const v of vars){
    assert.equal(v.codeSyntax.WEB,'var(--'+v.name+')');
    assert.equal(Object.keys(v.valuesByMode).length,Object.keys(library[v.name].values).length);
  }
  const before=JSON.stringify([groups,vars]);
  const count=writes;
  assert.equal((await sync(true)).unchanged.length,354);
  assert.equal(count,writes);
  vars[0].codeSyntax.WEB='old';
  assert.equal((await sync(false)).changes.length,1);
  await sync(true);
  assert.equal(JSON.stringify([groups,vars]),before);
  const changed=vars.find(v=>v.resolvedType==='FLOAT');
  const mode=Object.keys(changed.valuesByMode)[0];
  changed.valuesByMode[mode]+=1;
  assert.deepEqual((await sync(false)).update,[changed.name]);
  await sync(true);
  assert.equal(JSON.stringify([groups,vars]),before);
  const previous=writes;
  vars[0].resolvedType='BOOLEAN';
  assert.ok((await sync(true)).conflicts.includes(vars[0].name));
  assert.equal(writes,previous);
  console.log('PASS preview, 354 variables, repeat sync and type conflict');
})().catch(e=>{console.error(e);process.exitCode=1});
"""
code = fixture + 'const library=' + json.dumps(library()) + ';async function sync(apply){\n'
subprocess.run(['node'], input=code+(folder/'sync.js').read_text()+'\n}\n'+tests, text=True, check=True)
