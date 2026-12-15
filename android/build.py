"""Build Windows-hosted Android package using Android SDK 36 and JDK 17+.
Uses Pillow to optimize the two arena textures. Set MT_KEYSTORE and MT_KEYPASS
to your release signing keystore (alias marveltatics) and password."""
from pathlib import Path
import os, sys, shutil, tempfile, subprocess, zipfile
from PIL import Image
here=Path(__file__).resolve().parent
web=here.parent/'web'
sdk=Path(os.getenv('ANDROID_HOME',str(Path(os.environ['LOCALAPPDATA'])/'Android/Sdk')))
jdk=Path(os.getenv('JAVA_HOME','C:/Program Files/Android/Android Studio/jbr'))
tools=sdk/'build-tools/36.0.0';jar=sdk/'platforms/android-36.1/android.jar'
env=dict(os.environ,JAVA_HOME=str(jdk))
def run(*args):subprocess.run([str(x) for x in args],env=env,check=True)
with tempfile.TemporaryDirectory() as tmp:
 d=Path(tmp);assets=d/'assets';assets.mkdir();res=d/'res/drawable';res.mkdir(parents=True)
 for name in web.iterdir():
  if name.name.startswith('art-') and name.name!='art-0-Foreground.webp':continue
  if name.name in ('arena.png','arenas.png'):
   im=Image.open(name).convert('RGB');im.thumbnail((1600,2200));im.save(assets/(name.stem+'.webp'),'WEBP',quality=82,method=4)
  elif name.suffix in ('.js','.css'): (assets/name.name).write_text(name.read_text('utf-8-sig').replace('arena.png','arena.webp').replace('arenas.png','arenas.webp'),'utf8')
  else:shutil.copy2(name,assets/name.name)
 shutil.copyfile(web/'class-1.png',res/'arena_icon.png')
 run(tools/'aapt2.exe','compile','--dir',res.parent,'-o',d/'res.zip')
 run(tools/'aapt2.exe','link','-o',d/'base.apk','-I',jar,'--manifest',here/'AndroidManifest.xml','-A',assets,d/'res.zip')
 classes=d/'classes';classes.mkdir()
 run(jdk/'bin/javac.exe','-encoding','UTF-8','-source','8','-target','8','-classpath',jar,'-d',classes,here/'ArenaActivity.java')
 run(jdk/'bin/jar.exe','cf',d/'classes.jar','-C',classes,'.')
 run(jdk/'bin/java.exe','-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',jar,'--output',d,d/'classes.jar')
 with zipfile.ZipFile(d/'base.apk','a') as z:z.write(d/'classes.dex','classes.dex')
 run(tools/'zipalign.exe','-f','4',d/'base.apk',d/'aligned.apk')
 key=os.environ['MT_KEYSTORE'];target=here.parent/'pacotes'/'Marvel tatics.apk'
 target.parent.mkdir(exist_ok=True)
 run(jdk/'bin/java.exe','-jar',tools/'lib/apksigner.jar','sign','--v4-signing-enabled','false','--ks',key,'--ks-key-alias','marveltatics','--ks-pass','env:MT_KEYPASS','--out',target,d/'aligned.apk')
 run(jdk/'bin/java.exe','-jar',tools/'lib/apksigner.jar','verify','--verbose',target)
