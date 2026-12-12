/**
 * Liquidの式の評価。`{% if %}`の条件、`{% for %}`の対象、`{{ }}`と`{% assign %}`の値と絞り込み(filter)を扱う。
 *
 * 変数の値は呼ぶ側が`Scope`で与える。値が決められない(原文のデータが無い、知らない変数や絞り込み)ときは
 * `UNRESOLVED`を返す。呼ぶ側は、そのタグを展開せずに原文の字面のまま残す。
 */

import { Match } from "effect"

/** 値を決められなかったことを表す。 */
export const UNRESOLVED: unique symbol = Symbol("unresolved")

type Unresolved = typeof UNRESOLVED

/** 原文のデータ(`data/tables/…`など)の途中までのパス。どこまでがファイルかは、使うときに決める。 */
export interface DataPath {
  readonly dataPath: ReadonlyArray<string>
}

/** 式が参照する変数と、原文のデータの値の決め方。 */
export interface Scope {
  /** 変数の名前から値を引く。知らない変数は`UNRESOLVED`。 */
  readonly variable: (name: string) => unknown
  /** 原文のデータのパスの値を引く。 */
  readonly data: (path: DataPath) => unknown
  /** 文字列をLiquidとして展開する(`render_liquid`)。 */
  readonly render: (text: string) => string | Unresolved
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/** 原文のデータのパスか。 */
const isDataPath = (value: unknown): value is DataPath => isRecord(value) && Array.isArray(value["dataPath"])

// 字句。文字列、数、記号、名前。
const LEX = /\s*(?:"([^"]*)"|'([^']*)'|(-?\d+(?:\.\d+)?)(?!\.\d)|(==|!=|<>|<=|>=|<|>|\||:|,|\(|\)|\.\.|\[|\]|\.)|([A-Za-z_][\w-]*\??))/y

interface Lexeme {
  readonly type: "string" | "number" | "symbol" | "name"
  readonly text: string
}

const LEXEME_TYPES = ["string", "string", "number", "symbol", "name"] as const

const lex = (source: string): ReadonlyArray<Lexeme> | Unresolved => {
  const lexemes: Lexeme[] = []
  LEX.lastIndex = 0

  while (LEX.lastIndex < source.trimEnd().length) {
    const match = LEX.exec(source)

    if (match === null) {
      return UNRESOLVED
    }

    const group = match.slice(1).findIndex((part) => part !== undefined)
    lexemes.push({ type: LEXEME_TYPES[group] ?? "symbol", text: match[group + 1] ?? "" })
  }

  return lexemes
}

/** 値の真偽。Liquidでは、falseとnilだけが偽。 */
const truthy = (value: unknown): boolean => value !== false && value !== null && value !== undefined

const sizeOf = (value: unknown): number | undefined => {
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length
  }

  return isRecord(value) ? Object.keys(value).length : undefined
}

const arrayProperty = (items: ReadonlyArray<unknown>, key: unknown): unknown => {
  switch (key) {
    case "first": {
      return items[0]
    }

    case "last": {
      return items.at(-1)
    }

    case "size": {
      return items.length
    }

    default: {
      return typeof key === "number" ? items[key] : undefined
    }
  }
}

/** 値のプロパティ。原文のデータのパスなら、パスを伸ばす。 */
export const property = (value: unknown, key: unknown): unknown => {
  if (isDataPath(value)) {
    return typeof key === "string" || typeof key === "number" ? { dataPath: [...value.dataPath, String(key)] } : UNRESOLVED
  }

  if (Array.isArray(value)) {
    return arrayProperty(value, key)
  }

  if (isRecord(value) && typeof key === "string" && Object.hasOwn(value, key)) {
    return value[key]
  }

  return key === "size" ? sizeOf(value) : undefined
}

/** 原文のデータのパスを、値に変える。それ以外の値はそのまま。 */
const settle = (value: unknown, scope: Scope): unknown => (isDataPath(value) ? scope.data(value) : value)

const LITERALS: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  ["true", true],
  ["false", false],
  ["nil", null],
  ["null", null]
])

const EMPTY = Symbol("empty")

class ExpressionParser {
  private index = 0

  private readonly lexemes: ReadonlyArray<Lexeme>
  private readonly scope: Scope

