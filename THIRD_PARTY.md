# Third-party components

This plugin uses the public plugin, credential and model adapter interfaces of
DeepSeek Harness (DeepSeek AI, MIT) and pi-ai (MIT). They are resolved by the
package manager / host and are not bundled into this plugin archive. Their
original license files remain with those packages.

The browser module uses the host-provided React runtime (MIT). It does not ship
a second React copy. No third-party plugin source is included.

The account API contract was checked against the owner's existing Skivu and
Skymoni source. This plugin has its own lifecycle, credential address, provider
route and UI; it does not include the Skivu desktop application.

The model selector uses the DeepSeek, Claude, OpenAI, Grok and Gemini SVG paths
from @lobehub/icons 5.14.0. The marks belong to their respective owners.

MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
