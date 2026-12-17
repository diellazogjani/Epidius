import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedOrigin,validTrackingToken} from '../lib/security.mjs';
test('Origjina lokale lejohet',()=>assert.equal(allowedOrigin('http://localhost:3000','http://localhost:3000/api/orders',undefined),true));
test('Origjina publike e konfiguruar lejohet',()=>assert.equal(allowedOrigin('https://epidius.example','http://localhost:3000/api/orders','https://epidius.example'),true));
test('Origjina e huaj refuzohet',()=>assert.equal(allowedOrigin('https://evil.example','http://localhost:3000/api/orders','https://epidius.example'),false));
test('Origjina qe mungon refuzohet',()=>assert.equal(allowedOrigin(null,'http://localhost:3000/api/orders',undefined),false));
test('Token UUID i vlefshem',()=>assert.equal(validTrackingToken('12345678-1234-1234-1234-123456789abc'),true));
test('Token i pavlefshem refuzohet',()=>assert.equal(validTrackingToken('-'.repeat(36)),false));
