// User-provided template images, compressed to WebP with transparency.
export const aiArtworkSources:Record<string,string>={sport:'/assets/works/uvpinter/components/assets/ai-sport.webp',cup:'/assets/works/uvpinter/components/assets/ai-cup.webp',sticker:'/assets/works/uvpinter/components/assets/ai-sticker.webp'};
export function aiArtwork(kind='sport'){
 if(aiArtworkSources[kind])return aiArtworkSources[kind];
 const name=kind==='cup'?'杯子':kind==='sticker'?'透明贴纸':'运动卡';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360"><rect width="360" height="360" rx="24" fill="#f0f3f5"/><rect x="132" y="98" width="96" height="96" rx="16" fill="none" stroke="#bdcbd4" stroke-width="3" stroke-dasharray="8 6"/><path d="m148 175 23-26 18 17 16-20 11 29" fill="none" stroke="#bdcbd4" stroke-width="3"/><circle cx="160" cy="124" r="8" fill="#bdcbd4"/><text x="180" y="238" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#738491">${name}</text><text x="180" y="272" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#98a6b0">图片待上传</text></svg>`);
}
