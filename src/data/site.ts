import newsData from './content/news.json';

/** 全站內容集中管理：改文字、圖片、連結只需編輯此檔 */
const ORIGIN = 'https://www.newsaward.org';
const STATIC = 'https://static.newsaward.org/ddd';
const COMMON = `${STATIC}/src/layout/common/images`;
const UPLOADS = `${STATIC}/uploads/images`;

export const site = {
  title: '全球華文永續報導獎',
  titleEn: 'Global Chinese Sustainability Journalism Award',
  description: '鼓勵優秀新聞人才重視並深入報導永續發展議題，透過建設性新聞闡述聯合國永續發展目標（SDGs）。',
  logo: `${COMMON}/logo.png`,
  logoStacked: `${COMMON}/logo_straight.png`,
  facebook: 'https://www.facebook.com/newsaward',
  login: `${ORIGIN}/account/login`,
  register: `${ORIGIN}/account/register_view`,
  donate: 'https://tvbsf.tvbs.com.tw/donate',
};

export const nav = [
  { label: '活動辦法', href: '/activity' },
  { label: '最新消息', href: '/news' },
  { label: '歷屆資訊', href: '/history' },
  { label: '媒體庫', href: '/media' },
  { label: '關於我們', href: '/about' },
  { label: '常見問題', href: '/faq' },
];

export const banners = [1, 2, 3, 4].map((n) => ({
  desktop: `${COMMON}/banner0${n}.png`,
  mobile: `${COMMON}/mobile_banner0${n}.png`,
  alt: `全球華文永續報導獎主視覺 ${n}`,
}));

/**
 * 倒數設定。deadline 填 ISO 時間（例：'2027-06-01T00:00:00+08:00'）即開始倒數；
 * null 代表活動尚未開始，數字顯示 00。
 */
export const countdown: { deadline: string | null; idleLabel: string; activeLabel: string } = {
  deadline: null,
  idleLabel: '活動尚未開始',
  activeLabel: '距離活動開始',
};

export const news = newsData.slice(0, 7).map((n) => ({ title: n.title, image: n.image, href: `/news/${n.id}` }));

export const instructions = {
  heading: '【2026】第十屆全球華文永續報導獎徵件辦法',
  body: '為鼓勵優秀新聞人才重視並深入報導永續發展議題【註一】，擴大傳播媒體在此範疇之效應與影響力，特設置「全球華文永續報導獎」，透過「建設性新聞」【註二】的方法，闡述聯合國永續發展目標(SDGs)的精神與案例，使閱聽大眾能深刻反思，進而共同參與。',
  href: '/activity',
};

export const footer = {
  logo: `${UPLOADS}/img_1-1715067208-%E5%9F%BA%E9%87%91%E6%9C%83logo-withe.png`,
  foundation: '財團法人TVBS信望愛永續基金會',
  address: '台北市內湖區瑞光路451號',
  phones: ['02-21628268', '02-21628417'],
  email: 'foundation@tvbs.com.tw',
  privacy: '/privacy',
  nav: [
    { label: '關於我們', href: '/about' },
    { label: '活動辦法', href: '/activity' },
    { label: '常見問題', href: '/faq' },
    { label: '歷屆得獎資訊', href: '/history' },
  ],
  coOrganizers: [
    { name: '世新大學', logo: 'https://dcojgxcinppd9.cloudfront.net/ddd/uploads/images/img_2-1685494797-shu_logo.png' },
  ],
  partners: [
    { name: '聯合報永續工作室', logo: `${UPLOADS}/img_3-1715067039-%E8%81%AF%E5%90%88%E5%A0%B1%E6%B0%B8%E7%BA%8C%E5%B7%A5%E4%BD%9C%E5%AE%A4_%E7%99%BD%E9%82%8A_0.png` },
  ],
};

/** 首屏標語與組別（文字取自原站主視覺） */
export const hero = {
  edition: '10',
  editionLabel: '第十屆',
  slogan: ['智領國際，共築永續', '十載初心，守護真實'],
  tracks: ['學生組', '專業組', '平面類', '影片類', '融媒體類', '音頻類'],
};
