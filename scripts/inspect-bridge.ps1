# 查看 qq bridge 进程与启动方式（临时，用后即删）
$c = Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($c) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)"
  $cmd1 = if ($p.CommandLine) { $p.CommandLine.Substring(0, [Math]::Min(140, $p.CommandLine.Length)) } else { '(null)' }
  Write-Output "port3100 pid=$($c.OwningProcess) cmd=$cmd1"
  if ($p.ParentProcessId) {
    $pp = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)"
    if ($pp) {
      $cmd2 = if ($pp.CommandLine) { $pp.CommandLine.Substring(0, [Math]::Min(160, $pp.CommandLine.Length)) } else { '(null)' }
      Write-Output "parent pid=$($pp.ProcessId) cmd=$cmd2"
    }
  }
} else { Write-Output 'port 3100 not listening' }
Get-ChildItem C:\qq-bridge\scripts -Filter *.bat -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name
Get-ChildItem C:\qq-bridge -Filter *.bat -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name
