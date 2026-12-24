@echo off
chcp 65001 > nul
setlocal

echo ==================================================
echo   《춘천IN》 다운로드 파일 자동 정리 (GitHub Desktop용)
echo ==================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$repo = '%~dp0'.TrimEnd('');" ^
  "$dl = Join-Path $env:USERPROFILE 'Downloads';" ^
  "$artDir = Join-Path $repo 'articles';" ^
  "$dataDir = Join-Path $repo 'data';" ^
  "if (!(Test-Path $artDir)) { New-Item -ItemType Directory -Path $artDir | Out-Null };" ^
  "if (!(Test-Path $dataDir)) { New-Item -ItemType Directory -Path $dataDir | Out-Null };" ^
  "$moved = 0;" ^
  "" ^
  "# 1. articles.js (번호 붙은 파일 포함 가장 최신 1개 -> data/articles.js)" ^
  "$artJs = Get-ChildItem -Path $dl -Filter 'articles*.js' -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^articles( \(\d+\))?\.js$' } | Sort-Object LastWriteTime -Descending;" ^
  "if ($artJs) {" ^
  "  $latest = $artJs[0];" ^
  "  Copy-Item -Path $latest.FullName -Destination (Join-Path $dataDir 'articles.js') -Force;" ^
  "  $artJs | Remove-Item -Force;" ^
  "  Write-Host ('[완료] ' + $latest.Name + '  -->  data\articles.js') -ForegroundColor Green;" ^
  "  $moved++;" ^
  "}" ^
  "" ^
  "# 2. calendar.js (번호 붙은 파일 포함 가장 최신 1개 -> data/calendar.js)" ^
  "$calJs = Get-ChildItem -Path $dl -Filter 'calendar*.js' -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^calendar( \(\d+\))?\.js$' } | Sort-Object LastWriteTime -Descending;" ^
  "if ($calJs) {" ^
  "  $latest = $calJs[0];" ^
  "  Copy-Item -Path $latest.FullName -Destination (Join-Path $dataDir 'calendar.js') -Force;" ^
  "  $calJs | Remove-Item -Force;" ^
  "  Write-Host ('[완료] ' + $latest.Name + '  -->  data\calendar.js') -ForegroundColor Green;" ^
  "  $moved++;" ^
  "}" ^
  "" ^
  "# 3. 새 기사 HTML 파일 (코너 접두사 일치 파일 -> articles/)" ^
  "$htmlFiles = Get-ChildItem -Path $dl -Filter '*.html' -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^(cover|bangdam|photo|invitation|gallery|film|essay)-[0-9]{8}(-[0-9]+)?( \(\d+\))?\.html$' } | Sort-Object LastWriteTime -Descending;" ^
  "$seen = @{};" ^
  "foreach ($f in $htmlFiles) {" ^
  "  $cleanName = $f.Name -replace ' \(\d+\)(?=\.html$)', '';" ^
  "  if (-not $seen.ContainsKey($cleanName)) {" ^
  "    Copy-Item -Path $f.FullName -Destination (Join-Path $artDir $cleanName) -Force;" ^
  "    Write-Host ('[완료] ' + $f.Name + '  -->  articles\' + $cleanName) -ForegroundColor Cyan;" ^
  "    $seen[$cleanName] = $true;" ^
  "    $moved++;" ^
  "  }" ^
  "  Remove-Item -Path $f.FullName -Force;" ^
  "}" ^
  "" ^
  "Write-Host '';" ^
  "if ($moved -eq 0) {" ^
  "  Write-Host '다운로드 폴더에 새로 옮길 《춘천IN》 파일이 없습니다.' -ForegroundColor Yellow;" ^
  "} else {" ^
  "  Write-Host ('총 ' + $moved + '개의 파일 정리가 끝났습니다!') -ForegroundColor Green;" ^
  "  Write-Host '이제 GitHub Desktop에서 [Commit] -> [Push]만 누르면 발행이 완료됩니다.' -ForegroundColor White;" ^
  "}"

echo.
pause
