# Examples

Try these with the CLI (from the repo root):

```bash
node bin/aslicheck.js check 18001234                      # official (SBI)
node bin/aslicheck.js check https://hdfc-kyc-verify.example.com   # lookalike (fictional example domain)
node bin/aslicheck.js check hdfcbank.kyc@okaxis           # lookalike UPI ID
node bin/aslicheck.js check 9876543210                    # unverified (not in registry)
node bin/aslicheck.js check AD-HDFCBK-S                   # lookalike SMS sender ID
node bin/aslicheck.js list --category bank
node bin/aslicheck.js validate
```

Add `--json` to any command for machine-readable output.
Exit codes: `0` official, `1` lookalike, `2` unverified or usage error.
