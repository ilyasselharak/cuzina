/**
 * Google Tag Manager in the page's HTML, so Google can detect it and it sees every page.
 * Consent Mode: nothing may be stored until the visitor accepts (see analytics-scripts.tsx), and only audience
 * measurement is ever granted, as the cookie message says. The consent line must stay before the loader.
 * No global `gtag` here: `track()` already pushes each event to dataLayer and would send it twice.
 */
export function GtmHead({ id }: { id: string }) {
  if (!/^GTM-[A-Z0-9]+$/.test(id)) return null; // typed in the admin, and written into a script
  return (
    // Not @next/third-parties: it cannot put the consent line before the loader.
    // eslint-disable-next-line @next/next/next-script-for-ga
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(w,d,i){w.dataLayer=w.dataLayer||[];function g(){w.dataLayer.push(arguments)}var ok=false;try{ok=localStorage.getItem('cz-consent')==='granted'}catch(e){}g('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:ok?'granted':'denied'});w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(j)})(window,document,'${id}');`,
      }}
    />
  );
}
