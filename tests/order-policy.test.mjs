import test from 'node:test';
import assert from 'node:assert/strict';
import {canTransition,adminAllowed} from '../lib/order-policy.mjs';
test('Pranimi i vlefshem',()=>assert.equal(canTransition('ne_pritje','konfirmuar'),true));
test('Porosia e perfunduar nuk pranohet perseri',()=>assert.equal(canTransition('perfunduar','konfirmuar'),false));
test('Veprimi pa leje',()=>assert.equal(adminAllowed(false),false));
test('Riprovimi i statusit eshte idempotent',()=>assert.equal(canTransition('konfirmuar','konfirmuar'),true));

test('Pergatitja mund te perfundoje direkt',()=>assert.equal(canTransition('ne_pergatitje','perfunduar'),true));
test('Prano dhe pergatit me nje klik',()=>assert.equal(canTransition('ne_pritje','ne_pergatitje'),true));
test('Porosia e refuzuar mbetet e mbyllur',()=>assert.equal(canTransition('refuzuar','perfunduar'),false));

test('Refuzimi pas pranimit ndalohet',()=>{for(const status of ['konfirmuar','ne_pergatitje','gati','derguar','perfunduar'])assert.equal(canTransition(status,'refuzuar'),false);assert.equal(canTransition('ne_pritje','refuzuar'),true);});
