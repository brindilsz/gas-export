/** NARALA PRIME — baca saja. Deploy sebagai pengguna yang mengakses. */
const NRL_CONFIG = Object.freeze({spreadsheetId:'13Sh_f1j4M37Uoe9DPzKXbncI3cVdPgR05RyQGFYFGwU',sheetName:'Data Listing',headerRow:2});
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('Narala Prime | Detail Listing').addMetaTag('viewport','width=device-width, initial-scale=1');}
function readNrl_(){
 const ss=SpreadsheetApp.openById(NRL_CONFIG.spreadsheetId), s=ss.getSheetByName(NRL_CONFIG.sheetName);
 if(!s)throw new Error('Tab Data Listing tidak ditemukan.');
 const last=s.getLastRow(); if(last<3)return {headers:[],rows:[]};
 const width=33,r=s.getRange(2,1,last-1,width),v=r.getDisplayValues(),rich=r.getRichTextValues(),formulas=r.getFormulas();
 const headers=v.shift().map((x,i)=>x.replace(/\s+/g,' ').trim()||'Kolom '+(i+1));
 const rows=v.map((cells,i)=>({cells,row:i+3,links:rich[i+1].map((rt,j)=>{
  const links=[]; if(rt){if(rt.getLinkUrl())links.push(rt.getLinkUrl());rt.getRuns().forEach(run=>{if(run.getLinkUrl())links.push(run.getLinkUrl());});}
  const m=(formulas[i+1][j]||'').match(/^=HYPERLINK\(\s*"([^"]+)"/i);if(m)links.push(m[1]);
  return [...new Set(links)].filter(x=>/^https?:\/\//i.test(x));
 })})).filter(x=>x.cells[1].trim());
 return {headers,rows};
}
function listListings(){
 const data=readNrl_();return {updatedAt:new Date().toISOString(),items:data.rows.map(r=>({id:r.cells[1].trim(),marketing:r.cells[2],location:r.cells[17],type:r.cells[20],price:r.cells[11]}))};
}
function getListing(id){
 if(typeof id!=='string'||!id.trim()||id.length>100)throw new Error('Pilih nomor listing yang valid.');
 const d=readNrl_(),matches=d.rows.filter(r=>r.cells[1].trim().toUpperCase()===id.trim().toUpperCase());
 if(!matches.length)throw new Error('Listing tidak ditemukan. Klik Muat Ulang.');
 if(matches.length>1)throw new Error('Nomor listing duplikat. Perbaiki nomor di Data Listing terlebih dahulu.');
 return {id:matches[0].cells[1],fields:d.headers.map((label,i)=>({label,value:matches[0].cells[i],links:matches[0].links[i]})),updatedAt:new Date().toISOString()};
}