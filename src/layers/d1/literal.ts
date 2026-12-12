import type { SqlValue } from "./client.ts"

/** 値をSQLのリテラルにする。文字列は引用符を重ねてエスケープする。 */
export const sqlLiteral = (value: SqlValue): string => {
  if (value === null) {
    return "NULL"
  }

  return typeof value === "number" && Number.isFinite(value) ? String(value) : `'${String(value).replaceAll("'", "''")}'`
}

/**
 * `?1`、`?2`を、値のリテラルに置き換える。
 *
 * D1のREST APIは束縛する値を文字列の配列で受け取るので、数値を束縛するとSQLiteでの比較の型が変わる。
 * 値の型をそのまま保つため、束縛せずにリテラルとして埋め込む。
 */
export const inlineParams = (sql: string, params: ReadonlyArray<SqlValue>): string =>
  sql.replaceAll(/\?(\d+)/g, (_all, position: string) => sqlLiteral(params[Number(position) - 1] ?? null))
