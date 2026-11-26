// Android-only adapter. Shared app files remain identical to the web version.
(() => {
  if (!globalThis.RallyAndroid) return;
  if (RallyAndroid.setSystemBars) {
    const updateSystemBars = () => {RallyAndroid.setSystemBars(document.body.classList.contains('dark'));RallyAndroid.setThemeMode?.(window.TourneyTheme?.mode||'system');};
    updateSystemBars();window.addEventListener('tourney:theme',updateSystemBars);
    new MutationObserver(updateSystemBars).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  let sequence=0;const pending=new Map();
  window.addEventListener('tourney:native-result',event=>{const data=event.detail,call=pending.get(data.id);if(!call)return;pending.delete(data.id);clearTimeout(call.timer);data.error?call.reject(Error(data.error)):call.resolve(data.value);});
  const rpc=action=>new Promise((resolve,reject)=>{const id=String(++sequence);const timer=setTimeout(()=>{pending.delete(id);reject(Error('Native action timed out'));},['flexible','immediate'].includes(action)?180000:30000);pending.set(id,{resolve,reject,timer});RallyAndroid.requestStoreAction(id,action);});
  window.TourneyNative={platform:'android',support:action=>rpc(action),getAppInfo:()=>rpc('info'),updates:{getAppUpdateInfo:()=>rpc('check'),startFlexibleUpdate:()=>rpc('flexible'),performImmediateUpdate:()=>rpc('immediate'),completeFlexibleUpdate:()=>rpc('complete'),openAppStore:()=>rpc('store'),addListener:async(_,callback)=>{const fn=event=>callback(event.detail);window.addEventListener('tourney:update-state',fn);return{remove:()=>window.removeEventListener('tourney:update-state',fn)};}}};
  const originalClick = HTMLAnchorElement.prototype.click;
  const notify = message => {
    const toast = document.querySelector('#toast');
    if (!toast) return;
    toast.textContent = window.TourneyI18n?.t(message) || message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4200);
  };
  HTMLAnchorElement.prototype.click = function () {
    if (!this.href.startsWith('blob:') || !this.download.endsWith('.json')) {
      return originalClick.call(this);
    }
    const filename = this.download;
    // Read the actual export Blob, including the latest in-memory state.
    fetch(this.href).then(response => response.text()).then(json => {
      RallyAndroid.saveBackup(json, filename);
      notify('Chọn nơi lưu bản sao lưu JSON.');
    }).catch(() => notify('Không thể tạo bản sao lưu. Vui lòng thử lại.'));
  };
  window.addEventListener('rally-backup-result', event => {
    notify(event.detail.ok ? 'Đã lưu bản sao lưu JSON.' : event.detail.cancelled
      ? 'Đã hủy lưu bản sao lưu.' : 'Không thể lưu file. Vui lòng chọn nơi lưu khác.');
  });
})();
