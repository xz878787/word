require("dotenv").config()
const fs = require("fs")
const path = require("path")
const postgres = require("postgres")

const projectRoot = path.resolve(__dirname, "..")
const inputPath = path.join(projectRoot, "temp", "PEPXiaoXue3_1 2.json")

const sql = postgres(process.env.DATABASE_URL, { prepare: false })

function parseJSONL(content) {
  const text = content.replace(/^\uFEFF/, "")
  const records = []
  let rest = text.trim()
  let line = 1

  while (rest.length > 0) {
    let value
    try {
      value = JSON.parse(rest)
      rest = ""
    } catch (error) {
      const match = /position (\d+)/.exec(error.message)
      if (!match) {
        throw new Error(`第 ${line} 行附近 JSON 解析失败: ${error.message}`)
      }
      const pos = Number(match[1])
      try {
        value = JSON.parse(rest.slice(0, pos))
      } catch (innerError) {
        throw new Error(`第 ${line} 行附近 JSON 解析失败: ${innerError.message}`)
      }
      rest = rest.slice(pos).trim()
    }

    if (Array.isArray(value)) {
      records.push(...value)
    } else {
      records.push(value)
    }
    line += 1
  }

  return records
}

async function main() {
  if (!fs.existsSync(inputPath)) {
    console.error(`未找到源文件: ${inputPath}`)
    process.exit(1)
  }

  const records = parseJSONL(fs.readFileSync(inputPath, "utf8"))
  if (records.length === 0) {
    console.log("源文件没有记录，跳过导入")
    return
  }

  const bookId = records[0].bookId
  if (!bookId || records.some((r) => r.bookId !== bookId)) {
    throw new Error("记录中的 bookId 不一致或缺失")
  }

  const rows = records.map((r) => ({
    word_rank: r.wordRank,
    head_word: r.headWord,
    book_id: r.bookId,
    content: r.content,
  }))

  await sql.begin(async (tx) => {
    const deleted = await tx`
      delete from words where book_id = ${bookId}
    `
    console.log(`已清理 ${bookId} 旧数据 ${deleted.count} 条`)

    for (let i = 0; i < rows.length; i += 50) {
      await tx`
        insert into words ${tx(rows.slice(i, i + 50))}
      `
    }
  })

  const [{ value: total }] = await sql`
    select count(*)::int as value from words where book_id = ${bookId}
  `
  console.log(`导入完成: ${bookId} 共 ${total} 条`)
}

main()
  .catch((e) => {
    console.error(e.message)
    process.exit(1)
  })
  .finally(() => sql.end())
