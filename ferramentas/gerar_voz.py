# Gera a narração do Curralo pelo VoiceStudio (precisa estar aberto). Só gera o que falta.
# Rodar na pasta do jogo. Para o Midas Awards: cd awards && python ../ferramentas/gerar_voz.py
import json,subprocess,urllib.request,uuid,os,sys,re,unicodedata,difflib
BASE='http://127.0.0.1:3900'; VOZ='2edc09f8'
js="Promise.all([import('./js/perguntas.js').catch(()=>({PERGUNTAS:[]})),import('./js/falas.js')]).then(([p,f])=>{const o={};for(const k in f.VOZ)f.VOZ[k].forEach((t,i)=>o[k+i]=f.falado?f.falado(t):t);p.PERGUNTAS.forEach(x=>o['q'+x.id]=x.f);console.log(JSON.stringify(o))})"
itens=json.loads(subprocess.run(['node','-e',js],capture_output=True,encoding='utf8',check=True).stdout)
def post(url,campos,arq=None):
    b=uuid.uuid4().hex; c=b''
    for k,v in campos.items(): c+=f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    if arq: c+=f'--{b}\r\nContent-Disposition: form-data; name="{arq[0]}"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode()+arq[1]+b'\r\n'
    c+=f'--{b}--\r\n'.encode()
    return urllib.request.urlopen(urllib.request.Request(BASE+url,c,{'Content-Type':'multipart/form-data; boundary='+b}),timeout=600).read()
def n(t):
    t=unicodedata.normalize('NFD',t.lower()); return re.sub(r'[^a-z0-9 ]','',''.join(x for x in t if not unicodedata.combining(x)))
# 1) gera tudo; 2) transcreve tudo e refaz só o que saiu errado (alternar os dois a cada frase é lento)
def gerar(k,t,seed):
    wav=post('/generate',{'text':t,'language':'pt','profile_id':VOZ,'engine':'omnivoice','seed':seed})
    open('audio/_t.wav','wb').write(wav)
    subprocess.run(['ffmpeg','-y','-v','error','-i','audio/_t.wav','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-ac','1','-b:a','64k',f'audio/{k}.mp3'],check=True)
def ouvir(k):
    r=json.loads(post('/v1/audio/transcriptions',{'model':'whisper-1','language':'pt'},('file',open(f'audio/{k}.mp3','rb').read()))); return r.get('text','')
if sys.argv[1:]==['conferir']:
    for k,t in itens.items():
        o=ouvir(k); s=difflib.SequenceMatcher(None,n(t),n(o)).ratio(); print(f'{s:.2f}',k,'|',t,'|',o,flush=True)
elif sys.argv[1:2]==['refazer']:
    for k in sys.argv[3:]: gerar(k,itens[k],int(sys.argv[2])); print(k,ouvir(k),flush=True)
else:
    for k,t in itens.items():
        if not os.path.exists(f'audio/{k}.mp3'): gerar(k,t,11); print(k,flush=True)
if os.path.exists('audio/_t.wav'): os.remove('audio/_t.wav')
