param(
  [string]$IpAddress
)

$ErrorActionPreference = 'Stop'
$repositoryPath = $PSScriptRoot
$certificateDirectory = Join-Path $repositoryPath '.local-ssl'

if (-not $IpAddress) {
  $network = Get-NetIPConfiguration |
    Where-Object { $_.IPv4DefaultGateway -ne $null } |
    Select-Object -First 1
  $IpAddress = $network.IPv4Address |
    Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' } |
    Select-Object -ExpandProperty IPAddress -First 1
}

if ($IpAddress -notmatch '^\d{1,3}(\.\d{1,3}){3}$') {
  throw 'No se encontro una direccion IPv4 local valida. Pasala como argumento: npm run setup:lan-https -- -IpAddress 192.168.x.x'
}

$openssl = (Get-Command openssl -ErrorAction Stop).Source
New-Item -ItemType Directory -Path $certificateDirectory -Force | Out-Null

$caKey = Join-Path $certificateDirectory 'root-ca.key'
$caCertificate = Join-Path $certificateDirectory 'root-ca.crt'
$serverKey = Join-Path $certificateDirectory 'server.key'
$serverRequest = Join-Path $certificateDirectory 'server.csr'
$serverCertificate = Join-Path $certificateDirectory 'server.crt'
$extensionsFile = Join-Path $certificateDirectory 'server-extensions.cnf'

if (-not (Test-Path $caKey) -or -not (Test-Path $caCertificate)) {
  & $openssl genrsa -out $caKey 3072
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la clave privada de la CA local.' }

  & $openssl req -x509 -new -key $caKey -sha256 -days 3650 -out $caCertificate `
    -subj '/CN=Ritmo Local Development CA' `
    -addext 'basicConstraints=critical,CA:TRUE' `
    -addext 'keyUsage=critical,keyCertSign,cRLSign' `
    -addext 'subjectKeyIdentifier=hash'
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el certificado raiz local.' }
}

@"
subjectAltName = IP:$IpAddress, DNS:localhost
extendedKeyUsage = serverAuth
"@ | Set-Content -Path $extensionsFile -Encoding ascii

& $openssl genrsa -out $serverKey 2048
if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la clave privada del servidor.' }

& $openssl req -new -key $serverKey -out $serverRequest -subj "/CN=$IpAddress"
if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la solicitud del certificado del servidor.' }

& $openssl x509 -req -in $serverRequest -CA $caCertificate -CAkey $caKey `
  -CAcreateserial -out $serverCertificate -days 397 -sha256 -extfile $extensionsFile
if ($LASTEXITCODE -ne 0) { throw 'No se pudo firmar el certificado HTTPS del servidor.' }

$fingerprint = & $openssl x509 -in $caCertificate -noout -fingerprint -sha256
if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer la huella digital del certificado raiz.' }

Write-Host "Certificado HTTPS local creado para $IpAddress."
Write-Host "Descarga la CA desde http://$($IpAddress):5188/local-https-ca.crt e instalala como autoridad de confianza en el celular."
Write-Host "Verifica que la huella coincida: $fingerprint"
Write-Host "Despues inicia el servidor con npm run dev:lan y abri https://$($IpAddress):5189/."
