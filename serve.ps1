param([switch]$NoBrowser)
$port = 8080
$ip = [System.Net.IPAddress]::Loopback

try {
    $listener = [System.Net.Sockets.TcpListener]::new($ip, $port)
    $listener.Start()
} catch {
    $port = 8085
    $listener = [System.Net.Sockets.TcpListener]::new($ip, $port)
    $listener.Start()
}

$url = "http://localhost:$port/"
Write-Host "==========================================" -ForegroundColor Green
Write-Host " UniFit Servidor Local Ativo em:" -ForegroundColor Cyan
Write-Host " $url" -ForegroundColor Yellow
Write-Host " Pressione Ctrl+C para encerrar." -ForegroundColor Gray
Write-Host "==========================================" -ForegroundColor Green

if (-not $NoBrowser) {
    try {
        Start-Process $url
    } catch {}
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".webmanifest" = "application/manifest+json"
}

try {
    $rootFullPath = [System.IO.Path]::GetFullPath($PSScriptRoot)
    while ($true) {
        $client = $null
        try {
            $client = $listener.AcceptTcpClient()
            $client.ReceiveTimeout = 5000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::UTF8)

            $requestLine = $reader.ReadLine()
            if (-not [string]::IsNullOrEmpty($requestLine)) {
                $tokens = $requestLine.Split(" ")
                if ($tokens.Length -ge 2 -and ($tokens[0] -eq "GET" -or $tokens[0] -eq "HEAD")) {
                    $rawPath = [System.Uri]::UnescapeDataString($tokens[1].Split("?")[0]).TrimStart("/")
                    if ([string]::IsNullOrEmpty($rawPath)) { $rawPath = "index.html" }
                    $localPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($rootFullPath, $rawPath.Replace("/", "\")))

                    if ($localPath.StartsWith($rootFullPath, [System.StringComparison]::OrdinalIgnoreCase) -and [System.IO.File]::Exists($localPath)) {
                        $ext = [System.IO.Path]::GetExtension($localPath).ToLower()
                        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
                        $bytes = [System.IO.File]::ReadAllBytes($localPath)

                        $header = "HTTP/1.1 200 OK`r`n" +
                                  "Content-Type: $contentType`r`n" +
                                  "Content-Length: $($bytes.Length)`r`n" +
                                  "Cache-Control: no-cache, no-store, must-revalidate`r`n" +
                                  "Pragma: no-cache`r`n" +
                                  "Expires: 0`r`n" +
                                  "Access-Control-Allow-Origin: *`r`n" +
                                  "Connection: close`r`n`r`n"
                        $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
                        $stream.Write($headerBytes, 0, $headerBytes.Length)
                        if ($tokens[0] -eq "GET") {
                            $stream.Write($bytes, 0, $bytes.Length)
                        }
                    } else {
                        $notFoundBody = [System.Text.Encoding]::UTF8.GetBytes("404 Não Encontrado")
                        $header = "HTTP/1.1 404 Not Found`r`n" +
                                  "Content-Type: text/plain; charset=utf-8`r`n" +
                                  "Content-Length: $($notFoundBody.Length)`r`n" +
                                  "Connection: close`r`n`r`n"
                        $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
                        $stream.Write($headerBytes, 0, $headerBytes.Length)
                        if ($tokens[0] -eq "GET") {
                            $stream.Write($notFoundBody, 0, $notFoundBody.Length)
                        }
                    }
                }
            }
            $stream.Flush()
        } catch {
            # Ignora desconexoes abruptas do cliente
        } finally {
            if ($null -ne $client) {
                try { $client.Close() } catch {}
            }
        }
    }
} finally {
    $listener.Stop()
}
