/**
 * schemaDiff.mjs — 跨库/跨环境表结构对比与整库 DDL 汇总
 */

function normalizeType(t) {
  return String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function computeSchemaDiff(sourceTablesMeta, targetTablesMeta) {
  const srcMap = new Map(sourceTablesMeta.map((t) => [t.table, t]));
  const tgtMap = new Map(targetTablesMeta.map((t) => [t.table, t]));

  const onlyInSource = [];
  const onlyInTarget = [];
  const modified = [];
  let identicalCount = 0;

  for (const [name, src] of srcMap.entries()) {
    if (!tgtMap.has(name)) {
      onlyInSource.push({
        table: name,
        kind: src.kind || "table",
        columns: (src.columns || []).length,
      });
      continue;
    }
    const tgt = tgtMap.get(name);
    const srcCols = new Map((src.columns || []).map((c) => [c.name, c]));
    const tgtCols = new Map((tgt.columns || []).map((c) => [c.name, c]));

    const addedColumns = [];
    const removedColumns = [];
    const changedColumns = [];

    for (const [colName, sc] of srcCols.entries()) {
      const tc = tgtCols.get(colName);
      if (!tc) {
        removedColumns.push({ name: colName, type: sc.type || "" });
      } else {
        const typeDiff = normalizeType(sc.type) !== normalizeType(tc.type);
        const nullDiff = Boolean(sc.nullable) !== Boolean(tc.nullable);
        const pkDiff = Boolean(sc.pk) !== Boolean(tc.pk);
        if (typeDiff || nullDiff || pkDiff) {
          changedColumns.push({
            name: colName,
            fromType: sc.type || "",
            toType: tc.type || "",
            fromNullable: Boolean(sc.nullable),
            toNullable: Boolean(tc.nullable),
            fromPk: Boolean(sc.pk),
            toPk: Boolean(tc.pk),
          });
        }
      }
    }
    for (const [colName, tc] of tgtCols.entries()) {
      if (!srcCols.has(colName)) {
        addedColumns.push({ name: colName, type: tc.type || "" });
      }
    }

    const srcIdx = new Set((src.indexes || []).map((i) => i.name));
    const tgtIdx = new Set((tgt.indexes || []).map((i) => i.name));
    const addedIndexes = [...tgtIdx].filter((n) => !srcIdx.has(n));
    const removedIndexes = [...srcIdx].filter((n) => !tgtIdx.has(n));

    if (
      addedColumns.length > 0 ||
      removedColumns.length > 0 ||
      changedColumns.length > 0 ||
      addedIndexes.length > 0 ||
      removedIndexes.length > 0
    ) {
      modified.push({
        table: name,
        addedColumns,
        removedColumns,
        changedColumns,
        addedIndexes,
        removedIndexes,
      });
    } else {
      identicalCount++;
    }
  }

  for (const [name, tgt] of tgtMap.entries()) {
    if (!srcMap.has(name)) {
      onlyInTarget.push({
        table: name,
        kind: tgt.kind || "table",
        columns: (tgt.columns || []).length,
      });
    }
  }

  return {
    summary: {
      sourceTables: srcMap.size,
      targetTables: tgtMap.size,
      onlyInSource: onlyInSource.length,
      onlyInTarget: onlyInTarget.length,
      modified: modified.length,
      identical: identicalCount,
    },
    onlyInSource,
    onlyInTarget,
    modified,
  };
}
