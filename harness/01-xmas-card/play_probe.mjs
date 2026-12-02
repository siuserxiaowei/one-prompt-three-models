export default async (page, h) => { await h.wait(3500); await h.shot('probe'); return {}; };
