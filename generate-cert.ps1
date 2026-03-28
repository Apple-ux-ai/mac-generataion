# 生成自签名证书脚本
$certName = "GenerationToolSelfSigned"
$certPassword = ConvertTo-SecureString -String "123456" -Force -AsPlainText
$certFile = "GenerationTool.pfx"

# 检查证书文件是否已存在
if (Test-Path $certFile) {
    Write-Host "证书文件已存在: $certFile"
    exit 0
}

# 创建自签名证书
$cert = New-SelfSignedCertificate -CertStoreLocation "Cert:\CurrentUser\My" -Subject "CN=$certName" -KeyAlgorithm RSA -KeyLength 2048 -Provider "Microsoft Enhanced RSA and AES Cryptographic Provider" -KeyExportPolicy Exportable -KeyUsage DigitalSignature -Type CodeSigningCert

# 导出 PFX 文件
$certPath = "Cert:\CurrentUser\My\$($cert.Thumbprint)"
Export-PfxCertificate -Cert $certPath -FilePath $certFile -Password $certPassword

Write-Host "自签名证书已生成: $certFile"
Write-Host "密码: 123456"
