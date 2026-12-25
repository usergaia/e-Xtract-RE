# e-Xtract

Take a photo of an opened phone, laptop, computer or router. e-Xtract finds the parts, then points to
removal guides, prices and drop-off points. Scans run in the browser; photos never leave the device.

Non-commercial project.

## Run it

```sh
pnpm install
pnpm dev
```

The scanner needs the four model files in `static/models/` (not in this repository):
`smartphone`, `laptop`, `computer` and `router`, each `.fp16.onnx`.

| Command         | What it does                                            |
| --------------- | ------------------------------------------------------- |
| `pnpm build`    | Writes the finished site to `build/`                    |
| `pnpm check`    | Type check                                              |
| `pnpm lint`     | Code rules and formatting                               |
| `pnpm test`     | Unit tests                                              |
| `pnpm test:e2e` | Browser tests in Microsoft Edge, desktop and phone size |

## Where things are

| Folder              | What's in it                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `src/lib/contracts` | Types shared by all modules                                       |
| `src/lib/ml`        | The scanner: model download, engine, box maths. No UI, no storage |
| `src/lib/storage`   | Past scans, kept in the browser                                   |
| `src/lib/scan`      | Scan screens                                                      |
| `src/lib/editor`    | Marking a part by hand                                            |
| `src/lib/data`      | Devices, parts, quotes, links, credits                            |
| `src/lib/text.ts`   | All wording                                                       |

Multi-core scanning needs the two headers in `static/_headers`; the host has to send them.