  constructor(lexemes: ReadonlyArray<Lexeme>, scope: Scope) {
    this.lexemes = lexemes
    this.scope = scope
  }

  get done(): boolean {
    return this.index >= this.lexemes.length
  }

  peek(): Lexeme | undefined {
    return this.lexemes[this.index]
  }

  take(): Lexeme | undefined {
    const lexeme = this.lexemes[this.index]
    this.index += 1

    return lexeme
  }

  accept(text: string): boolean {
    if (this.peek()?.text === text && this.peek()?.type !== "string") {
      this.index += 1

      return true
    }

    return false
  }

  /** 値1つ。文字列、数、範囲、変数のパス。 */
  primary(): unknown {
    const lexeme = this.take()

    if (lexeme === undefined) {
      return UNRESOLVED
    }

    if (lexeme.type === "string") {
      return lexeme.text
    }

    if (lexeme.type === "number") {
      return Number(lexeme.text)
    }

    if (lexeme.text === "(") {
      return this.range()
    }

    if (lexeme.type !== "name") {
      return UNRESOLVED
    }

    if (LITERALS.has(lexeme.text)) {
      return LITERALS.get(lexeme.text)
    }

    if (lexeme.text === "empty" || lexeme.text === "blank") {
      return EMPTY
    }

    return this.path(this.scope.variable(lexeme.text))
  }

  private range(): unknown {
    const from = settle(this.primary(), this.scope)
    const to = this.accept("..") ? settle(this.primary(), this.scope) : UNRESOLVED

    if (!this.accept(")") || typeof from !== "number" || typeof to !== "number") {
      return UNRESOLVED
    }

    return Array.from({ length: Math.max(0, to - from + 1) }, (_unused, offset) => from + offset)
  }

  private path(root: unknown): unknown {
    let value = root

    for (;;) {
      if (value === UNRESOLVED) {
        return UNRESOLVED
      }

      if (this.accept(".")) {
        const name = this.take()
        value = name?.type === "name" ? property(value, name.text) : UNRESOLVED
      } else if (this.accept("[")) {
        const key = settle(this.primary(), this.scope)
        value = key === UNRESOLVED || !this.accept("]") ? UNRESOLVED : property(value, key)
      } else {
        return value
      }
    }
  }
}

const isEmpty = (value: unknown): boolean => value === "" || sizeOf(value) === 0

const compare = (operator: string, left: unknown, right: unknown): boolean => {
  if (left === EMPTY || right === EMPTY) {
    const other = left === EMPTY ? right : left

    return (operator === "==") === isEmpty(other)
  }

  switch (operator) {
    case "==": {
      return left === right || (left === null && right === undefined) || (left === undefined && right === null)
    }

    case "!=":
    case "<>": {
      return !compare("==", left, right)
    }

    case "contains": {
      return typeof left === "string" ? left.includes(String(right)) : Array.isArray(left) && left.some((item) => item === right)
    }

    default: {
      return ordered(operator, left, right)
    }
  }
}

// 数どうしか文字列どうしだけを比べる。型の違う値は、どの向きにも並ばない。
const ordered = (operator: string, left: unknown, right: unknown): boolean => {
  if (typeof left === "number" && typeof right === "number") {
    return inOrder(operator, left, right)
  }

  if (typeof left === "string" && typeof right === "string") {
    return inOrder(operator, left, right)
  }

  return false
}

const inOrder = <T extends number | string>(operator: string, a: T, b: T): boolean =>
  Match.value(operator).pipe(
    Match.when("<", () => a < b),
    Match.when(">", () => a > b),
    Match.when("<=", () => a <= b),
    Match.orElse(() => a >= b)
  )

const COMPARISON = new Set(["==", "!=", "<>", "<", ">", "<=", ">=", "contains"])

const comparison = (parser: ExpressionParser, scope: Scope): unknown => {
  const left = settle(parser.primary(), scope)
  const operator = parser.peek()

  if (operator === undefined || operator.type === "string" || !COMPARISON.has(operator.text)) {
    return left
  }

  parser.take()
  const right = settle(parser.primary(), scope)

  return left === UNRESOLVED || right === UNRESOLVED ? UNRESOLVED : compare(operator.text, left, right)
}

