# Makes a PDF copy of every PowerPoint in public/materials/, so it can be read on the site.
# Needs PowerPoint. Run after adding a .ppt or .pptx, then run:  npm run scan
#   powershell -ExecutionPolicy Bypass -File scripts/previews.ps1
$ErrorActionPreference = 'Stop'
$materials = Join-Path (Split-Path $PSScriptRoot) 'public\materials'
$previews = Join-Path (Split-Path $PSScriptRoot) 'public\previews'

$todo = @(Get-ChildItem -LiteralPath $materials -Recurse -File |
  Where-Object { $_.Extension -in '.ppt', '.pptx' -and -not $_.Name.StartsWith('~$') } |
  ForEach-Object {
    $pdf = Join-Path $previews ($_.FullName.Substring($materials.Length + 1) + '.pdf')
    if (-not (Test-Path -LiteralPath $pdf) -or (Get-Item -LiteralPath $pdf).LastWriteTime -lt $_.LastWriteTime) {
      [pscustomobject]@{ Source = $_.FullName; Pdf = $pdf }
    }
  })
if ($todo.Count -eq 0) { 'Nothing to convert.'; exit 0 }

# A fresh PowerPoint for each file, so one that crashes it doesn't stop the rest.
$failed = 0
foreach ($item in $todo) {
  $app = $null; $deck = $null
  try {
    New-Item -ItemType Directory -Force -Path (Split-Path $item.Pdf) | Out-Null
    $app = New-Object -ComObject PowerPoint.Application
    $app.AutomationSecurity = 3 # never run macros
    $deck = $app.Presentations.Open($item.Source, -1, 0, 0) # read-only, no window
    $deck.SaveAs($item.Pdf, 32) # 32 = PDF
    "Converted $($item.Source.Substring($materials.Length + 1))"
  } catch {
    $failed++
    "FAILED $($item.Source): $($_.Exception.Message)"
  }
  try { if ($deck) { $deck.Close() } } catch {}
  try { if ($app -and $app.Presentations.Count -eq 0) { $app.Quit() } } catch {} # stays open if you were using it
  foreach ($o in $deck, $app) { if ($o) { [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o) } }
  Start-Sleep -Seconds 2 # let it close before the next one starts
}
if ($failed) { exit 1 }
