import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from 'docx'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const DATA_PATH = path.join(ROOT, 'src', 'data', 'resumeData.json')
const PUBLIC_RESUME_DIR = path.join(ROOT, 'public', 'resume')
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'resumeManifest.generated.json')
const PY_RENDERER = path.join(__dirname, 'render_resume_pdf_png.py')

const BASE_FILENAME = 'Manikandan_Resume'
const DOCX_FONT = 'Calibri'
const BODY_COLOR = '1F2937'
const DARK_COLOR = '111827'
const MUTED_COLOR = '4B5563'
const LINK_COLOR = '1D4ED8'
const RULE_COLOR = 'CBD5E1'

// A4 width 11906 twips minus left+right margins (680 * 2) = 10546 twips right tab stop
const A4_RIGHT_TAB = 10546

function buildPlainText(data) {
  const { personal } = data
  const lines = []

  lines.push(`${personal.name} | ${personal.targetTitle}`)
  lines.push(`${personal.location} | ${personal.phone} | ${personal.email}`)
  lines.push(personal.links.map((l) => `${l.label}: ${l.url}`).join(' | '))
  lines.push('')

  const addSection = (title) => {
    lines.push('================================================================================')
    lines.push(title)
    lines.push('================================================================================')
  }

  addSection('PROFESSIONAL SUMMARY')
  lines.push(data.summary)
  lines.push('')

  addSection('TECHNICAL SKILLS')
  for (const skill of data.skills) {
    lines.push(`${skill.category}: ${skill.items}`)
  }
  lines.push('')

  addSection('EDUCATION')
  for (const edu of data.education) {
    lines.push(`${edu.institution} — ${edu.location} | ${edu.period}`)
    lines.push(edu.metric ? `${edu.degree} | ${edu.metric}` : edu.degree)
  }
  lines.push('')

  addSection('PROJECT EXPERIENCE')
  for (const proj of data.projects) {
    const header = proj.role ? `${proj.name} (${proj.role})` : proj.name
    lines.push(`${header}`)
    lines.push(`Technologies: ${proj.stack}`)
    lines.push(`Links: ${proj.links.map((l) => `${l.label}: ${l.url}`).join(' | ')}`)
    for (const bullet of proj.bullets) {
      lines.push(`- ${bullet}`)
    }
    lines.push('')
  }
  if (data.additionalProjects?.length) {
    lines.push(
      `Additional Projects: ${data.additionalProjects
        .map((ap) => `${ap.name} (${ap.stack}) — ${ap.link.label}: ${ap.link.url}`)
        .join(' | ')}`
    )
    lines.push('')
  }

  addSection('LEADERSHIP EXPERIENCE')
  for (const item of data.leadership) {
    const period = item.period ? ` | ${item.period}` : ''
    lines.push(`${item.role} — ${item.organization}${period}`)
    for (const bullet of item.bullets) {
      lines.push(`- ${bullet}`)
    }
  }
  lines.push('')

  addSection('ACHIEVEMENTS')
  for (const ach of data.achievements) {
    lines.push(`- ${ach}`)
  }
  lines.push('')

  addSection('TRAINING AND CERTIFICATIONS')
  for (const tr of data.training) {
    lines.push(`${tr.program} | ${tr.status}`)
    if (tr.details) {
      lines.push(`  ${tr.details}`)
    }
  }
  for (const cert of data.certifications) {
    lines.push(`- ${cert}`)
  }

  return `${lines.join('\n').trim()}\n`
}

function makeHyperlink(text, url, size = 18, bold = false) {
  return new ExternalHyperlink({
    link: url,
    children: [
      new TextRun({
        text,
        font: DOCX_FONT,
        size,
        bold,
        color: LINK_COLOR,
        underline: {},
      }),
    ],
  })
}

function sectionHeading(title) {
  return new Paragraph({
    spacing: { before: 120, after: 55 },
    border: {
      bottom: { color: RULE_COLOR, style: BorderStyle.SINGLE, size: 6, space: 2 },
    },
    children: [
      new TextRun({
        text: title,
        font: DOCX_FONT,
        size: 19,
        bold: true,
        color: DARK_COLOR,
      }),
    ],
  })
}

