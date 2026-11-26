// Runs before styles and the first screen, preserving legacy manual choices.
(()=>{
 const media=matchMedia('(prefers-color-scheme: dark)');let mode='system';
 try{const saved=localStorage.getItem('rally-theme');if(['light','dark','system'].includes(saved))mode=saved;}catch{}
 const apply=()=>{const dark=mode==='dark'||mode==='system'&&media.matches;document.documentElement.dataset.theme=dark?'dark':'light';document.body?.classList.toggle('dark',dark);document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#222225':'#ffffff');return dark;};
 const choose=value=>{if(!['light','dark','system'].includes(value))return;mode=value;try{localStorage.setItem('rally-theme',mode);}catch{}apply();window.dispatchEvent(new Event('tourney:theme'));};
 window.TourneyTheme={get mode(){return mode;},apply,choose,setSystem:enabled=>choose(enabled?'system':apply()?'dark':'light')};
 apply();media.addEventListener('change',()=>{if(mode==='system'){apply();window.dispatchEvent(new Event('tourney:theme'));}});
})();
