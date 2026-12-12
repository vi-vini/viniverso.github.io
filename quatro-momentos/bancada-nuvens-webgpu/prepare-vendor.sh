#!/bin/sh
set -eu
mkdir -p vendor
curl -fL --retry 3 -o vendor/three-clouds-webgpu.tgz 'https://github.com/johnfewell/three-clouds-webgpu/releases/download/v0.1.0-alpha.10/three-clouds-webgpu-0.1.0-alpha.10.tgz'
curl -fL --retry 3 -o 'vendor/takram-three-atmosphere-0.19.1+fork.8.tgz' 'https://raw.githubusercontent.com/johnfewell/three-clouds-webgpu/v0.1.0-alpha.10/vendor/takram-three-atmosphere-0.19.1%2Bfork.8.tgz'
curl -fL --retry 3 -o 'vendor/takram-three-geospatial-0.9.1+fork.8.tgz' 'https://raw.githubusercontent.com/johnfewell/three-clouds-webgpu/v0.1.0-alpha.10/vendor/takram-three-geospatial-0.9.1%2Bfork.8.tgz'
printf '%s\n' \
 'e55883b04ef68224a1174b1ae8ceec287fdd9b2221f6c56e88b58fa484298c26  vendor/three-clouds-webgpu.tgz' \
 '829ec23b8754700f93e9764b8473924ac4995c634dccd6e96401f5b944eb34e1  vendor/takram-three-atmosphere-0.19.1+fork.8.tgz' \
 '10127715aeb9ac35e7d7e8bf443817d08e9bae845851810d5471628c3b91be25  vendor/takram-three-geospatial-0.9.1+fork.8.tgz' | sha256sum -c -