function bulletParagraph(text, size = 17.5) {
  return new Paragraph({
    spacing: { before: 15, after: 25, line: 225 },
    indent: { left: 200, hanging: 140 },
    children: [
      new TextRun({ text: '•  ', font: DOCX_FONT, size, bold: true, color: DARK_COLOR }),
      new TextRun({ text, font: DOCX_FONT, size, color: BODY_COLOR }),
    ],
  })
}

async function buildDocxBuffer(data) {
  const { personal } = data
  const children = []

  // Header: Name + Right-aligned Target Role
  children.push(
    new Paragraph({
      spacing: { before: 0, after: 30 },
      tabStops: [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }],
      children: [
        new TextRun({
          text: personal.name,
          font: DOCX_FONT,
          size: 34,
          bold: true,
          color: DARK_COLOR,
        }),
        new TextRun({ text: '\t', font: DOCX_FONT, size: 20 }),
        new TextRun({
          text: personal.targetTitle,
          font: DOCX_FONT,
          size: 20,
          bold: true,
          color: MUTED_COLOR,
        }),
      ],
    })
  )

  // Contact line 1
  children.push(
    new Paragraph({
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: `${personal.location}   |   ${personal.phone}   |   `,
          font: DOCX_FONT,
          size: 17.5,
          color: BODY_COLOR,
        }),
        makeHyperlink(personal.email, personal.emailHref, 17.5),
      ],
    })
  )

  // Contact line 2 (clickable external profile URLs)
  const linkRuns = []
  personal.links.forEach((lnk, idx) => {
    if (idx > 0) {
      linkRuns.push(
        new TextRun({ text: '   |   ', font: DOCX_FONT, size: 17.5, color: MUTED_COLOR })
      )
    }
    linkRuns.push(
      new TextRun({ text: `${lnk.label}: `, font: DOCX_FONT, size: 17.5, bold: true, color: BODY_COLOR })
    )
    linkRuns.push(makeHyperlink(lnk.display, lnk.url, 17.5))
  })
  children.push(
    new Paragraph({
      spacing: { before: 0, after: 65 },
      border: {
        bottom: { color: DARK_COLOR, style: BorderStyle.SINGLE, size: 8, space: 4 },
      },
      children: linkRuns,
    })
  )

  // Summary
  children.push(sectionHeading('PROFESSIONAL SUMMARY'))
  children.push(
    new Paragraph({
      spacing: { before: 15, after: 45, line: 230 },
      children: [new TextRun({ text: data.summary, font: DOCX_FONT, size: 17.5, color: BODY_COLOR })],
    })
  )

  // Technical Skills
  children.push(sectionHeading('TECHNICAL SKILLS'))
  for (const skill of data.skills) {
    children.push(
      new Paragraph({
        spacing: { before: 12, after: 20, line: 220 },
        children: [
          new TextRun({ text: `${skill.category}: `, font: DOCX_FONT, size: 17.5, bold: true, color: DARK_COLOR }),
          new TextRun({ text: skill.items, font: DOCX_FONT, size: 17.5, color: BODY_COLOR }),
        ],
      })
    )
  }

  // Education
  children.push(sectionHeading('EDUCATION'))
  for (const edu of data.education) {
    children.push(
      new Paragraph({
        spacing: { before: 20, after: 10 },
        tabStops: [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }],
        children: [
          new TextRun({
            text: `${edu.institution} — ${edu.location}`,
            font: DOCX_FONT,
            size: 18,
            bold: true,
            color: DARK_COLOR,
          }),
          new TextRun({ text: '\t', font: DOCX_FONT, size: 17 }),
          new TextRun({ text: edu.period, font: DOCX_FONT, size: 17, bold: true, color: MUTED_COLOR }),
        ],
      })
    )
    const degreeChildren = [
      new TextRun({ text: edu.degree, font: DOCX_FONT, size: 17.5, color: BODY_COLOR }),
    ]
    if (edu.metric) {
      degreeChildren.push(new TextRun({ text: '\t', font: DOCX_FONT, size: 17.5 }))
      degreeChildren.push(
        new TextRun({ text: edu.metric, font: DOCX_FONT, size: 17.5, bold: true, color: DARK_COLOR })
      )
    }
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 35 },
        tabStops: edu.metric ? [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }] : [],
        children: degreeChildren,
      })
    )
  }

  // Project Experience
  children.push(sectionHeading('PROJECT EXPERIENCE'))
  for (const proj of data.projects) {
    const titleStr = proj.role ? `${proj.name} (${proj.role})` : proj.name
    const headerChildren = [
      new TextRun({ text: titleStr, font: DOCX_FONT, size: 18, bold: true, color: DARK_COLOR }),
      new TextRun({ text: '\t', font: DOCX_FONT, size: 16.5 }),
    ]
    proj.links.forEach((lnk, idx) => {
      if (idx > 0) {
        headerChildren.push(
          new TextRun({ text: '  |  ', font: DOCX_FONT, size: 16.5, color: MUTED_COLOR })
        )
      }
      headerChildren.push(makeHyperlink(lnk.label, lnk.url, 16.5, true))
    })

    children.push(
      new Paragraph({
        spacing: { before: 28, after: 8 },
        tabStops: [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }],
        children: headerChildren,
      })
    )
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 18 },
        children: [
          new TextRun({
            text: `Technologies: ${proj.stack}`,
            font: DOCX_FONT,
            size: 16.5,
            italics: true,
            color: MUTED_COLOR,
          }),
        ],
      })
    )
    for (const bullet of proj.bullets) {
      children.push(bulletParagraph(bullet, 17.2))
    }
  }

  if (data.additionalProjects?.length) {
    children.push(
      new Paragraph({
        spacing: { before: 20, after: 12 },
        children: [
          new TextRun({
            text: 'Additional Deployed & Open-Source Projects:',
            font: DOCX_FONT,
            size: 17.5,
            bold: true,
            color: DARK_COLOR,
          }),
        ],
      })
    )
    for (const ap of data.additionalProjects) {
      children.push(
        new Paragraph({
          spacing: { before: 10, after: 18 },
          indent: { left: 200, hanging: 140 },
          tabStops: [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }],
          children: [
            new TextRun({ text: '•  ', font: DOCX_FONT, size: 17.2, bold: true, color: DARK_COLOR }),
            new TextRun({ text: `${ap.name} `, font: DOCX_FONT, size: 17.2, bold: true, color: DARK_COLOR }),
            new TextRun({ text: `(${ap.stack})`, font: DOCX_FONT, size: 17, color: BODY_COLOR }),
            new TextRun({ text: '\t', font: DOCX_FONT, size: 16.5 }),
            makeHyperlink(ap.link.label, ap.link.url, 16.5, true),
          ],
        })
      )
    }
  }

  // Leadership Experience
  children.push(sectionHeading('LEADERSHIP EXPERIENCE'))
  for (const item of data.leadership) {
    const leadRuns = [
      new TextRun({
        text: `${item.role} — ${item.organization}`,
        font: DOCX_FONT,
        size: 17.8,
        bold: true,
        color: DARK_COLOR,
      }),
    ]
    if (item.period) {
      leadRuns.push(new TextRun({ text: '\t', font: DOCX_FONT, size: 16.5 }))
      leadRuns.push(new TextRun({ text: item.period, font: DOCX_FONT, size: 16.5, bold: true, color: MUTED_COLOR }))
    }
    children.push(
      new Paragraph({
        spacing: { before: 20, after: 12 },
        tabStops: item.period ? [{ type: TabStopType.RIGHT, position: A4_RIGHT_TAB }] : [],
        children: leadRuns,
      })
    )
    for (const bullet of item.bullets) {
      children.push(bulletParagraph(bullet, 17.2))
    }
  }

  // Achievements
  children.push(sectionHeading('ACHIEVEMENTS'))
  for (const ach of data.achievements) {
    children.push(bulletParagraph(ach, 17.2))
  }

  // Training & Certifications
  children.push(sectionHeading('TRAINING AND CERTIFICATIONS'))
  for (const tr of data.training) {
    children.push(
      new Paragraph({
        spacing: { before: 15, after: 10 },
        children: [
          new TextRun({
            text: `${tr.program}  |  ${tr.status}`,
            font: DOCX_FONT,
            size: 17.5,
            bold: true,
            color: DARK_COLOR,
          }),
        ],
      })
    )
    if (tr.details) {
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 18 },
          indent: { left: 180 },
          children: [new TextRun({ text: tr.details, font: DOCX_FONT, size: 17, color: BODY_COLOR })],
        })
      )
    }
  }
  for (const cert of data.certifications) {
    children.push(bulletParagraph(cert, 17))
  }

  const doc = new Document({
    creator: personal.name,
    title: `${personal.name} - ${personal.targetTitle} Resume`,
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // Exact A4 in twips
            margin: { top: 540, bottom: 480, left: 680, right: 680 },
          },
        },
        children,
      },
    ],
  })

  return Packer.toBuffer(doc)
}

