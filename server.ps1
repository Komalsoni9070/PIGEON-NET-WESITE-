# ==============================================================================
# GOLU PIGEON NET SERVICE - LIGHTWEIGHT POWERSHELL WEB SERVER & REST API
# Zero dependencies needed - uses Windows built-in .NET HttpListener
# Serves static files and provides GET/POST /api/reviews custom database API
# ==============================================================================

$root = $PSScriptRoot
if (-not $root) {
    $root = Get-Location
}

$dataPath = Join-Path $root "data"
$reviewsJsonPath = Join-Path $dataPath "reviews.json"
$notificationsJsonPath = Join-Path $dataPath "notifications.json"
$uploadsDir = Join-Path $root "uploads"

if (-not (Test-Path $dataPath)) { New-Item -ItemType Directory -Path $dataPath -Force | Out-Null }
if (-not (Test-Path $uploadsDir)) { New-Item -ItemType Directory -Path $uploadsDir -Force | Out-Null }

$portsToTry = @(8080, 8081, 8085, 3000)
$listener = $null
$activePort = $null

foreach ($p in $portsToTry) {
    try {
        $tryListener = New-Object System.Net.HttpListener
        $tryListener.Prefixes.Add("http://localhost:$p/")
        $tryListener.Start()
        $listener = $tryListener
        $activePort = $p
        break
    }
    catch {
        if ($tryListener) { $tryListener.Close() }
    }
}

if (-not $listener) {
    Write-Error "Could not start server on ports $($portsToTry -join ', '). Check if ports are in use or open index.html directly in your browser."
    exit 1
}

Write-Host "==========================================================" -ForegroundColor Green
Write-Host " GOLU PIGEON NET SERVICE - LOCAL SERVER STARTED!" -ForegroundColor Cyan
Write-Host " Server running at: http://localhost:$activePort/" -ForegroundColor Yellow
Write-Host " Custom Database API: http://localhost:$activePort/api/reviews" -ForegroundColor Yellow
Write-Host " Press Ctrl+C in this window to stop the server." -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Green

# Auto-open default browser
Start-Process "http://localhost:$activePort/"

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".png"  = "image/png"
    ".webp" = "image/webp"
    ".avif" = "image/avif"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp4"  = "video/mp4"
    ".webm" = "video/webm"
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        # Add CORS headers
        $response.Headers.Add("Access-Control-Allow-Origin", "*")
        $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS, DELETE")
        $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")

        if ($request.HttpMethod -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Close()
            continue
        }

        $rawUrl = $request.RawUrl.Split('?')[0]

        # REST API: GET /api/reviews
        if ($rawUrl -eq "/api/reviews" -and $request.HttpMethod -eq "GET") {
            $response.ContentType = "application/json; charset=utf-8"
            if (Test-Path $reviewsJsonPath) {
                $bytes = [System.IO.File]::ReadAllBytes($reviewsJsonPath)
            } else {
                $emptyJson = "[]"
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($emptyJson)
            }
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            $response.Close()
            continue
        }

        # REST API: POST /api/reviews
        if ($rawUrl -eq "/api/reviews" -and $request.HttpMethod -eq "POST") {
            $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
            $body = $reader.ReadToEnd()
            $reader.Close()

            try {
                $newReview = $body | ConvertFrom-Json
                $currentList = @()
                if (Test-Path $reviewsJsonPath) {
                    $raw = Get-Content -Raw -Path $reviewsJsonPath -Encoding UTF8
                    if ($raw) {
                        $currentList = @($raw | ConvertFrom-Json)
                    }
                }
                
                # Prepend new review
                $updatedList = @($newReview) + $currentList
                $jsonOutput = $updatedList | ConvertTo-Json -Depth 10
                [System.IO.File]::WriteAllText($reviewsJsonPath, $jsonOutput, [System.Text.Encoding]::UTF8)

                $respMsg = '{"status":"success","message":"Review saved in custom database"}'
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($respMsg)
                $response.ContentType = "application/json; charset=utf-8"
                $response.StatusCode = 201
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            catch {
                $response.StatusCode = 500
                $err = '{"status":"error","message":"Could not save review"}'
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($err)
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            $response.Close()
            continue
        }

        # REST API: GET /api/notifications
        if ($rawUrl -eq "/api/notifications" -and $request.HttpMethod -eq "GET") {
            $response.ContentType = "application/json; charset=utf-8"
            if (Test-Path $notificationsJsonPath) {
                $bytes = [System.IO.File]::ReadAllBytes($notificationsJsonPath)
            } else {
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("[]")
            }
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            $response.Close()
            continue
        }

        # REST API: POST /api/notifications
        if ($rawUrl -eq "/api/notifications" -and $request.HttpMethod -eq "POST") {
            $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
            $body = $reader.ReadToEnd()
            $reader.Close()

            try {
                $newEntry = $body | ConvertFrom-Json
                $currentList = @()
                if (Test-Path $notificationsJsonPath) {
                    $raw = Get-Content -Raw -Path $notificationsJsonPath -Encoding UTF8
                    if ($raw) {
                        $currentList = @($raw | ConvertFrom-Json)
                    }
                }

                $updatedList = @($newEntry) + $currentList
                $jsonOutput = $updatedList | ConvertTo-Json -Depth 10
                [System.IO.File]::WriteAllText($notificationsJsonPath, $jsonOutput, [System.Text.Encoding]::UTF8)

                $respMsg = '{"status":"success","message":"Notification logged"}'
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($respMsg)
                $response.ContentType = "application/json; charset=utf-8"
                $response.StatusCode = 201
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            catch {
                $response.StatusCode = 500
                $err = '{"status":"error","message":"Could not log notification"}'
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($err)
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            $response.Close()
            continue
        }

        # Static File Serving
        $subPath = [System.Uri]::UnescapeDataString($rawUrl.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($subPath)) {
            $subPath = "index.html"
        }

        $subPath = $subPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
        $filePath = Join-Path $root $subPath

        if (Test-Path -Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $response.ContentType = $contentType
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.OutputStream.Write($notFound, 0, $notFound.Length)
        }

        $response.Close()
    }
    catch {
        # Handle client connection teardowns gracefully
    }
}
