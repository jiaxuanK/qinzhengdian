/* ============================================================
   systems/resources.js · 四资源结算
   内部一律浮点，UI 显示时再取整
   ============================================================ */
(function(){
  var KEYS = ['qinZheng', 'jinQian', 'guoJin', 'shengWang'];

  QZD.resources = {
    /* 增加资源（gain 只写存在的键） */
    add: function(gain){
      if(!gain) return;
      var r = QZD.state.resources;
      for(var i = 0; i < KEYS.length; i++){
        var k = KEYS[i];
        if(gain[k]) r[k] += gain[k];
      }
    },

    /* 回收资源，不足则归零（放弃结算用） */
    remove: function(gain){
      if(!gain) return;
      var r = QZD.state.resources;
      for(var i = 0; i < KEYS.length; i++){
        var k = KEYS[i];
        if(gain[k]) r[k] = Math.max(0, r[k] - gain[k]);
      }
    },

    /* 12-06 手动消费保护：花完不能跌破自动保障金（给明日自动营造/攻城留的）。
       只给"手动可选消费"用（珍宝/科举/选秀等）；自动支出仍走 remove 不受限。
       返回 {ok, error}；调用方须先判 ok 再做后续副作用。 */
    spendManual: function(gain){
      if(!gain) return { ok:true };
      var r = QZD.state.resources;
      var reserve = (QZD.config && QZD.config.WORKS && QZD.config.WORKS.MANUAL_RESERVE) || {};
      var keys = ['jinQian','guoJin'];
      for(var i=0;i<keys.length;i++){
        var k = keys[i];
        if(!gain[k]) continue;
        var floor = reserve[k] || 0;
        if((r[k] || 0) - gain[k] + 1e-9 < floor)
          return { ok:false, error:'需为明日自动政务留 ' + floor + ' ' +
            (k === 'jinQian' ? '金' : '国力') + '，现在不能动' };
      }
      this.remove(gain);
      return { ok:true };
    },

    /* 按比例回收 */
    reclaim: function(gain, ratio){
      if(!gain) return;
      var out = {};
      for(var i = 0; i < KEYS.length; i++){
        var k = KEYS[i];
        if(gain[k]) out[k] = gain[k] * (ratio || 0);
      }
      this.remove(out);
    }
  };
})();
