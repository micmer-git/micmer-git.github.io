"""Publish an encrypted /neural tree from a separate private source directory."""
import argparse
import base64
import getpass
import hashlib
import json
import mimetypes
import os
import shutil
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROUNDS = 600_000
TYPES = {'.mjs':'text/javascript', '.js':'text/javascript', '.html':'text/html; charset=utf-8',
         '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.mp4':'video/mp4',
         '.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation',
         '.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
def public_asset(path):
    return path.startswith('vendor/') or path in {
        'assets/geist-latin.woff2','assets/geist-mono-latin.woff2',
        'assets/Geist-OFL.txt','assets/Geist-Mono-OFL.txt','assets/enginsoft-notice.txt'
    }

def restore(release, destination):
    """Unpack an authorised release to a new private working directory."""
    release=Path(release).resolve(strict=True)
    dest=Path(destination).resolve()
    if dest.exists() or dest.is_relative_to(release.parent):
        raise ValueError('Choose a new private directory outside the public checkout')
    cfg=json.loads((release/'access-config.json').read_text())
    pw=getpass.getpass('Viewing password: ')
    key=AESGCM(hashlib.pbkdf2_hmac('sha256',pw.encode(),base64.b64decode(cfg['salt']),cfg['iterations'],32))
    def unseal(blob,path):
        data=(release/'vault'/blob).read_bytes()
        return key.decrypt(data[:12],data[12:],path.encode())
    paths=json.loads(unseal(cfg['index'],'index'))
    dest.mkdir(parents=True)
    for path,(blob,_) in paths.items():
        target=(dest/path).resolve()
        if not target.is_relative_to(dest):raise ValueError('Unexpected resource path')
        data=unseal(blob,path)
        if target.suffix=='.html':data=data.replace(b'<head><script src="/neural/bridge.js"></script>',b'<head>',1)
        target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    for path in release.rglob('*'):
        rel=path.relative_to(release).as_posix()
        if path.is_file() and public_asset(rel):
            target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(path,target)
    print(f'Restored private source to {dest}')

def build(source, gate, target):
    source,gate,target=(Path(p).resolve(strict=True) for p in (source,gate,target))
    if source==target or source.is_relative_to(target) or target.is_relative_to(source):
        raise ValueError('Use separate private source and release directories')
    if target.name!='neural' or not (target.parent/'.git').exists():
        raise ValueError('Expected the neural directory in the release checkout')
    salt=os.urandom(16)
    password=getpass.getpass('Viewing password: ')
    if not password:raise ValueError('A password is required')
    secret=AESGCM(hashlib.pbkdf2_hmac('sha256',password.encode(),salt,ROUNDS,32))
    # This route uses a removable origin. Keep its independently hosted content
    # out of the git-backed vault and rewrap only the routing credential.
    if (source/'interview').exists():
        raise ValueError('The interview directory is published separately from the portfolio vault')
    route_path=target/'interview'/'route.bin'
    wrapped_route=None
    if route_path.exists():
        from cryptography.exceptions import InvalidTag
        previous=json.loads((target/'access-config.json').read_text())
        old_salt=base64.b64decode(previous['salt'])
        old_blob=route_path.read_bytes()
        def unlock_route(passphrase):
            old_key=hashlib.pbkdf2_hmac('sha256',passphrase.encode(),old_salt,previous['iterations'],32)
            return AESGCM(old_key).decrypt(old_blob[:12],old_blob[12:],b'external-interview')
        try:
            route=unlock_route(password)
        except InvalidTag:
            route=unlock_route(getpass.getpass('Current viewing password for the existing interview link: '))
        nonce=os.urandom(12)
        wrapped_route=nonce+secret.encrypt(nonce,route,b'external-interview')
    vault=target/'vault'
    vault.mkdir(exist_ok=True)
    manifest={}
    keep=set()
    def seal(name,plain):
        nonce=os.urandom(12)
        blob=nonce+secret.encrypt(nonce,plain,name.encode())
        key=hashlib.sha256(blob).hexdigest()+'.bin'
        (vault/key).write_bytes(blob)
        keep.add('vault/'+key)
        return key
    for path in sorted(source.rglob('*')):
        if not path.is_file():continue
        rel=path.relative_to(source).as_posix()
        if public_asset(rel):
            dest=target/rel;dest.parent.mkdir(exist_ok=True,parents=True)
            shutil.copyfile(path,dest);keep.add(rel);continue
        plain=path.read_bytes()
        if path.suffix=='.html':
            plain=plain.replace(b'<head>',b'<head><script src="/neural/bridge.js"></script>',1)
            dest=target/rel;dest.parent.mkdir(exist_ok=True,parents=True)
            if (gate/'index.html').resolve()!=dest.resolve():shutil.copyfile(gate/'index.html',dest)
            keep.add(rel)
        manifest[rel]=[seal(rel,plain),TYPES.get(path.suffix) or mimetypes.guess_type(rel)[0] or 'application/octet-stream']
    # Data files resolve only through the unlocked service worker.
    scripts_source=target if wrapped_route and not (gate/'interview-client.js').is_file() else gate
    scripts=['access.js','bridge.js','access-worker.js']
    if (scripts_source/'interview-client.js').is_file():scripts.append('interview-client.js')
    for script in scripts:
        if (scripts_source/script).resolve()!=(target/script).resolve():shutil.copyfile(scripts_source/script,target/script)
        keep.add(script)
    if wrapped_route:
        route_path.write_bytes(wrapped_route)
        keep.update({'interview/index.html','interview/route.bin'})
    meta={'salt':base64.b64encode(salt).decode(),'iterations':ROUNDS,'index':seal('index',json.dumps(manifest,separators=(',',':')).encode())}
    (target/'access-config.json').write_text(json.dumps(meta),encoding='utf-8');keep.add('access-config.json')
    for path in target.rglob('*'):
        if path.is_file() and path.relative_to(target).as_posix() not in keep:path.unlink()
    print(f'Sealed {len(manifest)} resources and installed {sum(key.endswith(".html") for key in manifest)} entry pages.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    modes=parser.add_subparsers(dest='operation',required=True)
    release=modes.add_parser('build',help='seal a private source copy into the public release')
    for arg in ('source','gate','target'):release.add_argument(arg)
    extract=modes.add_parser('restore',help='restore a release to a private source directory for editing')
    extract.add_argument('release');extract.add_argument('destination')
    args=parser.parse_args()
    if args.operation=='restore':restore(args.release,args.destination)
    else:build(args.source,args.gate,args.target)
