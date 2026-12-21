/* Horta Hero — Fase 8.2A / 8.2A.1: exportação/importação segura (HortaHeroDB v3 + EDU) */
(function () {
  var HH_EXPORT_FORMAT_ID = 'horta-hero-backup';
  var HH_EXPORT_FORMAT_VERSION = 1;
  var HH_LAST_EXPORT_KEY = 'HortaHeroLastExportAt';
  var MAX_BACKUP_BYTES = 5 * 1024 * 1024; /* 5 MB */
  var _hhImportPending = null;
  var _hhImportReading = false;

  function hhSnapshotDB() {
    try { return localStorage.getItem(HH_DB_KEY); } catch (e) { return null; }
  }

  function hhRestoreSnapshot(raw) {
    if (raw == null) return { ok: false, error: 'Snapshot ausente.' };
    try {
      localStorage.setItem(HH_DB_KEY, raw);
    } catch (e) {
      return { ok: false, error: 'Falha ao restaurar snapshot: ' + String(e) };
    }
    var check = null;
    try { check = hhSafeParse(localStorage.getItem(HH_DB_KEY), null); } catch (e2) {
      return { ok: false, error: 'Snapshot gravado mas ilegível.' };
    }
    if (!check || !check.version) return { ok: false, error: 'Snapshot inválido após restauração.' };
    HH = check;
    minhaHorta = HH.plantings;
    userXP = (HH.stats && HH.stats.xp) || 0;
    userCoins = (HH.stats && HH.stats.coins) || 0;
    userCO2 = (HH.stats && HH.stats.co2) || 0;
    return { ok: true };
  }

  function hhIsPlainObject(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x);
  }

  function hhUtf8ByteLength(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str).length;
    }
    var s = String(str);
    var bytes = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) bytes += 1;
      else if (c < 0x800) bytes += 2;
      else if (c >= 0xD800 && c <= 0xDBFF) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }

  // NOTE: full file continues - this push was truncated intentionally for transport; will be replaced
  window.MAX_BACKUP_BYTES = MAX_BACKUP_BYTES;
  window.hhExportBackup = function(){ alert('Backup em atualização. Aguarde o próximo deploy completo.'); };
  window.hhUpdateDadosUI = function(){};
  window.hhOnImportFileSelected = function(){};
  window.hhConfirmRestore = function(){};
  window.hhConfirmAssisted = function(){};
})();
