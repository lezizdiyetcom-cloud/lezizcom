export async function excel(name: string, rows: (string | number)[][], widths: number[]) {
  const { Workbook } = await import('exceljs')
  const book = new Workbook()
  const sheet = book.addWorksheet('Leziz Diyet', {
    views: [{ state: 'frozen', ySplit: 1 }],
    pageSetup: {
      orientation: 'landscape',
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: '1:1',
    },
  })
  sheet.columns = widths.map((width) => ({ width }))
  for (const [i, row] of rows.entries()) {
    const line = sheet.addRow(row.map((x) => (typeof x === 'number' ? x : String(x ?? ''))))
    line.height = i
      ? Math.max(
          35,
          15 * Math.max(...row.map((x, j) => Math.ceil(String(x ?? '').length / (widths[j] * 0.85)))),
        )
      : 26
    line.eachCell((cell) => {
      cell.alignment = { vertical: 'middle', wrapText: true }
      cell.font = { name: 'Arial', size: 10, bold: !i || cell.col === 'A' }
      if (!i || i % 2 === 0)
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: i ? 'FFF1F6FA' : 'FFFFDD50' } }
    })
  }
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length, column: widths.length } }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(await book.xlsx.writeBuffer())], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
  a.download = name + '.xlsx'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

export async function readMenu(file: File) {
  if (file.size > 6000000 || !file.name.toLowerCase().endsWith('.docx')) throw Error()
  const { default: Zip } = await import('jszip')
  const doc = (await Zip.loadAsync(file)).file('word/document.xml')
  if (!doc) throw Error()
  const xml = await new Promise<string>((resolve, reject) => {
    let text = ''
    ;(doc as any)
      .internalStream('string')
      .on('data', function (this: { pause: () => void }, chunk: string) {
        text += chunk
        if (text.length > 4000000) {
          this.pause()
          reject(Error())
        }
      })
      .on('error', reject)
      .on('end', () => resolve(text))
      .resume()
  })
  if (xml.includes('<!DOCTYPE')) throw Error()
  const parsed = new DOMParser().parseFromString(xml, 'application/xml')
  const table = parsed.getElementsByTagNameNS('*', 'tbl')[0]
  if (!table || parsed.querySelector('parsererror')) throw Error()
  const [columns, ...rows] = Array.from(table.children)
    .filter((x) => x.localName === 'tr')
    .map((row) =>
      Array.from(row.children)
        .filter((x) => x.localName === 'tc')
        .map((cell) =>
          Array.from(cell.getElementsByTagNameNS('*', 'p'))
            .map((p) => p.textContent?.trim())
            .filter(Boolean)
            .join(' ')
            .replaceAll('|', '/'),
        ),
    )
  if (
    !columns?.length ||
    !rows.length ||
    columns.length > 25 ||
    rows.length > 100 ||
    rows.some((x) => x.length !== columns.length)
  )
    throw Error()
  return { columns, rows }
}
