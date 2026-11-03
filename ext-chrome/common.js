const hl_uiUtils = {
  injectStyles: (cssText, id) => {
    if (id) {
      const isExist = document.querySelector([`data-hl-style-id=${id}`]);
      if (isExist) {
        return;
      }
    }
    const style = document.createElement('style');
    style.textContent = cssText;
    document.head.appendChild(style);
  },
  // createSearchSwitch('https://www.google.com/search?q=ss&sca_esv=bb');
  // createSearchSwitch('https://bing.com/search?q=js&ac=b')
  // createSearchSwitch('https://www.baidu.com/s?wd=js')
  createSearchSwitch: function (url) {
    const createContainer = () => {
      const container = document.createElement('div');
      container.setAttribute('data-flag', 'hl_search');
      container.style.cssText = 'position: fixed; right: 500px; top: 4px; z-index: 9988; opacity: 0.3;';
      document.body.append(container);
      return container;
    }
    const createLink = (container, href, text) => {
      const ele = document.createElement('a');
      ele.href = href;
      ele.innerText = text;
      ele.style.cssText = 'text-decoration: none; margin-right: 10px';
      container.appendChild(ele);
    }
    const urlObj = new URL(url || location.href);
    const searchEngines = ['google.com', 'bing.com', 'baidu.com'];
    const searchEngineNames = ['Goog', 'Bing', 'BD'];
    const createHref = (matchTxt, query) => 'https://www.' + matchTxt + '?' + query;
    // console.log('run search', urlObj.pathname);
    if (['/', '/search'].includes(urlObj.pathname) && urlObj.host.endsWith(searchEngines[0])) {
      const query = urlObj.searchParams.get('q') || '';
      const container = createContainer();
      createLink(container, createHref(searchEngines[1] + '/search', 'q=' + query), searchEngineNames[1]);
      createLink(container, createHref(searchEngines[2] + '/s', 'wd=' + query), searchEngineNames[2]);
    } else if (['/', '/search'].includes(urlObj.pathname) && urlObj.host.endsWith(searchEngines[1])) {
      const query = urlObj.searchParams.get('q') || '';
      const container = createContainer();
      createLink(container, createHref(searchEngines[0] + '/search', 'q=' + query), searchEngineNames[0]);
      createLink(container, createHref(searchEngines[2] + '/s', 'wd=' + query), searchEngineNames[2]);
    } else if (['/', '/s'].includes(urlObj.pathname) && urlObj.host.endsWith(searchEngines[2])) {
      const query = urlObj.searchParams.get('wd') || '';
      const container = createContainer();
      createLink(container, createHref(searchEngines[0] + '/search', 'q=' + query), searchEngineNames[0]);
      createLink(container, createHref(searchEngines[1] + '/search', 'q=' + query), searchEngineNames[1]);
    }
  },
  videoSpeedController: (videoSpeed = 2, onChange = async (arg) => {}) => {
    // 参考 Video Speed Controller https://chromewebstore.google.com/detail/nffaoalbilbmmfgbnbgppjihopabppdk
    // 测试地址 https://shapeshed.com/examples/HTML5-video-element/
    const changeEvt = async (speed = videoSpeed) => {
      video.playbackRate = speed;
      await onChange(video.playbackRate);
    };
    const initCtrl = (video) => {
      const rect = video.getBoundingClientRect();
      const offsetRect = video.offsetParent?.getBoundingClientRect();
      const top = Math.max(rect.top - (offsetRect?.top || 0), 0);
      const left = Math.max(rect.left - (offsetRect?.left || 0), 0);
      const input = document.createElement('input');
      input.setAttribute('name', 'hl_video_controller');
      input.setAttribute('type', 'number');
      input.setAttribute('step', '0.2');
      input.setAttribute('min', '0.2');
      input.style.cssText = `position: absolute; z-index: 9988; opacity: 0.3; width: 50px; height: 20px; top: ${top}px; left: ${left}px;`;
      // 设置初始值
      input.value = video.playbackRate !== 1 ? video.playbackRate.toFixed(2) : videoSpeed;
      video.playbackRate = Number(input.value);
      let newSpeed = video.playbackRate;
      video.addEventListener('loadeddata', async () => {
        // 视频地址变化时
        // console.log('视频数据已加载:', videoElement.src);
        await changeEvt(newSpeed);
      });
      input.addEventListener('change', async (evt) => {
        newSpeed = Number(evt.target.value);
        await changeEvt(newSpeed);
      });
      video.parentElement.insertBefore(input, video.parentElement.firstChild);
      return input;
    }
    document.querySelectorAll('video').forEach(item => {
      const input = initCtrl(item);
      input.parentElement.addEventListener('mouseenter', () => {
        input.style.display = 'block';
      });
      input.parentElement.addEventListener('mouseleave', () => {
        input.style.display = 'none';
      });
    });
  },
  modalBs: function ({
    content,
    onOpen = () => {}, onClose = () => {},
  }) {
    const modalTemp = `
      <div class="modal fade" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-lg" role="document">
          <div class="modal-content">
          </div>
        </div>
      </div>
    `;
    const css = `
      .fade {
        opacity: 0;
        transition: opacity .15s linear;
      }
      .fade.in {
        opacity: 1;
      }
      .modal-open {
        overflow: hidden;
      }
      .modal {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 1050;
        display: none;
        overflow: hidden;
        outline: 0;
      }
      .modal.fade .modal-dialog {
        transition: transform .3s ease-out;
        transform: translate(0, -25%);
      }
      .modal.in .modal-dialog {
        transform: translate(0, 0);
      }
      .modal-open .modal {
        overflow-x: hidden;
        overflow-y: auto;
      }
      .modal-dialog {
        position: relative;
        width: auto;
        margin: 30px auto;
      }
      .modal-content {
        position: relative;
        background-color: #fff;
        background-clip: padding-box;
        border: 1px solid #999;
        border: 1px solid rgba(0, 0, 0, .2);
        border-radius: 6px;
        outline: 0;
        box-shadow: 0 3px 9px rgba(0, 0, 0, .5);
      }
      .modal-backdrop {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 1040;
        background-color: #000;
      }
      .modal-backdrop.fade {
        opacity: 0;
      }
      .modal-backdrop.in {
        opacity: .5;
      }
      .modal-lg {
        width: 900px;
      }
    `;
    this.injectStyles(css);
    const modalWrapper = document.createElement('div');
    modalWrapper.innerHTML = modalTemp;
    const modal = modalWrapper.querySelector('.modal');
    document.body.appendChild(modalWrapper);
    modal.addEventListener('click', (evt) => {
      if (evt.target === evt.currentTarget) {
        toggleModal(false);
      }
    });
    let modalBackdrop;
    const toggleModal = (isOpen) => {
      if (isOpen) {
        modalBackdrop = document.createElement('div');
        modalBackdrop.classList.add('modal-backdrop', 'fade', 'in');
        modal.style = 'display: block;';
        modal.classList.add('in');
        document.body.classList.add('modal-open');
        document.body.append(modalBackdrop);
      } else {
        modal.style = 'display: none;';
        modal.classList.remove('in');
        document.body.classList.remove('modal-open');
        modalBackdrop?.remove();
      }
    };
    let openState = false;
    document.body.addEventListener('dblclick', () => {
      openState = !openState;
      toggleModal(openState);
      openState ? onOpen() : onClose();
    });
    modal.querySelector('.modal-content').innerHTML = content;
    return {
      modal,
      toggleModal,
      openState,
    }
  },
  confirm: function (html = '', closeTime = 0) {
    // 原生 alert confirm 框 能显示的 字符数量 较少
    let [res, rej] = []
    const promise = new Promise((resolve, reject) => {
      [res, rej] = [resolve, reject];
    });
    // console.log('[res, rej]: ', [res, rej]);
    const container = document.createElement('div');
    container.id = 'hl_alert';
    container.style.cssText = 'display:block; position:fixed; z-index:999; top:50%; left:50%; transform:translate(-50%, -50%); max-width: 90%; background-color:white; padding:20px; border:1px solid black;';
    container.style.display = 'block';
    const content = document.createElement('div');
    content.innerHTML = html;
    const footer = document.createElement('div');
    footer.addEventListener('click', (evt) => {
      if (evt.target.id == 'ok') {
        res(true);
      }
      if (evt.target.id == 'cancel') {
        res(false);
        // rej(false);
      }
      // container.style.display = 'none';
      container.remove();
    });
    footer.innerHTML = `
    <button id="ok">确定</button>
    <button id="cancel">取消</button>
    `
    container.appendChild(content);
    container.appendChild(footer);
    if (closeTime) {
      setTimeout(() => {
        container.remove();
      }, closeTime);
    }
    if (!document.querySelector(`#${container.id}`)) {
      document.body.appendChild(container);
    }
    return promise;
  },
  // 双击事件 被 选中 文字占用，这里实现三击事件
  addTripleClickEvent: function (element, callback, timeout = 500) {
    if (!element || typeof callback !== 'function') {
      throw new Error('请提供有效的元素和回调函数');
    }
    let clickCount = 0;
    let clickTimer = null;
    element.addEventListener('click', () => {
      clickCount++;
      // 如果是第一次点击，启动一个定时器
      if (clickCount === 1) {
        clickTimer = setTimeout(() => {
          clickCount = 0;
          clickTimer = null;
        }, timeout);
      }
      // 如果达到三击，触发回调
      if (clickCount === 3) {
        clearTimeout(clickTimer);
        clickCount = 0;
        clickTimer = null;
        callback();
      }
    });
  },
  resizer: function (dragerXSelctor = '#resizerX', leftEleSelctor = '#sideIframe') {
    // https://stackoverflow.com/a/58965134/2190503
    // https://stackoverflow.com/a/33523184/2190503
    // 左右拖动 设置左边元素宽度
    const dragerX = document.querySelector(dragerXSelctor);
    const leftEle = document.querySelector(leftEleSelctor);
    if (!dragerX || !leftEle) {
      return;
    }
    const mousemove = (evt) => {
      // return;
      leftEle.style.width = `${evt.pageX}px`;
    };
    dragerX.onmousedown = function () {
      document.documentElement.addEventListener('mousemove', doDrag, false);
      document.documentElement.addEventListener('mouseup', stopDrag, false);
    }
    const doDrag = function (evt) {
      if (evt.which != 1) {
        console.log("mouseup");
        stopDrag(evt);
        return;
      }
      // 解决 拖动元素内部 有 iframe 时 拖动卡顿 问题
      document.querySelectorAll('iframe').forEach(item => {
        item.style.pointerEvents = 'none';
      });
      mousemove(evt);
    }
    const stopDrag = async function (evt) {
      // console.log("stopDrag(evt)");
      document.documentElement.removeEventListener('mousemove', doDrag, false);
      document.documentElement.removeEventListener('mouseup', stopDrag, false);
      document.querySelectorAll('iframe').forEach(item => {
        item.style.pointerEvents = 'auto';
      });
      const saveWidth = `${leftEle.offsetWidth / (window.innerWidth - 12) * 100}%`;
      await hl_utils.setStorage({ hl_other_sideWidth: saveWidth });
    }
  },
  createBtn: function(txt = '', clickFn = async () => {}) {
    const btn = document.createElement('button');
    btn.innerHTML = txt;
    btn.addEventListener('click', clickFn);
    return btn;
  },
  // 扩展控制条: native 命令走 sendNativeMessage, tabs 操作走 runtime.sendMessage
  // hl_utils.extControls('#extControls') / hl_utils.extControls({ mount: document.body })
  extControls: function (arg) {
    const self = this;
    const mount = arg?.mount ?? arg;
    const container = typeof mount === 'string' ? document.querySelector(mount) : mount;
    if (!container) {
      return;
    }
    this.injectStyles(`
      .hl-ext-controls {
        display: flex;
        align-items: center;
        margin: 5px 0;
        button {
          margin-left: 8px;
          font-size: 12px;
          border: 1px solid #eee;
          cursor: pointer;
          background: transparent;
        }
      }
    `);
    const cmdTips = {
      whistle: `<div>用法: w2 start/restart; 使用 chrome omega 插件 配置 Server 127.0.0.1 Port: 8899
        <a href="http://127.0.0.1:8899" target="_blank">规则配置</a>
        <a href="https://github.com/avwo/whistle" target="_blank">文档</a></div>`,
      'top-kill': `<div>重启电脑查看 ps aux | grep ttyd</div>`,
    };
    const dealRes = (res, tip) => {
      if (res || tip) {
        self.confirm(`${tip ?? ''}<pre>${JSON.stringify(res, null, 2)}</pre>`);
      }
    };
    const nativeCmd = async (message) => {
      dealRes(await hl_utils.sendNativeMessage(message), cmdTips[message]);
    };
    const extCmd = async (msg) => {
      if (!chrome?.runtime?.id) {
        self.confirm('需要 Chrome 扩展环境');
        return;
      }
      dealRes(await chrome.runtime.sendMessage(msg));
    };
    const btns = [
      // ['重载tab', () => extCmd({ action: 'reloadTabs' })],
      // ['刷新所有tabs', () => extCmd({ action: 'reloadTabs', reloadTabsAll: true })],
      ['top', () => nativeCmd('top')],
      ['top-kill', () => nativeCmd('top-kill')],
      ['系统代理', () => nativeCmd('openMacConfig')],
      ['no_proxy', () => nativeCmd('no_proxy')],
      ['company', () => nativeCmd('company')],
      ['clash', () => nativeCmd('clash')],
      ['whistle', () => nativeCmd('whistle')],
    ];
    const wrapper = document.createElement('div');
    wrapper.className = 'hl-ext-controls';
    btns.forEach(([txt, fn]) => wrapper.appendChild(self.createBtn(txt, fn)));
    container.appendChild(wrapper);
  },
};

