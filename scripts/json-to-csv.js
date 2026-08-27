const fs = require("fs")
const path = require("path")

const projectRoot = path.resolve(__dirname, "..")
const inputPath = path.join(projectRoot, "temp", "PEPXiaoXue3_1 2.json")
const outputDir = path.join(projectRoot, "统计")
const outputPath = path.join(outputDir, "PEPXiaoXue3_1_words.csv")

function escapeCSV(value) {
  const text = String(value ?? "")
  if (text.includes('"') || text.includes(",") || text.includes("\n") || text.includes("\r")) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function parseJSONL(content) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line, index) => {
      try {
        return JSON.parse(line)
      } catch (error) {
        throw new Error(`第 ${index + 1} 行 JSON 解析失败: ${error.message}`)
      }
    })
}

function buildCSV(records) {
  const header = ["wordRand", "headWord", "content", "bookId"]
  const rows = records.map((record) => {
    const wordRand = record.wordRank ?? ""
    const headWord = record.headWord ?? ""
    const content = typeof record.content === "string"
      ? record.content
      : JSON.stringify(record.content ?? null)
    const bookId = record.bookId ?? ""
    return [
      escapeCSV(wordRand),
      escapeCSV(headWord),
      escapeCSV(content),
      escapeCSV(bookId),
    ].join(",")
  })

  return "\uFEFF" + [header.join(","), ...rows].join("\n")
}

function main() {
  if (!fs.existsSync(inputPath)) {
    console.error(`未找到源文件: ${inputPath}`)
    process.exit(1)
  }

  const raw = fs.readFileSync(inputPath, "utf8")
  const records = parseJSONL(raw)
  const csv = buildCSV(records)

  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(outputPath, csv, "utf8")

  console.log(`已生成 CSV: ${outputPath}`)
  console.log(`共处理 ${records.length} 条记录`)
}

main()
