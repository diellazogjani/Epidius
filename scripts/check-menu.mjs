import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import ts from 'typescript';

// Load the same product logic used by the UI and server, without a separate test dependency.
const source = fs.readFileSync('lib/products.ts', 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const { products, orderOptions, orderOption, QEBAPA_ID, qebapaPortions } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

assert.equal(products.length, 63);
assert.equal(new Set(products.map(p => p.id)).size, 63);
assert.equal(new Set(products.map(p => p.category)).size, 9);
assert.equal(products.filter(p => p.name.toLowerCase().startsWith('qebapa')).length, 1);
assert.equal(products.find(p => p.id === QEBAPA_ID).price, .6);
assert.deepEqual(qebapaPortions, [5, 7, 10]);
assert.deepEqual(qebapaPortions.map(size => orderOption(QEBAPA_ID,size).price), [3,4.2,6]);
assert.equal(orderOption(QEBAPA_ID), null);
assert.equal(orderOption(QEBAPA_ID,1), null);
assert.equal(orderOption(QEBAPA_ID,6), null);
assert.equal(orderOption(QEBAPA_ID,'5'), null);
assert.equal(orderOption(20), null);
assert.equal(orderOption(21), null);
assert.equal(orderOption(5,5), null);
assert.equal(orderOption(5).price, 2.5);
assert.equal(orderOptions.length, 65);
assert.equal(new Set(orderOptions.map(p=>p.key)).size,65);
assert.equal([5,7,10].reduce((s,n)=>s+Math.round(orderOption(19,n).price*100),0),1320);
for (const product of products) {
  assert(product.name && product.price > 0);
  const file = path.join('public', product.image);
  const data = fs.readFileSync(file);
  assert.equal(data.toString('ascii', 0, 4), 'RIFF', file);
  assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
}
const photos = JSON.parse(fs.readFileSync('public/photo-sources.json','utf8'));
assert.equal(photos.filter(p=>p.type==='user').length,35);
assert.equal(photos.filter(p=>typeof p.id==='number'&&p.id>=44&&p.id!==64&&p.source==='Pexels').length,21);
assert.equal(photos.length,64);
console.log('Menuja: 63 karta, 65 zgjedhje, 9 kategori. Qebapa: 5/7/10 copë = 3.00/4.20/6.00 €. Fotot dhe burimet u verifikuan.');