const hl_fileUtils = {
  downloadBase64File: function (base64String, fileName) {
    // const linkSource = `data:${contentType};base64,${base64Data}`;
    const downloadLink = document.createElement("a");
    downloadLink.href = base64String;
    downloadLink.download = fileName || this.getNow() + '.jpeg';
    downloadLink.click();
  },
  requestPersistentStorage: async function () {
    try {
      navigator.storage.estimate().then(estimate => {
        console.log(`已使用存储空间: ${estimate.usage}`);
        console.log(`可用存储空间: ${estimate.quota}`);
      }).catch((promiseError) => {
        // promise error 不会被外边 try catch 拦截
        console.log('log promiseError: ', promiseError);
      });
      const isPersisted = await navigator.storage.persisted();
      if (!isPersisted) {
        const result = await navigator.storage.persist();
        if (result) {
          console.log("持久化权限已授予");
        } else {
          console.log("持久化权限请求被拒绝");
        }
      } else {
        console.log("持久化权限已经启用");
      }
    } catch (error) {
      console.log('log error navigator.storage: ', error);
    }
  },
  // 打开或创建一个 IndexedDB 数据库
  openDatabase: async function (dbName = 'fileHandlesDB', dbTable = 'fileHandles') {
    return new Promise((resolve, reject) => {
      try {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          db.createObjectStore(dbTable, { keyPath: "id" });
        };
        request.onsuccess = (event) => {
          const db = event.target.result;
          const transaction = db.transaction(dbTable, 'readwrite');
          const objectStore = transaction.objectStore(dbTable);
          resolve([objectStore, transaction, db]);
          // transaction.oncomplete = function() {
          // }
        };
        request.onerror = (event) => {
          console.error('打开数据库出错：', event.target.error);
          reject(event.target.error);
        };
      } catch (error) {
        console.log('log error indexedDB: ', error);
      }
    });
  },
  fileReader: async function (fileArg, streamRead) {
    try {
      let file = fileArg;
      if (!file) {
        // 注意: showOpenFilePicker() getFile() createWritable() 这几个函数、都需要调用， chrome 才会弹出授权操作文件的弹框
        const [fileHandle] = await window.showOpenFilePicker();
        file = await fileHandle.getFile();
      }
      if (!streamRead) {
        const contents = await file.text();
        // console.log('contents: ', contents);
        return contents;
      } else {
        await streamReader(file);
      }
    } catch (err) {
      console.error("fileReader 报错", err);
    }
    async function streamReader(file) {
      // 按块读取文件的方式，特别适合处理大文件时逐步读取，避免一次性读取整个文件占用太多内存
      const reader = file.stream().getReader();
      let decoder = new TextDecoder(); // 用于解码文本数据
      let { done, value } = await reader.read();
      while (!done) {
        // 将二进制数据转换为文本
        let chunk = decoder.decode(value, { stream: true });
        console.log('读取的块:', chunk);
        ({ done, value } = await reader.read());
      }
    }
  },
  // FileHandle 需要通过 IndexedDB 来存储
  fileOpt: function () {
    const self = this;
    const saveFileHandle = async (id, fileHandle, filePath) => {
      if (!id || !fileHandle) {
        return;
      }
      const [store] = await self.openDatabase();
      const request = store.put({ id, fileHandle, filePath });
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
      });
    }
    const getFileHandle = async (id) => {
      const [store] = await self.openDatabase();
      const request = id ? (await store.get(id)) : (await store.getAll());
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
      });
    }
    const deleteFileHandle = async (id) => {
      const [store] = await self.openDatabase();
      const request = id ? (await store.delete(id)) : (await store.clear());
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
      });
    }
    return { saveFileHandle, getFileHandle, deleteFileHandle };
  },
  // js处理本地文件
  // https://stackoverflow.com/questions/14446447/how-to-read-a-local-text-file-in-the-browser
  // https://developer.chrome.com/docs/capabilities/web-apis/file-system-access
  filesOpt: async function (updateFileList = () => {}, filePaths = [
    ['.zshrc', '/Users/hua/.zshrc'],
  ]) {
    await this.requestPersistentStorage();
    const { saveFileHandle, getFileHandle, deleteFileHandle } = this.fileOpt();
    let fileHandles = [];
    let currentFileIndex = -1;

    const readFiles = async () => {
      const allFiles = await getFileHandle();
      console.log('log allFiles: ', allFiles);
      fileHandles = await Promise.all(allFiles.map(async ({ id, fileHandle, filePath }) => {
        return {
          name: id,
          handle: fileHandle,
          filePath,
        };
      }));
    };
    const writeFiles = async () => {
      await deleteFileHandle();
      const fileData = await Promise.all(fileHandles.map(async ({ name, handle, filePath }) => {
        await saveFileHandle(name, handle, filePath);
        return name
      }));
    };
    const clearFiles = async () => {
      if (window.confirm('确认清空吗')) {
        await deleteFileHandle();
        fileHandles = [];
        updateFileList();
      }
    };

    const openFile = async () => {
      try {
        // 文件路径属于用户系统的敏感信息 获取不到
        const picker = await window.showOpenFilePicker();
        const [fileHandle] = picker;
        if (!fileHandles.some(fh => fh.name === fileHandle.name)) {
          const filePath = filePaths?.find(item => item[0] === fileHandle.name)?.[1];
          fileHandles.push({
            name: fileHandle.name,
            handle: fileHandle,
            filePath,
          });
        } else {
          console.log('已存在同名文件，可以先删除再添加');
        }
        await writeFiles();
        updateFileList();
      } catch (err) {
        console.error('无法打开文件:', err);
      }
    };
    const saveCurrentFile = async (target) => {
      if (currentFileIndex < 0 || currentFileIndex >= fileHandles.length) {
        alert('请选择要保存的文件');
        return;
      }
      const handle = fileHandles[currentFileIndex].handle;
      if (!handle) {
        alert('该文件不可用');
        return;
      }
      try {
        const writable = await handle.createWritable();
        await writable.write(target);
        await writable.close();
        alert('文件已保存');
      } catch (err) {
        console.error('无法保存文件:', err);
      }
    };

    return {
      readFiles, writeFiles, fileHandles, currentFileIndex,
      openFile, saveCurrentFile, clearFiles,
    };
  },
};
// <div id="editLocalFiles"></div>
/*
document.querySelector('#editLocalFiles').innerHTML = `
<h3>编辑保存本地文件</h3>
<div>
  <button id="ofileEle">打开新文件</button>
  <button id="sfileEle">保存文件</button>
  <button id="cfileEle">清空</button>
</div>
<div>文件列表: <span id="fileList"></span></div>
<div class="editor">
  <div id="filePath"></div>
  <textarea id="fileContent" placeholder="文件内容将显示在此处"></textarea>
</div>
`;
function updateFileList() {
  const ulListDate = fileHandles.map(item => ({
    text: item.name,
    onClick: async (index) => {
      currentFileIndex = index;
      const { handle, filePath } = fileHandles[index] || {};
      if (!handle) {
        alert('该文件不可用');
        return;
      }
      try {
        const fileContent = await hl_utils.fileReader(await handle.getFile());
        document.getElementById('fileContent').value = fileContent;
        document.getElementById('filePath').innerHTML = `<a>${filePath}</a>`
      } catch (err) {
        console.error('无法加载文件内容:', err);
      }
    },
    onClose: async (index) => {
      fileHandles.splice(index, 1);
      await writeFiles();
      updateFileList();
    },
  }));
  const fileList = document.querySelector('#fileList');
  fileList.innerHTML = '';
  hl_utils.ulList(ulListDate, fileList);
}
*/
// const {
  // readFiles, writeFiles, fileHandles, currentFileIndex,
  // openFile, saveCurrentFile, clearFiles,
