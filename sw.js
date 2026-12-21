// Reverse Village Portal — Web Push worker. No application shell cache.
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('push', event => {
  let payload={};
  try { payload=event.data?.json()||{}; } catch { payload={}; }
  if(!payload || typeof payload!=='object')payload={};
  const scope=self.registration.scope;
  const title=typeof payload.title==='string'?payload.title.slice(0,100):'逆村広場';
  const body=typeof payload.body==='string'?payload.body.slice(0,250):'新しい通知があります。';
  const options={body,data:{url:scope}};
  if(typeof payload.tag==='string'&&payload.tag.startsWith('rv-'))options.tag=payload.tag.slice(0,100);
  event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async()=>{
    const scope=self.registration.scope;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const existing=windows.find(client=>client.url.startsWith(scope));
    if(existing)return existing.focus();
    return self.clients.openWindow(scope);
  })());
});
