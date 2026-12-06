// Exercise actual static routes and sitemap using disposable fixtures, never live content.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tempParent=path.resolve(os.tmpdir());
const temp=fs.mkdtempSync(path.join(tempParent,'burundi-publishing-test-'));
const write=(p,v)=>{fs.mkdirSync(path.dirname(path.join(temp,p)),{recursive:true});fs.writeFileSync(path.join(temp,p),JSON.stringify(v,null,2));};
const read=p=>fs.readFileSync(path.join(temp,p),'utf8');
const run=(script,args=[])=>execFileSync(process.execPath,[script,...args],{cwd:temp,stdio:'pipe'});
const build=()=>{
  run(path.join(temp,'scripts/validate-content.mjs'));
  run(path.join(temp,'scripts/validate-editorial.mjs'));
  run(path.join(root,'node_modules/astro/astro.js'),['build','--root',temp]);
};
try{
  for(const name of ['src','public','scripts','.pages.yml','astro.config.mjs','package.json','tsconfig.json']) fs.cpSync(path.join(root,name),path.join(temp,name),{recursive:true});
  fs.symlinkSync(path.join(root,'node_modules'),path.join(temp,'node_modules'),process.platform==='win32'?'junction':'dir');
  const post={title:'Publishing test article',status:'published',slug:'test-travel-guide',seoTitle:'Test search title',metaDescription:'Test metadata description.',category:'test-category',featuredImage:'/images/gallery/lake-tanganyika-sunset.jpg',featuredImageAlt:'Sunset over the lake',publishDate:'2026-12-06',body:'## Published heading\n\n**Useful text**.\n\n<script>alert(1)</script>'};
  const draft={...post,title:'PRIVATE_DRAFT_MARKER',slug:'hidden-draft',status:'draft',body:'PRIVATE_DRAFT_MARKER'};
  const story={...post,title:'Publishing test story',slug:'test-vertical-story',aspectRatio:'9:16',slides:[{type:'image',image:post.featuredImage,alt:post.featuredImageAlt,caption:'First slide'},{type:'image',image:'/images/gallery/burundi-royal-drummers-parade.jpg',alt:'Royal drummers',caption:'Second slide'}]};
  write('src/content-data/categories/test-category.json',{name:'Test category',slug:'test-category',description:'A test category'});
  write('src/content-data/posts/test.json',post);
  write('src/content-data/posts/hidden.json',draft);
  write('src/content-data/stories/vertical.json',story);
  write('src/content-data/stories/square.json',{...story,slug:'test-square-story',aspectRatio:'1:1'});
  write('src/content-data/stories/hidden.json',{...story,slug:'hidden-story',status:'draft',title:'PRIVATE_DRAFT_MARKER'});
  build();
  for(const route of ['blog/test-travel-guide','blog/category/test-category','stories/test-vertical-story','stories/test-square-story','stories/category/test-category']) {
    assert(fs.existsSync(path.join(temp,'dist',route,'index.html')),route);
    assert(read('dist/sitemap-0.xml').includes('/'+route+'/'),route+' missing from sitemap');
  }
  for(const file of fs.readdirSync(path.join(temp,'dist'),{recursive:true}).filter(f=>/\.(html|xml|js|json)$/.test(f))) assert(!read('dist/'+file).includes('PRIVATE_DRAFT_MARKER'),file+' leaked draft content');
  assert(!fs.existsSync(path.join(temp,'dist/blog/hidden-draft/index.html')));
  assert(!fs.existsSync(path.join(temp,'dist/stories/hidden-story/index.html')));
  const article=read('dist/blog/test-travel-guide/index.html');
  assert(article.includes('<title>Test search title</title>'));
  assert(article.includes('name="description" content="Test metadata description."'));
  assert(article.includes('rel="canonical" href="https://www.yourburundiguides.com/blog/test-travel-guide/"'));
  assert(article.includes('<strong>Useful text</strong>'));
  assert(!article.includes('<script>alert(1)</script>'));
  assert(read('dist/stories/test-square-story/index.html').includes('story-square'));
  assert(read('dist/stories/test-vertical-story/index.html').includes('Second slide'));
  console.log('PASS: published routes, relational categories, SEO, sanitized Markdown, both story ratios and sitemap inclusion.');
  console.log('PASS: draft content absent from all generated HTML, JS, JSON and XML.');
  write('src/content-data/posts/test.json',{...post,status:'draft'});
  write('src/content-data/stories/vertical.json',{...story,status:'draft'});
  write('src/content-data/stories/square.json',{...story,slug:'test-square-story',status:'draft'});
  build();
  for(const route of ['blog/test-travel-guide','blog/category/test-category','stories/test-vertical-story','stories/test-square-story','stories/category/test-category']) {
    assert(!fs.existsSync(path.join(temp,'dist',route,'index.html')),route+' not removed');
    assert(!read('dist/sitemap-0.xml').includes('/'+route+'/'),route+' remains in sitemap');
  }
  assert(fs.existsSync(path.join(temp,'dist/404.html')));
  console.log('PASS: unpublishing removes pages, empty category archives and sitemap entries; real 404 provided.');
}catch(error){
  if(error.stdout) console.error(error.stdout.toString());
  if(error.stderr) console.error(error.stderr.toString());
  throw error;
}finally{
  const resolved=path.resolve(temp);
  if(path.dirname(resolved)!==tempParent || !path.basename(resolved).startsWith('burundi-publishing-test-')) throw new Error('Refusing to remove unexpected test path.');
  fs.rmSync(resolved,{recursive:true,force:true});
}
