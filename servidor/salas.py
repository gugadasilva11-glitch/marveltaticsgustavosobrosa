"""Salas de sete agentes. As rotas são chamadas sob o lock do servidor."""
import time, secrets, random, json, sys
from pathlib import Path
ROOMS={}
CAPACITY=7
ROOT=Path(getattr(sys, '_MEIPASS', Path(__file__).resolve().parents[1]))/'web'
COSTS=json.loads((ROOT/'precos.json').read_text(encoding='utf-8'))
PLAYABLE_IDS=tuple(i for i,cost in enumerate(COSTS) if 1<=cost<=5)
BY_COST={cost:tuple(i for i in PLAYABLE_IDS if COSTS[i]==cost) for cost in range(1,6)}
SHOP_ODDS=[[100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],[45,33,20,2,0],[25,40,30,5,0],[19,30,40,10,1],[16,20,35,25,4],[9,15,30,35,11],[5,10,20,40,25]]
BOT_NAMES=['Vega','Nebulosa','Sentinela','Echo','Orion','Espectro','Mercúrio']
def agent(name,bot=False):
    return dict(name=name,bot=bot,hp=100,pieces=[],token=None if bot else secrets.token_urlsafe(22),seen=time.monotonic())
def roster(r):
    return [{k:p[k] for k in ('name','bot','hp')} for p in r['players']]
def human(r):
    return [i for i,p in enumerate(r['players']) if p['hp']>0 and not p['bot']]
def alive(r):
    return [i for i,p in enumerate(r['players']) if p['hp']>0]
