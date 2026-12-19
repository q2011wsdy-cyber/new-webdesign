export type ComponentTheme={accent:string;radius:number;panelRadius:number;controlHeight:number};
export const defaultTheme:ComponentTheme={accent:'#00aeff',radius:8,panelRadius:20,controlHeight:30};
export const themeKey='uv-component-theme-v1';
export function readTheme():ComponentTheme{try{const v=JSON.parse(localStorage.getItem(themeKey)||'{}');return {accent:/^#[\da-f]{6}$/i.test(v.accent)?v.accent:defaultTheme.accent,radius:typeof v.radius==='number'?Math.max(0,Math.min(20,v.radius)):8,panelRadius:typeof v.panelRadius==='number'?Math.max(0,Math.min(32,v.panelRadius)):20,controlHeight:typeof v.controlHeight==='number'?Math.max(26,Math.min(40,v.controlHeight)):30}}catch{return defaultTheme}}
export function applyTheme(theme:ComponentTheme){const root=document.documentElement;root.style.setProperty('--ui-accent',theme.accent);root.style.setProperty('--blue',theme.accent);root.style.setProperty('--ui-radius',theme.radius+'px');root.style.setProperty('--ui-panel-radius',theme.panelRadius+'px');root.style.setProperty('--ui-control-height',theme.controlHeight+'px')}
export function saveTheme(theme:ComponentTheme){localStorage.setItem(themeKey,JSON.stringify(theme));applyTheme(theme);window.dispatchEvent(new Event('uv-theme-change'))}
export function initTheme(){applyTheme(readTheme());window.addEventListener('storage',e=>{if(e.key===themeKey)applyTheme(readTheme())})}
