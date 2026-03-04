# Security Policy

## 🔒 Supported Versions

| Version | Supported |
|---------|-----------|
| Latest (main) | ✅ Active support |
| Older branches | ❌ No support |

---

## 🚨 Reporting a Vulnerability

**Please do NOT report security vulnerabilities through public GitHub issues.**

If you discover a security vulnerability, please report it responsibly:

### Contact
📧 **Email:** security@techgeekstudio.com
🌐 **Website:** https://techgeekstudio.com/contact

### What to Include
Please provide as much of the following information as possible:

- Type of vulnerability (e.g., XSS, SQL Injection, CSRF, Auth bypass)
- Full path of source file(s) related to the vulnerability
- Location of the affected code (tag/branch/commit or direct URL)
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact assessment — what an attacker could do

### Response Timeline
- **Acknowledgement:** Within 48 hours
- **Initial assessment:** Within 5 business days
- **Fix timeline:** Depends on severity (critical: ASAP, high: 7 days, medium: 30 days)

---

## 🛡️ Security Best Practices for Self-Hosting

If you are deploying this project yourself:

1. **Never commit `.env` files** — use `.env.example` as a template
2. **Rotate API keys** — change all default keys before going live
3. **Use strong passwords** — change the default admin password immediately
4. **Enable HTTPS** — always deploy behind SSL/TLS
5. **Keep dependencies updated** — run `composer update` and `npm update` regularly
6. **Set `APP_DEBUG=false`** in production
7. **Restrict CORS** — only allow your specific domain in `config/cors.php`
8. **Use MySQL in production** — not SQLite

---

## 📋 Disclosure Policy

We follow **responsible disclosure**:

1. Reporter submits vulnerability details privately
2. We acknowledge receipt and investigate
3. We develop and test a fix
4. We release the fix and credit the reporter (if desired)
5. Public disclosure after fix is deployed

Thank you for helping keep TechGeekStudio secure! 🙏
