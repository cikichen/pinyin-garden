'use strict';
const env=require('./env');env.loading('小兔正在准备冒险…');
const load=name=>new Promise((resolve,reject)=>wx.loadSubpackage({name,success:resolve,fail:reject}));
Promise.all(['art','extra','sound','pinyin','music'].map(load)).then(()=>{env.loadFonts();return require('./shared-game').start()}).catch(e=>{console.error('[Pinyin] startup',e?.stack||e);env.loading('加载失败，请重新编译')});