// } = await hl_fileUtils.filesOpt(updateFileList);
// await readFiles();
// updateFileList();
// document.querySelector('#ofileEle').addEventListener('click', openFile);
// document.querySelector('#sfileEle').addEventListener('click', () => saveCurrentFile(document.getElementById('fileContent').value));
// document.querySelector('#cfileEle').addEventListener('click', clearFiles);

const hl_commonUtils = {
  asyncMap: async function (arr, callback = async () => {}) {
    const res = await Promise.all(arr.map(async (item, index) => {
      try {
        return await callback(item, index);
      } catch (error) {
        return { error };
      }
    }));
    return res;
  },
  getNow: () => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}_${now.getHours()}-${now.getMinutes()}`;
  },
  sleep: (ms) => new Promise(resolve => {
    setTimeout(resolve, ms);
  }),
  jsonParse: function (objStr) {
    let res;
    try {
      res = JSON.parse(objStr);
    } catch (error) {
      console.log('JSON.parse error: ', error);
    }
    return res;
  },
  debounce: (fn, delay) => {
    var timer = null;
    return function() {
      var context = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function() {
        fn.apply(context, args);
      }, delay);
    };
  },
  compareUrl: function (ua, ub, defaultOptions = {}) {
    const options = {
      matchOrigin: false,
      matchOriginPathname: false,
      ...defaultOptions,
    }
    const urla = new URL(ua);
    const urlb = new URL(ub);
    if (options.matchOrigin) {
      return urla.origin === urlb.origin;
    } else if (options.matchOriginPathname) {
      return urla.origin === urlb.origin && urla.pathname === urlb.pathname;
    }
    return ua = ub;
  },
  // get local ip https://github.com/dlo83/local-ip-chrome-extension
  // 在 chrome 插件页面, ip 显示是 192.168.64.1 是正常的.
  // 在 普通的本地 server 页面, 比如 http://localhost/index.html ip 显示是 http://75969d96-5f31-4cd2-b75c-b6a8f9a32258.local 是"异常"的. 因为 浏览器的 隐私保护机制, 隐藏真实 IP 防止指纹追踪. 可以设置 chrome://flags/#enable-webrtc-hide-local-ips-with-mdns 中 禁用 mDNS 隐藏.
  // 在浏览器中，无法可靠地获取真实局域网 IP，这是出于安全和隐私的正当限制.
  getLocalIPs: () => new Promise((resolve, reject) => {
    var ips = [];
    var RTCPeerConnection = window.RTCPeerConnection || window.webkitRTCPeerConnection;
    var pc = new RTCPeerConnection({ iceServers: [] });
    pc.createDataChannel('');
    pc.onicecandidate = function (e) {
      if (!e.candidate) { // Candidate gathering completed.
        pc.close();
        resolve(ips);
        return;
      }
      console.log('Full candidate:', e.candidate.candidate);
      var ip = /^candidate:.+ (\S+) \d+ typ/.exec(e.candidate.candidate)[1];
      if (ips.indexOf(ip) == -1) // avoid duplicate entries (tcp/udp)
        ips.push(ip);
    };
    pc.createOffer(function (sdp) {
      pc.setLocalDescription(sdp);
    }, function onerror() { reject('getLocalIPs error') });
  }),
  readClipboardText: async () => {
    // https://github.com/extend-chrome/clipboard/blob/master/src/index.ts
    const readText = () => new Promise((resolve, reject) => {
      // Create hidden input to receive text
      const el = document.createElement('textarea');
      el.value = 'before paste';
      document.body.append(el);
      el.select();
      const success = document.execCommand('paste');
      // console.log('document.execCommand result: ', success);
      const text = el.value;
      el.remove();
      if (!success) reject(new Error('Unable to read from clipboard'));
      resolve(text);
    });
    const writeText = (text) => new Promise((resolve, reject) => {
      // Create hidden input with text
      const el = document.createElement('textarea')
      el.value = text
      document.body.append(el)
      // Select the text and copy to clipboard
      el.select()
      const success = document.execCommand('copy')
      el.remove()
      if (!success) reject(new Error('Unable to write to clipboard'))
      resolve(text)
    });
    let text = '';
    try {
      if (chrome?.clipboard) {
        // https://developer.chrome.com/docs/extensions/reference/clipboard/
        // https://developer.chrome.com/docs/apps/reference/clipboard
        // chrome app 里可以获取 clipboard 但插件里不支持
        // chrome.clipboard.onClipboardDataChanged.addListener
        text = await chrome.clipboard.readText();
        console.log('clipboard: ', text);
      }
      if (!text) {
        // DOMException: Document is not focused.
        text = await navigator.clipboard.readText();
        console.log('clipboard from navigator: ', text);
      }
    } catch (error) {
      console.log('hl readClipboardText custom', error);
      text = await readText();
    } finally {
      console.log('hl readClipboardText finally', text);
    }
    // console.log('hl readClipboardText', text);
    return text;
  },
  ajax: function (url, { success }) {
    var xhr = new XMLHttpRequest();
    xhr.onload = function() {
      if (xhr.status >= 200 && xhr.status < 400) {
        const resp = xhr.responseText;
        // console.log('log resp: ', resp);
        success?.(resp);
      }
    };
    xhr.open('GET', url, true);
    xhr.send();
  },
};

const hl_chromeUtils = {
  // 判断 popup.html 页面是在 浏览器扩展弹窗里打开 or 是独立的 tab 页面打开
  isPopup: async function () {
    // 通过 outerWidth outerHeight 可以判断
    // console.log('log window: ', window.opener, window.location.href);
    // console.log('log window: ', window.outerWidth, window.outerHeight);
    // 通过 manifest.json 里设置参数 可以判断
    // "action": {
    //   "default_popup": "i-popup.html?context=popup",
    // },
    const urlParams = new URLSearchParams(window.location.search);
    const context = urlParams.get('context');
    // console.log('log context: ', context);
    const inPopup = context === 'popup';
    return inPopup;
  },
  sendNativeMessage: (() => {
    let port = null;
    function connect(name) {
      // 双向通信
      port = chrome.runtime.connectNative(name);
      port.onMessage.addListener((message) => {
        console.log('Received message from native: ', message);
      });
      port.onDisconnect.addListener((p) => {
        console.log('Disconnected', chrome.runtime.lastError);
        port = null;
      });
    }
    async function sendMessage(message, content) {
      // 单向通信
      let response;
      try {
        response = await chrome.runtime.sendNativeMessage('a_sh_nm', {
          message,
          content,
        });
        console.log('sendNativeMessage 接收到消息:', response);
      } catch (error) {
        console.log('sendNativeMessage error: ', error, error.name);
        response = { code: '304', error: chrome?.runtime?.id ? error.message : '需要 Chrome 扩展环境' };
      }
      return response;
      connect('a_sh_nm');
      port.postMessage({ message });
    }
    return sendMessage;
  })(),
  getCurTab: async function () {
    const [curTab] = await chrome.tabs.query({ active: true });
    return { ...curTab };
  },
  // 检测 url 对应的 tab ，如果不存在 则创建，如果存在 则 reload 激活，并轮询获得网页 loaded 状态
  createOrUpdateTab: async (targetUrl, strictMatch = fasle) => {
    // url 相同或只是 origin-pathname 相同 hl_utils.compareUrl
    // 如果 url 里含有 #xxx 则 匹配不到
    // const tabs = await chrome.tabs.query({ url: ['',''] });
    // 'chrome-extension://kafpfdegkmheageeldelgnnkegpkbpca/blank.html' can't be query. 比如 chrome://newtab/
    const tabs = await chrome.tabs.query({});
    let targetTab = tabs.find((tab) => {
      return new URL(tab.url).hostname === new URL(targetUrl).hostname;
    });
    if (!targetTab) {
      targetTab = await chrome.tabs.create({ url: targetUrl, active: true });
    } else {
      if (strictMatch && targetTab.url !== targetUrl) {
        console.log('log before update targetId: ', targetTab.id);
        // 注意：update 后，产生了新的 tab 信息
        targetTab = await chrome.tabs.update(targetTab.id, { url: targetUrl },
          // 如果有回调，await 返回值为 undefined
          // function (updatedTab) {
          //   console.log('log updatedTab: ', updatedTab);
          //   const intervalId = setInterval(() => {
          //     chrome.tabs.get(updatedTab.id, function (tab) {
          //       console.log('log tab: ', tab);
          //       if (tab.pendingUrl === tab.url || tab.url == targetUrl) {
          //         console.log('Navigation completed!');
          //         clearInterval(intervalId);
          //       }
          //     });
          //   }, 50);
          // }
        );
        console.log('log after update targetId: ', targetTab?.id);
      } else {
        // status complete 只表示 页面 初始化完成 但页面内容的资源可能没有 onload
        // chrome.tabs.reload 和 update 很快会结束，指的是 tab 的变化、跟页面内容无关
        // 注意，如果先调用了 update 不应该再立即调用 reload
        console.log('log tabs.reload: ', tabs.reload);
        await chrome.tabs.reload(targetTab.id);
      }
    }
    console.log('log tab status: ', targetTab.status);
    if (targetTab.status !== 'complete') {
      await new Promise(resolve => {
        let interval;
        interval = setInterval(() => {
          chrome.tabs.get(targetTab.id, function (tab) {
            if (chrome.runtime.lastError) {
              console.log('log lastError.message: ', chrome.runtime.lastError.message);
              clearInterval(interval);
              return;
            }
            console.log('log targetTab.status setInterval: ',
              targetTab.id === tab.id, targetTab.status, tab.status);
            if (tab.status === 'complete') {
              clearInterval(interval);
              targetTab = tab;
              interval = null;
              resolve();
            }
          });
        }, 500);
        setTimeout(() => {
          // 超时清除
          console.log('log timeout clearInterval: ', interval);
          if (interval) {
            clearInterval(interval);
            resolve();
          }
        }, 60000);
      });
    }
    console.log('log targetTab return: ', targetTab);
    return targetTab;
  },
  // 如果在 popup 页面 调用 tabs.remove /
  // 会立即关闭，不能再运行后续代码，所以逻辑要放到 background 里
  reCreateTabsDelay: async (urls = []) => {
    const tabsAll = await chrome.tabs.query({});
    const tabs = tabsAll.filter(tab => urls.includes(tab.url));
    // const tabs = await chrome.tabs.query({ url: urls });
    // console.log('tabs: ', tabs);
    await chrome.tabs.remove(tabs.map(tab => tab.id));
    setTimeout(async () => {
      urls?.forEach(url => {
        chrome.tabs.create({ url, pinned: true });
      });
    }, 500);
  },
  reloadTabs: async (curTab) => {
    // 定时销毁和刷新页面 (解决 循环登录、被墙网站 问题) 有时因为 登录状态检测 等循环调用、导致页面假死状态，这时使用 discard 不起作用，调用 reload 也不执行。
    // 当页面本身有问题时、跟 tab 的状态无关，即这里 tab 的 url 和 status complete 都正常，discarded 也为 false，使用 chrome.tabs.discard/reload 也不解决问题。
    // await chrome.tabs.discard(curTab.id);
    // await chrome.tabs.reload();
    if (curTab) {
      const { index, active, url, pinned } = curTab;
      // await chrome.tabs.duplicate(curTab.id);
      await chrome.tabs.remove(curTab.id);
      await chrome.tabs.create({ index, active, url, pinned });
    } else {
      // 刷新所有页面
      const tabsAll = await chrome.tabs.query({});
      tabsAll.forEach((tab) => {
        chrome.tabs.reload(tab.id);
      });
    }
  },
  // 创建新窗口, 默认先移除已存在的 popup 类型窗口
  // url 支持字符串或字符串数组(打开多个 tab)
  createWindow: async function ({
    url = 'https://google.com',
    type = 'popup',
    focused = true,
    left = 120, top = 20, width = 400, height = 600,
    removeExist = true,
    updateOpts = { drawAttention: true, top: 0, left: 0 },
  } = {}) {
    if (removeExist) {
      const winds = await chrome.windows.getAll();
      winds.forEach(win => {
        if (win.type === 'popup') {
          chrome.windows.remove(win.id);
        }
      });
      console.log('log winds: ', winds);
    }
    // state: 'fullscreen' 等更多配置参考 chrome.windows.create
    const wind = await chrome.windows.create({ url, type, focused, left, top, width, height });
    console.log('log wind: ', wind);
    await hl_utils.sleep(200);
    let result = wind;
    if (updateOpts) {
      // 在 macOS 上, 延时修改 窗口位置 才能有效.
      result = await chrome.windows.update(wind.id, updateOpts);
    }
    return result;
  },
  // <a href="https://x.com">x</a>
  // <a href="chrome://settings/system">chrome</a>
  // aEle.addEventListener('click', openUrl);
  // 协议是 chrome 开头 使用 chrome api 打开, 否则是否 window.open
  openUrl: async function ({ href, target }) {
    if (!href) {
      return;
    }
    // target="_blank|_self|_parent|_top|framename"
    // 如果 href 里的 & 号被转义, 使用 window.open();  window.location.href = ; 都不行 chrome.tabs.create 可行
    const url = href;
    if (url.startsWith('chrome')) {
      const curTab = await this.getCurTab();
      target === '_blank' ?
        // chrome.tabs.create({ url })
        chrome.tabs.create({ index: curTab.index + 1, url })
        : chrome.tabs.update({ url });
    } else {
      target === '_blank' ? window.open(url) : location.href = url;
    }
  },
  getCookies: async function (domain) {
    if (!domain) {
      const curTab = await this.getCurTab();
      domain = new URL(curTab.url).hostname;
    }
    const cookies = await chrome.cookies?.getAll({ domain });
    console.log('log cookies: ', cookies);
  },
  // 获取 chrome 收藏夹数据
  getBookmarks: async function () {
    const bookmarkTreeNodes = await chrome.bookmarks?.getTree();
    const topSites = await chrome.topSites?.get();
    console.log('chrome bookmarkTreeNodes', bookmarkTreeNodes);
    console.log('chrome topSites', topSites);
    return { bookmarkTreeNodes, topSites };
  },
  // 使用 chrome 收藏夹数据, 生成 dom 元素
  createTreeDom: function () {
    /*
    dumpTreeNodes([
      { "id": "21", "parentId": "1", "title": "Bookmarks", "url": "chrome://bookmarks/"
      },
      { "id": "8", "index": 1, "parentId": "1", "title": "Gmail", "url": "https://mail.google.com/mail/u/0/#inbox"
      },
      {
        "children": [
          {
            "id": "29", "parentId": "28", "title": "搜索 - Microsoft 必应",
            "url": "https://cn.bing.com/?scope=web"
          },
          {
            "id": "30", "parentId": "28", "title": "明日高考，志在必赢 - 搜索",
            "url": "https://cn.bing.com"
          }
        ],
        "id": "28", "parentId": "1", "title": "aa"
      },
      { "id": "18", "parentId": "1", "title": "需求·x", "url": "https://baidu.com" }
    ]);
    */
    // 2022-01-16 from https://github.com/GoogleChrome/chrome-extensions-samples/blob/main/mv2-archive/api/bookmarks/basic/popup.js
    function dumpNode(bookmarkNode, clsArg = '') {
      if (bookmarkNode.title) {
        // html 0宽字符: U+200B  U+200C  U+200D   U+FEFF  &zwnj;&ZeroWidthSpace;&#xFEFF
        let formatTitle = bookmarkNode.title
          // todo 有问题
          // .replace(/[\u200B-\u200D\uFEFF]/g, '')
        // console.log('unicode', formatTitle, formatTitle.length, formatTitle.charAt(0));
        // formatTitle = $('<div />').html(formatTitle).html().replace(/\u200C/g, '');
        // formatTitle.split('').forEach(console.log);
        formatTitle = [...formatTitle].map((item, idx) => {
          // console.log(formatTitle.charCodeAt(idx))
          const unicodeZeroSpaces = [8203, 8204, 8205, 8236, 8288, 8289, 8290, 8291, 8292, 65279];
          if (unicodeZeroSpaces.includes(formatTitle.charCodeAt(idx))) {
            return '';
          }
          return item;
        }).join('');
        // console.log('formatTitle', formatTitle);
        if (formatTitle.length > 60) {
          formatTitle = formatTitle.substring(0, 60) + '...';
        }
        var anchor = document.createElement('a');
        if (bookmarkNode.url) {
          anchor.setAttribute('href', bookmarkNode.url);
        }
        const folderSvg = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0iIzQyODVGNCI+PHBhdGggZD0iTTIwIDZoLThsLTItMkg0Yy0xLjEgMC0xLjk5LjktMS45OSAyTDIgMThjMCAxLjEuOSAyIDIgMmgxNmMxLjEgMCAyLS45IDItMlY4YzAtMS4xLS45LTItMi0yem0wIDEySDRWOGgxNnYxMHoiLz48L3N2Zz4=';
        // chrome://bookmarks 打开控制台 查找文件夹图标 chrome://bookmarks/images/folder_open.svg
        const iconUrl = bookmarkNode.url ? chrome?.runtime?.getURL(`_favicon/?pageUrl=${bookmarkNode.url}`) ?? folderSvg : folderSvg;
        anchor.setAttribute('title', bookmarkNode.title);
        // anchor.setAttribute('target', '_blank');
        anchor.innerHTML = `<img src="${iconUrl}" />${formatTitle}`;
      }
      // console.log('bookmarkNode.title', bookmarkNode.title, bookmarkNode.children);
      var li = document.createElement(bookmarkNode.title ? 'li' : 'div');
      li.append(anchor);
      if (bookmarkNode?.children?.length) {
        const cls = `${clsArg}-${bookmarkNode.parentId}-${bookmarkNode.id}`;
        li.append(dumpTreeNodes(bookmarkNode.children, cls));
      }
      return li;
    }
    function dumpTreeNodes(bookmarkNodes, cls = 'root') {
      const ulEle = document.createElement('ul');
      ulEle.className = cls;
      var i;
      for (i = 0; i < bookmarkNodes.length; i++) {
        ulEle.append(dumpNode(bookmarkNodes[i], cls));
      }
      return ulEle;
    }
    return { dumpTreeNodes };
  },
  /*
  // pacRule.pac 文件内容
  function FindProxyForURL(url, host) {
    // SwitchyOmega https://github.com/gfwlist/gfwlist
    // var currentTime = new Date();
    // var hour = currentTime.getHours();
    // if (hour >= 9 && hour < 17) {
    //   // 在工作时间内
    //   if (shExpMatch(url, "http://internal.example.com/*")) {
    //     return "DIRECT";
    //   } else {
    //     return "PROXY proxy.example.com:8080";
    //   }
    // } else {
    //   // 非工作时间
    //   return "DIRECT";
    // }
    if (dnsDomainIs(host, ".company.net")
    || dnsDomainIs(host, ".company1.net")
    ) {
      return "SYSTEM";
    }
    if (dnsDomainIs(host, ".google.com")) {
      return "PROXY 127.0.0.1:7890";
    }
    return "DIRECT";
  }
  */
  setChromeProxy: async (curTab) => {
    const fixedConfig = {
      mode: 'fixed_servers',
      rules: {
        bypassList: ['127.0.0.1', '[::1]', 'localhost'],
        singleProxy: {
          host: '127.0.0.1', port: 7890, scheme: 'http',
        },
      },
    };
    const proxyConfig = await chrome.proxy.settings.get({'incognito': false});
    console.log('chrome.proxy proxyConfig', proxyConfig);
    const proxyOn = proxyConfig.value.mode === 'system';
    if (proxyOn) {
      const pacScript = storage.hl_other_pacScript || {
        "url": "./pacRule.pac",
        // "data": ""
      };
      await chrome.proxy.settings.set({
        value: { mode: 'pac_script', pacScript },
        scope: 'regular',
      });
    } else {
      await chrome.proxy.settings.clear({});
    }
    return proxyOn;
  },
  omnibox: ({ onEnterOrCancel = () => {} }) => {
    let cacheText = '';
    let langArg = '';

    // 覆盖 生僻字 / 扩展区
    const hasCh = (str) => /[\u3400-\u4DBF\u4E00-\u9FFF]/.test(str);
    // const hasCh = (str) => /[\u4e00-\u9fa5]/.test(str);

    // 在地址栏调用 Google 翻译 API 直接搜索
    const suggestFn = (text, suggest) => {
      if (text.length <= 1) {
        suggest([]);
        return;
      }
      langArg = hasCh(text) ? '&sl=zh-CN&tl=en': '&sl=en&tl=zh-CN';
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&q=${text}${langArg}`)
        .then((response) => response.json())
        .then((data) => {
          const resAry = data?.[0]?.[0];
          if (resAry?.length) {
            suggest([{
              content: `${resAry?.[1]} | ${resAry?.[0]}`,
              deletable: true,
              description: `<dim>源: ${resAry?.[1]} 目标:</dim> <match>${resAry?.[0]}</match> <url>chrome://newtab</url>`
            }]);
          }
        });
    };
    const changeDelay = hl_commonUtils.debounce(suggestFn, 300);
    chrome.omnibox.setDefaultSuggestion({
      description: '使用 google api 做翻译'
    });
    chrome.omnibox.onInputChanged.addListener((text, suggest) => {
      // console.log('change', text);
      cacheText = text;
      return changeDelay(text, suggest);
    });
    chrome.omnibox.onInputCancelled.addListener(() => {
      // console.log('onInputCancelled', cacheText);
      if (cacheText.trim().length) {
        void onEnterOrCancel(cacheText, langArg);
      }
    });
    chrome.omnibox.onInputEntered.addListener(() => onEnterOrCancel(cacheText, langArg));
    chrome.omnibox.onDeleteSuggestion.addListener((text) => {
      // console.log('onDeleteSuggestion', text, cacheText);
    });
    chrome.omnibox.onInputStarted.addListener((text) => {
      // console.log('onInputStarted', text, cacheText);
    });

  },
};

