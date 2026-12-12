window.sha256 = function (text) {
  var k = [], h = [], n = 2, found = 0;
  while (found < 64) {
    var prime = true;
    for (var f = 2; f * f <= n; f++) if (n % f === 0) prime = false;
    if (prime) {
      if (found < 8) h[found] = (Math.pow(n, 1 / 2) * 4294967296) | 0;
      k[found++] = (Math.pow(n, 1 / 3) * 4294967296) | 0;
    }
    n++;
  }
  var bytes = unescape(encodeURIComponent(text));
  var words = [], length = bytes.length * 8, i, j;
  bytes += "\x80";
  while ((bytes.length % 64) - 56) bytes += "\x00";
  for (i = 0; i < bytes.length; i++) words[i >> 2] |= bytes.charCodeAt(i) << ((3 - i) % 4) * 8;
  words[words.length] = (length / 4294967296) | 0;
  words[words.length] = length;
  function rotate(v, s) {
    return (v >>> s) | (v << (32 - s));
  }
  for (j = 0; j < words.length; j += 16) {
    var w = words.slice(j, j + 16), a = h.slice(0);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2];
      var e = a[4], b = a[0];
      var t1 = a[7] + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + ((e & a[5]) ^ (~e & a[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rotate(w15, 7) ^ rotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] +
          (rotate(w2, 17) ^ rotate(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rotate(b, 2) ^ rotate(b, 13) ^ rotate(b, 22)) + ((b & a[1]) ^ (b & a[2]) ^ (a[1] & a[2]));
      a = [(t1 + t2) | 0].concat(a);
      a[4] = (a[4] + t1) | 0;
      a.length = 8;
    }
    for (i = 0; i < 8; i++) h[i] = (h[i] + a[i]) | 0;
  }
  var hex = "";
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) {
    var byte = (h[i] >> (j * 8)) & 255;
    hex += (byte < 16 ? "0" : "") + byte.toString(16);
  }
  return hex;
};
