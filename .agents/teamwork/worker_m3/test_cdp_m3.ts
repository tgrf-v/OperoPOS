// Headless Chrome CDP Verification for Milestone 3 with Auth Pre-seeded
import { spawn } from "child_process"
import path from "path"
import os from "os"

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9335
const TEMP_PROFILE = path.join(os.tmpdir(), "chrome-m3-preauth-profile")

async function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function runAudit() {
  console.log("Launching Headless Chrome on port", PORT)
  const chromeProc = spawn(
    CHROME_PATH,
    [
      `--remote-debugging-port=${PORT}`,
      "--headless=new",
      `--user-data-dir=${TEMP_PROFILE}`,
      "http://localhost:5173/#dashboard",
    ],
    { stdio: "ignore" }
  )

  try {
    await wait(2500)
    const listRes = await fetch(`http://localhost:${PORT}/json`)
    const tabs = await listRes.json()
    const targetTab = tabs.find((t: any) => t.type === "page") || tabs[0]
    if (!targetTab) throw new Error("No page target found")

    const ws = new WebSocket(targetTab.webSocketDebuggerUrl)
    await new Promise((r) => (ws.onopen = r))

    let msgId = 1
    const send = (method: string, params: any = {}) => {
      const id = ++msgId
      return new Promise<any>((resolve) => {
        const handler = (evt: any) => {
          const data = JSON.parse(evt.data.toString())
          if (data.id === id) {
            ws.removeEventListener("message", handler)
            resolve(data.result)
          }
        }
        ws.addEventListener("message", handler)
        ws.send(JSON.stringify({ id, method, params }))
      })
    }

    await send("Runtime.enable")
    await send("Page.enable")

    console.log("1. Setting auth session into localStorage...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const adminUser = {
          id: "5",
          employeeCode: "ADM-001",
          name: "Administrator",
          jobTitle: "Finance & Administrator",
          department: "Manajemen & Keuangan",
          email: "admin@gmail.com",
          phone: "0812-0000-0000",
          password: "admin",
          role: "admin",
          status: "active",
        };
        localStorage.setItem("operopos_auth_session_v1", JSON.stringify(adminUser));
        localStorage.setItem("operopos_active_page", "dashboard");
        window.location.reload();
      })()`,
    })

    await wait(3000)

    const postAuth = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        headings: Array.from(document.querySelectorAll('h1, h2, h3')).map(h => h.innerText),
        hasSidebar: !!document.querySelector('[data-sidebar="sidebar"]'),
      })`,
    })
    console.log("Authenticated state:", JSON.parse(postAuth.result.value))

    // 2. Test #employees
    console.log("\n2. Navigating to #employees...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        if (window.__setActivePage) window.__setActivePage('employees');
        else window.location.hash = 'employees';
      })()`,
    })
    await wait(3000)

    const empState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        title: document.querySelector('h2')?.innerText,
        tabs: Array.from(document.querySelectorAll('button')).filter(b => b.innerText.includes('Karyawan') || b.innerText.includes('Bagan')).map(b => b.innerText),
        tableHeaders: Array.from(document.querySelectorAll('th')).map(th => th.innerText.trim()).filter(Boolean),
        tableRowCount: document.querySelectorAll('tbody tr').length,
        firstRowText: document.querySelector('tbody tr:first-child')?.innerText?.replace(/\\s+/g, ' ') || null
      })`,
    })
    console.log("Employees Module Loaded:", JSON.parse(empState.result.value))

    // 2b. Toggle Org Chart
    console.log("\n2b. Toggling to Org Chart...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const orgBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Bagan Organisasi'));
        if (orgBtn) orgBtn.click();
      })()`,
    })
    await wait(1500)

    const orgState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        hasPimpinanCard: document.body.innerText.includes('Pimpinan Apotek'),
        nodeCardCount: document.querySelectorAll('.rounded-lg.border, .rounded-lg.border-2').length,
        nodeNames: Array.from(document.querySelectorAll('h3, h4')).map(h => h.innerText)
      })`,
    })
    console.log("Org Chart View Loaded:", JSON.parse(orgState.result.value))

    // 3. Test #reports
    console.log("\n3. Navigating to #reports...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        if (window.__setActivePage) window.__setActivePage('reports');
        else window.location.hash = 'reports';
      })()`,
    })
    await wait(3000)

    const repState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        title: document.querySelector('h2')?.innerText,
        tabs: Array.from(document.querySelectorAll('[role=\"tab\"]')).map(t => t.innerText),
        scorecards: Array.from(document.querySelectorAll('.text-2xl.font-bold')).map(el => el.innerText),
        tableHeaders: Array.from(document.querySelectorAll('th')).map(th => th.innerText.trim()).filter(Boolean),
        tableRowCount: document.querySelectorAll('tbody tr').length
      })`,
    })
    console.log("Reports Module (P&L):", JSON.parse(repState.result.value))

    // 3b. Aged Payables
    console.log("\n3b. Switching to Aged Payables...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const tab = Array.from(document.querySelectorAll('[role=\"tab\"]')).find(t => t.innerText.includes('Umur Hutang'));
        if (tab) tab.click();
      })()`,
    })
    await wait(2000)

    const agedState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        scorecards: Array.from(document.querySelectorAll('.text-2xl.font-bold')).map(el => el.innerText),
        tableHeaders: Array.from(document.querySelectorAll('th')).map(th => th.innerText.trim()).filter(Boolean),
        tableRowCount: document.querySelectorAll('tbody tr').length
      })`,
    })
    console.log("Reports Module (Aged Payables):", JSON.parse(agedState.result.value))

    // 3c. Shift Recap
    console.log("\n3c. Switching to Shift Recap...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const tab = Array.from(document.querySelectorAll('[role=\"tab\"]')).find(t => t.innerText.includes('Shift Kasir'));
        if (tab) tab.click();
      })()`,
    })
    await wait(2000)

    const shiftState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        scorecards: Array.from(document.querySelectorAll('.text-2xl.font-bold')).map(el => el.innerText),
        tableHeaders: Array.from(document.querySelectorAll('th')).map(th => th.innerText.trim()).filter(Boolean),
        tableRowCount: document.querySelectorAll('tbody tr').length
      })`,
    })
    console.log("Reports Module (Shift Recap):", JSON.parse(shiftState.result.value))

    // 4. Test #settings
    console.log("\n4. Navigating to #settings...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        if (window.__setActivePage) window.__setActivePage('settings');
        else window.location.hash = 'settings';
      })()`,
    })
    await wait(3000)

    const setState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        title: document.querySelector('h2')?.innerText,
        tabs: Array.from(document.querySelectorAll('[role=\"tab\"]')).map(t => t.innerText.trim()).filter(Boolean),
        saveBtnText: Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Simpan'))?.innerText.trim(),
        hasResetBtn: !!document.querySelector('button[aria-label=\"Reset Default\"]')
      })`,
    })
    console.log("Settings Module Initial:", JSON.parse(setState.result.value))

    // 4b. Receipt Tab
    console.log("\n4b. Switching to Struk Thermal Tab...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const tab = Array.from(document.querySelectorAll('[role=\"tab\"]')).find(t => t.innerText.includes('Struk Thermal'));
        if (tab) tab.click();
      })()`,
    })
    await wait(2000)

    const recState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        previewHeader: document.querySelector('.lg\\\\:col-span-5')?.innerText?.slice(0, 150) || null,
        hasPreviewPaper: !!document.querySelector('.w-full.max-w-\\\\[340px\\\\]') || !!document.querySelector('.font-mono.text-xs.rounded-sm')
      })`,
    })
    console.log("Settings Receipt Preview:", JSON.parse(recState.result.value))

    // 4c. Purchasing Tab
    console.log("\n4c. Switching to Pembelian & Pajak Tab...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const tab = Array.from(document.querySelectorAll('[role=\"tab\"]')).find(t => t.innerText.includes('Pembelian'));
        if (tab) tab.click();
      })()`,
    })
    await wait(2000)

    const purState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        hasPrefixRp: document.body.innerText.includes('Rp') && !!document.querySelector('.pl-9'),
        poApprovalInput: (document.querySelector('input[placeholder=\"5000000\"]') as HTMLInputElement)?.value || null
      })`,
    })
    console.log("Settings Purchasing Tab:", JSON.parse(purState.result.value))

    // 4d. Backup Tab
    console.log("\n4d. Switching to Cadangkan Tab...")
    await send("Runtime.evaluate", {
      expression: `(() => {
        const tab = Array.from(document.querySelectorAll('[role=\"tab\"]')).find(t => t.innerText.includes('Cadangkan'));
        if (tab) tab.click();
      })()`,
    })
    await wait(2000)

    const bakState = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        downloadBtn: Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Unduh'))?.innerText.trim() || null,
        hasSummaryCard: !!document.querySelector('.grid.grid-cols-2')
      })`,
    })
    console.log("Settings Backup Tab:", JSON.parse(bakState.result.value))

    ws.close()
  } finally {
    chromeProc.kill()
    console.log("Chrome terminated.")
  }
}

runAudit().catch(console.error)
