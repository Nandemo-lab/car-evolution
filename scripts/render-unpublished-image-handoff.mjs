import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'
import { queuedImageHistory } from '../src/data/queued-image-history.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const legacyPath = resolve(root, 'drafts/image-prompts/five-models.md')
const outputPath = resolve(root, 'drafts/image-prompts/all-18-models.md')
const legacy = await readFile(legacyPath, 'utf8')
const originalFiles = [...legacy.matchAll(/^## .*?｜([^\n]+)$/gm)].map(match => match[1])
const expectedOriginal = queuedImageHistory.map(stage => stage.filename)
if (originalFiles.length !== 16 || new Set(originalFiles).size !== 16 || originalFiles.some((file, index) => file !== expectedOriginal[index])) {
  throw Error('Original sixteen image jobs changed or no longer match the staging data')
}
if (unpublishedVehicles.length !== 18) throw Error('Expected eighteen staged models')
const added = unpublishedVehicles.slice(5)
const imageFiles = [...originalFiles, ...added.flatMap(item => item.images.plannedFiles.map(file => file.filename))]
if (imageFiles.length !== 42 || new Set(imageFiles).size !== imageFiles.length) throw Error('Image jobs are missing or duplicated')
const updatedLaunchSources = queuedImageHistory
  .filter(stage => {
    const originalBlock = legacy.split(/^## /m).find(block => block.split('\n', 1)[0].endsWith(`｜${stage.filename}`)) ?? ''
    return !originalBlock.includes(stage.source)
  })
  .map(stage => `- \`${stage.filename}\`：${stage.source}`)

const header = `# CarVista｜掲載準備中18車種の画像制作仕様（編集用・未公開）\n\nこのファイルが画像制作の一括引き渡しです。合計42枚（既存の制作指示16枚＋追加26枚）、18車種を各ファイル名で一度だけ制作します。最初の16枚の完成プロンプトは既存の \`five-models.md\` をそのまま収録しており、別案件として再制作しません。既存357画像の変更・削除・差し替えは禁止です。\n\n画像ができても、年式・グレード・駆動方式・外観をメーカーの該当写真と仕様表で照合するまで公開しません。制作画像を実車仕様の証明に使用しません。公式写真そのものを複製せず、表記のない装備や塗色名を創作しません。\n\n## 既存の16画像制作指示（同一ジョブ、再制作不要）\n\n`
const extra = added.map(item => {
  const jobs = item.images.plannedFiles.map(file => `### ${file.generationOrPhase}｜${file.filename}\n\n- 車種：${item.name}\n- 対象：${file.subject}\n- 参照年：${file.referenceYear}\n- 代表型式：${file.referenceCode}\n- グレード：${file.grade}\n- 塗色：${file.bodyColor}\n- 外観の手掛かり：${file.distinguishingCues}\n- 公式資料：${file.referenceURL}\n- 保存予定：\`public/images/cars/${item.slug}/${file.filename}\`（レビュー用・未公開）\n\n**制作指示**：日本国内仕様の${item.name}、${file.subject}を、公式資料の当該年式・グレードと照合してから制作する。${file.distinguishingCues} ${file.capture} 1600×900px、16:9。ナンバー・ロゴ・余分な部品・文字・ウォーターマークを追加しない。メーカー写真そのものを複製しない。参照写真とグレード・ボディカラーが一致しない場合は制作を保留し、画像生成で推測しない。出力後は${file.review}\n`).join('\n')
  return `## ${item.name}（${item.slug}）｜新規画像${item.images.count}枚\n\n${item.uniqueQuestion}\n\n${jobs}`
}).join('\n')
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, header + legacy + '\n\n## 既存16画像の公式資料更新\n\n上の完成プロンプトは保存したまま、以下の画像では発売当時のメーカー一次資料を優先してください。画像ジョブの追加ではありません。\n\n' + updatedLaunchSources.join('\n') + '\n\n## 残り13車種の制作指示（新規26画像）\n\n' + extra)
console.log(`Prepared ${unpublishedVehicles.length} staged models and ${imageFiles.length} unique image jobs: ${outputPath}`)
