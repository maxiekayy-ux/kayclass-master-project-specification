import { cssVariables } from "@kayclass/design-tokens";
import { SCENE_CSS } from "./scenes";

export const GAME_CSS = `${cssVariables()}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font-family:var(--font-student);background:var(--color-ivory-50);color:var(--color-ink);-webkit-text-size-adjust:100%}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:4px solid var(--color-sky-600);outline-offset:3px}
h1[tabindex="-1"]:focus,h2[tabindex="-1"]:focus{outline:none}
.app{min-height:100%;display:grid;grid-template-rows:auto 1fr auto;max-width:1180px;margin:0 auto;padding:0 clamp(12px,3vw,32px)}
.top{display:flex;align-items:center;gap:var(--space-4);padding:var(--space-4) 0;border-bottom:2px solid var(--color-ivory-200)}
.brand{font-family:var(--font-heading);font-weight:700;color:var(--color-forest-700);font-size:clamp(16px,2.2vw,22px);letter-spacing:.01em}
.brand small{display:block;font-family:var(--font-student);font-weight:400;font-size:.62em;color:var(--color-ink-muted)}
.spacer{flex:1}
.modename{font-weight:700;color:var(--color-ink-muted);font-size:clamp(14px,1.8vw,18px)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--space-2);min-height:48px;padding:10px 22px;border-radius:var(--radius-md);border:3px solid var(--color-forest-700);background:var(--color-white);font-weight:700;font-size:clamp(16px,2vw,20px);transition:transform var(--motion-fast) var(--motion-ease),background var(--motion-fast)}
.btn:hover:not(:disabled){transform:translateY(-2px);background:var(--color-forest-100)}
.btn:active:not(:disabled){transform:translateY(0)}
.btn:disabled{opacity:.5;cursor:not-allowed}
.btn.primary{background:var(--color-forest-700);color:var(--color-ivory-50)}
.btn.primary:hover:not(:disabled){background:var(--color-forest-900)}
.btn.quiet{border-color:var(--color-ivory-300);font-size:16px;min-height:44px;min-width:44px;padding:6px 16px}
.main{padding:clamp(16px,3vw,32px) 0;display:flex;flex-direction:column}
.screen{animation:in var(--motion-base) var(--motion-ease) both;display:flex;flex-direction:column;gap:var(--space-5);flex:1}
@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
h1,h2,h3{font-family:var(--font-heading);color:var(--color-forest-900);margin:0;line-height:1.15}
h1{font-size:clamp(28px,5vw,48px)} h2{font-size:clamp(24px,4vw,40px)}
.lead{font-size:clamp(17px,2.2vw,24px);color:var(--color-ink-muted);margin:0;max-width:44ch}
.modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:var(--space-4)}
.mode{display:flex;flex-direction:column;gap:var(--space-2);text-align:left;padding:var(--space-5);border:3px solid var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);transition:transform var(--motion-fast) var(--motion-ease),border-color var(--motion-fast)}
.mode:hover{transform:translateY(-3px);border-color:var(--color-forest-500)}
.mode b{font-size:clamp(18px,2.4vw,24px);color:var(--color-forest-700)} .mode span{color:var(--color-ink-muted);font-size:clamp(15px,1.8vw,18px)}
.steps{margin:0;padding-left:1.3em;font-size:clamp(18px,2.4vw,26px);line-height:1.6}
.row{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center}
.settings{display:grid;gap:var(--space-5);max-width:720px}
fieldset{border:0;padding:0;margin:0} legend{font-weight:700;font-size:clamp(16px,2vw,20px);margin-bottom:var(--space-2)}
.seg{display:flex;flex-wrap:wrap;gap:var(--space-2)}
.seg input{position:absolute;opacity:0;pointer-events:none}
.seg label{min-width:56px;text-align:center;padding:10px 18px;border:3px solid var(--color-ivory-300);border-radius:var(--radius-md);background:var(--color-white);font-weight:700;cursor:pointer;font-size:clamp(15px,1.8vw,18px)}
.seg input:checked+label{border-color:var(--color-forest-700);background:var(--color-forest-100)}
.seg input:focus-visible+label{outline:4px solid var(--color-sky-600);outline-offset:3px}
.hint{color:var(--color-ink-muted);font-size:15px;margin:var(--space-1) 0 0}
.progress{height:14px;border-radius:var(--radius-pill);background:var(--color-ivory-200);overflow:hidden}
.progress>i{display:block;height:100%;background:var(--color-forest-500);border-radius:var(--radius-pill);transition:width var(--motion-slow) var(--motion-ease)}
.qhead{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center;color:var(--color-ink-muted);font-weight:700;font-size:clamp(15px,1.8vw,19px)}
.chip{padding:4px 14px;border-radius:var(--radius-pill);background:var(--color-ivory-100);border:2px solid var(--color-ivory-300)}
.chip.team{background:var(--color-sky-100);border-color:var(--color-sky-600);color:var(--color-ink)}
.timer{min-width:5ch;text-align:center}
.timerbar{height:8px;border-radius:var(--radius-pill);background:var(--color-ivory-200);overflow:hidden}
.timerbar>i{display:block;height:100%;background:var(--color-mustard-500);width:100%}
.prompt{font-family:var(--font-student);font-weight:700;font-size:clamp(26px,4.6vw,52px);margin:0;color:var(--color-ink);line-height:1.2}
.promptwrap{display:flex;flex-wrap:wrap;gap:var(--space-4);align-items:center}
.pimg{width:clamp(96px,16vw,180px);flex:none}
.pimg svg,.art svg{width:100%;height:100%;display:block}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,42vw),1fr));gap:var(--space-4)}
.choice{position:relative;display:flex;align-items:center;justify-content:center;min-height:clamp(120px,22vw,210px);padding:var(--space-4);border:4px solid var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);font-weight:700;font-size:clamp(22px,3.6vw,40px);transition:transform var(--motion-fast) var(--motion-ease),border-color var(--motion-fast),background var(--motion-fast)}
.choice:hover:not(:disabled){transform:translateY(-3px);border-color:var(--color-forest-500)}
.choice .art{width:clamp(80px,13vw,150px);height:clamp(80px,13vw,150px)}
.choice .num{position:absolute;top:8px;left:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--color-ivory-100);border:2px solid var(--color-ink-muted);font-size:16px;color:var(--color-ink)}
.choice:disabled{cursor:default}
.choice.is-tried{background:var(--color-sky-100);border-color:var(--color-sky-600);opacity:.7}
.choice.is-chosen{border-color:var(--color-sky-600);background:var(--color-sky-100)}
.choice.is-correct{border-color:var(--color-forest-500);background:var(--color-forest-100);animation:pop var(--motion-slow) var(--motion-ease)}
.choice .tick{position:absolute;right:10px;top:8px;width:30px;height:30px;color:var(--color-forest-700)}
@keyframes pop{0%{transform:scale(1)}40%{transform:scale(1.05)}100%{transform:scale(1)}}
.tray{display:flex;flex-wrap:wrap;gap:var(--space-2);min-height:clamp(64px,10vw,96px);padding:var(--space-3);border:3px dashed var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);align-items:center}
.tray.empty::before{content:attr(data-empty);color:var(--color-ink-muted);font-size:clamp(16px,2vw,22px)}
.tile{min-height:52px;min-width:52px;padding:8px 18px;border:3px solid var(--color-forest-700);border-radius:var(--radius-md);background:var(--color-mustard-100);font-weight:700;font-size:clamp(22px,3.4vw,38px);transition:transform var(--motion-fast) var(--motion-ease)}
.tile:hover:not(:disabled){transform:translateY(-2px)}
.tile.used{visibility:hidden}
.tile.punct{background:var(--color-sky-100);min-width:44px;padding:8px 14px}
.tile.placed{background:var(--color-forest-100)}
.tile.is-correct{animation:pop var(--motion-slow) var(--motion-ease)}
.pool{display:flex;flex-wrap:wrap;gap:var(--space-2)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:var(--space-3)}
.scard{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3);border:3px solid var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);text-align:left;font-weight:700;font-size:clamp(18px,2.4vw,26px)}
.scard .art{width:clamp(48px,7vw,72px);height:clamp(48px,7vw,72px);flex:none}
.scard.used{visibility:hidden}
.slots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:var(--space-3);counter-reset:s}
.slot{display:flex;align-items:center;gap:var(--space-3);min-height:84px;padding:var(--space-3);border:3px dashed var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);font-weight:700;font-size:clamp(18px,2.4vw,26px)}
.slot::before{counter-increment:s;content:counter(s);flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--color-forest-700);color:var(--color-ivory-50);font-size:18px}
.slot.filled{border-style:solid;border-color:var(--color-forest-500);background:var(--color-forest-100);cursor:pointer}
.slot .art{width:clamp(48px,7vw,72px);height:clamp(48px,7vw,72px);flex:none}
.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,40vw),1fr));gap:var(--space-3);perspective:900px}
.mcard{aspect-ratio:1;border:4px solid var(--color-forest-700);border-radius:var(--radius-lg);background:var(--color-forest-700);color:var(--color-ivory-50);display:grid;place-items:center;font-weight:700;font-size:clamp(22px,3.4vw,38px);transition:transform var(--motion-base) var(--motion-ease);position:relative;overflow:hidden}
.mcard .art{width:62%;height:62%}
.mcard.down::after{content:"";position:absolute;inset:12%;border:3px solid rgba(251,248,241,.35);border-radius:var(--radius-md)}
.mcard.down span,.mcard.down .art{display:none}
.mcard.up{background:var(--color-white);color:var(--color-ink)}
.mcard.matched{background:var(--color-forest-100);border-color:var(--color-forest-500);animation:pop var(--motion-slow) var(--motion-ease)}
.mcard:disabled{cursor:default}
.fb{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-4);padding:var(--space-4) var(--space-5);border-radius:var(--radius-lg);border:3px solid;animation:in var(--motion-base) var(--motion-ease) both}
.fb.correct{background:var(--color-forest-100);border-color:var(--color-forest-500)}
.fb.retry{background:var(--color-sky-100);border-color:var(--color-sky-600)}
.fb.revealed,.fb.timeout{background:var(--color-mustard-100);border-color:var(--color-mustard-500)}
.fb svg{width:44px;height:44px;flex:none}
.fb .msg{flex:1;min-width:200px}
.fb .msg b{display:block;font-size:clamp(20px,2.8vw,30px)} .fb .msg span{font-size:clamp(16px,2vw,22px);color:var(--color-ink)}
.bigprogress{display:grid;gap:var(--space-4);max-width:640px}
.stars{display:flex;gap:var(--space-3);font-size:0}
.stars svg{width:clamp(56px,9vw,96px);height:clamp(56px,9vw,96px);color:var(--color-mustard-500);animation:spin var(--motion-slow) var(--motion-ease) both}
.stars svg:nth-child(2){animation-delay:120ms}.stars svg:nth-child(3){animation-delay:240ms}
@keyframes spin{from{transform:scale(.3) rotate(-90deg);opacity:0}to{transform:none;opacity:1}}
.score{display:flex;flex-wrap:wrap;gap:var(--space-4)}
.stat{padding:var(--space-4) var(--space-5);border:3px solid var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);min-width:150px}
.stat b{display:block;font-size:clamp(28px,5vw,52px);font-family:var(--font-heading);color:var(--color-forest-700)}
.revisit{margin:0;padding-left:1.2em;font-size:clamp(17px,2.2vw,24px)}
.foot{padding:var(--space-4) 0;border-top:2px solid var(--color-ivory-200);display:flex;flex-wrap:wrap;gap:var(--space-3);justify-content:space-between;color:var(--color-ink-muted);font-size:13px}
.draft{background:var(--color-mustard-100);border:2px solid var(--color-mustard-500);color:var(--color-ink);padding:2px 10px;border-radius:var(--radius-pill);font-weight:700}
.loading{display:grid;place-items:center;flex:1;font-size:clamp(20px,3vw,32px);color:var(--color-ink-muted)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

.app{position:relative}
.top,.main,.foot{position:relative;z-index:1}
.foot{background:rgba(251,248,241,.94);padding-left:8px;padding-right:8px;border-radius:12px 12px 0 0}
.mode{background:var(--color-white)}
.pal{display:inline-block;width:clamp(44px,6vw,64px);flex:none}.pal svg{width:100%;height:auto;display:block}
.chip .pal{width:30px;vertical-align:middle;margin-right:6px}
.trail{position:relative;padding-top:clamp(30px,5vw,44px)}
.trail .progress{height:18px;border:3px solid var(--color-ink);background:var(--color-white);border-radius:var(--radius-pill)}
.trail .progress>i{background:repeating-linear-gradient(90deg,var(--color-forest-500) 0 14px,var(--color-forest-700) 14px 28px);border-radius:0}
.rider{position:absolute;top:0;width:clamp(36px,5vw,52px);transform:translateX(-50%);transition:left var(--motion-slow) var(--motion-ease)}
.rider svg{width:100%;height:auto;display:block}
.hop{animation:hop 600ms var(--motion-ease)}@keyframes hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-14px)}}
.tilt{animation:tilt 700ms var(--motion-ease)}@keyframes tilt{0%,100%{transform:rotate(0)}30%{transform:rotate(-9deg)}65%{transform:rotate(6deg)}}
.mode{position:relative;padding-left:calc(var(--space-5) + 64px)}
.mode .glyph{position:absolute;left:var(--space-4);top:var(--space-4);width:56px;height:56px}.mode .glyph svg{width:100%;height:100%}
.badges{display:flex;flex-wrap:wrap;gap:var(--space-4)}
.badge{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) var(--space-4);border:3px solid var(--color-ivory-300);border-radius:var(--radius-lg);background:var(--color-white);animation:pop var(--motion-slow) var(--motion-ease) both}
.badge svg{width:52px;height:52px;flex:none}.badge b{display:block}.badge span{font-size:15px;color:var(--color-ink-muted)}
.hero-pals{display:flex;gap:var(--space-3);align-items:flex-end}
.fb .pal{width:clamp(56px,8vw,84px)}
.cheerrow{display:flex;align-items:center;gap:var(--space-4);flex-wrap:wrap}

/* ---- stage look (identity v2): navy bar, bold coloured answer buttons ---- */
.top{background:var(--color-forest-900);color:#fff;border:0;border-radius:0 0 22px 22px;padding:12px 22px;margin:0 0 4px}
.brand{color:#fff}.brand small{color:#BFD9C7}.modename{color:#BFD9C7}
.top .btn.quiet{background:transparent;color:#fff;border-color:#7B5CF0}
.top .btn.quiet:hover:not(:disabled){background:rgba(255,255,255,.12)}
.choices{gap:var(--space-4)}
.choice{border:0;border-bottom:9px solid rgba(20,20,60,.28);border-radius:24px;color:#fff;font-size:clamp(26px,4.4vw,48px);box-shadow:0 6px 0 rgba(20,20,60,.08);transition:transform var(--motion-fast) var(--motion-ease)}
.choice:nth-child(4n+1){background:var(--color-forest-700)}
.choice:nth-child(4n+2){background:var(--color-clay-600)}
.choice:nth-child(4n+3){background:var(--color-sky-600)}
.choice:nth-child(4n+4){background:var(--color-mustard-500);color:var(--color-ink)}
.choice:has(.art){background:#fff!important;color:var(--color-ink);border:5px solid var(--color-ivory-300);border-bottom-width:11px}
.choice:has(.art):nth-child(4n+1){border-color:var(--color-forest-700)}
.choice:has(.art):nth-child(4n+2){border-color:var(--color-clay-600)}
.choice:has(.art):nth-child(4n+3){border-color:var(--color-sky-600)}
.choice:has(.art):nth-child(4n+4){border-color:var(--color-mustard-500)}
.choice:hover:not(:disabled){transform:translateY(-4px);filter:brightness(1.06)}
.choice:active:not(:disabled){transform:translateY(2px);border-bottom-width:5px}
.choice .num{background:#fff;color:var(--color-ink);border:0;font-weight:800}
.choice.is-tried{opacity:.38;filter:grayscale(.6)}
.choice.is-chosen,.choice.is-correct{outline:6px solid var(--color-ink);outline-offset:3px;opacity:1;filter:none}
.choice.is-correct{background:var(--color-sky-600)!important;color:#fff;border-color:var(--color-sky-600)}
.choice:has(.art).is-correct{background:var(--color-sky-100)!important;color:var(--color-ink)}
.choice .tick{color:#fff}.choice:has(.art) .tick{color:var(--color-sky-600)}
.prompt{background:#fff;border-radius:26px;padding:clamp(14px,2.4vw,26px) clamp(18px,3vw,34px);box-shadow:0 6px 0 rgba(20,20,60,.08)}
.promptwrap .prompt{flex:1}
.qhead .chip{background:#fff;border:0;color:var(--color-ink);font-weight:800}
.foot{background:transparent;border-top:0;border-radius:0;padding:var(--space-3) 0 var(--space-4)}
.mode{border:0;border-bottom:8px solid rgba(20,20,60,.12);border-radius:24px;box-shadow:0 6px 0 rgba(20,20,60,.06)}
.mode:hover{border-color:var(--color-forest-500)}
.btn{border-radius:var(--radius-pill);border-width:0;border-bottom:6px solid rgba(20,20,60,.3);background:#fff;color:var(--color-ink);box-shadow:0 0 0 3px var(--color-forest-900) inset}
.btn.primary{background:var(--color-forest-700);color:#fff;box-shadow:none}
.btn.primary:hover:not(:disabled){background:var(--color-forest-500)}
.top .btn{box-shadow:none;border:2px solid #7B5CF0;min-height:44px}
.mcard{border:0;border-bottom:8px solid rgba(20,20,60,.3);border-radius:22px}
.mcard.up{border:4px solid var(--color-forest-700);border-bottom-width:8px}
.stat,.badge,.tray,.slot,.scard{border-radius:22px}
${SCENE_CSS}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
/* Projector fit: at 1280x720 and similar short screens everything a round needs stays above the fold. */
@media (max-height:820px) and (min-width:700px){
.modes{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.modes .mode{padding:14px}
.prompt{font-size:clamp(22px,3vw,38px);padding:10px 24px}
.pimg{width:clamp(70px,11vh,110px);height:clamp(70px,11vh,110px)}
.board{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
.mcard{aspect-ratio:auto;height:min(150px,calc((100vh - 370px)/2 - 12px))}
.slot{min-height:64px}
.tile{padding:6px 16px}
.foot{padding:6px 0 10px}
.pimg{width:clamp(80px,14vh,120px)}
}
@media print{.top .btn,.foot{display:none}}
`;
