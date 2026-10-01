import * as React from "react"
import { Terminal, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface AstNode {
  type:
    | "root"
    | "heading"
    | "paragraph"
    | "code_block"
    | "blockquote"
    | "list"
    | "list_item"
    | "text"
  depth?: number
  ordered?: boolean
  language?: string
  value?: string
  children?: AstNode[]
}

export function parseMarkdownToAst(markdown: string): AstNode {
  const lines = markdown.split(/\r?\n/)
  const root: AstNode = { type: "root", children: [] }
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing ```
      root.children!.push({
        type: "code_block",
        language: language || "text",
        value: codeLines.join("\n"),
      })
      continue
    }

    if (line.startsWith("#")) {
      const match = line.match(/^(#{1,6})\s+(.*)$/)
      if (match) {
        root.children!.push({
          type: "heading",
          depth: match[1].length,
          value: match[2],
        })
        i++
        continue
      }
    }

    if (line.startsWith(">")) {
      const quoteText = line.replace(/^>\s?/, "")
      root.children!.push({
        type: "blockquote",
        value: quoteText,
      })
      i++
      continue
    }

    if (line.match(/^[-*]\s+/)) {
      const listItems: AstNode[] = []
      while (i < lines.length && lines[i].match(/^[-*]\s+/)) {
        listItems.push({
          type: "list_item",
          value: lines[i].replace(/^[-*]\s+/, ""),
        })
        i++
      }
      root.children!.push({
        type: "list",
        ordered: false,
        children: listItems,
      })
      continue
    }

    if (line.match(/^\d+\.\s+/)) {
      const listItems: AstNode[] = []
      while (i < lines.length && lines[i].match(/^\d+\.\s+/)) {
        listItems.push({
          type: "list_item",
          value: lines[i].replace(/^\d+\.\s+/, ""),
        })
        i++
      }
      root.children!.push({
        type: "list",
        ordered: true,
        children: listItems,
      })
      continue
    }

    root.children!.push({
      type: "paragraph",
      value: line,
    })
    i++
  }

  return root
}

interface MarkdownRendererProps {
  content: string
  className?: string
}

function CodeBlockView({ language, value }: { language?: string; value?: string }) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = () => {
    if (value) {
      navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-md border border-border bg-muted/30">
      <div className="flex items-center justify-between border-b border-border bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5 font-mono">
          <Terminal className="size-3.5" />
          <span>{language || "code"}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-6 gap-1 px-2 text-xs hover:bg-muted"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Salin</span>
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{value}</code>
      </pre>
    </div>
  )
}

function renderAstNode(node: AstNode, index: number): React.ReactNode {
  switch (node.type) {
    case "heading": {
      const depth = node.depth || 1
      if (depth === 1) {
        return (
          <h1 key={index} className="text-xl font-semibold tracking-tight text-foreground mt-4 mb-2">
            {node.value}
          </h1>
        )
      }
      if (depth === 2) {
        return (
          <h2 key={index} className="text-lg font-semibold tracking-tight text-foreground mt-3 mb-2">
            {node.value}
          </h2>
        )
      }
      if (depth === 3) {
        return (
          <h3 key={index} className="text-base font-medium text-foreground mt-2 mb-1">
            {node.value}
          </h3>
        )
      }
      return (
        <h4 key={index} className="text-sm font-medium text-foreground mt-2 mb-1">
          {node.value}
        </h4>
      )
    }
    case "paragraph": {
      return (
        <p key={index} className="text-sm text-foreground/90 leading-relaxed mb-2">
          {node.value}
        </p>
      )
    }
    case "code_block": {
      return (
        <CodeBlockView
          key={index}
          language={node.language}
          value={node.value}
        />
      )
    }
    case "blockquote": {
      return (
        <blockquote
          key={index}
          className="my-2 border-l-2 border-primary pl-3 py-1 text-sm italic text-muted-foreground bg-muted/20"
        >
          {node.value}
        </blockquote>
      )
    }
    case "list": {
      if (node.ordered) {
        return (
          <ol key={index} className="my-2 list-decimal pl-5 text-sm space-y-1 text-foreground/90">
            {node.children?.map((item, idx) => (
              <li key={idx}>{item.value}</li>
            ))}
          </ol>
        )
      }
      return (
        <ul key={index} className="my-2 list-disc pl-5 text-sm space-y-1 text-foreground/90">
          {node.children?.map((item, idx) => (
            <li key={idx}>{item.value}</li>
          ))}
        </ul>
      )
    }
    default:
      return null
  }
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const ast = React.useMemo(() => parseMarkdownToAst(content), [content])

  return (
    <div className={`text-left font-sans ${className}`}>
      {ast.children?.map((node, index) => renderAstNode(node, index))}
    </div>
  )
}