async function main() {
  const rawJson = fs.readFileSync(DATA_PATH, 'utf8')
  const data = JSON.parse(rawJson)

  const stagingDir = path.join(ROOT, '.tmp-resume-staging')
  fs.rmSync(stagingDir, { recursive: true, force: true })
  fs.mkdirSync(stagingDir, { recursive: true })

  const stagedPdf = path.join(stagingDir, `${BASE_FILENAME}.pdf`)
  const stagedPng = path.join(stagingDir, `${BASE_FILENAME}.png`)
  const stagedDocx = path.join(stagingDir, `${BASE_FILENAME}.docx`)
  const stagedTxt = path.join(stagingDir, `${BASE_FILENAME}.txt`)

  // 1. TXT
  const txtContent = buildPlainText(data)
  fs.writeFileSync(stagedTxt, txtContent, 'utf8')

  // 2. DOCX
  const docxBuffer = await buildDocxBuffer(data)
  fs.writeFileSync(stagedDocx, docxBuffer)

  // 3. PDF + PNG via Python ReportLab & PyMuPDF
  const pyRes = spawnSync('python', [PY_RENDERER, DATA_PATH, stagedPdf, stagedPng], {
    cwd: ROOT,
    stdio: 'inherit',
  })
  if (pyRes.status !== 0) {
    fs.rmSync(stagingDir, { recursive: true, force: true })
    throw new Error(`Python PDF/PNG generator failed with exit code ${pyRes.status}`)
  }

  // 4. Compute deterministic content hash across all generated files + source JSON
  const hasher = crypto.createHash('sha256')
  hasher.update(rawJson)
  for (const f of [stagedPdf, stagedDocx, stagedTxt, stagedPng]) {
    hasher.update(fs.readFileSync(f))
  }
  const version = `ats-${hasher.digest('hex').slice(0, 8)}`

  // 5. Replace public/resume contents cleanly with versioned directory
  fs.rmSync(PUBLIC_RESUME_DIR, { recursive: true, force: true })
  const targetDir = path.join(PUBLIC_RESUME_DIR, version)
  fs.mkdirSync(targetDir, { recursive: true })

  const formats = ['pdf', 'docx', 'txt', 'png']
  const assets = {}
  for (const ext of formats) {
    const fileName = `${BASE_FILENAME}.${ext}`
    const srcFile = path.join(stagingDir, fileName)
    const dstFile = path.join(targetDir, fileName)
    fs.copyFileSync(srcFile, dstFile)
    const stat = fs.statSync(dstFile)
    assets[ext] = {
      href: `/resume/${version}/${fileName}`,
      filename: fileName,
      sizeBytes: stat.size,
    }
  }

  fs.rmSync(stagingDir, { recursive: true, force: true })

  const manifest = {
    version,
    owner: data.personal.name,
    targetTitle: data.personal.targetTitle,
    assets,
  }
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  console.log(`Generated versioned resume assets (${version}):`, manifest.assets)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
