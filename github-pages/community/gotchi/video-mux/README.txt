Pinned vendor modules bundled as ESM for browser-local video output:
mp4-muxer 5.2.2 (https://github.com/Vanilagy/mp4-muxer), MIT.
webm-muxer 5.1.4 (https://github.com/Vanilagy/webm-muxer), MIT.
These modules are loaded only when exporting a clip and never contact a server.
The codec itself is the browser's WebCodecs encoder.
