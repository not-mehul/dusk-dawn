# Signing the apps: `dd-signing`

Every Dusk & Dawn app is an APK that phones install from its GitHub release. Android only installs an update signed with **the same key** as the app already on the phone, so each app's key has to last forever. [`scripts/dd-signing`](scripts/dd-signing) keeps **one** key for all of them, on your phone in Termux, and puts it on every app's repository as the same four GitHub Actions secrets:

| Secret | Value | Shared |
|---|---|---|
| `KEYSTORE_BASE64` | the keystore, base64 on one line | every app |
| `KEYSTORE_PASSWORD` | its password | every app |
| `KEY_ALIAS` | `dusk-dawn` | every app |
| `KEY_PASSWORD` | the same password (a PKCS#12 key has the keystore's) | every app |

Every app's `release.yml` already reads exactly these names, so a new app needs nothing new: copy the workflow, then `dd-signing add owner/NewApp`.

## Install, in Termux

```bash
curl -fsSL https://raw.githubusercontent.com/not-mehul/dusk-dawn/main/scripts/dd-signing -o "$PREFIX/bin/dd-signing"
chmod +x "$PREFIX/bin/dd-signing"
dd-signing setup      # installs openssl, gh and apksigner, then signs you in to GitHub
```

It runs the same in bash 4 or later on Linux or macOS (install `openssl`, `gh` and Android's `apksigner` yourself).

## Once: the key

**If any app is already released signed** (Ledger is), the shared key must be that app's key, or phones with it installed will refuse its next update. Bring it in:

```bash
dd-signing import ~/storage/shared/Download/ledger.p12   # or a .jks; asks for its password
```

The key and certificate are kept exactly as they are; only the alias becomes `dusk-dawn` and the password the one you choose, so every app it signed keeps updating. If no app has been released signed yet, make a new key instead: `dd-signing init`.

Then keep a copy: `dd-signing backup` puts the keystore in `Documents/dusk-dawn-signing` on the phone's shared storage. It is encrypted with your password; keep the password in a password manager and copy the file off the phone too. Lose both and no app can ever be updated again.

## Every app

```bash
dd-signing add not-mehul/Ledger not-mehul/Habitual   # and any later app
```

For each repository it:

1. **Checks what it already ships.** It downloads the latest released APK and reads its signer with `apksigner`. Released with a different key, the repository is **left alone**, with how to fix it (import that key, or `--force` if nobody has it installed). Unsigned or never released is fine.
2. **Sets the four secrets** through `gh`, the password on standard input, never on a command line.
3. **Verifies them**: all four present and updated just now.

`dd-signing sync` puts the secrets on every added app again (after changing the password, say).

## Releasing, and checking it worked

```bash
dd-signing status                                # each app: secrets set? latest release signed with this key?
dd-signing verify not-mehul/Habitual --build     # runs the Release workflow on main (no release is made)
                                                 # and checks the APK it builds is signed with this key
dd-signing rerun not-mehul/Habitual              # re-runs the last failed Release, then checks the APK
                                                 # attached to the release is signed with this key
dd-signing release not-mehul/Habitual v1.0.2     # tags main, waits for the draft release, checks its APK
```

`rerun` is the fix for a release that failed with "Not attaching an unsigned APK": once the secrets are set, it re-runs that job, which signs the APK and attaches it to the same release.

For a build on your own machine, `dd-signing local path/to/clone` writes that clone's `android/keystore.properties` (gitignored in every app).

## Where things are

The keystore, its alias and the list of added apps live in `~/.config/dusk-dawn-signing/` (or `$DD_SIGNING_HOME`), readable only by you. The password is asked for once per run, or read from `DD_SIGNING_PASSWORD`. `dd-signing help` lists every command.

Signing every app with one key is what Android expects of one developer's apps, and lets a phone trust them as one family; the cost is that the one key matters to all of them, so back it up.