def bot_level(n,ceiling=9):
    return min(ceiling,n if n<=3 else 2+n//3,9)

def bot_board(p,n,ceiling=9):
    level=bot_level(n,ceiling)
    odds=SHOP_ODDS[level-1]
    old=[u for u in p['pieces'] if odds[COSTS[u['id']]-1]][:level]
    occupied={u['pos'] for u in old}
    open_tiles=(tile for tile in [3,16,2,18,4,17,1,20,5] if tile not in occupied)
    while len(old)<level:
        cost=random.choices(range(1,6),weights=odds,k=1)[0]
        old.append(dict(id=random.choice(BY_COST[cost]),star=1,pos=next(open_tiles),gear=[]))
    if n>4 and n%4==0:
        choice=random.choice(old);choice['star']=min(3,choice['star']+1)
    return old
def settle(r):
    bots=r['players']
    if r['timed'] and r['prepRound']<4 and all(i in r['hydra'] for i in human(r)):
        r['prepRound']+=1
        r['hydra'].clear()
        r['hydraReady'].clear()
    if r['phase']=='prep' and all(i in r['ready'] for i in human(r)):
        ids=alive(r);random.Random(r['seed']+r['round']).shuffle(ids)
        ceiling=max((bots[i].get('level',9) for i in human(r)),default=9)
        for i in ids:
            if bots[i]['bot']:bots[i]['pieces']=bot_board(bots[i],r['round'],ceiling)
        pairs=[(ids[k],ids[k+1],False) for k in range(0,len(ids)-1,2)]
        if len(ids)%2 and len(ids)>1:pairs.append((ids[-1],ids[0],True))
        r['pairs']=pairs;r['scores']={};r['phase']='fight'
    if r['phase']=='fight':
        for k,(a,b,ghost) in enumerate(r['pairs']):
            if k not in r['scores'] and bots[a]['bot'] and (ghost or bots[b]['bot']):
                def strength(i):return sum(u['star']**1.6 for u in bots[i]['pieces'])*random.uniform(.85,1.15)
                r['scores'][k]=(a if strength(a)>=strength(b) else b,2)
        if len(r['scores'])==len(r['pairs']):
            r['previous']={}
            prev={}
            for k,(a,b,ghost) in enumerate(r['pairs']):
                battle=dict(seats=[a,b],pieces=[bots[a]['pieces'][:],bots[b]['pieces'][:]],seed=r['seed']+r['round']*31+k,ghost=ghost)
                r['previous'][a]=battle
                if not ghost:r['previous'][b]=battle
                winner,surv=r['scores'][k];loser=b if winner==a else a
                if not (ghost and loser==b):bots[loser]['hp']=max(0,bots[loser]['hp']-5-r['round']//4-surv)
                prev[a]=winner==a
                if not ghost:prev[b]=winner==b
            r['last']=prev;r['round']+=1;r['phase']='prep';r['ready']=set()
            r['prepRound']=r['round']
    if len(alive(r))<=1:r['phase']='end'
def check_squad(units):
    if not isinstance(units,list) or len(units)>28:return False
    used=set()
    for u in units:
        if not isinstance(u,dict) or set(u)-{'sentinelPos'}!={'id','pos','star','gear'}:return False
        if 'sentinelPos' in u and (used or type(u['sentinelPos']) is not int or not 0<=u['sentinelPos']<28):return False
        if any(type(u[k]) is not int for k in ('id','pos','star')):return False
        if u['id'] not in PLAYABLE_IDS or not 0<=u['pos']<28 or u['pos'] in used or u['star'] not in (1,2,3):return False
        used.add(u['pos'])
        if not isinstance(u['gear'],list) or len(u['gear'])>3 or any(type(x)is not int or not 0<=x<=53 for x in u['gear']):return False
    return True
def action(path,data):
    now=time.monotonic()
    for key in list(ROOMS):
        if ROOMS[key]['until']<now:del ROOMS[key]
    name=' '.join(str(data.get('name','Agente')).split())[:20] or 'Agente'
    if path=='/api/create':
        if len(ROOMS)>=256:return 503,{'error':'Servidor cheio.'}
        code=secrets.token_hex(4).upper()
        while code in ROOMS:code=secrets.token_hex(4).upper()
        p=agent(name);ROOMS[code]=dict(players=[p],until=now+3600,phase='lobby',round=4,seed=secrets.randbits(30),ready=set(),last={},host=0,timed=data.get('timed') is True,hydra=set(),hydraReady=set(),prepRound=1,deadline=0)
        return 200,dict(code=code,seat=0,token=p['token'])
    code=str(data.get('code',''));r=ROOMS.get(code)
    if not r:return 404,{'error':'Sala encerrada ou código incorreto.'}
    ps=r['players']
    if path=='/api/join':
        if r['phase']!='lobby' or sum(not p['bot'] for p in ps)>=7:return 409,{'error':'A sala está cheia ou a partida começou.'}
        vacant=next((i for i,p in enumerate(ps) if p['bot']),len(ps))
        p=agent(name)
        if vacant==len(ps):ps.append(p)
        else:ps[vacant]=p
        return 200,dict(code=code,seat=vacant,token=p['token'])
    token=data.get('token')
    seat=next((i for i,p in enumerate(ps) if token and p['token']==token),None)
    if seat is None:return 403,{'error':'Sessão encerrada.'}
    p=ps[seat];p['seen']=now;r['until']=now+3600
    for q in ps:
        if not q['bot'] and now-q['seen']>180:q.update(bot=True,token=None)
    if path=='/api/leave':p.update(bot=True,token=None)
    if ps[r['host']]['bot']:r['host']=next((i for i,q in enumerate(ps) if not q['bot']),seat)
    if path=='/api/start' and seat==r['host'] and r['phase']=='lobby':
        while len(ps)<7:ps.append(agent(BOT_NAMES[len(ps)],True))
        r['phase']='prep'
    if path=='/api/ready' and r['phase']=='prep' and r['prepRound']<4 and data.get('round')==r['prepRound']:
        r['hydraReady'].add(seat)
    if path=='/api/hydra' and r['phase']=='prep' and r['prepRound']<4 and data.get('round')==r['prepRound']+1:
        r['hydra'].add(seat)
    if path=='/api/ready' and r['phase']=='prep' and data.get('round')==r['round'] and seat not in r['ready'] and p['hp']>0:
        pieces=data.get('pieces')
        if not check_squad(pieces):return 400,{'error':'Formação inválida.'}
        level=data.get('level',9)
        if type(level) is not int or not 1<=level<=10:return 400,{'error':'Nível inválido.'}
        p['level']=level
        p['pieces']=pieces;r['ready'].add(seat)
        if r['round']==4:p['hp']=max(94,min(100,int(data.get('hp',100))))
    if path=='/api/result' and r['phase']=='fight' and data.get('round')==r['round']:
        k=next((k for k,(a,b,g) in enumerate(r['pairs']) if a==seat or (b==seat and not g)),None)
        if k is not None and k not in r['scores']:
            a,b,_=r['pairs'][k];w=data.get('winner');surv=data.get('survivors')
            if w not in (a,b) or type(surv)is not int or not 0<=surv<=28:return 400,{'error':'Resultado inválido.'}
            r['scores'][k]=(w,surv)
    if r['phase'] not in ('lobby','end'):settle(r)
    state=dict(sentinelPlacement=True,players=roster(r),phase=r['phase'],round=r['round'],host=r['host'],won=r['last'].get(seat),ready=len(r['ready']),humans=len(human(r)))
    if r['phase']=='fight':
        for k,(a,b,g) in enumerate(r['pairs']):
            if seat==a or (seat==b and not g):
                state['battle']=dict(seats=[a,b],pieces=[ps[a]['pieces'],ps[b]['pieces']],seed=(r['seed']+r['round']*31+k),ghost=g);break
    if r['timed']:
        state['hydraReady']=len(r['hydraReady'].intersection(human(r)))
        state['prepRound']=r['prepRound']
    state['previousBattle']=r.get('previous',{}).get(seat)
    return 200,state
