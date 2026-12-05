# 重启 qq bridge（守护循环会自动拉起；临时脚本，用后即删）
$c = Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($c) { Stop-Process -Id $c.OwningProcess -Force }
Start-Sleep 14
$c2 = Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
Write-Output "qq bridge: $(if($c2){'ONLINE'}else{'down'})"
