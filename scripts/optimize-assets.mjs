import sharp from 'sharp';
import {mkdir,stat} from 'node:fs/promises';
await mkdir('public/assets',{recursive:true});
for(const id of ['pip','arc','nova','bram','rook']){await sharp(`../design/characters/${id}.png`).resize({height:700,withoutEnlargement:true}).webp({quality:84,alphaQuality:95}).toFile(`public/assets/${id}.webp`);console.log(`${id}: ${(await stat(`public/assets/${id}.webp`)).size} bytes`)}
