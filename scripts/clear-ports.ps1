$ports = @(3001, 3002, 3003, 5173, 5174, 5175, 4173)
foreach ($port in $ports) {
    try {
        $processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty OwningProcess -Unique

        foreach ($pid in $processes) {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
    } catch {
        # Ignore port cleanup errors; they are non-fatal for startup
    }
}

Write-Host "Cleared stale app ports."
