import test from 'node:test';
import assert from 'node:assert/strict';
import {canTransition,adminAllowed} from '../lib/order-policy.mjs';
test('Pranimi i vlefshem',()=>assert.equal(canTransition('ne_pritje','konfirmuar'),true));
test('Porosia e perfunduar nuk pranohet perseri',()=>assert.equal(canTransition('perfunduar','konfirmuar'),false));
test('Veprimi pa leje',()=>assert.equal(adminAllowed(false),false));
test('Riprovimi i statusit eshte idempotent',()=>assert.equal(canTransition('konfirmuar','konfirmuar'),true));
