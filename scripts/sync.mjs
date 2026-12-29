import * as cheerio from 'cheerio';
import sanitize from 'sanitize-html';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const O = 'https://www.newsaward.org';
const OUT = fileURLToPath(new URL('../src/data/content', import.meta.url));
await mkdir(OUT, { recursive: true });
const failed = [];
const workIds = new Set();

// 同時最多 6 個請求
let running = 0; const queue = [];
const slot = () => running < 6 ? (running++, Promise.resolve()) : new Promise(r => queue.push(r));
const done = () => queue.length ? queue.shift()() : running--;
async function get(p) {
  await slot();
  try {
    for (let i = 0; i < 3; i++) {
      try {
        const r = await fetch(O + p, { signal: AbortSignal.timeout(30000) });
        if (r.ok) return cheerio.load(await r.text());
      } catch {}
    }
    failed.push(p); return cheerio.load('');
  } finally { done(); }
}
const abs = u => { if (!u) return ''; try { return new URL(u, O + '/').href.replace(/^http:\/\/(www\.|static\.)?newsaward/, 'https://$1newsaward'); } catch { return ''; } };
const text = s => (s || '').replace(/\s+/g, ' ').trim();
const bg = s => abs((s || '').match(/url\(['"]?(.*?)['"]?\)\s*;?\s*$/)?.[1]);
const local = h => {
  const m = h.match(/^(?:https?:\/\/(?:www\.)?newsaward\.org)?\/?(activity|faq|aboutus\/privacy|aboutus|news)\/?$/i);
  if (m) return { activity: '/activity', faq: '/faq', aboutus: '/about', 'aboutus/privacy': '/privacy', news: '/news' }[m[1].toLowerCase()];
  return h.startsWith('#') ? h : abs(h);
};
// 作品頁改指向站內 /works/[id]
const workHref = h => {
  const id = (h || '').match(/vote_detail\/(\d+)/)?.[1];
  if (!id) return '';
  workIds.add(id);
  return `/works/${id}`;
};
const clean = html => sanitize(html || '', {
  allowedTags: ['p','br','strong','em','b','i','u','s','ul','ol','li','a','img','h2','h3','h4','h5','h6','table','thead','tbody','tr','td','th','figure','figcaption','blockquote','span','div','sup','sub','iframe'],
  allowedAttributes: { a: ['href','target','rel'], img: ['src','alt','loading'], td: ['colspan','rowspan'], th: ['colspan','rowspan'], ol: ['type','start'], iframe: ['src','allowfullscreen','title'], '*': ['id','class'] },
  allowedClasses: { '*': ['activity_*','about_*','table','image'] },
  allowedIframeHostnames: ['www.youtube.com'],
  allowedSchemes: ['http','https','mailto','tel'],
  transformTags: {
    a: (t, a) => { const href = local(a.href || ''); return { tagName: 'a', attribs: href.startsWith('http') ? { href, target: '_blank', rel: 'noopener' } : { href } }; },
    img: (t, a) => ({ tagName: 'img', attribs: { src: abs(a.src), alt: a.alt || '', loading: 'lazy' } }),
  },
});
const save = (n, d) => writeFile(`${OUT}/${n}.json`, JSON.stringify(d, null, 1));

/* 單頁內容 */
{
  const $ = await get('/activity');
  const menu = $('.activity_menu_item a').map((i,e) => ({ href: $(e).attr('href'), label: text($(e).text()) })).get();
  const image = abs($('.activity_directions_image_area img').attr('src'));
  const title = text($('.activity_directions_info_title').text());
  const intro = clean($('.activity_directions_info_content').html());
  const sections = $('.activity_content_area').map((i,e) => {
    const c = $(e).clone(); c.find('.activity_content_title_block').remove();
    return { id: $(e).attr('id') || `s${i}`, num: text($(e).find('.activity_content_num').text()), title: text($(e).find('.activity_content_title').text()), html: clean(c.html()) };
  }).get();
  const tail = clean($('.activity_area > .activity_directions_text').map((i,e) => $.html(e)).get().join(''));
  await save('activity', { menu, image, title, intro, sections, tail });
}
{
  const $ = await get('/aboutus');
  const lead = text($('.about_info_title').text());
  const info = clean($('.about_info_content').html());
  const blocks = $('.about_list_block').map((i,e) => ({ image: abs($(e).find('.about_list_image_block img').attr('src')), title: text($(e).find('.about_list_content_title').text()), html: clean($(e).find('.about_list_content_info').html()) })).get();
  await save('about', { lead, info, blocks });
}
{
  const $ = await get('/faq');
  await save('faq', $('.faq_content_block').map((i,b) => ({ title: text($(b).find('.faq_content_title').text()), items: $(b).find('.faq_content_item').map((j,q) => ({ q: text($(q).find('.question_info').text()), a: clean($(q).find('.answer').html()) })).get() })).get());
}
{
  const $ = await get('/aboutus/privacy');
  $('script,style,.menu_wrap,.footer_wrap,.mobile_header_wrap,.mobile_menu_wrap').remove();
  await save('privacy', { html: clean($('.content .container').first().html() || $('.content').html()) });
}

/* 最新消息 */
{
  const map = new Map();
  for (let page = 1; page <= 40; page++) {
    const $ = await get(`/news?page=${page}&mode=grid`);
    let added = 0;
    $('.news_row > div').each((i,e) => {
      const href = $(e).find('.news_content_title a').attr('href') || '';
      const id = href.match(/details\/(\d+)/)?.[1];
      if (!id || map.has(id)) return;
      added++;
      map.set(id, { id, date: text($(e).find('.news_content_date').text()), title: text($(e).find('.news_content_title').text()), image: abs($(e).find('.news_image_block img').attr('src')), excerpt: text($(e).find('.news_content_info').text()).slice(0, 110) });
    });
    if (!added) break;
  }
  const list = [...map.values()].sort((a,b) => b.date.localeCompare(a.date) || b.id - a.id);
  await Promise.all(list.map(async n => {
    const $ = await get(`/News/details/${n.id}`);
    n.html = clean($('.news_detail_content').html());
    n.cover = abs($('.news_detail_image_block img').attr('src')) || n.image;
  }));
  await save('news', list);
  console.log('news', list.length, 'empty', list.filter(n => !n.html).length);
}

/* 歷屆資訊 */
{
  const $0 = await get('/Reward_History');
  const opts = n => $0(`select[name=${n}] option`).map((i,o) => ({ value: $0(o).attr('value'), label: text($0(o).text()) })).get();
  const editions = opts('activity_no'), groups = opts('cb_group'), types = opts('cb_type');
  let total = 0;
  await Promise.all(editions.map(async ed => {
    const entries = [];
    for (const g of groups) for (const t of types) for (const prize of [1, 0]) {
      const seen = new Set();
      for (let page = 1; page <= 30; page++) {
        const $ = await get(`/Reward_History?page=${page}&activity_no=${ed.value}&cb_group=${g.value}&cb_type=${t.value}&key_word=&mode=grid&is_cb_prize=${prize}`);
        let added = 0;
        $('.page_card_block').each((i,e) => {
          const a = $(e).find('a.page_card_content_block');
          const key = a.attr('href') || text($(e).find('.page_card_content_title').text());
          if (seen.has(key)) return;
          seen.add(key); added++;
          entries.push({ group: g.value, type: t.value, prize, award: text($(e).find('.awards_title').text()), title: text($(e).find('.page_card_content_title').text()), summary: text($(e).find('.page_card_content_info').text()).slice(0, 90), image: bg($(e).find('.page_card_image').attr('style')), href: workHref(a.attr('href')) });
        });
        if (!added) break;
      }
    }
    total += entries.length;
    await save(`history-${ed.value}`, entries);
    console.log('history', ed.label, entries.length);
  }));
  await save('history', { editions, groups, types });
  console.log('history total', total);
}

/* 作品內頁 */
{
  const safe = u => { const h = abs(u); return /^https?:/.test(h) ? h : ''; };
  const works = await Promise.all([...workIds].sort((a, b) => a - b).map(async id => {
    const $ = await get(`/vote/vote_detail/${id}`);
    const field = name => $('.page_detail_content_list').filter((i,e) => text($(e).find('.page_detail_content_title').text()) === name).find('.page_detail_content_text');
    const summary = field('作品簡介').clone();
    summary.find('br').replaceWith('\n');
    return {
      id,
      category: text(field('參賽項目').text()),
      title: text(field('作品名稱').text()),
      org: text(field('所屬機構').text()),
      leader: text(field('參賽代表人').text()),
      members: text(field('參賽成員').text()),
      summary: summary.text().trim(),
      image: safe($('.page_detail_image_block img').attr('src')),
      links: $('.file_list a[href]').map((i,e) => ({ label: text($(e).text()) || '作品連結', href: safe($(e).attr('href')) })).get().filter(l => l.href),
      audio: $('.file_list audio[src]').map((i,e) => safe($(e).attr('src'))).get().filter(Boolean),
    };
  }));
  await save('works', works);
  console.log('works', works.length, 'no title', works.filter(w => !w.title).length);
}

/* 媒體庫 */
{
  const $0 = await get('/Media_Library/media_album');
  const libs = $0('select[name=media_library_id] option').map((i,o) => ({ id: $0(o).attr('value'), title: text($0(o).text()) })).get();
  await Promise.all(libs.map(async lib => {
    const $a = await get(`/Media_Library/media_album?media_library_id=${lib.id}`);
    const albums = $a('a.media_album_item').map((i,e) => ({ aid: ($a(e).attr('href') || '').match(/media_photo\/(\d+)/)?.[1], title: text($a(e).find('.album_title').text()), cover: bg($a(e).attr('style')) })).get();
    for (const al of albums) {
      const set = new Set();
      for (let page = 1; page <= 60; page++) {
        const $ = await get(`/Media_Library/media_photo/${al.aid}?page=${page}&media_library_id=${lib.id}`);
        const before = set.size;
        $('a[data-gallery]').each((i,e) => set.add(abs($(e).attr('href'))));
        if (set.size === before) break;
      }
      al.photos = [...set];
    }
    const $v = await get(`/Media_Library/media_video?media_library_id=${lib.id}`);
    lib.albums = albums;
    lib.videos = $v('a.media_video_block').map((i,e) => ({ href: abs($v(e).attr('href')), title: text($v(e).find('.media_video_title').text()).replace(/\(滑鼠右鍵.*?\)/, '') })).get();
  }));
  await save('media', libs);
  console.log('media', libs.map(l => l.albums.reduce((s,a) => s + a.photos.length, 0) + '/' + l.videos.length).join(' '));
}
console.log('failed', failed.length, failed.slice(0, 8));
