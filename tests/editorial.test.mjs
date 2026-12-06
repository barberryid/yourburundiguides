import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEditorial, publishedEntries, validMediaPath } from '../src/lib/editorial.mjs';
import { renderMarkdown } from '../src/lib/markdown.mjs';

const categories=[{name:'Travel tips',slug:'travel-tips'}];
const post={title:'A day at the lake',status:'published',slug:'a-day-at-the-lake',seoTitle:'A day at Lake Tanganyika',metaDescription:'How to plan a day by the lake.',category:'travel-tips',featuredImage:'/images/gallery/lake-tanganyika-sunset.jpg',featuredImageAlt:'Sunset over Lake Tanganyika',publishDate:'2026-12-06',body:'## Before you go\n\nBring water.'};
const story={...post,slug:'lake-story',aspectRatio:'9:16',slides:[{type:'image',image:post.featuredImage,alt:post.featuredImageAlt,caption:'An evening on the shore.'}]};
const check=(posts=[],stories=[])=>validateEditorial({posts,stories,categories});

test('more than thirty incomplete drafts can be saved without public entries',()=>{
  const drafts=Array.from({length:45},(_,i)=>({title:`Draft ${i}`,status:'draft',body:'PRIVATE_DRAFT_MARKER'}));
  assert.deepEqual(check(drafts,drafts),[]);
  assert.deepEqual(publishedEntries(drafts),[]);
});
test('publishing requires real content, SEO, category, date and media',()=>{
  assert.deepEqual(check([post]),[]);
  const errors=check([{title:'Incomplete',status:'published'}]);
  for(const field of ['slug','seoTitle','metaDescription','category','publishDate','featuredImage','featuredImageAlt','body']) assert(errors.some(e=>e.includes('.'+field)),field);
});
test('unpublishing removes an entry and published entries sort by date',()=>{
  const earlier={...post,slug:'earlier',publishDate:'2026-11-01'};
  assert.deepEqual(publishedEntries([earlier,{...post,status:'draft'},post]).map(p=>p.slug),[post.slug,'earlier']);
});
test('duplicate URLs, invalid dates and missing categories stop publication',()=>{
  assert(check([post,{...post}]).some(e=>e.includes('unique')));
  assert(check([{...post,publishDate:'2026-02-30'}]).some(e=>e.includes('valid publication date')));
  assert(check([{...post,category:'deleted'}]).some(e=>e.includes('existing category')));
  assert(check([{...post,slug:'../../admin'}]).some(e=>e.includes('.slug')));
});
test('story ratios, image slides and video slides validate correctly',()=>{
  const video={type:'video',video:'/media/clip.mp4',poster:post.featuredImage,caption:'A short trip video.'};
  for(const aspectRatio of ['1:1','9:16']) assert.deepEqual(check([],[{...story,aspectRatio,slides:[...story.slides,video]}]),[]);
  assert(check([],[{...story,aspectRatio:'16:9'}]).some(e=>e.includes('aspectRatio')));
  assert(check([],[{...story,slides:[]}]).some(e=>e.includes('at least one slide')));
  assert(check([],[{...story,slides:[{...video,poster:''}]}]).some(e=>e.includes('poster')));
});
test('deleted assets and unsafe media paths are rejected',()=>{
  assert(validateEditorial({posts:[post],stories:[],categories},()=>false).some(e=>e.includes('Media not found')));
  for(const value of ['javascript:alert(1)','//example.com/a.jpg','/images/../private.jpg','/images/%2e%2e/a.jpg','/images/a.svg','/media/a.mp4']) assert.equal(validMediaPath(value),false,value);
});
test('formatted article content renders without scripts, handlers or unsafe links',async()=>{
  const html=await renderMarkdown('## Advice\n\n**Local tips** and [a safe link](https://example.com).\n\n<script>alert(1)</script>\n\n[Bad](javascript:alert%281%29)\n\n<img src=x onerror=alert(1)>');
  assert(html.includes('<h2>Advice</h2>'));
  assert(html.includes('<strong>Local tips</strong>'));
  assert(html.includes('href="https://example.com"'));
  assert(!/<script|onerror|href="javascript:/i.test(html));
});
