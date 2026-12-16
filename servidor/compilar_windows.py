"""Gera o executável Windows x64 a partir de web/ e servidor/."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import urllib.request
import zipfile

BASE = Path(__file__).resolve().parents[1]
VERSION = '1.0.3537.50'
SHA256 = '5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa'
URL = f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{VERSION}/microsoft.web.webview2.{VERSION}.nupkg'


def build():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=BASE / 'dist')
    parser.add_argument('--build', type=Path, default=BASE / 'build')
    args = parser.parse_args()
    out, temp = args.out.resolve(), args.build.resolve()
    stage = temp / 'desktop'
    stage.mkdir(exist_ok=True, parents=True)
    sdk = temp / 'webview.zip'
    if not sdk.exists():
        urllib.request.urlretrieve(URL, sdk)
    if hashlib.sha256(sdk.read_bytes()).hexdigest() != SHA256:
        raise RuntimeError('Pacote do WebView2 diferente da versão fixada.')
    refs = ['Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll']
    with zipfile.ZipFile(sdk) as package:
        for file in ['lib/net462/' + f for f in refs] + ['runtimes/win-x64/native/WebView2Loader.dll', 'LICENSE.txt']:
            (stage / Path(file).name).write_bytes(package.read(file))
    csc = Path(os.environ['WINDIR']) / 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    icon = BASE / 'web/marvel-tatics.ico'
    subprocess.run([str(csc), '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
                    '/out:' + str(stage / 'Janela.exe'), '/win32icon:' + str(icon),
                    *['/r:' + str(stage / name) for name in refs], str(BASE / 'servidor/Janela.cs')], check=True)
    subprocess.run([sys.executable, '-m', 'PyInstaller', '--noconfirm', '--clean', '--onefile', '--windowed',
                    '--name', 'Marvel tatics', '--icon', str(icon), '--distpath', str(out),
                    '--specpath', str(temp), '--workpath', str(temp / 'pyi'),
                    '--add-data', str(BASE / 'web') + ';web', '--add-data', str(stage) + ';desktop',
                    str(BASE / 'servidor/servidor.py')], cwd=BASE, check=True)


if __name__ == '__main__':
    build()