/** `{% if %}`などの条件を評価する。`and`と`or`は、Liquidと同じく右から結合する。 */
export const evaluateCondition = (source: string, scope: Scope): boolean | Unresolved => {
  const lexemes = lex(source)

  if (lexemes === UNRESOLVED) {
    return UNRESOLVED
  }

  const parser = new ExpressionParser(lexemes, scope)
  const values: unknown[] = [comparison(parser, scope)]
  const operators: string[] = []

  while (!parser.done) {
    const operator = parser.take()?.text ?? ""

    if (operator !== "and" && operator !== "or") {
      return UNRESOLVED
    }

    operators.push(operator)
    values.push(comparison(parser, scope))
  }

  if (values.includes(UNRESOLVED)) {
    return UNRESOLVED
  }

  let result = truthy(values.at(-1))

  for (let index = operators.length - 1; index >= 0; index -= 1) {
    const left = truthy(values[index])
    result = operators[index] === "and" ? left && result : left || result
  }

  return result
}

const itemsOf = (value: unknown): ReadonlyArray<unknown> | undefined => (Array.isArray(value) ? value : undefined)

type Filter = (input: unknown, args: ReadonlyArray<unknown>, scope: Scope) => unknown

const stringOf = (value: unknown): string => (typeof value === "string" ? value : outputText(value))

const FILTERS: ReadonlyMap<string, Filter> = new Map<string, Filter>([
  ["default", (input, [fallback]) => (truthy(input) && input !== "" && sizeOf(input) !== 0 ? input : fallback)],
  ["split", (input, [separator]) => stringOf(input).split(stringOf(separator))],
  ["first", (input) => itemsOf(input)?.[0]],
  ["last", (input) => itemsOf(input)?.at(-1)],
  ["size", (input) => sizeOf(input) ?? 0],
  ["join", (input, [separator]) => (Array.isArray(input) ? input.map((item) => stringOf(item)).join(stringOf(separator ?? " ")) : input)],
  ["downcase", (input) => stringOf(input).toLowerCase()],
  ["upcase", (input) => stringOf(input).toUpperCase()],
  ["strip", (input) => stringOf(input).trim()],
  ["render_liquid", (input, _args, scope) => (typeof input === "string" ? scope.render(input) : input)]
])

const filterArguments = (parser: ExpressionParser, scope: Scope): unknown[] => {
  const args: unknown[] = []

  if (parser.accept(":")) {
    do {
      args.push(settle(parser.primary(), scope))
    } while (parser.accept(","))
  }

  return args
}

/**
 * `{{ }}`と`{% assign %}`の値を評価する。絞り込み(`| split: ","`など)も適用する。
 *
 * `lazy`なら、原文のデータのパスを値にせずに返す。`{% assign matrix = tables.copilot.matrix %}`のように、
 * ディレクトリを指すパスを変数に入れ、後で`matrix[ideKey]`とファイルまで伸ばす書き方のため。
 */
export const evaluateValue = (source: string, scope: Scope, lazy = false): unknown => {
  const lexemes = lex(source)

  if (lexemes === UNRESOLVED) {
    return UNRESOLVED
  }

  const parser = new ExpressionParser(lexemes, scope)
  let value = parser.primary()

  while (value !== UNRESOLVED && parser.accept("|")) {
    const name = parser.take()?.text ?? ""
    const args = filterArguments(parser, scope)
    const filter = FILTERS.get(name)
    const input = settle(value, scope)
    value = filter === undefined || args.includes(UNRESOLVED) || input === UNRESOLVED ? UNRESOLVED : filter(input, args, scope)
  }

  if (!parser.done) {
    return UNRESOLVED
  }

  return lazy ? value : settle(value, scope)
}

/** `{% for x in 対象 %}`の対象を、並べる値の列にする。対応は配列、範囲、キーと値の組(オブジェクト)。 */
export const iterationOf = (value: unknown): ReadonlyArray<unknown> => {
  if (Array.isArray(value)) {
    return value
  }

  if (isRecord(value)) {
    return Object.entries(value)
  }

  return value === null || value === undefined || value === "" ? [] : [value]
}

/** 値を出力の文字列にする。nilは空、配列はつなげる。 */
export const outputText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return ""
  }

  if (Array.isArray(value)) {
    return value.map((item) => outputText(item)).join("")
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  return ""
}
