This is a Blood package (`package.blood` + `.blood` files).

Setup:
- `export PATH="$HOME/.blood/bin:$PATH"` (Blood 0.0.22)
- `blood pkg fetch` (required before first run/check when dep receipts are missing)

Commands:
- `blood guide` / `blood guide std` / `blood guide list`
- `blood check` and `blood test` after edits (both auto-sync disk)
- `blood run` (run this TUI from this directory; entry `tuiapp.main`)
