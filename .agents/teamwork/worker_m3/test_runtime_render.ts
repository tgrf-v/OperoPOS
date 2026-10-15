// Runtime verification of Vite Dev Server pages
async function main() {
  const url = "http://localhost:5173"
  console.log("Checking Dev Server:", url)
  const res = await fetch(url)
  console.log("HTTP Status:", res.status)
  const html = await res.text()
  console.log("HTML length:", html.length)
  console.log("Has root element:", html.includes('<div id="root">'))
  console.log("Has Vite script:", html.includes('/src/main.tsx'))
}
main().catch(console.error)
