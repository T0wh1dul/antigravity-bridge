# Key box: add, list, test and delete API keys. There is deliberately no option to show a key.
# Each key is encrypted by Windows for your account only and kept in the "keys" folder.
param([string]$Action, [string]$Name)
$ErrorActionPreference = 'Stop'
$box = Join-Path $PSScriptRoot 'keys'
if (-not (Test-Path -LiteralPath $box)) {
  New-Item -ItemType Directory $box | Out-Null
  icacls $box /inheritance:r /grant:r "$($env:USERDOMAIN)\$($env:USERNAME):(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" | Out-Null
}
function Read-Name([string]$Given) {
  $n = if ($Given) { $Given } else { Read-Host 'Name of the key (for example: gemini)' }
  $n = $n.Trim().ToLower()
  if ($n -notmatch '^[a-z0-9][a-z0-9-]{1,30}$') { throw 'Use only English letters, numbers and - in the name.' }
  $n
}
function Add-Key([string]$Given) {
  $n = Read-Name $Given
  $file = Join-Path $box "$n.key"
  if ((Test-Path -LiteralPath $file) -and (Read-Host "'$n' is already saved. Replace it? (y/n)") -ne 'y') { return }
  $secure = Read-Host "Paste the key for '$n' and press Enter (nothing will show)" -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b).Trim() } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
  if ($plain.Length -lt 16 -or $plain -match '\s') { Write-Host 'That does not look like a complete key. Nothing was saved.'; return }
  ConvertTo-SecureString $plain -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -Encoding ascii -LiteralPath $file
  $plain = $null
  Write-Host "Saved '$n'."
  if ($n -like 'gemini*') { Test-Gemini }
}
function Show-Names {
  $all = @(Get-ChildItem -LiteralPath $box -Filter *.key)
  if (-not $all) { Write-Host 'The key box is empty.' }
  foreach ($k in $all) { Write-Host (" - {0}   saved {1:d MMM yyyy}" -f $k.BaseName, $k.LastWriteTime) }
}
function Remove-Key([string]$Given) {
  $n = Read-Name $Given
  $file = Join-Path $box "$n.key"
  if (-not (Test-Path -LiteralPath $file)) { Write-Host "There is no key named '$n'."; return }
  if ((Read-Host "Delete '$n'? (y/n)") -eq 'y') { Remove-Item -LiteralPath $file; Write-Host "Deleted '$n'." }
}
function Test-Gemini { Write-Host 'Checking the Gemini key with Google...'; node (Join-Path $PSScriptRoot 'bridge.mjs') check-key }
function Invoke-Choice([string]$c, [string]$n) {
  switch ($c) { { $_ -in '1', 'add' } { Add-Key $n } { $_ -in '2', 'list' } { Show-Names } { $_ -in '3', 'test' } { Test-Gemini } { $_ -in '4', 'delete' } { Remove-Key $n } default { Write-Host 'Choose 1, 2, 3, 4 or 5.' } }
}
if ($Action) { Invoke-Choice $Action $Name; return }
while ($true) {
  Write-Host "`nAPI KEY BOX`n 1  Add or replace a key`n 2  See saved names (never the keys)`n 3  Test the Gemini key`n 4  Delete a key`n 5  Close"
  $c = Read-Host 'Choose'
  if ($c -eq '5') { break }
  try { Invoke-Choice $c } catch { Write-Host $_.Exception.Message }
}
