# Contributing

## Set up

You need pnpm 12, Microsoft Edge for the browser tests, and Node 22, 24 or 26. The test tool doesn't
support Node 23 and 25, which no longer get updates.

1. `pnpm install`
2. Download the four `.fp16.onnx` files from
   [Hugging Face](https://huggingface.co/usergaia/extract-models/tree/main) into `models/`.
3. `pnpm dev`

**Why local models?** The finished site downloads them from Hugging Face. Development and tests use the
copies in `models/`, because the browser tests start with an empty browser each time and would download
them again and again. They also work offline this way. Git ignores the folder.

| Command            | What it does                                                      |
| ------------------ | ----------------------------------------------------------------- |
| `pnpm build`       | Writes the finished site to `build/`                              |
| `pnpm check`       | Type check                                                        |
| `pnpm lint`        | Code rules and formatting                                         |
| `pnpm test`        | Unit tests                                                        |
| `pnpm test:e2e`    | Browser tests in Microsoft Edge, desktop and phone size           |
| `pnpm test:models` | Asks Hugging Face whether the published models are the right ones |

**A green browser test run can be half a run.** The scan tests need 32 photos in `tests/photos/`. They
belong to their photographers, so they aren't in this repository; ask the owner for them. Without them,
about half of the browser tests are skipped, and the list says so.

## Where things are

| Folder              | What's in it                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `src/routes`        | One folder per page                                               |
| `src/lib/contracts` | Types shared by all modules                                       |
| `src/lib/ml`        | The scanner: model download, engine, box maths. No UI, no storage |
| `src/lib/storage`   | Past scans, kept in the browser                                   |
| `src/lib/home`      | Home page                                                         |
| `src/lib/scan`      | Scan screens                                                      |
| `src/lib/editor`    | Marking a part by hand                                            |
| `src/lib/guides`    | Looking up removal guides on iFixit                               |
| `src/lib/photo`     | Opening photos and showing them                                   |
| `src/lib/ui`        | Buttons, icons and other pieces used everywhere                   |
| `src/lib/data`      | Devices, parts, models, quotes, links, credits                    |
| `src/lib/text.ts`   | All other wording                                                 |

## Rules

`pnpm lint` and `pnpm build` check the first three.

- `ml/` and `storage/` know nothing about each other or about the UI.
- Functions stay under 40 lines, components under 150. Numbers with a meaning get a name.
- Svelte 5 runes only, no stores.
- Every `ort.Tensor` is disposed, also after an error. The screens free the scanner after each scan, because
  a loaded model holds 550 to 900 MB.
- Advice about safety, removal and recycling is quoted from its source with a link, never written by us.
- Photos never leave the device. Other sites only get the search words someone types.

## Changing a model

1. Upload the new file to Hugging Face and copy it to `models/`.
2. In `src/lib/data/models.ts`, update the version in the address, the size, the hash, and the labels if they
   changed. Then run `pnpm test:models`.
3. Run `scripts/python_reference.py` (how: see its first lines). It writes what the original model finds in
   Python to `tests/fixtures/python-reference.json`; the browser tests compare the scanner with that.
4. Run all tests. The list in `src/lib/ml/overlaps.test.ts` names the duplicates removed from those results,
   so look at each difference before you change it.

## Hosting

Any host for static files works if it sends the headers in `static/_headers`: scanning on several cores
needs the first two. No file of the finished site is over 25 MB, the limit of Cloudflare.

Cloudflare Pages publishes `main` at https://extract-re.pages.dev. Its build command is `pnpm build`, its
output directory `build`, and the environment variable `PNPM_VERSION` has to be `12.18.0`.

Addresses ending in `workers.dev` don't work: Hugging Face refuses to send them the models.
