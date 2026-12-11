import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
for (const name of ['index.html','app.js','style.css','classification.js','classification-ui.js','growth.js']) await copyFile(name, `dist/${name}`);
let html=await readFile('index.html','utf8');
html=html.replace(/^.*<link[^\n]*https:[^\n]*\n/gm,'');
html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-preview="true">');
const css=await readFile('style.css','utf8');
html=html.replace('<link rel="stylesheet" href="style.css" />',()=>'<style>'+css+'</style>');
for (const name of ['classification.js','classification-ui.js','growth.js','app.js']){
  const js=await readFile(name,'utf8');
  html=html.replace('<script src="'+name+'"></script>',()=>'<script>'+js+'</script>');
}
await writeFile('再想一次_V4_本地预览.html',html);