const hl_utils = {
  ...hl_commonUtils,
  ...hl_fileUtils,
  ...hl_uiUtils,
  ...hl_chromeUtils,
  // chrome storage 的保存内容可以是对象
  // setStorage({ hl_savedData: obj }, false);
  setStorage: async function (kv, isSync = true) {
    if (!chrome?.storage?.local) {
      Object.keys(kv).forEach(key => {
        if (typeof kv[key] === 'object') {
          localStorage.setItem(key, JSON.stringify(kv[key]));
        } else {
          localStorage.setItem(key, kv[key]);
        }
      });
      return;
    }
    // local 最大为 5m sync 最大为8k 超出报错 QUOTA_BYTES_PER_ITEM quota exceeded
    const localRes = await chrome.storage.local.set(kv);
    // console.log('local Value is set ', localRes);
    if (isSync) {
      const syncRes = await chrome.storage.sync.set(kv);
    }
    // console.log('sync Value is set ', syncRes);
  },
  // getStorage(null, false);
  // getStorage(['hl_savedData'], false);
  getStorage: async function (keys = null, isSync = true) {
    const self = this;
    if (!chrome?.storage?.local) {
      const res = {};
      Object.keys(localStorage).forEach(key => {
        const resItem = localStorage.getItem(key);
        const parseItem = self.jsonParse(resItem);
        if (parseItem) {
          res[key] = parseItem;
        } else {
          res[key] = resItem;
        }
      });
      return res;
    }
    let res = await chrome.storage.local.get(keys);
    // console.log('local Value is get ', res);
    if (isSync) {
      res = (await chrome.storage.sync.get(keys)) || res;
    }
    // console.log('sync Value is get', res);
    return res;
  },
  removeStorage: async function (keys) {
    if (!chrome?.storage?.local) {
      if (Array.isArray(keys)) {
        keys.forEach(item => {
          localStorage.removeItem(item);
        });
      } else {
        localStorage.removeItem(keys);
      }
      return;
    }
    const localRes = await chrome.storage.local.remove(keys);
    // console.log('local Value is get ', localRes);
    const syncRes = await chrome.storage.sync.remove(keys);
    // console.log('sync Value is get', syncRes);
    return localRes || syncRes;
  },
  cron: function (time, callback = () => {}) {
    let cronLog = '';
    const self = this;
    const defaultTime = 2 * 60 * 60 * 1000;
    function cronFn(time) {
      setTimeout(async () => {
        callback();
        cronLog += `${self.getNow()} cronFn \n`;
        console.log('cronLog: ', cronLog);
        await self.setStorage({ hl_cron: cronLog }, false);
        cronFn(time || defaultTime);
      }, time || defaultTime);
    }
    setInterval(async () => {
      await self.setStorage({ hl_cron: `清除 log ${self.getNow()}` }, false);
    }, 10 * defaultTime);
    return cronFn(time);
  },
};
