// The knight's colours: eight steps of light for each thing it's made of, then the same thing with the fire on it.
// [cool ramp (8, dark to light), warm ramp (8)] or a ramp of glow (8, by aux) for what shines by itself.
const R = {
  bark: ['#07050c 0f0a16 1a1222 281a2e 3a2838 523a46 745656 a2847a', '#0c0508 1e0c0e 3c1614 66261a 983e1e cc6426 f09a44 ffd07c'],
  cut: ['#1c1018 38202a 5a3638 80544a a87a5e ca9e78 e4c49a f8e6c4', '#2a0e10 541e18 8a3a20 c0602a e68c3c f8b456 ffd884 fff2c0'],
  stone: ['#08080f 12121e 1e1f30 2e3046 434660 5e6280 8286a4 b6bad0', '#100810 24121a 482222 763828 a8562e d67e3a f4ac58 ffdc94'],
  iron: ['#06070e 0e1220 192036 283452 3c4c72 586c96 86a0c4 cae0f2', '#0e060c 220e14 46201c 7a3a22 b05c2a de8a3a f8bc60 ffe8a8'],
  hoop: ['#06060c 10101c 1c1e30 2e3248 464c68 666e8e 98a2c0 dce4f4', '#100608 280e10 501e16 84381c ba5c26 e88c3c fcbe64 ffeaac'],
  ice: ['#0b0618 170c34 261452 3a2078 5434a2 7a54cc a886ee e4d6ff', '#180820 34104a 561c5e 823468 ae4e70 d47a78 f4ab88 ffe0b8'],
  icetrim: ['#2a1660 4a2c98 7450ce a47ef0 c8aaff e0ccff f2e8ff ffffff', '#3a1660 642c88 9450a4 c47cb8 e8a8c4 fcd0d0 fff0e8 ffffff'],
  mask: ['#241c38 40365a 645a82 8e86aa b4aecb d4d0e2 ecebf4 ffffff', '#38161c 683030 9c5444 cc8260 e8ae82 f8d4aa fff0d4 ffffff'],
  masktrim: ['#120824 24104a 3c1c7a 5a32ac 7c52d6 a27cf0 c8acff ecdcff', '#200824 40104a 6c1e6a 9c3880 c85c8a e88c94 fcbca8 ffe8d4'],
  cloud: ['#03040e 070a1e 0c1334 142050 1e3272 2f4c9c 4e74c4 8eb0ee', '#0a0818 1a1230 301a44 52284e 804256 b06658 d8946e f4cca0'],
  lining: ['#04030c 0a0716 140c26 200f36 321648 4c2260 6e3480 9a58a8', '#0a0510 1c0a1c 3a1424 642428 92402e bc6238 da8c50 f0bc80'],
  shaft: ['#140a10 2a1618 482a1e 6c4426 946434 bc8a48 e0b870 f8e4ac', '#141008 2a2010 4c3c18 746024 a08a36 c6b250 e2d47c f8f4bc'],
  vane: ['#04141a 072a2c 0b433e 10614c 1c8658 3cb06a 80d890 d4f8c8', '#0a1614 162c1e 2c4824 4c6a2a 768c36 a4ac50 d0d080 f4f0c0'],
  head: ['#101420 222a3a 3a4658 5a6a7c 8296a4 b0c4cc dcecec ffffff', '#1c1c10 3c3c20 646034 928a4a c0b468 e0d890 f6f2c0 ffffff'],
  gold: ['#1c0e12 3c1e18 663a1c 965c20 c88628 ecb43c fcdc74 fff8cc', '#2a0e0c 561e10 8c3e14 c26a1c ec9a2c fcc44c ffe68c fffbd8'],
  chain: ['#120a12 28181c 463028 6a4c34 926e44 bc985c e0c484 fcecc0', '#200a0a 441810 743214 a8541c d6802c f4ae4c ffd88a fff6d0'],
  blade: ['#05040a 0c0a16 161426 24213c 383456 544e76 7e789e b8b4cc', '#0c0408 200a10 42121a 721e20 a83226 d85a34 f49058 ffd0a0'],
  guard: ['#12080c 2a1414 4c241a 763e20 a4602a cc8c3c ecbc64 fff0b8', '#20080a 48140e 7c2a12 b24c1a de7a2a f8aa48 ffd888 fff8d4'],
  grip: ['#0a0408 180a10 2c121a 461c26 662a32 8a4042 b06258 d89080', '#140406 300a0c 561414 84221c b43c26 dc6438 f49860 ffcc9c'],
  dark: ['#020206 04040a 06060e 080812 0a0a16 0c0c1a 0e0e1e 101022', '#040204 080406 0c0608 10080a 140a0c 180c0e 1c0e10 201012'],
}, G = {          // what glows: from cold to hottest
  ember: '#2a0a10 5e141a a02818 dc4e1a ff7c26 ffa844 ffd274 fff0b8', fire: '#3a0c14 7a1a1a c03418 f05e1e ff8a2c ffb44a ffdc80 fff6cc', eye: '#5a1010 a02614 e0521a ff8426 ffb044 ffd46c fff0a8 ffffff', glass: '#8a3a10 c46a14 f09a20 ffc040 ffdc70 fff0a4 fffad8 ffffff', edge: '#4a060e 8a0e18 c41c20 f03a28 ff6a34 ff9c54 ffcc88 fff2cc',
};
const hex = s => s.replace('#', '').split(' ').map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
module.exports = { R, G, hex };
