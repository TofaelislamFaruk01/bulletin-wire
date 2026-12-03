// Runs in <head> before the page paints: applies the saved (or system) theme,
// so dark-mode readers never see a white flash.
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;
