/* Dec 15 · perf-cleanup step 1: the animal drawings (465 KB) were never drawn; the only use is the check
   "!window.KZ_SPRITES" in the old tree code, which an empty object passes the same way. Original: _to_delete/step1-today/sprites.js */
window.KZ_SPRITES={};
