// Runs in <head> before the page paints: applies the saved (or system) theme and the
// reader's story text size, so nothing flashes or jumps when the page loads.
export const themeScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark');var s=localStorage.getItem('bw-text-size');if(s)d.style.setProperty('--article-scale',s)}catch(e){}})()`;
