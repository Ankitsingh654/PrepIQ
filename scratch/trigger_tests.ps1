$loginBody = @{
    username = "admin"
    password = "password"
} | ConvertTo-Json

Write-Host "Logging in to PrepIQ Backend..."
try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
    $token = $loginResponse.token
    Write-Host "Logged in successfully! Token acquired."
} catch {
    Write-Error "Failed to login: $_"
    exit 1
}

$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "Triggering Database Seeding (100 Users, 1000 Quiz Attempts, AI Feedback, Current Affairs)..."
try {
    $seedingResponse = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/admin/seed-test-data" -Method Post -Headers $headers -ContentType "application/json"
    $seedingResponse | ConvertTo-Json -Depth 5 | Out-File -FilePath "d:\saatphera\saatphera\prepiq\scratch\seeding_result.json"
    Write-Host "Database Seeding COMPLETED! Saved to seeding_result.json"
} catch {
    Write-Error "Failed to seed database: $_"
    exit 1
}

Write-Host "Triggering System Stress Test (1000 Concurrent Workloads on Leaderboards, Analytics, AI Feedback, Submissions)..."
try {
    $stressResponse = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/admin/stress-test" -Method Post -Headers $headers -ContentType "application/json"
    $stressResponse | ConvertTo-Json -Depth 5 | Out-File -FilePath "d:\saatphera\saatphera\prepiq\scratch\stress_result.json"
    Write-Host "Stress Test COMPLETED! Saved to stress_result.json"
} catch {
    Write-Error "Failed to execute stress test: $_"
    exit 1
}
