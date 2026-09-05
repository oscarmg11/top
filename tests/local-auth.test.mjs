import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
async function load(dev) {
  const source=(await readFile('app/chatgpt-auth.ts','utf8'))
    .replace("import { headers } from 'next/headers';",'const headers = async () => globalThis.testHeaders;')
    .replace("import { redirect } from 'next/navigation';",'const redirect = () => { throw Error("redirect"); };')
    .replaceAll('import.meta.env.DEV',String(dev));
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
  return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const dev=await load(true), prod=await load(false);
globalThis.testHeaders=new Headers({host:'127.0.0.1:4300','oai-authenticated-user-id':'fake','oai-authenticated-user-email':'fake@test'});
assert.equal(await dev.getChatGPTUser(),null);
testHeaders.set('cookie','myfive-local=1');
assert.equal((await dev.getChatGPTUser()).userId,'local-developer');
assert.equal(await prod.getChatGPTUser(),null);
testHeaders.set('host','example.com');
assert.equal(await dev.getChatGPTUser(),null);
testHeaders.set('host','127.0.0.1:4300');testHeaders.set('origin','https://evil.example');
assert.equal(await dev.getChatGPTUser(),null);
console.log('Local auth: cookie, host, origin, production denial and ignored Sites headers passed.');
