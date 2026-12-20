"""Gera os arquivos de dados/ da cabeça GNM a partir do xrblocks/assets-gnm.

Uso:
  git clone https://github.com/xrblocks/assets-gnm.git
  python3 converter_gnm.py assets-gnm ../dados

Entrada: gnm_head_web.bin e gnm_samplers_web.bin (contêiner 'GNMW' do XR Blocks,
bases em int8 com uma escala por componente). Saída:
  cabeca-completa.gnms.gz  todos os componentes, só os vértices que cada bloco mexe
  cabeca-leve.gnms.gz      80 de 170 componentes da cabeça, 20 de 80 dos dentes, 60% da expressão
  amostrador.gnms.gz       decodificadores CVAE com pesos em float16
Precisa só de numpy. Dados e código de origem: Apache-2.0 (ver ../gnm-modelo.js.LICENSE.txt).
"""
import sys, os, json, gzip, struct
import numpy as np

DT = {'float32': np.float32, 'int8': np.int8, 'uint8': np.uint8, 'uint16': np.uint16, 'int32': np.int32}
NOME = {np.dtype(v): k for k, v in DT.items()}

def ler(fn):
    b = open(fn, 'rb').read()
    _, hl = struct.unpack('<II', b[4:12]); h = json.loads(b[12:12 + hl]); base = 12 + hl
    S = {}
    for s in h['sections']:
        t = DT[s['dtype']]
        a = np.frombuffer(b, dtype=t, count=s['byteLength'] // np.dtype(t).itemsize, offset=base + s['offset'])
        S[s['name']] = a.reshape(s['shape']) if 'shape' in s else a
    return h['meta'], S

def gravar(fn, meta, secoes):
    cab = {'meta': meta, 'sections': []}; blobs = []; off = 0
    for nome, a in secoes:
        a = np.ascontiguousarray(a); raw = a.tobytes(); pad = (-len(raw)) % 4
        cab['sections'].append({'name': nome, 'dtype': NOME[a.dtype], 'offset': off, 'byteLength': len(raw), 'shape': list(a.shape)})
        blobs.append(raw + b'\0' * pad); off += len(raw) + pad
    ht = json.dumps(cab, separators=(',', ':')).encode(); ht += b' ' * ((-(12 + len(ht))) % 4)
    raw = b'GNMW' + struct.pack('<II', 1, len(ht)) + ht + b''.join(blobs)
    with gzip.open(fn, 'wb', compresslevel=9) as f: f.write(raw)
    print(os.path.basename(fn), f'{len(raw)/1e6:.1f} MB -> {os.path.getsize(fn)/1e6:.1f} MB')

def mlp(meta, SS, x):
    for L in meta['layers']:
        x = x @ SS[L['weights']].reshape(L['inputDim'], L['outputDim']) + SS[L['bias']]
        if L['activation'] == 'relu': x = np.maximum(x, 0)
    return x

def blocos(nomes):
    out = []; cur = None
    for i, n in enumerate(nomes):
        p = n.rsplit('_', 1)[0]
        if p != cur: out.append([p, i, i]); cur = p
        out[-1][2] = i + 1
    return out

def main(origem, destino):
    m, S = ler(os.path.join(origem, 'gnm_head_web.bin'))
    sm, SS = ler(os.path.join(origem, 'gnm_samplers_web.bin'))
    V = m['numVertices']
    idb = S['identity_basis'].astype(np.float32) * S['identity_scales'][:, None]
    exb = S['expression_basis'].astype(np.float32) * S['expression_scales'][:, None]
    # importância = desvio dos coeficientes do amostrador × tamanho do componente
    rng = np.random.default_rng(1); N = 300
    xi = np.zeros((N, 70), np.float32); xi[:, :64] = rng.standard_normal((N, 64))
    xi[np.arange(N), 64 + rng.integers(0, 2, N)] = 1; xi[np.arange(N), 66 + rng.integers(0, 4, N)] = 1
    ID = mlp(sm['identity'], SS, xi)
    xe = np.zeros((N, 84), np.float32); xe[:, :64] = rng.standard_normal((N, 64)); xe[np.arange(N), 64 + np.arange(N) % 20] = 1
    EX = mlp(sm['expression'], SS, xe)
    ordem = np.argsort(-(ID[:, :170].std(0) * np.linalg.norm(idb[:170], axis=1)))
    imp_ex = EX.std(0) * np.linalg.norm(exb, axis=1)

    def montar(manter_id, manter_ex, tag):
        meta = {k: m[k] for k in ['model', 'gnmVersion', 'variant', 'numVertices', 'numJoints', 'identityDim', 'expressionDim',
                                  'jointNames', 'componentNames', 'materialNames', 'bboxMin', 'bboxMax']}
        meta['fonte'] = 'google/GNM (Apache-2.0) via xrblocks/assets-gnm gnm_head_web.bin @134feb0'
        meta['modo'] = tag
        sec = [('template', S['template']), ('triangles', S['triangles']), ('skin_weights', S['skinning_weights'].T.astype(np.float32)),
               ('template_joints', S['template_joints']), ('joint_parents', S['joint_parents']),
               ('material_id', S['material_id']), ('component_id', S['component_id']),
               ('joint_identity_basis', S['joint_identity_basis'][manter_id].astype(np.float32)),
               ('joint_identity_index', np.array(manter_id, np.uint16))]
        meta['blocks'] = {'identity': [], 'expression': []}
        for tipo, manter, B, SC, nomes in [('identity', manter_id, S['identity_basis'], S['identity_scales'], m['identityNames']),
                                          ('expression', manter_ex, S['expression_basis'], S['expression_scales'], m['expressionNames'])]:
            conj = set(int(k) for k in manter)
            for bi, (p, a, b) in enumerate(blocos(nomes)):
                idx = [i for i in range(a, b) if i in conj]
                if not idx: continue
                sub = B[idx].reshape(len(idx), V, 3)
                verts = np.where(np.any(sub != 0, axis=(0, 2)))[0].astype(np.uint16)
                chave = f'{tipo[:2]}{bi}'
                sec += [(chave + '_verts', verts), (chave + '_basis', sub[:, verts, :].reshape(len(idx), -1).astype(np.int8)),
                        (chave + '_scales', SC[idx].astype(np.float32)), (chave + '_index', np.array(idx, np.uint16))]
                meta['blocks'][tipo].append({'name': p, 'key': chave, 'count': len(idx), 'verts': int(len(verts)), 'range': [a, b]})
        conj = set(int(i) for i in manter_id)
        meta['idOrdem'] = [int(i) for i in ordem if int(i) in conj][:24]
        gravar(os.path.join(destino, f'cabeca-{tag}.gnms.gz'), meta, sec)

    montar(list(range(253)), list(range(383)), 'completa')
    manter_id = sorted([int(i) for i in ordem[:80]] + [170, 171, 172] + list(range(173, 193)))
    manter_ex = []
    for a, b in [(0, 100), (100, 200), (200, 350), (350, 382)]:
        o = a + np.argsort(-imp_ex[a:b]); manter_ex += [int(i) for i in o[:int(round((b - a) * 0.6))]]
    montar(manter_id, sorted(manter_ex + [382]), 'leve')

    sec = []
    for tipo in ['identity', 'expression']:
        for L in sm[tipo]['layers']:
            sec += [(L['weights'], SS[L['weights']].astype(np.float16).view(np.uint16)), (L['bias'], SS[L['bias']].astype(np.float32))]
    gravar(os.path.join(destino, 'amostrador.gnms.gz'), {'identity': sm['identity'], 'expression': sm['expression'], 'pesos': 'float16 (uint16), viés float32'}, sec)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
