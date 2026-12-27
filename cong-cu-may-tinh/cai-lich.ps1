# Dat lich chay cong cu quet Bang xu huong moi ngay luc 10:00 (gio cua may).
# Chay: powershell -ExecutionPolicy Bypass -File cai-lich.ps1
$thuMuc = Split-Path -Parent $MyInvocation.MyCommand.Path
$hanhDong = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$thuMuc\chay.cmd`"" -WorkingDirectory $thuMuc
$luc = New-ScheduledTaskTrigger -Daily -At "10:00"
$cai = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 2) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "Bang xu huong 10h" -Action $hanhDong -Trigger $luc -Settings $cai -Description "Quet Douyin, Xiaohongshu, X, YouTube, Google Trends roi day len kho bang-xu-huong" -Force | Out-Null
Write-Host "Da dat lich: moi ngay 10:00 chay $thuMuc\chay.cmd"
Write-Host "Go lich: Unregister-ScheduledTask -TaskName 'Bang xu huong 10h' -Confirm:`$false"
