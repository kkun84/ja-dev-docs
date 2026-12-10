// GitHub Docsのアイコン(Octicons、MITライセンス)。原文のサイトと同じく、@primer/octiconsの図形をSVGで描く。
// 本文で使うものだけを、ビルドのときに取り出してページに埋める。ブラウザには図形の一覧を送らない。
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { Schema } from "effect"

/** アイコンの図形の1つ。 */
export interface IconPath {
  readonly d: string
  readonly fillRule: string | undefined
  readonly clipRule: string | undefined
}

/** アイコン1つ。16pxの高さの図形。 */
export interface Icon {
  readonly width: number
  readonly height: number
  readonly paths: ReadonlyArray<IconPath>
}

const PathNode = Schema.Struct({
  name: Schema.String,
  attributes: Schema.Struct({
    d: Schema.optional(Schema.String),
    "fill-rule": Schema.optional(Schema.String),
    "clip-rule": Schema.optional(Schema.String)
  })
})

const OcticonData = Schema.Record(
  Schema.String,
  Schema.Struct({
    heights: Schema.Record(Schema.String, Schema.Struct({ width: Schema.Finite, ast: Schema.Struct({ children: Schema.Array(PathNode) }) }))
  })
)

const HEIGHT = "16"

let loaded: ReadonlyMap<string, Icon> | undefined

const allIcons = (): ReadonlyMap<string, Icon> => {
  if (loaded === undefined) {
    const file = createRequire(import.meta.url).resolve("@primer/octicons/build/data.json")
    const data = Schema.decodeUnknownSync(OcticonData)(JSON.parse(readFileSync(file, "utf8")))
    loaded = new Map(
      Object.entries(data).flatMap(([name, { heights }]) => {
        const icon = heights[HEIGHT]
        return icon === undefined
          ? []
          : [
              [
                name,
                {
                  width: icon.width,
                  height: Number(HEIGHT),
                  paths: icon.ast.children.flatMap((child) =>
                    child.name === "path" && child.attributes.d !== undefined
                      ? [{ d: child.attributes.d, fillRule: child.attributes["fill-rule"], clipRule: child.attributes["clip-rule"] }]
                      : []
                  )
                }
              ] as const
            ]
      })
    )
  }
  return loaded
}

/** 名前のアイコン。知らない名前は含めない。 */
export const octicons = (names: Iterable<string>): ReadonlyMap<string, Icon> => {
  const all = allIcons()
  return new Map(
    [...new Set(names)].flatMap((name) => {
      const icon = all.get(name)
      return icon === undefined ? [] : [[name, icon] as const]
    })
  )
}
