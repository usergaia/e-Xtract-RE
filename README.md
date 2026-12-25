<img src="static/icon.svg" alt="" width="64" />

# e-Xtract

Take a photo of an opened device and see which parts are inside.

![Four parts found in a photo of an opened laptop, next to a list of them](docs/parts.webp)

## What it does

- **Finds the parts** in a photo of a smartphone, laptop, computer, router or landline.
- **Asks when it isn't sure.** Compare the part with example photos, or mark one it missed.
- **Shows how to remove a part,** with guides for your model from iFixit.
- **Helps you decide what's next:** keep it, check its price, or find a drop-off point for recycling.
- **Keeps your photos private.** Scans run in your browser, and past scans are saved only there.

| Device             | Parts it looks for                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Smartphone         | battery, board, camera, charging port, speaker, vibration motors                                            |
| Laptop             | battery, fan, hard drive, keyboard, RAM, screws, SSDs, Wi-Fi card                                           |
| Computer           | motherboard, processor, cooler, RAM, graphics card, power supply, hard drive, SSDs, fan, CMOS battery, case |
| Router or landline | router board, antenna, phone board, phone speaker                                                           |

## Run it

1. Download the four `.fp16.onnx` files from [Hugging Face](https://huggingface.co/usergaia/extract-models/tree/main)
   into `models/`.
2. `pnpm install`
3. `pnpm dev`

Versions, tests, folders and rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- **Phaethon** laid the groundwork: the concept behind e-Xtract and the [models](https://huggingface.co/usergaia/extract-models) that find the parts.
- **iFixit, Wikipedia, Wikidata, US EPA and Lenovo** are where the guides, descriptions and safety advice come from.
- **The laptop photo above** is from an [iFixit guide](https://www.ifixit.com/Guide/x/167284), [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). The app credits every photo it uses.

## License

The code is under [AGPL-3.0](LICENSE). Photos and quotes keep the licenses of their owners.

Non-commercial project.
