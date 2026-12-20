type Assets = Record<string, string>;
export type Template = { name: string; width: number; height: number; html: string; public?: boolean; alsoMarketing?: boolean; transparent?: boolean };

const C = { ink: "#0d1f1b", mint: "#078c66", mint4: "#34c997", mint1: "#d2f8e8", mint0: "#edfdf6", deep: "#05281f", deep2: "#0c483a", cream: "#f7f5f0" };

const LOGO = `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="16" fill="#078c66"/><path d="M18 16h20a8 8 0 0 1 8 8v24H26a8 8 0 0 1-8-8V16z" fill="#ecfdf5"/><path d="M26 48a8 8 0 0 1-8-8V16" fill="none" stroke="#05281f" stroke-width="3" stroke-linecap="round"/><path d="M30 26c6-6 12-3 12-3s1 7-6 11c-3 2-6 1-6 1s-2-5 0-9z" fill="#12ad7e"/><path d="M30 35l7-8" stroke="#ecfdf5" stroke-width="2" stroke-linecap="round"/></svg>`;

function page(a: Assets, w: number, h: number, body: string, bg = C.cream) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url('${a.fontDir}/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2') format('woff2');font-weight:100 900}
@font-face{font-family:Fraunces;src:url('${a.fontDir}/@fontsource/fraunces/files/fraunces-latin-700-normal.woff2') format('woff2');font-weight:700}
@font-face{font-family:Fraunces;src:url('${a.fontDir}/@fontsource/fraunces/files/fraunces-latin-600-normal.woff2') format('woff2');font-weight:600}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:Inter,sans-serif;color:${C.ink};background:${bg};position:relative;-webkit-font-smoothing:antialiased}
.display{font-family:Fraunces,serif;font-weight:700;letter-spacing:-0.01em}
.logo{display:flex;align-items:center;gap:.4em;font-family:Fraunces,serif;font-weight:700}
.logo i{display:inline-block;width:1.4em;height:1.4em}
.browser{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(5,40,31,.45),0 0 0 1px rgba(0,0,0,.06)}
.browser .bar{height:44px;background:#f3f4f2;display:flex;align-items:center;gap:8px;padding:0 16px}
.browser .bar span{width:12px;height:12px;border-radius:50%;background:#d9dbd7}
.browser .bar .url{flex:1;margin-left:18px;height:26px;border-radius:13px;background:#fff;font-size:13px;color:#6b7280;display:flex;align-items:center;padding-left:14px}
.browser img{display:block;width:100%}
.phone{background:#0d0f0e;border-radius:56px;padding:14px;box-shadow:0 40px 80px -24px rgba(5,40,31,.55)}
.phone img{display:block;width:100%;border-radius:44px}
.paper{box-shadow:0 30px 60px -20px rgba(5,40,31,.45),0 0 0 1px rgba(0,0,0,.05);border-radius:6px;display:block}
.cover3d{transform:perspective(1600px) rotateY(-18deg) rotateX(3deg);border-radius:4px 10px 10px 4px;box-shadow:30px 36px 60px -18px rgba(0,0,0,.55)}
.blob{position:absolute;border-radius:50%}
.pill{display:inline-block;padding:.35em .9em;border-radius:999px;font-weight:600}
.check{display:flex;gap:.6em;align-items:flex-start}
.check b{flex:none;width:1.25em;height:1.25em;border-radius:50%;background:${C.mint};color:#fff;display:flex;align-items:center;justify-content:center;font-size:.75em;margin-top:.15em}
</style></head><body>${body}</body></html>`;
}

const browser = (src: string, url = "pagemint.app") => `<div class="browser"><div class="bar"><span></span><span></span><span></span><div class="url">${url}</div></div><img src="${src}"></div>`;

export function templates(a: Assets): Template[] {
  return [
    {
      name: "og",
      width: 1200,
      height: 630,
      public: true,
      alsoMarketing: true,
      html: page(a, 1200, 630, `
        <div class="blob" style="width:520px;height:520px;right:-120px;top:-160px;background:${C.mint1}"></div>
        <div style="position:absolute;left:70px;top:70px;width:560px">
          <div class="logo" style="font-size:30px"><i>${LOGO}</i>Pagemint</div>
          <h1 class="display" style="font-size:62px;line-height:1.04;margin-top:46px">Turn any idea into a finished ebook in minutes</h1>
          <p style="font-size:24px;color:#3f524d;margin-top:22px;line-height:1.35">Outline, chapters and a designed PDF.<br>Lead magnets, guides, workbooks, KDP books.</p>
          <p class="pill" style="margin-top:30px;background:${C.mint};color:#fff;font-size:20px">Start free</p>
        </div>
        <img src="${a.cover}" class="cover3d" style="position:absolute;right:120px;top:70px;width:340px">`),
    },
    {
      name: "app-preview",
      width: 1600,
      height: 1040,
      public: true,
      alsoMarketing: true,
      transparent: true,
      html: page(a, 1600, 1040, `
        <div style="position:absolute;left:40px;top:40px;width:1300px">${browser(a.editorWrite, "pagemint.app/app/ebooks")}</div>
        <div class="phone" style="position:absolute;right:40px;bottom:30px;width:330px">${`<img src="${a.mobileWrite}">`}</div>`, "transparent"),
    },
    {
      name: "pin-lead-magnet",
      width: 1000,
      height: 1500,
      html: page(a, 1000, 1500, `
        <div class="blob" style="width:700px;height:700px;right:-260px;top:-200px;background:${C.mint1}"></div>
        <div style="position:absolute;left:70px;right:70px;top:80px">
          <p class="pill" style="background:${C.deep};color:#fff;font-size:24px">For coaches and creators</p>
          <h1 class="display" style="font-size:86px;line-height:1.02;margin-top:36px">Make a lead magnet people want, in minutes</h1>
          <p style="font-size:32px;color:#3f524d;margin-top:26px;line-height:1.35">Describe it in one sentence. Get an outline, every chapter written, and a designed PDF.</p>
        </div>
        <img src="${a.cover}" class="cover3d" style="position:absolute;left:110px;top:720px;width:400px">
        <img src="${a.checklistPage}" class="paper" style="position:absolute;right:80px;top:790px;width:380px;transform:rotate(4deg)">
        <div style="position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
          <div class="logo" style="font-size:38px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint};color:#fff;font-size:28px">Try it free</p>
        </div>`),
    },
    {
      name: "pin-kdp",
      width: 1000,
      height: 1500,
      html: page(a, 1000, 1500, `
        <div style="position:absolute;inset:0;background:${C.deep}"></div>
        <div class="blob" style="width:600px;height:600px;left:-200px;bottom:-200px;background:${C.deep2}"></div>
        <div style="position:absolute;left:70px;right:70px;top:80px;color:#fff">
          <p class="pill" style="background:${C.mint4};color:${C.deep};font-size:24px">Amazon KDP</p>
          <h1 class="display" style="font-size:84px;line-height:1.03;margin-top:36px">Draft your next non-fiction book with a 6×9 interior</h1>
          <div style="margin-top:40px;font-size:31px;display:grid;gap:18px">
            <div class="check"><b>✓</b>Outline you approve first</div>
            <div class="check"><b>✓</b>Edit every chapter</div>
            <div class="check"><b>✓</b>Contents page and page numbers</div>
          </div>
        </div>
        <img src="${a.contents}" class="paper" style="position:absolute;left:90px;bottom:170px;width:360px;transform:rotate(-4deg)">
        <img src="${a.chapter}" class="paper" style="position:absolute;right:90px;bottom:130px;width:390px;transform:rotate(3deg)">
        <div class="logo" style="position:absolute;left:70px;bottom:50px;font-size:36px;color:#fff"><i>${LOGO}</i>Pagemint</div>`),
    },
    {
      name: "pin-title-generator",
      width: 1000,
      height: 1500,
      html: page(a, 1000, 1500, `
        <div style="position:absolute;left:70px;right:70px;top:80px">
          <p class="pill" style="background:${C.mint1};color:${C.deep};font-size:24px">Free tool, no sign-up</p>
          <h1 class="display" style="font-size:96px;line-height:1;margin-top:36px">Stuck on your ebook title?</h1>
          <p style="font-size:34px;color:#3f524d;margin-top:26px;line-height:1.35">Get 10 title and subtitle ideas in seconds with the free ebook title generator.</p>
        </div>
        <div style="position:absolute;left:60px;right:60px;top:690px">${browser(a.titleTool, "pagemint.app/tools/ebook-title-generator")}</div>
        <div style="position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
          <div class="logo" style="font-size:38px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint};color:#fff;font-size:28px">Try it free</p>
        </div>`),
    },
    {
      name: "square-before-after",
      width: 1080,
      height: 1080,
      html: page(a, 1080, 1080, `
        <div style="position:absolute;left:70px;right:70px;top:70px">
          <h1 class="display" style="font-size:74px;line-height:1.04">A week of work, or one sentence?</h1>
        </div>
        <div style="position:absolute;left:70px;right:70px;top:330px;display:grid;grid-template-columns:1fr 1fr;gap:28px;font-size:29px">
          <div style="background:#fff;border-radius:28px;padding:38px;box-shadow:0 0 0 1px rgba(0,0,0,.06)">
            <p style="font-weight:700;color:#6b7280;font-size:24px;letter-spacing:.08em">BY HAND</p>
            <div style="display:grid;gap:22px;margin-top:26px;color:#3f524d">
              <p>Outline: 1–2 hours</p><p>Writing: 2–5 days</p><p>Design: 3–6 hours</p><p>Contents page: by hand</p>
            </div>
          </div>
          <div style="background:${C.deep};color:#fff;border-radius:28px;padding:38px">
            <p style="font-weight:700;color:${C.mint4};font-size:24px;letter-spacing:.08em">WITH PAGEMINT</p>
            <div style="display:grid;gap:22px;margin-top:26px">
              <p>Outline: under a minute</p><p>Writing: a few minutes</p><p>Design: pick a theme</p><p>Contents page: automatic</p>
            </div>
          </div>
        </div>
        <p style="position:absolute;left:70px;bottom:150px;font-size:21px;color:#6b7280">Typical times for a short ebook.</p>
        <div style="position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
          <div class="logo" style="font-size:36px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint};color:#fff;font-size:26px">Start free</p>
        </div>`),
    },
    {
      name: "square-product",
      width: 1080,
      height: 1080,
      html: page(a, 1080, 1080, `
        <div style="position:absolute;inset:0;background:${C.mint0}"></div>
        <div class="blob" style="width:620px;height:620px;right:-180px;top:-180px;background:${C.mint1}"></div>
        <h1 class="display" style="position:absolute;left:70px;top:70px;width:900px;font-size:70px;line-height:1.05">Your idea in. A designed PDF out.</h1>
        <img src="${a.cover}" class="cover3d" style="position:absolute;left:100px;top:330px;width:380px">
        <img src="${a.chapter}" class="paper" style="position:absolute;left:520px;top:330px;width:440px;transform:rotate(3deg)">
        <div style="position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
          <div class="logo" style="font-size:36px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint};color:#fff;font-size:26px">Try it free</p>
        </div>`),
    },
    {
      name: "square-steps",
      width: 1080,
      height: 1080,
      html: page(a, 1080, 1080, `
        <div style="position:absolute;inset:0;background:${C.deep}"></div>
        <div style="position:absolute;left:80px;right:80px;top:80px;color:#fff">
          <h1 class="display" style="font-size:72px;line-height:1.05">How to make an ebook in 3 steps</h1>
          <div style="display:grid;gap:34px;margin-top:70px;font-size:34px">
            ${[["1", "Describe your idea in one sentence"], ["2", "Approve and edit the outline"], ["3", "Pick a theme, download the PDF"]]
              .map(([n, t]) => `<div style="display:flex;gap:28px;align-items:center"><span class="display" style="flex:none;width:84px;height:84px;border-radius:50%;background:${C.mint4};color:${C.deep};display:flex;align-items:center;justify-content:center;font-size:44px">${n}</span><span>${t}</span></div>`)
              .join("")}
          </div>
        </div>
        <div style="position:absolute;left:80px;right:80px;bottom:70px;display:flex;justify-content:space-between;align-items:center;color:#fff">
          <div class="logo" style="font-size:36px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint4};color:${C.deep};font-size:26px">Free to start</p>
        </div>`),
    },
    {
      name: "portrait-workbook",
      width: 1080,
      height: 1350,
      html: page(a, 1080, 1350, `
        <div style="position:absolute;left:70px;right:70px;top:80px">
          <p class="pill" style="background:${C.mint1};color:${C.deep};font-size:24px">Lead magnets · Workbooks · Checklists</p>
          <h1 class="display" style="font-size:76px;line-height:1.04;margin-top:30px">Grow your list with a guide that took minutes, not weeks</h1>
        </div>
        <img src="${a.cover}" class="cover3d" style="position:absolute;left:90px;top:540px;width:390px">
        <img src="${a.cta}" class="paper" style="position:absolute;right:80px;top:600px;width:430px;transform:rotate(3deg)">
        <p style="position:absolute;left:70px;right:70px;bottom:150px;font-size:28px;color:#3f524d">Ends with a clickable button to your offer.</p>
        <div style="position:absolute;left:70px;right:70px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
          <div class="logo" style="font-size:36px"><i>${LOGO}</i>Pagemint</div>
          <p class="pill" style="background:${C.mint};color:#fff;font-size:26px">Start free</p>
        </div>`),
    },
    {
      name: "story-phone",
      width: 1080,
      height: 1920,
      html: page(a, 1080, 1920, `
        <div class="blob" style="width:900px;height:900px;left:-300px;top:-300px;background:${C.mint1}"></div>
        <div style="position:absolute;left:80px;right:80px;top:150px;text-align:center">
          <h1 class="display" style="font-size:92px;line-height:1.02">Write your ebook from your phone</h1>
          <p style="font-size:36px;color:#3f524d;margin-top:30px">Outline, chapters and PDF, wherever you are.</p>
        </div>
        <div class="phone" style="position:absolute;left:280px;top:560px;width:520px"><img src="${a.mobileWrite}"></div>
        <div style="position:absolute;left:0;right:0;bottom:70px;text-align:center">
          <p class="pill" style="background:${C.mint};color:#fff;font-size:36px;padding:.5em 1.4em">Start free with Pagemint</p>
        </div>`),
    },
    {
      name: "story-pdf",
      width: 1080,
      height: 1920,
      html: page(a, 1080, 1920, `
        <div style="position:absolute;inset:0;background:${C.deep}"></div>
        <div style="position:absolute;left:80px;right:80px;top:160px;color:#fff;text-align:center">
          <h1 class="display" style="font-size:96px;line-height:1.02">One sentence in.</h1>
          <h1 class="display" style="font-size:96px;line-height:1.02;color:${C.mint4}">A designed ebook out.</h1>
        </div>
        <img src="${a.cover}" class="cover3d" style="position:absolute;left:150px;top:620px;width:460px">
        <img src="${a.contents}" class="paper" style="position:absolute;right:110px;top:760px;width:380px;transform:rotate(5deg)">
        <img src="${a.chapter}" class="paper" style="position:absolute;left:300px;top:1180px;width:420px;transform:rotate(-3deg)">
        <div class="logo" style="position:absolute;left:0;right:0;bottom:110px;justify-content:center;font-size:48px;color:#fff"><i>${LOGO}</i>Pagemint</div>`),
    },
    ...[
      { name: "ph-gallery-1", title: "Describe your idea. Approve the outline.", img: a.editorOutline },
      { name: "ph-gallery-2", title: "Every chapter written. Edit anything.", img: a.editorWrite },
      { name: "ph-gallery-3", title: "Pick a theme, add your call to action, download.", img: a.editorDesign },
    ].map((g) => ({
      name: g.name,
      width: 1270,
      height: 760,
      html: page(a, 1270, 760, `
        <div style="position:absolute;inset:0;background:${C.mint0}"></div>
        <h1 class="display" style="position:absolute;left:60px;right:60px;top:42px;font-size:44px;text-align:center">${g.title}</h1>
        <div style="position:absolute;left:115px;right:115px;top:130px">${browser(g.img)}</div>`),
    })),
    {
      name: "avatar",
      width: 1024,
      height: 1024,
      html: page(a, 1024, 1024, `<div style="position:absolute;inset:0;padding:120px">${LOGO}</div>`, C.mint0),
    },
    {
      name: "x-header",
      width: 1500,
      height: 500,
      html: page(a, 1500, 500, `
        <div style="position:absolute;inset:0;background:${C.deep}"></div>
        <div class="blob" style="width:500px;height:500px;right:-120px;top:-180px;background:${C.deep2}"></div>
        <h1 class="display" style="position:absolute;left:420px;top:150px;width:760px;color:#fff;font-size:58px;line-height:1.05">Turn any idea into a finished ebook in minutes</h1>
        <img src="${a.cover}" class="cover3d" style="position:absolute;right:120px;top:70px;width:220px">`),
    },
  ];
}
