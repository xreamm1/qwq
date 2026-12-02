import assert from 'node:assert/strict';
import {clamp,luma,glyph,palettes,hex,nearest,names,recipe} from '../app/core.js';
assert.equal(clamp(-1),0);assert.equal(clamp(300),255);assert.equal(glyph(0,' .@'),' ');assert.equal(glyph(255,' .@'),'@');assert.equal(glyph(255,''),' ');assert.ok(Math.abs(luma(255,255,255)-255)<1e-8);assert.deepEqual(hex('#16e5c4'),[22,229,196]);assert.deepEqual(nearest([240,240,240],[[0,0,0],[255,255,255]]),[255,255,255]);assert.equal(new Set(names).size,names.length);for(const n of names){const r=recipe(n);assert.ok(['cells','ascii','dither','distort','filter','edge','droste'].includes(r.mode));assert.ok(Object.hasOwn(palettes,r.palette));}console.log(`Passed core checks for ${names.length} style recipes.`);

import {thermalColor,sortPixelRuns} from '../app/advanced.js';
assert.notDeepEqual(thermalColor(0),thermalColor(255));
assert.deepEqual(thermalColor(-50),thermalColor(0));
assert.deepEqual(thermalColor(300),thermalColor(255));
const pixels=new Uint8ClampedArray([220,220,220,255,90,90,90,255,0,0,0,255,170,170,170,255,120,120,120,255]);
const sorted=sortPixelRuns(pixels,5,1,35);
assert.deepEqual([...sorted],[90,90,90,255,220,220,220,255,0,0,0,255,120,120,120,255,170,170,170,255]);
assert.equal(pixels[0],220,'sort must preserve its source');
console.log('Passed thermal mapping and pixel-run sorting checks.');
