# File Integrity Manifest — Practice #10 Mitigation

Generated: 2026-11-11
Algorithm: SHA-256

These hashes are computed on the post-mitigation state of each changed file.
They serve as a verifiable evidence artifact in place of a git commit hash,
since this repository is not under version control.

## Changed Files

| File | SHA-256 |
|------|---------|
| `AGENTS.md` | `a399e2cd510997d2f8c11a8fc14350945f7d4eff049b9fb3598c5c396954b7e6` |
| `package.json` | `737c899761283769a9646b70630674378a4175f62502364eff331360eb540643` |
| `src/App.tsx` | `16b8b615630e41fbe5f08de4cdae74ad1bbb1fd8a14d53853e3001791eb88449` |
| `src/lib/useCurrentTime.ts` | `15ff217134e7bf202edab29e3d9b1acfc36f5e6b887849d77daf3f040c82339d` |
| `src/lib/useCurrentTime.test.ts` | `32962452cb8817de066caf4b35046d5be666af1f9166476afcd44d8b1913d50c` |
| `src/agents-md.test.ts` | `63c9d251d18843bf6aee7bedf78bbb94153b7c365db5c910afbea1ecbb727d1d` |

## Verification

To reproduce these hashes, run:

```bash
sha256sum AGENTS.md package.json src/App.tsx src/lib/useCurrentTime.ts src/lib/useCurrentTime.test.ts src/agents-md.test.ts
```
